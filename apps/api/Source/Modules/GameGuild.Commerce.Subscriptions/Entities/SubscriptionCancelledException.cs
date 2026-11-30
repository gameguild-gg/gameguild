namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Thrown when automatic renewal is changed on a cancelled subscription (issue #1429).
///     A cancelled subscription is terminal and nothing about it is renewed, so the preference
///     has nothing to act on. Mapped to a 422 ProblemDetails by the shared exception middleware;
///     as an invalid operation it used to surface as a 500.
/// </summary>
public sealed class SubscriptionCancelledException : GameGuild.DomainException
{
    /// <summary>The cancelled subscription.</summary>
    public Guid SubscriptionId { get; }

    public SubscriptionCancelledException(Guid subscriptionId)
        : base($"Automatic renewal cannot be changed for cancelled subscription {subscriptionId}.")
    {
        SubscriptionId = subscriptionId;
    }
}
