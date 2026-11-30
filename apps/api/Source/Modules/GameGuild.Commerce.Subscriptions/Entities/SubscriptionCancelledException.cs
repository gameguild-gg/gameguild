namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Thrown when automatic renewal is changed, or a reactivation is asked, for a cancelled
///     subscription (issue #1429). A cancelled subscription is terminal: nothing about it is
///     renewed and it cannot be reactivated. Mapped to a 422 ProblemDetails by the shared
///     exception middleware; as an invalid operation the renewal change used to surface as a 500.
/// </summary>
public sealed class SubscriptionCancelledException : GameGuild.DomainException
{
    /// <summary>The cancelled subscription.</summary>
    public Guid SubscriptionId { get; }

    public SubscriptionCancelledException(Guid subscriptionId)
        : base($"Subscription {subscriptionId} is cancelled, which is terminal: it can be neither changed nor reactivated.")
    {
        SubscriptionId = subscriptionId;
    }
}
