using System.Text.Json;
using FluentAssertions;
using GameGuild.Identity.Authentication;
using GameGuild.Notifications;
using GameGuild.Notifications.Services;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Xunit;
using NotificationPriority = GameGuild.Notifications.NotificationPriority;

namespace GameGuild.Identity.Authentication.UnitTests.Handlers;

/// <summary>
///     The two emails of a sign-in email change (#1380, part D.3): the code to the
///     address being adopted, the notice to the one being left behind. Each names its
///     recipient on the row, because the dispatch sweep falls back to the account's
///     current sign-in address when a row names none.
/// </summary>
public sealed class EmailChangeNotificationHandlersTests
{
    private static readonly Guid UserId = Guid.Parse("d6000000-0000-0000-0000-000000000001");
    private static readonly DateTimeOffset ExpiresAt = new(2026, 11, 28, 12, 10, 0, TimeSpan.Zero);

    [Fact]
    public async Task Code_IsQueuedToTheNewAddress_ForTheEmailChangePurpose()
    {
        var service = NotificationQueueStub.Success();

        await new EmailChangeCodeRequestedHandler(NullLogger<EmailChangeCodeRequestedHandler>.Instance, service.Object)
            .Handle(new EmailChangeCodeRequestedNotification
            {
                UserId = UserId, NewEmail = "new@example.com", Code = "123456", ExpiresAt = ExpiresAt
            }, CancellationToken.None);

        service.Verify(s => s.SendAsync(
            UserId,
            NotificationType.EmailCode,
            "Confirm your new sign-in email",
            "Your confirmation code is 123456. It expires in 10 minutes. " +
            "You asked to change the sign-in email of your GameGuild account; never share this code.",
            NotificationChannel.Email,
            null,
            null,
            NotificationPriority.High,
            null,
            null,
            It.Is<string?>(metadata => DescribesCode(metadata)),
            "new@example.com",
            It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task Notice_IsQueuedToTheAddressBeingLeft_ForTheEmailChangeNotice()
    {
        var service = NotificationQueueStub.Success();

        await new EmailChangeNoticeHandler(NullLogger<EmailChangeNoticeHandler>.Instance, service.Object)
            .Handle(new EmailChangeNoticeNotification
            {
                UserId = UserId,
                PreviousEmail = "owner@example.com",
                NewEmailMasked = "n***@example.com",
                ExpiresAt = ExpiresAt
            }, CancellationToken.None);

        service.Verify(s => s.SendAsync(
            UserId,
            NotificationType.AccountRecoveryOwnerNotice,
            "Your sign-in email is being changed",
            "A request was made to change the sign-in email of your GameGuild account. " +
            "Nothing changes until the request is confirmed.",
            NotificationChannel.Email,
            null,
            null,
            NotificationPriority.High,
            null,
            null,
            It.Is<string?>(metadata => DescribesNotice(metadata)),
            "owner@example.com",
            It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task Code_WithNoNewAddress_IsNotQueued()
    {
        var service = NotificationQueueStub.Success();

        var act = () => new EmailChangeCodeRequestedHandler(NullLogger<EmailChangeCodeRequestedHandler>.Instance, service.Object)
            .Handle(new EmailChangeCodeRequestedNotification
            {
                UserId = UserId, NewEmail = " ", Code = "123456", ExpiresAt = ExpiresAt
            }, CancellationToken.None);

        await act.Should().ThrowAsync<InvalidOperationException>().WithMessage("*without an email address*");
        service.Verify(queue => queue.SendAsync(
                It.IsAny<Guid?>(), It.IsAny<NotificationType>(), It.IsAny<string>(), It.IsAny<string>(),
                It.IsAny<NotificationChannel>(), It.IsAny<Guid?>(), It.IsAny<string?>(), It.IsAny<NotificationPriority>(),
                It.IsAny<Guid?>(), It.IsAny<string?>(), It.IsAny<string?>(), It.IsAny<string?>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task WhenTheQueueRejectsTheRow_TheHandlerThrowsInsteadOfLosingTheEmail(bool code)
    {
        var service = new Mock<INotificationService>();
        service.Setup(queue => queue.SendAsync(
                It.IsAny<Guid?>(), It.IsAny<NotificationType>(), It.IsAny<string>(), It.IsAny<string>(),
                It.IsAny<NotificationChannel>(), It.IsAny<Guid?>(), It.IsAny<string?>(), It.IsAny<NotificationPriority>(),
                It.IsAny<Guid?>(), It.IsAny<string?>(), It.IsAny<string?>(), It.IsAny<string?>(),
                It.IsAny<CancellationToken>()))
            .Returns(Task.FromResult(Result.Failure<Notification>(Error.Failure("Synthetic.QueueFailure", "Synthetic failure"))));

        Func<Task> act = code
            ? () => new EmailChangeCodeRequestedHandler(NullLogger<EmailChangeCodeRequestedHandler>.Instance, service.Object)
                .Handle(new EmailChangeCodeRequestedNotification
                {
                    UserId = UserId, NewEmail = "new@example.com", Code = "123456", ExpiresAt = ExpiresAt
                }, CancellationToken.None)
            : () => new EmailChangeNoticeHandler(NullLogger<EmailChangeNoticeHandler>.Instance, service.Object)
                .Handle(new EmailChangeNoticeNotification
                {
                    UserId = UserId, PreviousEmail = "owner@example.com", NewEmailMasked = "n***@example.com", ExpiresAt = ExpiresAt
                }, CancellationToken.None);

        await act.Should().ThrowAsync<InvalidOperationException>().WithMessage("*not durably queued*");
    }

    // The renderer composes the email from this metadata: the code, the address it
    // confirms, the purpose that selects the wording and the absolute expiry.
    private static bool DescribesCode(string? metadata)
    {
        if (metadata is null)
        {
            return false;
        }

        using var document = JsonDocument.Parse(metadata);
        var root = document.RootElement;
        return root.GetProperty("code").GetString() == "123456" &&
               root.GetProperty("email").GetString() == "new@example.com" &&
               root.GetProperty("purpose").GetString() == "email-change" &&
               root.GetProperty("expiresAt").GetDateTimeOffset() == ExpiresAt;
    }

    // The notice carries no code: the owner's address, the masked new one and when the
    // request lapses.
    private static bool DescribesNotice(string? metadata)
    {
        if (metadata is null)
        {
            return false;
        }

        using var document = JsonDocument.Parse(metadata);
        var root = document.RootElement;
        return root.GetProperty("notice").GetString() == "email-change" &&
               root.GetProperty("ownerEmail").GetString() == "owner@example.com" &&
               root.GetProperty("newEmailMasked").GetString() == "n***@example.com" &&
               root.GetProperty("expiresAt").GetDateTimeOffset() == ExpiresAt;
    }
}
