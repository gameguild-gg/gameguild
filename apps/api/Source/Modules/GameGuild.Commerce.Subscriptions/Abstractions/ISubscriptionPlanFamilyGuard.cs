namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Enforces the per-tenant plan-family exclusivity invariant (issue #1298 J3: at most one
///     active, trialing, past-due, or suspended subscription per plan family per tenant).
/// </summary>
public interface ISubscriptionPlanFamilyGuard
{
    /// <summary>
    ///     Throws <see cref="GameGuild.Commerce.SubscriptionPlanFamilyConflictException"/> when
    ///     <paramref name="tenantId"/> already holds a blocking subscription in the same effective
    ///     plan family as <paramref name="targetPlan"/>.
    /// </summary>
    Task EnsureNoConflictingFamilySubscriptionAsync(
        Guid tenantId,
        SubscriptionPlan targetPlan,
        Guid? excludingSubscriptionId = null,
        CancellationToken cancellationToken = default);
}
