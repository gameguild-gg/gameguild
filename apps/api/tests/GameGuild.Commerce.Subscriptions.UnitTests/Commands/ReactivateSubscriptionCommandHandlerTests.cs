using FluentAssertions;
using GameGuild.Commerce.Payments;

using Moq;
using Xunit;

namespace GameGuild.Commerce.Subscriptions.UnitTests.Commands;

/// <summary>
///     Reactivation is refused before anything else when the subscription is overdue or
///     suspended over a payment (issue #1429): no fraud signal is spent and the lifecycle is
///     not touched.
/// </summary>
public class ReactivateSubscriptionCommandHandlerTests
{
    private readonly Mock<IFraudDetectionService> _fraudDetectionService = new();
    private readonly Mock<ISubscriptionLifecycleService> _lifecycleService = new();
    private readonly Mock<ISubscriptionRepository> _repository = new();

    [Theory]
    [InlineData(PaymentDunningReasons.RetryExhausted, true)]
    [InlineData(PaymentDunningReasons.RefundIssued, true)]
    [InlineData(PaymentDunningReasons.RetryExhausted, false)]
    public async Task Handle_ShouldRefuseASuspensionOverAPayment_BeforeAnythingElse(string reason, bool withFraudGate)
    {
        var subscription = CreateActiveSubscription();
        subscription.Suspend(reason);
        Configure(subscription);
        var handler = CreateHandler(withFraudGate);

        var act = () => handler.Handle(new ReactivateSubscriptionCommand(subscription.Id), CancellationToken.None);

        await act.Should().ThrowAsync<SubscriptionSuspendedForPaymentException>();
        subscription.Status.Should().Be(SubscriptionStatus.Suspended);
        _lifecycleService.Verify(s => s.ReactivateAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
        _fraudDetectionService.VerifyNoOtherCalls();
    }

    [Fact]
    public async Task Handle_ShouldRefuseAnOverdueSubscription()
    {
        var subscription = CreateActiveSubscription();
        subscription.RecordPaymentFailure("card declined", DateTime.UtcNow);
        Configure(subscription);
        var handler = CreateHandler(withFraudGate: false);

        var act = () => handler.Handle(new ReactivateSubscriptionCommand(subscription.Id), CancellationToken.None);

        await act.Should().ThrowAsync<SubscriptionPaymentOverdueException>();
        _lifecycleService.Verify(s => s.ReactivateAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Theory]
    [InlineData("policy hold")]
    [InlineData(null)]
    public async Task Handle_ShouldReactivateASuspensionThatIsNotOverAPayment(string? reason)
    {
        var subscription = CreateActiveSubscription();
        subscription.Suspend(reason);
        Configure(subscription);
        var handler = CreateHandler(withFraudGate: false);

        await handler.Handle(new ReactivateSubscriptionCommand(subscription.Id), CancellationToken.None);

        _lifecycleService.Verify(s => s.ReactivateAsync(subscription.Id, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task Handle_ShouldRefuseASubscriptionThatWasNeverSuspended()
    {
        var subscription = CreateActiveSubscription();
        Configure(subscription);
        var handler = CreateHandler(withFraudGate: false);

        var act = () => handler.Handle(new ReactivateSubscriptionCommand(subscription.Id), CancellationToken.None);

        await act.Should().ThrowAsync<InvalidStateTransitionException>();
        _lifecycleService.Verify(s => s.ReactivateAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task Handle_ShouldThrow_WhenSubscriptionNotFound()
    {
        var subscriptionId = Guid.NewGuid();
        _repository
            .Setup(r => r.GetByIdAsync(subscriptionId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Subscription?)null);
        var handler = CreateHandler(withFraudGate: false);

        var act = () => handler.Handle(new ReactivateSubscriptionCommand(subscriptionId), CancellationToken.None);

        await act.Should().ThrowAsync<GameGuild.EntityNotFoundException>();
        _lifecycleService.Verify(s => s.ReactivateAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    private ReactivateSubscriptionCommandHandler CreateHandler(bool withFraudGate) =>
        new(_lifecycleService.Object, _repository.Object, null, withFraudGate ? _fraudDetectionService.Object : null, null);

    private void Configure(Subscription subscription) =>
        _repository
            .Setup(r => r.GetByIdAsync(subscription.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(subscription);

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
