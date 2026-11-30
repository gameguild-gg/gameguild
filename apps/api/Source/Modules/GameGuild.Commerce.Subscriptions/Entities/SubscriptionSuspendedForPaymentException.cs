namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Thrown when resume or reactivate is asked for a subscription that is suspended over a
///     failed or refunded payment (issue #1429). That suspension is lifted only by a successful
///     recovery payment (<see cref="GameGuild.Commerce.Payments.IPaymentDunningLifecycleService"/>),
///     never by the subscription's own reactivation. Mapped to a 422 ProblemDetails by the
///     shared exception middleware, like every other refused transition.
/// </summary>
public sealed class SubscriptionSuspendedForPaymentException : GameGuild.DomainException
{
    /// <summary>The subscription that may not be reactivated.</summary>
    public Guid SubscriptionId { get; }

    public SubscriptionSuspendedForPaymentException(Guid subscriptionId)
        : base($"Subscription {subscriptionId} is suspended over a payment and is reactivated only by a successful recovery payment.")
    {
        SubscriptionId = subscriptionId;
    }
}
