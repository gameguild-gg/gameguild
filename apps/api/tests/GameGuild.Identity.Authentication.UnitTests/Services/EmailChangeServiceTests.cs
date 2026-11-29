using FluentAssertions;
using GameGuild.CQRS;
using GameGuild.Identity.Users;
using Microsoft.AspNetCore.Http;
using Moq;
using Xunit;

namespace GameGuild.Identity.Authentication.UnitTests.Services;

/// <summary>
///     Changing a signed-in account's email (#1380, part D.3): the password proof, the
///     address rules, who is told, and what a confirmation commits.
/// </summary>
public sealed class EmailChangeServiceTests
{
    private static readonly Guid UserId = Guid.Parse("d5000000-0000-0000-0000-000000000001");
    private static readonly DateTimeOffset Now = new(2026, 11, 28, 12, 0, 0, TimeSpan.Zero);
    private const string CurrentEmail = "owner@example.test";
    private const string CurrentPassword = "CurrentPass1!";
    private const string PasswordHash = "$2a$11$hash-of-the-current-password";
    private const string NewEmail = "new@example.test";
    private const string NewEmailMasked = "n***@example.test";

    private readonly Mock<IUserRepository> _users = new();
    private readonly Mock<IPasswordHasher> _hasher = new();
    private readonly Mock<IEmailChangeStore> _store = new();
    private readonly Mock<IPublisher> _publisher = new();
    private readonly List<string> _calls = [];

    private static User Account(string? passwordHash = PasswordHash) =>
        passwordHash is null
            ? User.Create(CurrentEmail, "Email change account")
            : User.CreateWithPassword(CurrentEmail, "Email change account", passwordHash);

