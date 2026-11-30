using FluentAssertions;
using GameGuild.Commerce.Payments;

using Xunit;

namespace GameGuild.Commerce.Subscriptions.UnitTests.Entities;

/// <summary>
///     The suspension reason read from the subscription's metadata, which tells a payment
///     suspension apart from one the buyer or the staff asked for (issue #1429).
/// </summary>
public class SubscriptionSuspensionReasonTests
{
    [Fact]
    public void SuspensionReason_ShouldBeNull_WhenNoSuspensionWasRecorded()
    {
        CreateActiveSubscription().SuspensionReason.Should().BeNull();
    }

    [Fact]
    public void SuspensionReason_ShouldBeTheReasonOfTheSuspension_AndGoWhenReactivated()
    {
        var subscription = CreateActiveSubscription();

        subscription.Suspend("going on vacation");

        subscription.SuspensionReason.Should().Be("going on vacation");
        subscription.Reactivate();
        subscription.SuspensionReason.Should().BeNull();
    }

    [Fact]
    public void SuspensionReason_ShouldReadWhatThePaymentRecoveryRecords()
    {
        var subscription = CreateActiveSubscription();

        subscription.Suspend(PaymentDunningReasons.RetryExhausted);

        subscription.SuspensionReason.Should().Be(PaymentDunningReasons.RetryExhausted);
    }

    [Theory]
    [InlineData("not json")]
    [InlineData("""{"other":"value"}""")]
    [InlineData("""{"suspensionReason":42}""")]
    public void SuspensionReason_ShouldBeNull_ForMetadataThatCarriesNoReason(string metadata)
    {
        var subscription = CreateActiveSubscription();

        subscription.UpdateMetadata(metadata);

        subscription.SuspensionReason.Should().BeNull();
    }

    [Fact]
    public void SuspensionReason_ShouldKeepTheReasonWhenOtherMetadataIsAdded()
    {
        var subscription = CreateActiveSubscription();
        subscription.Suspend("policy hold");

        subscription.UpdateMetadata("""{"suspensionReason":"policy hold","note":"reviewed"}""");

        subscription.SuspensionReason.Should().Be("policy hold");
    }

    [Fact]
    public void SetAutoRenew_ShouldRefuseACancelledSubscriptionAsADomainRule_AndNameIt()
    {
        var subscription = CreateActiveSubscription();
        subscription.Cancel(CancellationReason.UserRequested);

        var act = () => subscription.SetAutoRenew(true);

        act.Should().Throw<SubscriptionCancelledException>()
            .Which.SubscriptionId.Should().Be(subscription.Id);
        act.Should().Throw<DomainException>();
    }

    private static Subscription CreateActiveSubscription()
    {
        var subscription = new Subscription(
            tenantId: Guid.NewGuid(),
            planId: Guid.NewGuid(),
            createdByUserId: Guid.NewGuid(),
            billingCycle: BillingCycle.Monthly,
            amount: new Money(29.99m, "USD"),
            startDate: DateTime.UtcNow,
            trialEndDate: null);
        subscription.Activate();
        return subscription;
    }
}
