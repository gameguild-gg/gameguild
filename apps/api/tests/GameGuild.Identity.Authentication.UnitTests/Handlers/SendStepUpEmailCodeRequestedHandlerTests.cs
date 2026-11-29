using System.Text.Json;
using FluentAssertions;
using GameGuild.Notifications;
using GameGuild.Notifications.Services;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using NotificationPriority = GameGuild.Notifications.NotificationPriority;
using Xunit;

namespace GameGuild.Identity.Authentication.UnitTests.Handlers;

/// <summary>
///     #1380: the step-up email code is delivered as a durable notification row,
///     the same way the email-MFA code is.
/// </summary>
public sealed class SendStepUpEmailCodeRequestedHandlerTests
{
    private static readonly Guid UserId = Guid.Parse("c9000000-0000-0000-0000-000000000001");

    [Fact]
    public async Task Handle_QueuesAHighPriorityEmailCodeToTheEnrolledAddress()
    {
        var service = NotificationQueueStub.Success();
        var handler = new SendStepUpEmailCodeRequestedHandler(
            NullLogger<SendStepUpEmailCodeRequestedHandler>.Instance, service.Object);

        await handler.Handle(new StepUpEmailCodeRequestedNotification
        {
            UserId = UserId,
            Email = "alice@example.com",
            Code = "123456",
            ExpiresAt = new DateTimeOffset(2026, 11, 28, 12, 10, 0, TimeSpan.Zero)
        }, CancellationToken.None);

        service.Verify(s => s.SendAsync(
            UserId,
            NotificationType.EmailCode,
            "Your GameGuild verification code",
            "Your GameGuild verification code is 123456. It expires in 10 minutes. " +
            "You asked to confirm a sensitive change; never share this code.",
            NotificationChannel.Email,
            null,
            null,
            NotificationPriority.High,
            null,
            null,
            It.Is<string?>(metadata => DescribesStepUpCode(metadata, "123456")),
            // The dispatcher sends to the row's recipient, and falls back to the account's
            // sign-in address when the row names none. The code is promised to the enrolled
            // address, which is not always that one, so the row must name it.
            "alice@example.com",
            It.IsAny<CancellationToken>()),
            Times.Once);
    }

    // The renderer composes the email from this metadata: the code, its verified
    // destination, the purpose that selects the step-up wording and the absolute expiry.
    private static bool DescribesStepUpCode(string? metadata, string code)
    {
        if (metadata is null)
        {
            return false;
        }

        using var document = JsonDocument.Parse(metadata);
        var root = document.RootElement;
        return root.GetProperty("code").GetString() == code &&
               root.GetProperty("email").GetString() == "alice@example.com" &&
               root.GetProperty("purpose").GetString() == "step-up" &&
               root.GetProperty("expiresAt").GetDateTimeOffset() == new DateTimeOffset(2026, 11, 28, 12, 10, 0, TimeSpan.Zero);
    }

    [Fact]
    public async Task Handle_WhenTheQueueRejectsTheRow_ThrowsInsteadOfAcknowledgingALostCode()
    {
        var service = new Mock<INotificationService>();
        service.Setup(queue => queue.SendAsync(
                It.IsAny<Guid?>(), It.IsAny<NotificationType>(), It.IsAny<string>(), It.IsAny<string>(),
                It.IsAny<NotificationChannel>(), It.IsAny<Guid?>(), It.IsAny<string?>(), It.IsAny<NotificationPriority>(),
                It.IsAny<Guid?>(), It.IsAny<string?>(), It.IsAny<string?>(), It.IsAny<string?>(),
                It.IsAny<CancellationToken>()))
            .Returns(Task.FromResult(Result.Failure<Notification>(Error.Failure("Synthetic.QueueFailure", "Synthetic failure"))));
        var handler = new SendStepUpEmailCodeRequestedHandler(
            NullLogger<SendStepUpEmailCodeRequestedHandler>.Instance, service.Object);

        var act = () => handler.Handle(new StepUpEmailCodeRequestedNotification
        {
            UserId = UserId,
            Email = "alice@example.com",
            Code = "123456",
            ExpiresAt = new DateTimeOffset(2026, 11, 28, 12, 10, 0, TimeSpan.Zero)
        }, CancellationToken.None);

        await act.Should().ThrowAsync<InvalidOperationException>().WithMessage("*not durably queued*");
    }

    [Fact]
    public async Task Handle_WithNoAddressToSendTo_QueuesNothingAndThrows()
    {
        // A row that names no recipient would be sent to the account's sign-in address
        // instead. It is refused rather than queued.
        var service = NotificationQueueStub.Success();
        var handler = new SendStepUpEmailCodeRequestedHandler(
            NullLogger<SendStepUpEmailCodeRequestedHandler>.Instance, service.Object);

        var act = () => handler.Handle(new StepUpEmailCodeRequestedNotification
        {
            UserId = UserId,
            Email = " ",
            Code = "123456",
            ExpiresAt = new DateTimeOffset(2026, 11, 28, 12, 10, 0, TimeSpan.Zero)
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
