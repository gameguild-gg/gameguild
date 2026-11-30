using GameGuild.Commerce.Subscriptions;
using GameGuild.CQRS;
using GameGuild.Notifications;
using GameGuild.Notifications.Services;

namespace GameGuild.API.Integration;

/// <summary>
///     Cross-module event handler that sends a cancellation-confirmation email
///     when a subscription is cancelled.
/// </summary>
/// <remarks>
///     Resides in the API composition root to keep modules independent.
/// </remarks>
public sealed class SubscriptionCancelledEmailHandler(
    ISubscriptionRepository subscriptionRepository,
    INotificationService notificationService,
    IMonthlyStatementLinkBuilder statementLinkBuilder,
    ILogger<SubscriptionCancelledEmailHandler> logger
) : INotificationHandler<SubscriptionCancelledEvent>
{
    public async Task Handle(SubscriptionCancelledEvent notification, CancellationToken cancellationToken)
    {
        var subscription = await subscriptionRepository
            .GetByIdAsync(notification.SubscriptionId, cancellationToken)
            .ConfigureAwait(false);

        if (subscription is null)
        {
            logger.LogWarning(
                "Subscription {SubscriptionId} not found while sending cancellation email. Skipping.",
                notification.SubscriptionId);
            return;
        }

        var title = "Your subscription has been cancelled";
        // Cancelling is immediate and terminal (issue #1429): the features stop with the status
        // and a cancelled subscription cannot be reactivated, so the mail promises neither.
        var message =
            $"Your subscription was cancelled (reason: {notification.Reason}). " +
            "The plan's features have stopped and automatic renewal is off. " +
            "A cancelled subscription cannot be restored: to get the plan again, buy it again from the store.";

        var result = await notificationService.SendAsync(
            recipientId: subscription.CreatedByUserId,
            type: NotificationType.Billing,
            title: title,
            message: message,
            channel: NotificationChannel.Email,
            tenantId: notification.TenantId,
            actionUrl: statementLinkBuilder.GetBillingDashboardPath(),
            priority: NotificationPriority.Normal,
            referenceEntityId: notification.SubscriptionId,
            referenceEntityType: nameof(Subscription),
            cancellationToken: cancellationToken).ConfigureAwait(false);

        if (result.IsSuccess)
        {
            logger.LogInformation(
                "Cancellation email queued for subscription {SubscriptionId} (recipient {RecipientId})",
                notification.SubscriptionId, subscription.CreatedByUserId);
        }
        else
        {
            logger.LogWarning(
                "Failed to queue cancellation email for subscription {SubscriptionId}: {Error}",
                notification.SubscriptionId, result.Error?.Description);
        }
    }
}
