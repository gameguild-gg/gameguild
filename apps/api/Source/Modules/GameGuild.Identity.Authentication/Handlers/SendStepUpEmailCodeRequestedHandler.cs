using System.Text.Json;
using GameGuild.CQRS;
using GameGuild.Notifications;
using GameGuild.Notifications.Services;
using Microsoft.Extensions.Logging;
using NotificationPriority = GameGuild.Notifications.NotificationPriority;

namespace GameGuild.Identity.Authentication;

/// <summary>
///     Handles step-up email-code delivery (#1380) by recording a durable email
///     notification row; the notification sweep delivers it through the configured
///     email provider. Same shape as <see cref="SendEmailMfaCodeRequestedHandler"/>.
/// </summary>
public sealed class SendStepUpEmailCodeRequestedHandler(
    ILogger<SendStepUpEmailCodeRequestedHandler> logger,
    INotificationService notificationService) : INotificationHandler<StepUpEmailCodeRequestedNotification>
{
    public async Task Handle(StepUpEmailCodeRequestedNotification notification, CancellationToken cancellationToken)
    {
        try
        {
            // The email itself is composed at delivery by the EmailCode renderer, from
            // this metadata: the purpose selects the step-up wording, and the absolute
            // expiry is stated in the email instead of the sign-in code's ten minutes.
            var metadata = JsonSerializer.Serialize(new
            {
                code = notification.Code,
                email = notification.Email,
                purpose = "step-up",
                expiresAt = notification.ExpiresAt
            });

            var result = await notificationService.SendAsync(
                notification.UserId,
                NotificationType.EmailCode,
                "Your GameGuild verification code",
                $"Your GameGuild verification code is {notification.Code}. It expires in 10 minutes. " +
                "You asked to confirm a sensitive change; never share this code.",
                NotificationChannel.Email,
                tenantId: null,
                priority: NotificationPriority.High,
                metadata: metadata,
                // The dispatch sweep sends to the address named on the row, and falls back
                // to the account's sign-in address when none is. This code is promised to the
                // enrolled address, which is not always that one.
                recipientEmail: notification.Email,
                cancellationToken: cancellationToken).ConfigureAwait(false);

            if (result is null || result.IsFailure)
            {
                throw new InvalidOperationException("Authentication notification was not durably queued.");
            }

            logger.LogInformation("Step-up email code queued for user {UserId}",
                LogRedaction.RedactId(notification.UserId, "uid"));
        }
        catch (Exception ex)
        {
            logger.LogError("Error queueing step-up email code for user {UserId}: {ErrorType}",
                LogRedaction.RedactId(notification.UserId, "uid"), ex.GetType().FullName);
            throw; // Queue persistence failed; do not acknowledge a lost notification.
        }
    }
}
