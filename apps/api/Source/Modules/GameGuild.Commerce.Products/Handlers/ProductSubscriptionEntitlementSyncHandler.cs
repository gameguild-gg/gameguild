using GameGuild.Commerce.Subscriptions;
using GameGuild.CQRS;
using Microsoft.Extensions.Logging;

namespace GameGuild.Commerce.Products;

/// <summary>
/// Keeps marketplace <see cref="UserProduct" /> entitlements synchronized with authoritative
/// subscription lifecycle events (<see cref="SubscriptionActivatedEvent" />,
/// <see cref="TrialStartedEvent" />, <see cref="SubscriptionRenewedEvent" />,
/// <see cref="SubscriptionReactivatedEvent" />, <see cref="SubscriptionSuspendedEvent" />, and
/// <see cref="SubscriptionCancelledEvent" />) for marketplace subscription products (#1298 J3 Slice 2).
/// Platform plans (<see cref="SubscriptionPlan.ProductId" /> == null) are ignored cleanly.
/// </summary>
public sealed class ProductSubscriptionEntitlementSyncHandler(
    ISubscriptionRepository subscriptionRepository,
    ISubscriptionPlanRepository planRepository,
    IEntitlementService entitlementService,
    ILogger<ProductSubscriptionEntitlementSyncHandler> logger)
    : INotificationHandler<SubscriptionActivatedEvent>,
      INotificationHandler<TrialStartedEvent>,
      INotificationHandler<SubscriptionRenewedEvent>,
      INotificationHandler<SubscriptionReactivatedEvent>,
      INotificationHandler<SubscriptionSuspendedEvent>,
      INotificationHandler<SubscriptionCancelledEvent>
{
    public Task Handle(SubscriptionActivatedEvent notification, CancellationToken cancellationToken) =>
        SyncAsync(
            notification.SubscriptionId,
            EntitlementSubscriptionStatus.Active,
            overridePeriodEnd: null,
            reason: null,
            cancellationToken);

    public Task Handle(TrialStartedEvent notification, CancellationToken cancellationToken) =>
        SyncAsync(
            notification.SubscriptionId,
            EntitlementSubscriptionStatus.Trial,
            overridePeriodEnd: notification.TrialEndDate,
            reason: null,
            cancellationToken);

    public Task Handle(SubscriptionRenewedEvent notification, CancellationToken cancellationToken) =>
        SyncAsync(
            notification.SubscriptionId,
            EntitlementSubscriptionStatus.Active,
            overridePeriodEnd: null,
            reason: null,
            cancellationToken);

    public Task Handle(SubscriptionReactivatedEvent notification, CancellationToken cancellationToken) =>
        SyncAsync(
            notification.SubscriptionId,
            EntitlementSubscriptionStatus.Active,
            overridePeriodEnd: null,
            reason: null,
            cancellationToken);

    public Task Handle(SubscriptionSuspendedEvent notification, CancellationToken cancellationToken) =>
        SyncAsync(
            notification.SubscriptionId,
            EntitlementSubscriptionStatus.Suspended,
            overridePeriodEnd: null,
            reason: notification.Reason,
            cancellationToken);

    public Task Handle(SubscriptionCancelledEvent notification, CancellationToken cancellationToken) =>
        SyncAsync(
            notification.SubscriptionId,
            EntitlementSubscriptionStatus.Cancelled,
            overridePeriodEnd: null,
            reason: notification.Reason.ToString(),
            cancellationToken);

    private async Task SyncAsync(
        Guid subscriptionId,
        EntitlementSubscriptionStatus targetStatus,
        DateTime? overridePeriodEnd,
        string? reason,
        CancellationToken cancellationToken)
    {
        var subscription = await subscriptionRepository
            .GetByIdAsync(subscriptionId, cancellationToken)
            .ConfigureAwait(false);
        if (subscription is null)
        {
            logger.LogDebug(
                "Subscription {SubscriptionId} not found during marketplace entitlement sync for status {Status}",
                subscriptionId,
                targetStatus);
            return;
        }

        var plan = subscription.Plan
            ?? await planRepository.GetByIdAsync(subscription.PlanId, cancellationToken).ConfigureAwait(false);
        if (plan?.ProductId is not { } productId)
        {
            return;
        }

        // UserProduct.HasActiveAccess treats AccessEndDate as exclusive, so use NextBillingDate
        // (preserving explicit trial expiry for trials) to avoid cutting access 24h before renewal.
        var coverageEnd = overridePeriodEnd ?? subscription.NextBillingDate;
        var result = await entitlementService
            .SyncSubscriptionEntitlementAsync(
                subscription.CreatedByUserId,
                productId,
                subscription.Id,
                targetStatus,
                subscription.CurrentPeriodStart,
                coverageEnd,
                subscription.Amount.Amount,
                subscription.Amount.Currency,
                reason,
                cancellationToken)
            .ConfigureAwait(false);

        if (!result.Success)
        {
            // Fail closed on revocation statuses: a swallowed failure would leave the buyer
            // with access forever. Throwing routes through the outbox consumer's
            // failure inbox, which retries and eventually dead-letters (see OutboxDispatcher).
            // Grant failures stay warning-only: a later lifecycle event re-syncs the grant.
            if (targetStatus is EntitlementSubscriptionStatus.Suspended
                or EntitlementSubscriptionStatus.Cancelled)
            {
                throw new InvalidOperationException(
                    $"Marketplace entitlement sync failed for subscription {subscription.Id} product {productId} status {targetStatus}: "
                    + $"{result.ErrorMessage}. Entitlement revocation must be retried or corrected manually.");
            }

            logger.LogWarning(
                "Marketplace entitlement sync for subscription {SubscriptionId} product {ProductId} status {Status} did not succeed: {Error}",
                subscription.Id,
                productId,
                targetStatus,
                result.ErrorMessage);
        }
    }
}
