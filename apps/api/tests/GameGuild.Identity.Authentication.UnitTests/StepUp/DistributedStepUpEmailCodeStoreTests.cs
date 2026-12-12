using System.Security.Cryptography;
using System.Text;
using FluentAssertions;
using Xunit;

namespace GameGuild.Identity.Authentication.UnitTests.StepUp;

/// <summary>
///     #1380: the emailed step-up code store. Same mechanics as the email-MFA
///     service — six crypto-random digits, digest-only storage, constant-time
///     comparison, single use, five attempts, ten minutes, a sixty-second resend
///     window — keyed by the step-up challenge instead of the account.
/// </summary>
public sealed class DistributedStepUpEmailCodeStoreTests
{
    private static readonly DateTimeOffset Now = new(2026, 11, 28, 12, 0, 0, TimeSpan.Zero);

    private readonly DictionaryDistributedCache _cache = new();

    private static Guid Challenge(int number) => Guid.Parse($"c7000000-0000-0000-0000-{number:D12}");

    private DistributedStepUpEmailCodeStore CreateSut() => new(_cache);

    private static string OtherThan(string code) => code == "000000" ? "000001" : "000000";

    [Fact]
    public async Task IssueAsync_ReturnsASixDigitCodeAndStoresOnlyItsDigest()
    {
        var challenge = Challenge(1);
        var issued = await CreateSut().IssueAsync(challenge, Now);

        issued.Should().NotBeNull();
        issued!.Code.Should().MatchRegex("^[0-9]{6}$", "a step-up email code is six digits");
        issued.ExpiresAt.Should().Be(Now.Add(DistributedStepUpEmailCodeStore.CodeLifetime));

        var stored = _cache.Entry(challenge);
        stored.Should().NotContain(issued.Code, "the clear code is never stored");
        stored.Should().Contain(Convert.ToBase64String(SHA256.HashData(Encoding.UTF8.GetBytes(issued.Code))));
    }

    [Fact]
    public async Task IssueAsync_RefusesASecondCodeInsideTheResendWindow_AndIssuesOneAfterIt()
    {
        var challenge = Challenge(2);
        var sut = CreateSut();
        await sut.IssueAsync(challenge, Now);

        (await sut.IssueAsync(challenge, Now.AddSeconds(59))).Should().BeNull("a code was sent moments ago");

        var later = await sut.IssueAsync(challenge, Now.AddSeconds(61));
        later.Should().NotBeNull("the resend window is sixty seconds");
        later!.ExpiresAt.Should().Be(Now.AddSeconds(61).Add(DistributedStepUpEmailCodeStore.CodeLifetime));
    }

    [Fact]
    public async Task VerifyAndConsumeAsync_ConsumesTheRightCodeExactlyOnce()
    {
        var challenge = Challenge(3);
        var sut = CreateSut();
        var issued = (await sut.IssueAsync(challenge, Now))!;

        (await sut.VerifyAndConsumeAsync(challenge, issued.Code, Now.AddMinutes(1))).Should().BeTrue();
        (await sut.VerifyAndConsumeAsync(challenge, issued.Code, Now.AddMinutes(2))).Should().BeFalse("a code is single use");
    }

    [Fact]
    public async Task VerifyAndConsumeAsync_AcceptsATypedCodeWithSurroundingWhitespace()
    {
        var challenge = Challenge(4);
        var sut = CreateSut();
        var issued = (await sut.IssueAsync(challenge, Now))!;

        (await sut.VerifyAndConsumeAsync(challenge, $"  {issued.Code}\n", Now.AddMinutes(1))).Should().BeTrue();
    }

    [Fact]
    public async Task VerifyAndConsumeAsync_RejectsAWrongCodeAndKeepsTheLiveOne()
    {
        var challenge = Challenge(5);
        var sut = CreateSut();
        var issued = (await sut.IssueAsync(challenge, Now))!;

        (await sut.VerifyAndConsumeAsync(challenge, OtherThan(issued.Code), Now.AddMinutes(1))).Should().BeFalse();
        (await sut.VerifyAndConsumeAsync(challenge, issued.Code, Now.AddMinutes(1))).Should().BeTrue(
            "one wrong attempt does not spend the code");
    }

    [Fact]
    public async Task VerifyAndConsumeAsync_FourWrongAttemptsLeaveTheCodeLive()
    {
        var challenge = Challenge(6);
        var sut = CreateSut();
        var issued = (await sut.IssueAsync(challenge, Now))!;
        var wrong = OtherThan(issued.Code);

        for (var attempt = 1; attempt < DistributedStepUpEmailCodeStore.MaxVerificationAttempts; attempt++)
        {
            (await sut.VerifyAndConsumeAsync(challenge, wrong, Now.AddSeconds(attempt))).Should().BeFalse();
        }

        (await sut.VerifyAndConsumeAsync(challenge, issued.Code, Now.AddSeconds(30))).Should().BeTrue(
            "the ceiling is five attempts, not fewer");
    }

    [Fact]
    public async Task VerifyAndConsumeAsync_FiveWrongAttemptsSpendTheCode()
    {
        var challenge = Challenge(7);
        var sut = CreateSut();
        var issued = (await sut.IssueAsync(challenge, Now))!;
        var wrong = OtherThan(issued.Code);

        for (var attempt = 0; attempt < DistributedStepUpEmailCodeStore.MaxVerificationAttempts; attempt++)
        {
            (await sut.VerifyAndConsumeAsync(challenge, wrong, Now.AddSeconds(attempt))).Should().BeFalse();
        }

        (await sut.VerifyAndConsumeAsync(challenge, issued.Code, Now.AddSeconds(30))).Should().BeFalse(
            "the right code is dead once the attempts are exhausted");
    }

    [Fact]
    public async Task VerifyAndConsumeAsync_RejectsAnExpiredCode()
    {
        var challenge = Challenge(8);
        var sut = CreateSut();
        var issued = (await sut.IssueAsync(challenge, Now))!;

        (await sut.VerifyAndConsumeAsync(challenge, issued.Code, issued.ExpiresAt)).Should().BeFalse(
            "the code is dead at its expiry");
    }

    [Fact]
    public async Task VerifyAndConsumeAsync_BindsTheCodeToItsChallenge()
    {
        var challenge = Challenge(9);
        var sut = CreateSut();
        var issued = (await sut.IssueAsync(challenge, Now))!;

        (await sut.VerifyAndConsumeAsync(Challenge(10), issued.Code, Now.AddMinutes(1))).Should().BeFalse(
            "a code issued for one challenge proves nothing for another");
    }

    [Fact]
    public async Task VerifyAndConsumeAsync_WithNoIssuedCode_ReturnsFalse()
    {
        var sut = CreateSut();

        (await sut.VerifyAndConsumeAsync(Challenge(11), "123456", Now)).Should().BeFalse();
        (await sut.VerifyAndConsumeAsync(Challenge(11), " ", Now)).Should().BeFalse();
    }

    [Fact]
    public async Task RemoveAsync_ForgetsTheCodeButKeepsTheResendThrottle()
    {
        var challenge = Challenge(12);
        var sut = CreateSut();
        var issued = (await sut.IssueAsync(challenge, Now))!;

        await sut.RemoveAsync(challenge);

        (await sut.VerifyAndConsumeAsync(challenge, issued.Code, Now.AddSeconds(1))).Should().BeFalse("the code is gone");
        (await sut.IssueAsync(challenge, Now.AddSeconds(30))).Should().BeNull("the resend window still applies");
    }
}