    private EmailChangeService CreateSut(User account)
    {
        _users.Setup(repository => repository.GetByIdAsync(UserId, It.IsAny<CancellationToken>())).ReturnsAsync(account);
        _hasher.Setup(hasher => hasher.VerifyPassword(PasswordHash, It.IsAny<string>()))
            .Returns<string, string>((_, provided) => provided == CurrentPassword);
        _users.Setup(repository => repository.ExistsByEmailAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);
        _users.Setup(repository => repository.UpdateAsync(account, It.IsAny<CancellationToken>())).Returns(Task.CompletedTask);
        _users.Setup(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>())).Returns(Task.CompletedTask);
        return new EmailChangeService(_users.Object, _hasher.Object, _store.Object, new RecordingLock(_calls), _publisher.Object, new FixedClock(Now));
    }

    private Task<EmailChangeResponse> Request(EmailChangeService service, string newEmail, string password) =>
        service.RequestAsync(UserId, newEmail, password, CancellationToken.None);

    private Task<EmailChangeConfirmation> Confirm(EmailChangeService service, string code) =>
        service.ConfirmAsync(UserId, code, CancellationToken.None);

    private void QueueReturns(EmailChangeIssued? issued) =>
        _store.Setup(store => store.IssueAsync(
                UserId, It.IsAny<string>(), It.IsAny<string>(), It.IsAny<DateTimeOffset>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(issued);

    private List<EmailChangeCodeRequestedNotification> CaptureCodes()
    {
        var codes = new List<EmailChangeCodeRequestedNotification>();
        _publisher.Setup(publisher => publisher.Publish(
                It.IsAny<EmailChangeCodeRequestedNotification>(), It.IsAny<CancellationToken>()))
            .Callback((EmailChangeCodeRequestedNotification notification, CancellationToken _) => codes.Add(notification))
            .Returns(Task.CompletedTask);
        return codes;
    }

    private List<EmailChangeNoticeNotification> CaptureNotices()
    {
        var notices = new List<EmailChangeNoticeNotification>();
        _publisher.Setup(publisher => publisher.Publish(
                It.IsAny<EmailChangeNoticeNotification>(), It.IsAny<CancellationToken>()))
            .Callback((EmailChangeNoticeNotification notification, CancellationToken _) => notices.Add(notification))
            .Returns(Task.CompletedTask);
        return notices;
    }

    private static EmailChangeIssued Issued(bool isFirstRequest = true) => new("123456", NewEmail, Now.AddMinutes(10), isFirstRequest);

    [Fact]
    public async Task RequestAsync_SendsTheCodeToTheNewAddress_AndTheNoticeToTheOneBeingLeft()
    {
        var codes = CaptureCodes();
        var notices = CaptureNotices();
        QueueReturns(Issued());

        var response = await Request(CreateSut(Account()), "  New@Example.Test ", CurrentPassword);

        response.Should().Be(new EmailChangeResponse(NewEmailMasked, 600, 60));
        var code = codes.Should().ContainSingle().Subject;
        code.NewEmail.Should().Be(NewEmail, "addresses are stored in lower case");
        code.Code.Should().Be("123456");
        code.ExpiresAt.Should().Be(Now.AddMinutes(10));
        var notice = notices.Should().ContainSingle().Subject;
        notice.PreviousEmail.Should().Be(CurrentEmail);
        notice.NewEmailMasked.Should().Be(NewEmailMasked);
        notice.ExpiresAt.Should().Be(Now.AddMinutes(10));
        _store.Verify(store => store.IssueAsync(
            UserId, NewEmail, EmailChangePasswordStamp.Of(PasswordHash), Now, It.IsAny<CancellationToken>()), Times.Once);
        // Issuing is a check-then-set on the cache, so it runs under the account's lock.
        _calls.Should().Equal(["email-change lock " + UserId.ToString("N"), "release"]);
    }

    [Fact]
    public async Task RequestAsync_DoesNotTellTheOldAddressTwiceAboutAResend()
    {
        var codes = CaptureCodes();
        var notices = CaptureNotices();
        QueueReturns(Issued(isFirstRequest: false));

        await Request(CreateSut(Account()), NewEmail, CurrentPassword);

        codes.Should().ContainSingle();
        notices.Should().BeEmpty("that mailbox was already told about this address");
    }

    [Fact]
    public async Task RequestAsync_WithTheWrongPassword_IsRefusedBeforeAnythingIsSent()
    {
        var codes = CaptureCodes();
        var act = () => Request(CreateSut(Account()), NewEmail, "not-the-password");

        await act.Should().ThrowAsync<EmailChangeRejectedException>().WithMessage("*password is incorrect*");
        codes.Should().BeEmpty();
        _store.Verify(store => store.IssueAsync(
            It.IsAny<Guid>(), It.IsAny<string>(), It.IsAny<string>(), It.IsAny<DateTimeOffset>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task RequestAsync_ForAnAccountWithoutAPassword_IsRefused()
    {
        var act = () => Request(CreateSut(Account(passwordHash: null)), NewEmail, CurrentPassword);

        await act.Should().ThrowAsync<EmailChangeRejectedException>().WithMessage("*Set a password*");
    }

    [Fact]
    public async Task RequestAsync_ForTheAddressAlreadyInUse_IsRefusedAsAConflict()
    {
        QueueReturns(Issued());
        var sut = CreateSut(Account());
        _users.Setup(repository => repository.ExistsByEmailAsync(NewEmail, It.IsAny<CancellationToken>())).ReturnsAsync(true);

        var act = () => Request(sut, NewEmail, CurrentPassword);

        (await act.Should().ThrowAsync<EmailChangeRejectedException>()).Which.StatusCode.Should().Be(StatusCodes.Status409Conflict);
        _store.Verify(store => store.IssueAsync(
            It.IsAny<Guid>(), It.IsAny<string>(), It.IsAny<string>(), It.IsAny<DateTimeOffset>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task RequestAsync_ForTheCurrentAddress_IsRefusedHoweverItIsCased()
    {
        var act = () => Request(CreateSut(Account()), "  OWNER@Example.Test ", CurrentPassword);

        await act.Should().ThrowAsync<EmailChangeRejectedException>().WithMessage("*already your sign-in email*");
    }

    [Fact]
    public async Task RequestAsync_ForAMissingAccount_IsRefused()
    {
        var sut = CreateSut(Account());
        _users.Setup(repository => repository.GetByIdAsync(UserId, It.IsAny<CancellationToken>())).ReturnsAsync((User?)null);

        var act = () => Request(sut, NewEmail, CurrentPassword);

        await act.Should().ThrowAsync<EmailChangeRejectedException>().WithMessage("*could not be found*");
    }

    [Fact]
    public async Task RequestAsync_InsideTheResendWindow_IsThrottledAndSendsNothing()
    {
        var codes = CaptureCodes();
        QueueReturns(null);

        var act = () => Request(CreateSut(Account()), NewEmail, CurrentPassword);

        await act.Should().ThrowAsync<EmailChangeThrottledException>();
        codes.Should().BeEmpty();
    }

    [Fact]
    public async Task RequestAsync_WhenTheCodeCannotBeQueued_ForgetsTheRequestAndRethrows()
    {
        QueueReturns(Issued());
        _publisher.Setup(publisher => publisher.Publish(
                It.IsAny<EmailChangeCodeRequestedNotification>(), It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("queue is down"));

        var act = () => Request(CreateSut(Account()), NewEmail, CurrentPassword);

        await act.Should().ThrowAsync<InvalidOperationException>().WithMessage("queue is down");
        _store.Verify(store => store.RemoveAsync(UserId, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task ConfirmAsync_ReplacesTheAddress_AndCountsItAsVerified()
    {
        var account = Account();
        _store.Setup(store => store.ConfirmAsync(
                UserId, "123456", EmailChangePasswordStamp.Of(PasswordHash), Now, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new EmailChangeConfirmed(NewEmail));

        var confirmation = await Confirm(CreateSut(account), "123456");

        confirmation.Should().Be(new EmailChangeConfirmation(NewEmailMasked));
        account.Email.Should().Be(NewEmail);
        account.IsEmailVerified.Should().BeTrue("receiving the code is the proof of the new mailbox");
        _users.Verify(repository => repository.UpdateAsync(account, It.IsAny<CancellationToken>()), Times.Once);
        _users.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
        _calls.Should().Equal(["email-change lock " + UserId.ToString("N"), "release"]);
    }

    [Fact]
    public async Task ConfirmAsync_WithAWrongOrSpentCode_ChangesNothing()
    {
        var account = Account();
        _store.Setup(store => store.ConfirmAsync(
                UserId, It.IsAny<string>(), It.IsAny<string>(), It.IsAny<DateTimeOffset>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((EmailChangeConfirmed?)null);

        var act = () => Confirm(CreateSut(account), "000000");

        await act.Should().ThrowAsync<EmailChangeRejectedException>().WithMessage("*wrong or has expired*");
        account.Email.Should().Be(CurrentEmail);
        _users.Verify(repository => repository.UpdateAsync(It.IsAny<User>(), It.IsAny<CancellationToken>()), Times.Never);
        _users.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task ConfirmAsync_WhenTheAddressWasTakenMeanwhile_IsRefusedAsAConflictAndChangesNothing()
    {
        var account = Account();
        var sut = CreateSut(account);
        _store.Setup(store => store.ConfirmAsync(
                UserId, It.IsAny<string>(), It.IsAny<string>(), It.IsAny<DateTimeOffset>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new EmailChangeConfirmed(NewEmail));
        _users.Setup(repository => repository.ExistsByEmailAsync(NewEmail, It.IsAny<CancellationToken>())).ReturnsAsync(true);

        var act = () => Confirm(sut, "123456");

        (await act.Should().ThrowAsync<EmailChangeRejectedException>()).Which.StatusCode.Should().Be(StatusCodes.Status409Conflict);
        account.Email.Should().Be(CurrentEmail);
        _users.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }

    private sealed class RecordingLock(List<string> calls) : IStepUpChallengeLock
    {
        public Task<T> RunWithEmailCodeLockAsync<T>(
            Guid challengeId,
            Func<CancellationToken, Task<T>> criticalSection,
            CancellationToken cancellationToken) =>
            HoldAsync("lock " + challengeId.ToString("N"), criticalSection, cancellationToken);

        public Task<T> RunWithEmailChangeLockAsync<T>(
            Guid userId,
            Func<CancellationToken, Task<T>> criticalSection,
            CancellationToken cancellationToken) =>
            HoldAsync("email-change lock " + userId.ToString("N"), criticalSection, cancellationToken);

        private async Task<T> HoldAsync<T>(string key, Func<CancellationToken, Task<T>> criticalSection, CancellationToken cancellationToken)
        {
            calls.Add(key);
            try
            {
                return await criticalSection(cancellationToken);
            }
            finally
            {
                calls.Add("release");
            }
        }
    }

    private sealed class FixedClock(DateTimeOffset now) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => now;
    }
}
