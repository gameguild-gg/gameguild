using FluentAssertions;
using GameGuild.Commerce.Payments;
using Xunit;

namespace GameGuild.Commerce.Subscriptions.UnitTests.Commands;

/// <summary>
///     The rules the buyer-facing lifecycle actions add on top of the state machine (issue #1429).
/// </summary>
public class SubscriptionLifecycleGuardTests
{
    [Theory]
    [InlineData("any reason")]
    [InlineData(null)]
    public void EnsureCanBeSuspended_ShouldRefuseAnOverdueSubscription_AndNameIt(string? reason)
    {
        var subscription = CreateActiveSubscription();
        subscription.RecordPaymentFailure("card declined", DateTime.UtcNow);

        var act = () => SubscriptionLifecycleGuard.EnsureCanBeSuspended(subscription, reason);

        act.Should().Throw<SubscriptionPaymentOverdueException>()
            .Which.SubscriptionId.Should().Be(subscription.Id);
    }

    [Theory]
    [InlineData(PaymentDunningReasons.RetryExhausted)]
    [InlineData(PaymentDunningReasons.RefundIssued)]
    public void EnsureCanBeSuspended_ShouldRefuseThePaymentRecoverysOwnReasons(string reason)
    {
        // A buyer who recorded one would be read back as suspended over a payment, and refused a resume.
        var subscription = CreateActiveSubscription();

        var act = () => SubscriptionLifecycleGuard.EnsureCanBeSuspended(subscription, reason);

        act.Should().Throw<ArgumentException>()
            .WithMessage("*reserved*")
            .And.ParamName.Should().Be("reason");
        subscription.Status.Should().Be(SubscriptionStatus.Active);
    }

    [Theory]
    [InlineData("going on vacation")]
    [InlineData("Payment failed")]
    [InlineData(null)]
    public void EnsureCanBeSuspended_ShouldLetAnyOtherReasonThrough(string? reason)
    {
        // Only the recovery's exact well-known reasons are reserved: free text that resembles them is not.
        var subscription = CreateActiveSubscription();

        var act = () => SubscriptionLifecycleGuard.EnsureCanBeSuspended(subscription, reason);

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

    [Fact]
    public void EnsureResumable_ShouldRefuseACancelledSubscription_ByItsOwnRule_AndNameIt()
    {
        var subscription = CreateActiveSubscription();
        subscription.Cancel(CancellationReason.UserRequested);

        var act = () => SubscriptionLifecycleGuard.EnsureResumable(subscription);

        act.Should().Throw<SubscriptionCancelledException>()
            .Which.SubscriptionId.Should().Be(subscription.Id);
    }

    [Theory]
    [InlineData(SubscriptionStatus.PendingActivation)]
    [InlineData(SubscriptionStatus.Active)]
    [InlineData(SubscriptionStatus.Trialing)]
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
