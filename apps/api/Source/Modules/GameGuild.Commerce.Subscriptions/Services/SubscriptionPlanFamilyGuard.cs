using GameGuild.Commerce;
using Microsoft.EntityFrameworkCore;

namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Default implementation of <see cref="ISubscriptionPlanFamilyGuard"/>.
///     Serializes concurrent checkouts for the same <c>(tenantId, familyKey)</c> on PostgreSQL
///     when a transaction is open, and rejects any second subscription in the same effective
///     plan family while an Active, Trialing, PastDue, or Suspended subscription exists.
/// </summary>
public sealed class SubscriptionPlanFamilyGuard(
    ISubscriptionRepository subscriptionRepository,
    ISubscriptionPlanRepository planRepository,
    IApplicationDbContext? dbContext = null) : ISubscriptionPlanFamilyGuard
{
    private static bool IsBlockingStatus(SubscriptionStatus status) =>
        status is SubscriptionStatus.Active
            or SubscriptionStatus.Trialing
            or SubscriptionStatus.PastDue
            or SubscriptionStatus.Suspended;

    public async Task EnsureNoConflictingFamilySubscriptionAsync(
        Guid tenantId,
        SubscriptionPlan targetPlan,
        Guid? excludingSubscriptionId = null,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(targetPlan);
        if (tenantId == Guid.Empty)
        {
            throw new ArgumentException("TenantId cannot be empty.", nameof(tenantId));
        }

        var targetFamilyKey = targetPlan.EffectiveFamilyKey();
        await TryAcquireAdvisoryLockAsync(tenantId, targetFamilyKey, cancellationToken).ConfigureAwait(false);

        var tenantSubscriptions = await subscriptionRepository
            .GetByTenantIdAsync(tenantId, cancellationToken)
            .ConfigureAwait(false);

        var blockingSubscriptions = tenantSubscriptions
            .Where(s => IsBlockingStatus(s.Status)
                        && (!excludingSubscriptionId.HasValue || s.Id != excludingSubscriptionId.Value))
            .ToList();

        if (blockingSubscriptions.Count == 0)
        {
            return;
        }

        // Fast path: identical plan ID always shares the same effective family key.
        var directMatch = blockingSubscriptions.FirstOrDefault(s => s.PlanId == targetPlan.Id);
        if (directMatch is not null)
        {
            throw new SubscriptionPlanFamilyConflictException(
                tenantId,
                targetPlan.Id,
                targetFamilyKey,
                directMatch.Id);
        }

        // When targetPlan has no explicit PlanFamily, its effective family is its own PlanId,
        // which was already checked above — no other plan can share an implicit plan-ID family.
        if (string.IsNullOrWhiteSpace(targetPlan.PlanFamily))
        {
            return;
        }

        var distinctPlanIds = blockingSubscriptions
            .Select(s => s.PlanId)
            .Distinct()
            .ToList();

        var familyByPlanId = new Dictionary<Guid, string>(distinctPlanIds.Count);
        foreach (var planId in distinctPlanIds)
        {
            var plan = await planRepository.GetByIdAsync(planId, cancellationToken).ConfigureAwait(false);
            if (plan is not null)
            {
                familyByPlanId[planId] = plan.EffectiveFamilyKey();
            }
        }

        var conflicting = blockingSubscriptions.FirstOrDefault(s =>
            familyByPlanId.TryGetValue(s.PlanId, out var existingFamily)
            && string.Equals(existingFamily, targetFamilyKey, StringComparison.Ordinal));

        if (conflicting is not null)
        {
            throw new SubscriptionPlanFamilyConflictException(
                tenantId,
                targetPlan.Id,
                targetFamilyKey,
                conflicting.Id);
        }
    }

    private async Task TryAcquireAdvisoryLockAsync(
        Guid tenantId,
        string familyKey,
        CancellationToken cancellationToken)
    {
        if (dbContext is not DbContext efContext
            || !efContext.Database.IsNpgsql()
            || efContext.Database.CurrentTransaction is null)
        {
            return;
        }

        var lockKey = $"sub-family:{tenantId:N}:{familyKey}";
        await efContext.Database
            .ExecuteSqlInterpolatedAsync(
                $"SELECT pg_advisory_xact_lock(hashtextextended({lockKey}, 0))",
                cancellationToken)
            .ConfigureAwait(false);
    }
}
