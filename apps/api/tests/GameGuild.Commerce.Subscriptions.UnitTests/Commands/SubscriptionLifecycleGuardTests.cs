using FluentAssertions;
using GameGuild.Commerce.Payments;

using Xunit;

namespace GameGuild.Commerce.Subscriptions.UnitTests.Commands;

/// <summary>
///     The rules the buyer-facing lifecycle actions add on top of the state machine (issue #1429).
/// </summary>
public class SubscriptionLifecycleGuardTests
{
    [Fact]
    public void EnsureNotOverdue_ShouldRefuseAnOverdueSubscription_AndNameIt()
    {
        var subscription = CreateActiveSubscription();
        subscription.RecordPaymentFailure("card declined", DateTime.UtcNow);

        var act = () => SubscriptionLifecycleGuard.EnsureNotOverdue(subscription);

        act.Should().Throw<SubscriptionPaymentOverdueException>()
            .Which.SubscriptionId.Should().Be(subscription.Id);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void EnsureNotOverdue_ShouldLetAnActiveOrSuspendedSubscriptionThrough(bool suspended)
    {
        var subscription = CreateActiveSubscription();
        if (suspended) subscription.Suspend("policy hold");

        var act = () => SubscriptionLifecycleGuard.EnsureNotOverdue(subscription);

        act.Should().NotThrow();
    }

    [Theory]
    [InlineData(PaymentDunningReasons.RetryExhausted)]
    [InlineData(PaymentDunningReasons.RefundIssued)]
    public void EnsureResumable_ShouldRefuseASuspensionOverAPayment_AndNameTheSubscription(string reason)
    {
        var subscription = CreateActiveSubscription();
        subscription.Suspend(reason);

        var act = () => SubscriptionLifecycleGuard.EnsureResumable(subscription);

        act.Should().Throw<SubscriptionSuspendedForPaymentException>()
            .Which.SubscriptionId.Should().Be(subscription.Id);
    }

    [Theory]
    [InlineData("going on vacation")]
    [InlineData(null)]
    public void EnsureResumable_ShouldLetASuspensionThatIsNotOverAPaymentThrough(string? reason)
    {
        var subscription = CreateActiveSubscription();
        subscription.Suspend(reason);

        var act = () => SubscriptionLifecycleGuard.EnsureResumable(subscription);

        act.Should().NotThrow();
    }

    [Fact]
    public void EnsureResumable_ShouldRefuseAnOverdueSubscription()
    {
        var subscription = CreateActiveSubscription();
        subscription.RecordPaymentFailure("card declined", DateTime.UtcNow);

        var act = () => SubscriptionLifecycleGuard.EnsureResumable(subscription);

        act.Should().Throw<SubscriptionPaymentOverdueException>();
    }

    [Theory]
    [InlineData(SubscriptionStatus.PendingActivation)]
    [InlineData(SubscriptionStatus.Active)]
    [InlineData(SubscriptionStatus.Trialing)]
    [InlineData(SubscriptionStatus.Cancelled)]
    [InlineData(SubscriptionStatus.Expired)]
    public void EnsureResumable_ShouldRefuseAStateThatWasNeverSuspended(SubscriptionStatus status)
    {
        // Nothing reaches Expired from the entity's own methods, so the status is set directly.
        var subscription = CreateSubscriptionIn(status);

        var act = () => SubscriptionLifecycleGuard.EnsureResumable(subscription);

        act.Should().Throw<InvalidStateTransitionException>()
            .WithMessage($"*{status}*");
    }

    private static Subscription CreateActiveSubscription()
    {
        var subscription = CreateSubscriptionIn(SubscriptionStatus.PendingActivation);
        subscription.Activate();
        return subscription;
    }

    private static Subscription CreateSubscriptionIn(SubscriptionStatus status)
    {
        var subscription = new Subscription(
            tenantId: Guid.NewGuid(),
            planId: Guid.NewGuid(),
            createdByUserId: Guid.NewGuid(),
            billingCycle: BillingCycle.Monthly,
            amount: new Money(29.99m, "USD"),
            startDate: DateTime.UtcNow,
            trialEndDate: null);

        typeof(Subscription).GetProperty(nameof(Subscription.Status))!.SetValue(subscription, status);
        return subscription;
    }
}
