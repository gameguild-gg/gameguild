using System.Text.Json;
using GameGuild.CQRS;
using GameGuild.Notifications;
using GameGuild.Notifications.Services;
using Microsoft.Extensions.Logging;
using NotificationPriority = GameGuild.Notifications.NotificationPriority;

namespace GameGuild.Identity.Authentication;

/// <summary>
///     Records the code that confirms a sign-in email change (#1380, part D.3) as a
///     durable notification row, addressed to the address being adopted. The email is
///     composed at delivery by the code renderer from the purpose in the metadata.
/// </summary>
public sealed class EmailChangeCodeRequestedHandler(
    ILogger<EmailChangeCodeRequestedHandler> logger,
    INotificationService notificationService) : INotificationHandler<EmailChangeCodeRequestedNotification>
{
    public async Task Handle(EmailChangeCodeRequestedNotification notification, CancellationToken cancellationToken)
    {
        var metadata = JsonSerializer.Serialize(new
        {
            code = notification.Code,
            email = notification.NewEmail,
            purpose = "email-change",
            expiresAt = notification.ExpiresAt
        });

        var result = await notificationService.SendAsync(
            notification.UserId,
            NotificationType.EmailCode,
            "Confirm your new sign-in email",
            $"Your confirmation code is {notification.Code}. It expires in 10 minutes. " +
            "You asked to change the sign-in email of your GameGuild account; never share this code.",
            NotificationChannel.Email,
            tenantId: null,
            priority: NotificationPriority.High,
            metadata: metadata,
            recipientEmail: EmailCodeDestination.Of(notification.NewEmail),
            cancellationToken: cancellationToken).ConfigureAwait(false);

        if (result is null || result.IsFailure)
        {
            throw new InvalidOperationException("Authentication notification was not durably queued.");
        }

        logger.LogInformation("Email change code queued for user {UserId}",
            LogRedaction.RedactId(notification.UserId, "uid"));
    }
}

/// <summary>
///     Records the notice of a sign-in email change (#1380, part D.3) as a durable
///     notification row, addressed to the address being left behind. It carries no
///     code: it tells whoever reads that mailbox how to stop the change.
/// </summary>
public sealed class EmailChangeNoticeHandler(
    ILogger<EmailChangeNoticeHandler> logger,
    INotificationService notificationService) : INotificationHandler<EmailChangeNoticeNotification>
{
    public async Task Handle(EmailChangeNoticeNotification notification, CancellationToken cancellationToken)
    {
        var metadata = JsonSerializer.Serialize(new
        {
            notice = "email-change",
            ownerEmail = notification.PreviousEmail,
            newEmailMasked = notification.NewEmailMasked,
            expiresAt = notification.ExpiresAt
        });

        var result = await notificationService.SendAsync(
            notification.UserId,
            NotificationType.AccountRecoveryOwnerNotice,
            "Your sign-in email is being changed",
            "A request was made to change the sign-in email of your GameGuild account. " +
            "Nothing changes until the request is confirmed.",
            NotificationChannel.Email,
            tenantId: null,
            priority: NotificationPriority.High,
            metadata: metadata,
            recipientEmail: notification.PreviousEmail,
            cancellationToken: cancellationToken).ConfigureAwait(false);

        if (result is null || result.IsFailure)
        {
            throw new InvalidOperationException("Authentication notification was not durably queued.");
        }

        logger.LogInformation("Email change notice queued for user {UserId}",
            LogRedaction.RedactId(notification.UserId, "uid"));
    }
}
