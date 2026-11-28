using FluentAssertions;
using GameGuild.CQRS;
using GameGuild.Identity.Context.Actors;
using GameGuild.Identity.Authentication.UnitTests.StepUp;
using Moq;
using Xunit;
using static GameGuild.Identity.Authentication.UnitTests.Services.StepUpReceiptServiceTestHarness;

namespace GameGuild.Identity.Authentication.UnitTests.Services;

/// <summary>
///     #1380: the email step-up factor's send side — a one-time code, bound to
///     one challenge, queued to the account's enrolled email-MFA address.
/// </summary>
public sealed class StepUpEmailCodeServiceTests
{
    private const string EnrolledAddress = "alice@example.com";

    private readonly Mock<IUserMfaConfigurationRepository> _mfaConfigurations = new();
    private readonly Mock<IPublisher> _publisher = new();
    private readonly RecordingStepUpChallengeStore _store = new();
    private readonly DictionaryDistributedCache _cache = new();

    private static ActorContextAccessor SignedIn()
    {
        var accessor = new ActorContextAccessor();
        accessor.SetActorContext(ActorContextBuilder.ForUser(Guid.NewGuid())
            .WithTenantId(Guid.NewGuid())
            .WithAttribute("session_id", Guid.NewGuid().ToString())
            .Build());
        return accessor;
    }

    private StepUpEmailCodeService CreateSut(ActorContextAccessor? accessor = null, DateTimeOffset? now = null) =>
        new(
            accessor ?? SignedIn(),
            _store,
            new DistributedStepUpEmailCodeStore(_cache),
            _mfaConfigurations.Object,
            _publisher.Object,
            new FixedClock(now ?? Now));

    private async Task<Guid> CreateChallengeAsync(ActorContextAccessor accessor) =>
        (await CreateService(accessor, _store).CreateChallengeAsync(Binding)).ChallengeId;

