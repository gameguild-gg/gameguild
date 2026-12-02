using FluentAssertions;
using GameGuild.Commerce;
using GameGuild.Commerce.Subscriptions;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Xunit;

namespace GameGuild.Commerce.Subscriptions.UnitTests.Services;

public sealed class PaymentSubscriptionSyncTrialTests
{
    [Fact]
    public async Task StartVerifiedTrialAsync_TransitionsPendingToTrialingAndIsIdempotent()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var plan = new SubscriptionPlan("Pro Trial", "pro-trial", 2900, "USD") { TrialPeriodDays = 14, PlanFamily = "core" };
        var subscription = new Subscription(tenantId, plan.Id, userId, BillingCycle.Monthly, new Money(29m, "USD"), new DateTime(2026, 12, 2, 12, 0, 0, DateTimeKind.Utc));
        subscription.SetPendingTrialDays(14);

        var subRepo = new Mock<ISubscriptionRepository>();
        var planRepo = new Mock<ISubscriptionPlanRepository>();
        subRepo.Setup(r => r.GetByIdAsync(subscription.Id, It.IsAny<CancellationToken>())).ReturnsAsync(subscription);
        subRepo.Setup(r => r.GetByTenantIdAsync(tenantId, It.IsAny<CancellationToken>())).ReturnsAsync([subscription]);
        subRepo.Setup(r => r.UpdateAsync(subscription, It.IsAny<CancellationToken>())).ReturnsAsync(subscription);
        planRepo.Setup(r => r.GetByIdAsync(plan.Id, It.IsAny<CancellationToken>())).ReturnsAsync(plan);

        var guard = new SubscriptionPlanFamilyGuard(subRepo.Object, planRepo.Object);
        var sync = new PaymentSubscriptionSyncService(
            subRepo.Object,
            Mock.Of<ISubscriptionInvoiceMaterializer>(),
            Mock.Of<ISubscriptionLifecycleService>(),
            NullLogger<PaymentSubscriptionSyncService>.Instance,
            planRepo.Object,
            guard);

        var startedAt = new DateTime(2026, 12, 2, 12, 0, 0, DateTimeKind.Utc);
        var first = await sync.StartVerifiedTrialAsync(subscription.Id, startedAt);
        first.AlreadyTrialing.Should().BeFalse();
        first.TrialEndDate.Should().Be(startedAt.AddDays(14));
        subscription.Status.Should().Be(SubscriptionStatus.Trialing);
        subscription.PendingTrialDays.Should().Be(0);
        subscription.TrialEndDate.Should().Be(startedAt.AddDays(14));
        subscription.NextBillingDate.Should().Be(startedAt.AddDays(14));
        subscription.CurrentPeriodEnd.Should().Be(startedAt.AddDays(14));

        var replay = await sync.StartVerifiedTrialAsync(subscription.Id, startedAt.AddMinutes(5));
        replay.AlreadyTrialing.Should().BeTrue();
        replay.TrialEndDate.Should().Be(startedAt.AddDays(14));
    }

    [Fact]
    public async Task ActivateZeroAmountSubscriptionAsync_ActivatesPendingAndIsIdempotent()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var plan = new SubscriptionPlan("Pro 100% Promo", "pro-promo", 2900, "USD") { PlanFamily = "core" };
        var subscription = new Subscription(tenantId, plan.Id, userId, BillingCycle.Monthly, new Money(0m, "USD"), SystemClock.UtcNow);

        var subRepo = new Mock<ISubscriptionRepository>();
        var planRepo = new Mock<ISubscriptionPlanRepository>();
        subRepo.Setup(r => r.GetByIdAsync(subscription.Id, It.IsAny<CancellationToken>())).ReturnsAsync(subscription);
        subRepo.Setup(r => r.GetByTenantIdAsync(tenantId, It.IsAny<CancellationToken>())).ReturnsAsync([subscription]);
        subRepo.Setup(r => r.UpdateAsync(subscription, It.IsAny<CancellationToken>())).ReturnsAsync(subscription);
        planRepo.Setup(r => r.GetByIdAsync(plan.Id, It.IsAny<CancellationToken>())).ReturnsAsync(plan);

        var guard = new SubscriptionPlanFamilyGuard(subRepo.Object, planRepo.Object);
        var sync = new PaymentSubscriptionSyncService(
            subRepo.Object,
            Mock.Of<ISubscriptionInvoiceMaterializer>(),
            Mock.Of<ISubscriptionLifecycleService>(),
            NullLogger<PaymentSubscriptionSyncService>.Instance,
            planRepo.Object,
            guard);

        await sync.ActivateZeroAmountSubscriptionAsync(subscription.Id);
        subscription.Status.Should().Be(SubscriptionStatus.Active);

        await sync.ActivateZeroAmountSubscriptionAsync(subscription.Id);
        subscription.Status.Should().Be(SubscriptionStatus.Active);
    }

    [Fact]
    public async Task StartVerifiedTrialAsync_RefusesWhenCompetingFamilySubscriptionBecameActive()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var planA = new SubscriptionPlan("Basic", "basic", 1000, "USD") { PlanFamily = "core" };
        var planB = new SubscriptionPlan("Pro", "pro", 2900, "USD") { PlanFamily = "core", TrialPeriodDays = 14 };

        var active = new Subscription(tenantId, planA.Id, userId, BillingCycle.Monthly, new Money(10m, "USD"), SystemClock.UtcNow);
        active.Activate();

        var pending = new Subscription(tenantId, planB.Id, userId, BillingCycle.Monthly, new Money(29m, "USD"), SystemClock.UtcNow);
        pending.SetPendingTrialDays(14);

        var subRepo = new Mock<ISubscriptionRepository>();
        var planRepo = new Mock<ISubscriptionPlanRepository>();
        subRepo.Setup(r => r.GetByIdAsync(pending.Id, It.IsAny<CancellationToken>())).ReturnsAsync(pending);
        subRepo.Setup(r => r.GetByTenantIdAsync(tenantId, It.IsAny<CancellationToken>())).ReturnsAsync([active, pending]);
        planRepo.Setup(r => r.GetByIdAsync(planA.Id, It.IsAny<CancellationToken>())).ReturnsAsync(planA);
        planRepo.Setup(r => r.GetByIdAsync(planB.Id, It.IsAny<CancellationToken>())).ReturnsAsync(planB);

        var guard = new SubscriptionPlanFamilyGuard(subRepo.Object, planRepo.Object);
        var sync = new PaymentSubscriptionSyncService(
            subRepo.Object,
            Mock.Of<ISubscriptionInvoiceMaterializer>(),
            Mock.Of<ISubscriptionLifecycleService>(),
            NullLogger<PaymentSubscriptionSyncService>.Instance,
            planRepo.Object,
            guard);

        await FluentActions.Invoking(() => sync.StartVerifiedTrialAsync(pending.Id, SystemClock.UtcNow))
            .Should().ThrowAsync<SubscriptionPlanFamilyConflictException>();

        pending.Status.Should().Be(SubscriptionStatus.PendingActivation);
    }
}
