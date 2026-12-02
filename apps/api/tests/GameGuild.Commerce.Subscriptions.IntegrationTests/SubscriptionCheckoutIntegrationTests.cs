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
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace GameGuild.Commerce.Subscriptions.IntegrationTests;

/// <summary>
///     End-to-end HTTP verification for the #1298 J3 buyer-facing composite subscription checkout:
///     a plain tenant member (without monetization:configure) can check out active plans,
///     plan-family exclusivity returns 409 Conflict, and trials require a confirmed Stripe card
///     before transitioning PendingActivation -> Trialing.
/// </summary>
public class SubscriptionCheckoutIntegrationTests : IClassFixture<WebApplicationFactory<GameGuild.API.Program>>, IDisposable
{
    private static readonly Guid TenantId = Guid.NewGuid();
    private static readonly Guid MemberUserId = Guid.NewGuid();
    private static readonly string DatabaseName = $"SubscriptionCheckoutDb_{Guid.NewGuid()}";

    private readonly WebApplicationFactory<GameGuild.API.Program> _factory;
    private readonly HttpClient _member;

    public SubscriptionCheckoutIntegrationTests(WebApplicationFactory<GameGuild.API.Program> factory)
    {
        Environment.SetEnvironmentVariable("ASPNETCORE_ENVIRONMENT", "Testing");

        _factory = factory.WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Testing");
            builder.ConfigureAppConfiguration((_, config) =>
            {
                config.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["PaymentGateways:Stripe:IsEnabled"] = "true",
                    ["PaymentGateways:Stripe:UseSimulation"] = "true"
                });
            });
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

                SubscriptionTestPermissions.Register(services);
            });
        });

        _member = _factory.CreateClient();
        _member.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", "test");
        _member.DefaultRequestHeaders.Add("X-Tenant-Id", TenantId.ToString());
        _member.ActAsMember(MemberUserId);
    }

    [Fact]
    public async Task PlainMember_CanCheckoutTrialPlanAndStartTrialOnlyAfterCardConfirmation()
    {
        var planId = await SeedPlanAsync("Pro Trial", "pro-trial-int", 2900, SubscriptionPlanType.Paid, trialDays: 14, planFamily: "platform-tier");

        var checkoutResponse = await _member.PostAsJsonAsync("/api/v1/subscriptions:checkout", new
        {
            planId,
            billingCycle = BillingCycle.Monthly,
            customerEmail = "member@example.test",
            customerName = "Test Member"
        });

        checkoutResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        using var checkoutDoc = JsonDocument.Parse(await checkoutResponse.Content.ReadAsStringAsync());
        var root = checkoutDoc.RootElement;
        var subscriptionId = root.GetProperty("subscriptionId").GetGuid();
        root.GetProperty("requiresPaymentMethod").GetBoolean().Should().BeTrue();
        root.GetProperty("isTrial").GetBoolean().Should().BeTrue();
        root.GetProperty("trialDays").GetInt32().Should().Be(14);
        root.GetProperty("status").GetString().Should().Be("PendingActivation");
        root.GetProperty("clientSecret").GetString().Should().NotBeNullOrWhiteSpace();

        // Before card confirmation, subscription is NOT yet trialing.
        (await LoadSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.PendingActivation);

        // Confirm card via subscription-checkouts:complete -> transitions PendingActivation -> Trialing with $0 charged.
        var completeResponse = await _member.PostAsJsonAsync("/api/v1/payments/subscription-checkouts:complete", new
        {
            tenantId = TenantId,
            subscriptionId,
            paymentMethodId = "pm_card_visa"
        });

        completeResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var updated = await LoadSubscriptionAsync(subscriptionId);
        updated.Status.Should().Be(SubscriptionStatus.Trialing);
        updated.PendingTrialDays.Should().Be(0);
        updated.TrialEndDate.Should().NotBeNull();

        // Second checkout in the same PlanFamily is refused with 409 Conflict.
        var competingPlanId = await SeedPlanAsync("Business Tier", "business-tier-int", 9900, SubscriptionPlanType.Paid, trialDays: 0, planFamily: "platform-tier");
        var conflictResponse = await _member.PostAsJsonAsync("/api/v1/subscriptions:checkout", new
        {
            planId = competingPlanId,
            billingCycle = BillingCycle.Monthly,
            customerEmail = "member@example.test"
        });

        conflictResponse.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await conflictResponse.Content.ReadAsStringAsync()).Should().Contain("Subscriptions.PlanFamilyConflict");
    }

    [Fact]
    public async Task PlainMember_CanCheckoutFreePlanImmediatelyWithoutCard()
    {
        var planId = await SeedPlanAsync("Community Free", "community-free-int", 0, SubscriptionPlanType.Free, trialDays: 0, planFamily: "community-free");

        var response = await _member.PostAsJsonAsync("/api/v1/subscriptions:checkout", new
        {
            planId,
            billingCycle = BillingCycle.Monthly
        });

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        using var doc = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var subscriptionId = doc.RootElement.GetProperty("subscriptionId").GetGuid();
        doc.RootElement.GetProperty("requiresPaymentMethod").GetBoolean().Should().BeFalse();
        doc.RootElement.GetProperty("status").GetString().Should().Be("Active");

        (await LoadSubscriptionAsync(subscriptionId)).Status.Should().Be(SubscriptionStatus.Active);
    }

    private async Task<Guid> SeedPlanAsync(
        string name,
        string slug,
        long monthlyPriceInCents,
        SubscriptionPlanType type,
        int trialDays,
        string? planFamily)
    {
        SubscriptionTestTenantSeeder.EnsureTenantMembership(_factory.Services, TenantId, MemberUserId);
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var plan = new SubscriptionPlan(name, slug, monthlyPriceInCents, "USD")
        {
            Type = type,
            TrialPeriodDays = trialDays,
            PlanFamily = SubscriptionPlan.NormalizePlanFamily(planFamily)
        };
        db.Set<SubscriptionPlan>().Add(plan);
        await db.SaveChangesAsync();
        return plan.Id;
    }

    private async Task<Subscription> LoadSubscriptionAsync(Guid subscriptionId)
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        return await db.Set<Subscription>().AsNoTracking().SingleAsync(s => s.Id == subscriptionId);
    }

    public void Dispose()
    {
        _member.Dispose();
        _factory.Dispose();
    }
}
