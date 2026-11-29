using GameGuild.Notifications;
using GameGuild.Notifications.Services;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Xunit;
using NotificationPriority = GameGuild.Notifications.NotificationPriority;

namespace GameGuild.Identity.Authentication.UnitTests.Handlers;

/// <summary>
///     The email-MFA code (#1152) is queued as a durable notification row, and the row
///     must name the address the code is for.
/// </summary>
public sealed class SendEmailMfaCodeRequestedHandlerTests
{
    private static readonly Guid UserId = Guid.Parse("c9000000-0000-0000-0000-000000000002");

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Handle_QueuesTheCodeAddressedToTheDestinationItWasIssuedFor(bool isEnrollment)
    {
        var service = NotificationQueueStub.Success();
        var handler = new SendEmailMfaCodeRequestedHandler(
            NullLogger<SendEmailMfaCodeRequestedHandler>.Instance, service.Object);

        await handler.Handle(new EmailMfaCodeRequestedNotification
        {
            UserId = UserId,
            Email = "enrolled@example.com",
            Code = "123456",
            IsEnrollment = isEnrollment
        }, CancellationToken.None);

        service.Verify(s => s.SendAsync(
            UserId,
            NotificationType.EmailCode,
            "Your GameGuild verification code",
            "Your GameGuild verification code is 123456. It expires in 10 minutes. Never share this code.",
            NotificationChannel.Email,
            null,
            null,
            NotificationPriority.High,
            null,
            null,
            It.IsAny<string?>(),
            // The dispatcher sends to the row's recipient, and falls back to the account's
            // sign-in address when the row names none. The service chose this destination,
            // which is not always that one, so the row must name it.
            "enrolled@example.com",
            It.IsAny<CancellationToken>()),
            Times.Once);
    }
}