    private void Enrolled(UserMfaConfiguration? configuration) =>
        _mfaConfigurations
            .Setup(repository => repository.GetByUserIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(configuration);

    [Fact]
    public async Task SendAsync_RequiresASignedInSession()
    {
        var accessor = new ActorContextAccessor();
        accessor.SetActorContext(ActorContextBuilder.ForUser(Guid.NewGuid()).WithTenantId(Guid.NewGuid()).Build());

        var act = () => CreateSut(accessor).SendAsync(Guid.NewGuid());

        await act.Should().ThrowAsync<StepUpContextUnavailableException>();
        _publisher.Verify(publisher => publisher.Publish(
            It.IsAny<StepUpEmailCodeRequestedNotification>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task SendAsync_ForAnUnknownChallenge_IsUnavailable()
    {
        var act = () => CreateSut().SendAsync(Guid.NewGuid());

        await act.Should().ThrowAsync<StepUpChallengeUnavailableException>();
        _cache.Count.Should().Be(0, "no challenge, no code");
    }

    [Fact]
    public async Task SendAsync_ForTheEmptyChallengeId_IsUnavailable()
    {
        var act = () => CreateSut().SendAsync(Guid.Empty);

        await act.Should().ThrowAsync<StepUpChallengeUnavailableException>();
        _mfaConfigurations.Verify(repository => repository.GetByUserIdAsync(
            It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never, "the account is not read before the challenge is");
    }

    [Fact]
    public async Task SendAsync_ForAnExpiredChallenge_IsUnavailable()
    {
        var accessor = SignedIn();
        var challengeId = await CreateChallengeAsync(accessor);

        var act = () => CreateSut(accessor, Now.AddMinutes(6)).SendAsync(challengeId);

        await act.Should().ThrowAsync<StepUpChallengeUnavailableException>();
    }

    [Fact]
    public async Task SendAsync_ForAnotherSessionsChallenge_IsUnavailable()
    {
        var challengeId = await CreateChallengeAsync(SignedIn());

        var act = () => CreateSut().SendAsync(challengeId);

        await act.Should().ThrowAsync<StepUpChallengeUnavailableException>(
            "a challenge is bound to the session that created it");
    }

    [Theory]
    [InlineData("none")]
    [InlineData("disabled")]
    [InlineData("no address")]
    public async Task SendAsync_WithoutAnEnrolledEmailFactor_IsUnavailableAndSendsNothing(string account)
    {
        var accessor = SignedIn();
        var challengeId = await CreateChallengeAsync(accessor);
        Enrolled(account switch
        {
            "none" => null,
            "disabled" => new UserMfaConfiguration { IsEnabled = false, EmailMfaAddress = EnrolledAddress },
            _ => new UserMfaConfiguration { IsEnabled = true, EmailMfaAddress = null }
        });

        var act = () => CreateSut(accessor).SendAsync(challengeId);

        await act.Should().ThrowAsync<StepUpVerificationFailedException>().WithMessage("*not enrolled*");
        _publisher.Verify(publisher => publisher.Publish(
            It.IsAny<StepUpEmailCodeRequestedNotification>(), It.IsAny<CancellationToken>()), Times.Never);
        _cache.Count.Should().Be(0, "nothing is issued for an account without the factor");
    }

    [Fact]
    public async Task SendAsync_QueuesAOneTimeCodeToTheEnrolledAddressAndMasksIt()
    {
        var accessor = SignedIn();
        var challengeId = await CreateChallengeAsync(accessor);
        Enrolled(new UserMfaConfiguration { IsEnabled = true, EmailMfaAddress = EnrolledAddress });
        StepUpEmailCodeRequestedNotification? queued = null;
        _publisher.Setup(publisher => publisher.Publish(
                It.IsAny<StepUpEmailCodeRequestedNotification>(), It.IsAny<CancellationToken>()))
            .Callback((StepUpEmailCodeRequestedNotification notification, CancellationToken _) => queued = notification)
            .Returns(Task.CompletedTask);

        var response = await CreateSut(accessor).SendAsync(challengeId);

        queued.Should().NotBeNull();
        queued!.Email.Should().Be(EnrolledAddress, "the code goes to the enrolled, verified address");
        queued.Code.Should().MatchRegex("^[0-9]{6}$");
        queued.ExpiresAt.Should().Be(Now.AddMinutes(10), "the email states when the code stops being live");
        queued.ExpiresAt.Offset.Should().Be(TimeSpan.Zero, "an absolute UTC time, which the renderer requires");
        response.Should().Be(new StepUpEmailCodeResponse("a***@example.com", 600));
        _cache.Entry(challengeId).Should().NotContain(queued.Code, "the store keeps only the digest");
        _cache.Contains("throttle").Should().BeTrue("a resend window opens with the code");
    }

    [Fact]
    public async Task SendAsync_InsideTheResendWindow_IsThrottledAndSendsNothingMore()
    {
        var accessor = SignedIn();
        var challengeId = await CreateChallengeAsync(accessor);
        Enrolled(new UserMfaConfiguration { IsEnabled = true, EmailMfaAddress = EnrolledAddress });
        var sut = CreateSut(accessor);
        await sut.SendAsync(challengeId);

        var act = () => CreateSut(accessor, Now.AddSeconds(30)).SendAsync(challengeId);

        await act.Should().ThrowAsync<StepUpEmailCodeThrottledException>();
        _publisher.Verify(publisher => publisher.Publish(
            It.IsAny<StepUpEmailCodeRequestedNotification>(), It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task SendAsync_WhenDeliveryCannotBeQueued_ForgetsTheCodeAndRethrows()
    {
        var accessor = SignedIn();
        var challengeId = await CreateChallengeAsync(accessor);
        Enrolled(new UserMfaConfiguration { IsEnabled = true, EmailMfaAddress = EnrolledAddress });
        StepUpEmailCodeRequestedNotification? queued = null;
        _publisher.Setup(publisher => publisher.Publish(
                It.IsAny<StepUpEmailCodeRequestedNotification>(), It.IsAny<CancellationToken>()))
            .Callback((StepUpEmailCodeRequestedNotification notification, CancellationToken _) => queued = notification)
            .ThrowsAsync(new InvalidOperationException("queue is down"));
        var store = new DistributedStepUpEmailCodeStore(_cache);

        var act = () => CreateSut(accessor).SendAsync(challengeId);

        await act.Should().ThrowAsync<InvalidOperationException>().WithMessage("queue is down");
        (await store.VerifyAndConsumeAsync(challengeId, queued!.Code, Now.AddSeconds(1)))
            .Should().BeFalse("a code the user never receives must not remain live");
        (await store.IssueAsync(challengeId, Now.AddSeconds(1))).Should().BeNull("but the resend window stays");
    }

    private sealed class FixedClock(DateTimeOffset now) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => now;
    }
}
