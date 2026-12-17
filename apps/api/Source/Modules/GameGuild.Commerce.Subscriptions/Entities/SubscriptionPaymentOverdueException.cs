namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Thrown when pause, suspend, resume or reactivate is asked for a subscription whose
///     payment is overdue (issue #1429). An overdue subscription that could be suspended would
///     then resume as Active with nothing paid, so it recovers only when the overdue invoice is
///     settled. Mapped to a 422 ProblemDetails by the shared exception middleware.
/// </summary>
public sealed class SubscriptionPaymentOverdueException : GameGuild.DomainException
{
    /// <summary>The overdue subscription.</summary>
    public Guid SubscriptionId { get; }

    public SubscriptionPaymentOverdueException(Guid subscriptionId)
        : base($"Subscription {subscriptionId} has an overdue payment: it can be neither paused, suspended nor reactivated until the invoice is settled.")
    {
        SubscriptionId = subscriptionId;
    }
}
