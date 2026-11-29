using FluentAssertions;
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

    [Fact]
    public async Task Handle_WithNoAddressToSendTo_QueuesNothingAndThrows()
    {
        // A row that names no recipient would be sent to the account's sign-in address
        // instead. It is refused rather than queued.
        var service = NotificationQueueStub.Success();
        var handler = new SendEmailMfaCodeRequestedHandler(
            NullLogger<SendEmailMfaCodeRequestedHandler>.Instance, service.Object);

        var act = () => handler.Handle(new EmailMfaCodeRequestedNotification
        {
            UserId = UserId,
            Email = string.Empty,
            Code = "123456"
        }, CancellationToken.None);

        await act.Should().ThrowAsync<InvalidOperationException>().WithMessage("*without an email address*");
        service.Verify(queue => queue.SendAsync(
                It.IsAny<Guid?>(), It.IsAny<NotificationType>(), It.IsAny<string>(), It.IsAny<string>(),
                It.IsAny<NotificationChannel>(), It.IsAny<Guid?>(), It.IsAny<string?>(), It.IsAny<NotificationPriority>(),
                It.IsAny<Guid?>(), It.IsAny<string?>(), It.IsAny<string?>(), It.IsAny<string?>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }
}
