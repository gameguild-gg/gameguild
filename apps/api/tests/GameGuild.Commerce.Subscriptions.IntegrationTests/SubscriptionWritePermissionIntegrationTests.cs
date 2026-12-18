using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using FluentAssertions;
using GameGuild.API.Database;
using GameGuild.Commerce.Subscriptions;
using GameGuild.Commerce.Subscriptions.IntegrationTests.Infrastructure;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace GameGuild.Commerce.Subscriptions.IntegrationTests;

/// <summary>
///     Creating and activating a subscription are back-office operations (issue #1434). Before
///     this, any authenticated member of a tenant could create a paid plan's subscription with
///     nothing paid behind it and then activate it, which is what unlocks the plan's features.
/// </summary>
public class SubscriptionWritePermissionIntegrationTests : IClassFixture<WebApplicationFactory<GameGuild.API.Program>>, IDisposable
{
    private static readonly Guid TenantId = Guid.NewGuid();
    private static readonly string DatabaseName = $"SubscriptionWritePermissionDb_{Guid.NewGuid()}";
    private static readonly Guid MemberUserId = Guid.NewGuid();
    private static readonly Guid BackOfficeUserId = Guid.NewGuid();

    private readonly WebApplicationFactory<GameGuild.API.Program> _factory;
    private readonly HttpClient _member;
    private readonly HttpClient _backOffice;

    public SubscriptionWritePermissionIntegrationTests(WebApplicationFactory<GameGuild.API.Program> factory)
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

                services.AddSingleton(new DbContextOptionsBuilder<ApplicationDbContext>()
                    .UseInMemoryDatabase(DatabaseName)
                    .Options);
                services.AddScoped<SubscriptionTestDbContext>();
                services.AddScoped<ApplicationDbContext>(p => p.GetRequiredService<SubscriptionTestDbContext>());
                services.AddScoped<DbContext>(provider => provider.GetRequiredService<ApplicationDbContext>());

                services.AddHttpLogging(o => { });

                services.AddAuthentication(options =>
                {
                    options.DefaultAuthenticateScheme = TestAuthHandler.SchemeName;
                    options.DefaultChallengeScheme = TestAuthHandler.SchemeName;
                }).AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(TestAuthHandler.SchemeName, _ => { });

                // Permissions come from a header, so one host answers both a plain member and back office.
                SubscriptionTestPermissions.Register(services);
            });
        });

        _member = SignIn().ActAsMember(MemberUserId);
        _backOffice = SignIn().ActAsBackOffice(BackOfficeUserId);
    }

    [Theory]
    [InlineData("/api/v1/subscriptions")]
    [InlineData("/api/v1/billing/subscriptions")]
    public async Task AMemberOfTheTenant_CannotCreateASubscription(string route)
    {
        var planId = await SeedPlanAsync();

        var response = await _member.PostAsJsonAsync(route, CreateRequest(planId));

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await response.Content.ReadAsStringAsync()).Should().Contain("Permission denied",
            "the refusal must come from the permission check, not from a missing tenant membership");
        (await StoredSubscriptionsAsync()).Should().BeEmpty("nothing was paid, so nothing may exist");
    }

    [Theory]
    [InlineData("/api/v1/subscriptions")]
    [InlineData("/api/v1/billing/subscriptions")]
    public async Task BackOffice_CanCreateASubscription(string route)
    {
        var planId = await SeedPlanAsync();

        var response = await _backOffice.PostAsJsonAsync(route, CreateRequest(planId));

        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var subscription = await StoredSubscriptionAsync(await ReadIdAsync(response));
        subscription.Status.Should().Be(SubscriptionStatus.PendingActivation);
    }

    [Fact]
    public async Task AMemberOfTheTenant_CannotActivateASubscription()
    {
        var subscriptionId = await CreateAsBackOfficeAsync();

        var response = await _member.PostAsync($"/api/v1/subscriptions/{subscriptionId}:activate", null);

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await response.Content.ReadAsStringAsync()).Should().Contain("Permission denied",
            "the refusal must come from the permission check, not from a missing tenant membership");
        (await StoredSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.PendingActivation,
            "activation is what unlocks the plan, and nothing was paid for it");
    }

    [Fact]
    public async Task BackOffice_CanActivateASubscription()
    {
        var subscriptionId = await CreateAsBackOfficeAsync();

        var response = await _backOffice.PostAsync($"/api/v1/subscriptions/{subscriptionId}:activate", null);

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await StoredSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.Active);
    }

    public void Dispose()
    {
        _member.Dispose();
        _backOffice.Dispose();
    }

    private HttpClient SignIn()
    {
        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", "test");
        client.DefaultRequestHeaders.Add("X-Tenant-Id", TenantId.ToString());
        return client;
    }

    private static object CreateRequest(Guid planId) => new
    {
        TenantId,
        PlanId = planId,
        CreatedByUserId = Guid.NewGuid(),
        BillingCycle = 1,
        Amount = 29.99m,
        Currency = "USD",
        StartDate = (DateTime?)null,
        TrialDays = (int?)null
    };

    private async Task<Guid> CreateAsBackOfficeAsync()
    {
        var created = await _backOffice.PostAsJsonAsync("/api/v1/subscriptions", CreateRequest(await SeedPlanAsync()));
        created.StatusCode.Should().Be(HttpStatusCode.Created);
        return await ReadIdAsync(created);
    }

    private async Task<Guid> SeedPlanAsync()
    {
        // Both callers are members of the tenant: the one is refused for holding no permission.
        SubscriptionTestTenantSeeder.EnsureTenantMembership(_factory.Services, TenantId, MemberUserId);
        SubscriptionTestTenantSeeder.EnsureTenantMembership(_factory.Services, TenantId, BackOfficeUserId);

        using var scope = _factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var plan = new SubscriptionPlan(
            name: $"Back-office plan {Guid.NewGuid():N}",
            slug: $"back-office-plan-{Guid.NewGuid():N}",
            monthlyPriceInCents: 2999,
            currency: "USD",
            description: "A paid plan");
        dbContext.Set<SubscriptionPlan>().Add(plan);
        await dbContext.SaveChangesAsync();
        return plan.Id;
    }

    private async Task<Subscription> StoredSubscriptionAsync(Guid subscriptionId) =>
        (await StoredSubscriptionsAsync()).Single(subscription => subscription.Id == subscriptionId);

    private async Task<List<Subscription>> StoredSubscriptionsAsync()
    {
        using var scope = _factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        return await dbContext.Set<Subscription>().Where(subscription => subscription.TenantId == TenantId).ToListAsync();
    }

    private static async Task<Guid> ReadIdAsync(HttpResponseMessage response)
    {
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        return document.RootElement.GetProperty("id").GetGuid();
    }
}
