using FluentAssertions;
using GameGuild.API.Database;
using GameGuild.Commerce.Payments;
using GameGuild.Commerce.Subscriptions.IntegrationTests;
using GameGuild.Identity.Tenants;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using System.Net;
using System.Net.Http.Json;
using Xunit;

namespace GameGuild.Commerce.Subscriptions.IntegrationTests.Security;

/// <summary>
///     The lifecycle actions over HTTP, the way the buyer's page calls them (issue #1429):
///     which state is refused, with which status, and that a refusal leaves the subscription
///     exactly as it was. These five actions had no HTTP test before.
/// </summary>
public class LifecycleGuardHttpTests : IClassFixture<WebApplicationFactory<GameGuild.API.Program>>
{
    private static readonly string DatabaseName = $"LifecycleGuardTestDb_{Guid.NewGuid()}";
    private readonly WebApplicationFactory<GameGuild.API.Program> _factory;

    public LifecycleGuardHttpTests(WebApplicationFactory<GameGuild.API.Program> factory)
    {
        Environment.SetEnvironmentVariable("ASPNETCORE_ENVIRONMENT", "Testing");
        _factory = factory.WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Testing");
            builder.ConfigureTestServices(services =>
            {
                var descriptorsToRemove = services
                    .Where(d => d.ServiceType == typeof(DbContextOptions<ApplicationDbContext>) ||
                                d.ServiceType == typeof(ApplicationDbContext) ||
                                d.ServiceType.FullName?.Contains("EntityFramework") == true ||
                                d.ImplementationType?.FullName?.Contains("Npgsql") == true)
                    .ToList();
                foreach (var descriptor in descriptorsToRemove)
                {
                    services.Remove(descriptor);
                }

                services.AddDbContext<ApplicationDbContext>(options => options.UseInMemoryDatabase(DatabaseName));
                services.AddScoped<DbContext>(provider => provider.GetRequiredService<ApplicationDbContext>());

                // The subject here is the guard, not the fraud gate (it has its own tests): with no
                // service registered the reactivate handler skips the gate.
                services.RemoveAll<IFraudDetectionService>();

                services.AddAuthentication(options =>
                {
                    options.DefaultAuthenticateScheme = TestAuthHandler.SchemeName;
                    options.DefaultChallengeScheme = TestAuthHandler.SchemeName;
                }).AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(TestAuthHandler.SchemeName, _ => { });
            });
        });
    }

    [Fact]
    public async Task AutoRenew_OnACancelledSubscription_Answers422_AndLeavesItAlone()
    {
        var tenantId = Guid.NewGuid();
        var subscriptionId = await SeedSubscriptionAsync(tenantId, SubscriptionStatus.Cancelled);

        var response = await Client(tenantId)
            .PostAsJsonAsync($"/api/v1/subscriptions/{subscriptionId}:auto-renew", new { AutoRenew = true });

        response.StatusCode.Should().Be(HttpStatusCode.UnprocessableEntity);
        (await ReadSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.Cancelled);
    }

    [Fact]
    public async Task AutoRenew_OnAnActiveSubscription_Answers204_AndRecordsIt()
    {
        var tenantId = Guid.NewGuid();
        var subscriptionId = await SeedSubscriptionAsync(tenantId, SubscriptionStatus.Active);

        var response = await Client(tenantId)
            .PostAsJsonAsync($"/api/v1/subscriptions/{subscriptionId}:auto-renew", new { AutoRenew = false });

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await ReadSubscriptionAsync(subscriptionId)).AutoRenew.Should().BeFalse();
    }

    [Theory]
    [InlineData("pause")]
    [InlineData("suspend")]
    public async Task PausingOrSuspending_AnOverdueSubscription_Answers422_AndLeavesItOverdue(string action)
    {
        var tenantId = Guid.NewGuid();
        var subscriptionId = await SeedSubscriptionAsync(tenantId, SubscriptionStatus.PastDue);

        var response = await Client(tenantId).PostAsJsonAsync($"/api/v1/subscriptions/{subscriptionId}:{action}", new { Reason = "any reason" });

        response.StatusCode.Should().Be(HttpStatusCode.UnprocessableEntity);
        (await ReadSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.PastDue);
    }

    [Theory]
    [InlineData("pause")]
    [InlineData("suspend")]
    public async Task PausingOrSuspending_AnActiveSubscription_Answers204_AndSuspendsIt(string action)
    {
        var tenantId = Guid.NewGuid();
        var subscriptionId = await SeedSubscriptionAsync(tenantId, SubscriptionStatus.Active);

        var response = await Client(tenantId).PostAsJsonAsync($"/api/v1/subscriptions/{subscriptionId}:{action}", new { Reason = "going on vacation" });

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await ReadSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.Suspended);
    }

    [Theory]
    [InlineData("resume")]
    [InlineData("reactivate")]
    public async Task ResumingASuspensionOverAPayment_Answers422_AndLeavesItSuspended(string action)
    {
        var tenantId = Guid.NewGuid();
        var subscriptionId = await SeedSubscriptionAsync(
            tenantId,
            SubscriptionStatus.Suspended,
            $$"""{"suspensionReason":"{{PaymentDunningReasons.RetryExhausted}}"}""");

        var response = await Client(tenantId).PostAsync($"/api/v1/subscriptions/{subscriptionId}:{action}", null);

        response.StatusCode.Should().Be(HttpStatusCode.UnprocessableEntity);
        (await ReadSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.Suspended);
    }

    [Theory]
    [InlineData("resume")]
    [InlineData("reactivate")]
    public async Task ResumingASuspensionTheBuyerAskedFor_Answers204_AndReactivatesIt(string action)
    {
        var tenantId = Guid.NewGuid();
        var subscriptionId = await SeedSubscriptionAsync(tenantId, SubscriptionStatus.Suspended);

        var response = await Client(tenantId).PostAsync($"/api/v1/subscriptions/{subscriptionId}:{action}", null);

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await ReadSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.Active);
    }

    [Theory]
    [InlineData("resume")]
    [InlineData("reactivate")]
    public async Task ResumingAnOverdueSubscription_Answers422_AndLeavesItOverdue(string action)
    {
        var tenantId = Guid.NewGuid();
        var subscriptionId = await SeedSubscriptionAsync(tenantId, SubscriptionStatus.PastDue);

        var response = await Client(tenantId).PostAsync($"/api/v1/subscriptions/{subscriptionId}:{action}", null);

        response.StatusCode.Should().Be(HttpStatusCode.UnprocessableEntity);
        (await ReadSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.PastDue);
    }

    [Fact]
    public async Task ResumingASubscriptionThatWasNeverSuspended_Answers422_AndLeavesItAlone()
    {
        var tenantId = Guid.NewGuid();
        var subscriptionId = await SeedSubscriptionAsync(tenantId, SubscriptionStatus.PendingActivation);

        var response = await Client(tenantId).PostAsync($"/api/v1/subscriptions/{subscriptionId}:resume", null);

        response.StatusCode.Should().Be(HttpStatusCode.UnprocessableEntity);
        (await ReadSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.PendingActivation);
    }

    [Fact]
    public async Task Pausing_WithAnEndDate_Answers400_AndLeavesItAlone()
    {
        // A pause has no end date; one used to be accepted and ignored.
        var tenantId = Guid.NewGuid();
        var subscriptionId = await SeedSubscriptionAsync(tenantId, SubscriptionStatus.Active);

        var response = await Client(tenantId)
            .PostAsJsonAsync($"/api/v1/subscriptions/{subscriptionId}:pause", new { PauseUntil = DateTime.UtcNow.AddDays(30) });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ReadSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.Active);
    }

    [Theory]
    [InlineData("pause")]
    [InlineData("suspend")]
    public async Task PausingOrSuspending_WithThePaymentRecoverysOwnReason_Answers400_AndLeavesItAlone(string action)
    {
        // Only the payment recovery lifecycle records its well-known reasons: a buyer who recorded
        // one would be read back as suspended over a payment, and refused a resume.
        var tenantId = Guid.NewGuid();
        var subscriptionId = await SeedSubscriptionAsync(tenantId, SubscriptionStatus.Active);

        var response = await Client(tenantId)
            .PostAsJsonAsync($"/api/v1/subscriptions/{subscriptionId}:{action}", new { Reason = PaymentDunningReasons.RetryExhausted });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ReadSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.Active);
    }

    private HttpClient Client(Guid tenantId)
    {
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Add("X-Tenant-Id", tenantId.ToString());
        client.DefaultRequestHeaders.Add("Authorization", "Bearer test_token_for_integration_tests");
        client.DefaultRequestHeaders.Add("X-Test-Subject", TestAuthHandler.DefaultUserId.ToString());
        return client;
    }

    private async Task<Guid> SeedSubscriptionAsync(Guid tenantId, SubscriptionStatus status, string? metadata = null)
    {
        using var scope = _factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        if (!await dbContext.Set<Tenant>().AnyAsync(tenant => tenant.Id == tenantId))
        {
            dbContext.Set<Tenant>().Add(new Tenant
            {
                Id = tenantId,
                Name = $"Subscription integration tenant {tenantId:N}",
                Slug = $"subscription-integration-{tenantId:N}",
                AdminEmail = "subscriptions-integration-admin@example.test",
                IsActive = true
            });
        }

        if (!await dbContext.Set<TenantMember>().AnyAsync(member =>
                member.TenantId == tenantId && member.UserId == TestAuthHandler.DefaultUserId))
        {
            dbContext.Set<TenantMember>().Add(new TenantMember
            {
                Id = Guid.NewGuid(),
                TenantId = tenantId,
                UserId = TestAuthHandler.DefaultUserId,
                Role = "Member",
                IsActive = true
            });
        }

        var plan = new SubscriptionPlan(
            name: $"Test Plan {Guid.NewGuid():N}",
            slug: $"test-plan-{Guid.NewGuid():N}",
            monthlyPriceInCents: 2999,
            currency: "USD",
            description: "Test subscription plan");
        dbContext.Set<SubscriptionPlan>().Add(plan);
        await dbContext.SaveChangesAsync();

        var subscription = new Subscription(
            tenantId: tenantId,
            planId: plan.Id,
            createdByUserId: TestAuthHandler.DefaultUserId,
            billingCycle: BillingCycle.Monthly,
            amount: new Money(29.99m, "USD"),
            startDate: DateTime.UtcNow);

        // The lifecycle would set these; this fixture does not drive it, it starts from the state under test.
        typeof(Subscription).GetProperty(nameof(Subscription.Status))!.SetValue(subscription, status);
        if (metadata is not null)
        {
            subscription.UpdateMetadata(metadata);
        }

        dbContext.Set<Subscription>().Add(subscription);
        await dbContext.SaveChangesAsync();

        return subscription.Id;
    }

    private async Task<Subscription> ReadSubscriptionAsync(Guid subscriptionId)
    {
        using var scope = _factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        return await dbContext.Set<Subscription>().AsNoTracking().SingleAsync(item => item.Id == subscriptionId);
    }
}
