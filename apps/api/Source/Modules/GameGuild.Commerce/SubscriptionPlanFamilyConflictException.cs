namespace GameGuild.Commerce;

/// <summary>
///     Thrown when a tenant already holds an active (or trialing/past-due/suspended)
///     subscription in the same plan family (issue #1298 J3: one active subscription per
///     plan family per tenant).
/// </summary>
public sealed class SubscriptionPlanFamilyConflictException : GameGuild.DomainException
{
    public const string ErrorCode = "Subscriptions.PlanFamilyConflict";

    public Guid TenantId { get; }

    public Guid PlanId { get; }

    public string PlanFamilyKey { get; }

    public Guid ConflictingSubscriptionId { get; }

    public SubscriptionPlanFamilyConflictException(
        Guid tenantId,
        Guid planId,
        string planFamilyKey,
        Guid conflictingSubscriptionId)
        : base($"Tenant {tenantId} already holds an active subscription ({conflictingSubscriptionId}) in plan family '{planFamilyKey}'.")
    {
        TenantId = tenantId;
        PlanId = planId;
        PlanFamilyKey = planFamilyKey;
        ConflictingSubscriptionId = conflictingSubscriptionId;
    }
}
