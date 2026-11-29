using System.Security.Cryptography;
using System.Text;
using FluentAssertions;
using GameGuild.Identity.Authentication.UnitTests.StepUp;
using Xunit;

namespace GameGuild.Identity.Authentication.UnitTests.EmailChange;

/// <summary>
///     The pending sign-in email changes (#1380, part D.3): one per account, digest-only,
///     single use, and void the moment the password it was requested with is gone.
/// </summary>
public sealed class DistributedEmailChangeStoreTests
{
    private static readonly DateTimeOffset Now = new(2026, 11, 28, 12, 0, 0, TimeSpan.Zero);
    private const string NewEmail = "new@example.test";
    private const string Stamp = "STAMP-OF-THE-PASSWORD-HASH";

    private readonly DictionaryDistributedCache _cache = new();

    private static Guid User(int number) => Guid.Parse($"d4000000-0000-0000-0000-{number:D12}");

    private static string OtherThan(string code) => code == "000000" ? "000001" : "000000";

    // A password hash for the stamp test, built at run time like every other synthetic
    // secret in these suites.
    private static string SyntheticHash() => "$2a$11$" + Convert.ToHexString(RandomNumberGenerator.GetBytes(16));

    private Task<EmailChangeIssued?> Issue(Guid userId, string email, DateTimeOffset now) =>
        Issue(userId, email, Stamp, now);

    private Task<EmailChangeIssued?> Issue(Guid userId, string email, string stamp, DateTimeOffset now) =>
        new DistributedEmailChangeStore(_cache).IssueAsync(userId, email, stamp, now, CancellationToken.None);

    private Task<EmailChangeConfirmed?> Confirm(Guid userId, string code, DateTimeOffset now) =>
        Confirm(userId, code, Stamp, now);

    private Task<EmailChangeConfirmed?> Confirm(Guid userId, string code, string stamp, DateTimeOffset now) =>
        new DistributedEmailChangeStore(_cache).ConfirmAsync(userId, code, stamp, now, CancellationToken.None);

    private Task Forget(Guid userId) => new DistributedEmailChangeStore(_cache).RemoveAsync(userId, CancellationToken.None);

    [Fact]
    public async Task IssueAsync_ReturnsASixDigitCodeAndStoresOnlyItsDigest()
    {
        var issued = await Issue(User(1), NewEmail, Now);

        issued.Should().NotBeNull();
        issued!.Code.Should().MatchRegex("^[0-9]{6}$");
        issued.NewEmail.Should().Be(NewEmail);
        issued.ExpiresAt.Should().Be(Now.AddMinutes(10));
        issued.IsFirstRequest.Should().BeTrue();
        Encoding.UTF8.GetString(_cache.Get("emailchange:pending:" + User(1).ToString("N"))!)
            .Should().NotContain(issued.Code, "the store keeps only the digest");
    }

    [Fact]
    public async Task IssueAsync_RefusesASecondRequestInsideTheResendWindow_AndAcceptsOneAfterIt()
    {
        await Issue(User(1), NewEmail, Now);

        (await Issue(User(1), NewEmail, Now.AddSeconds(30))).Should().BeNull("a code was just sent");
        (await Issue(User(1), NewEmail, Now.AddSeconds(60))).Should().NotBeNull();
    }

    [Fact]
    public async Task IssueAsync_TellsAResendToTheSameAddressApartFromANewRequest()
    {
        await Issue(User(1), NewEmail, Now);

        // The address being left behind was already told about this one.
        (await Issue(User(1), NewEmail, Now.AddSeconds(60)))!.IsFirstRequest.Should().BeFalse();
        (await Issue(User(1), "another@example.test", Now.AddSeconds(120)))!.IsFirstRequest.Should().BeTrue();
    }

    [Fact]
    public async Task IssueAsync_KeepsAccountsApart()
    {
        await Issue(User(1), NewEmail, Now);

        (await Issue(User(2), NewEmail, Now))!.IsFirstRequest.Should().BeTrue("another account is not a resend");
    }

    [Fact]
    public async Task ConfirmAsync_ConsumesTheRightCodeExactlyOnce()
    {
        var issued = (await Issue(User(1), NewEmail, Now))!;

        var confirmed = await Confirm(User(1), " " + issued.Code + " ", Now.AddSeconds(1));

        confirmed.Should().Be(new EmailChangeConfirmed(NewEmail));
        (await Confirm(User(1), issued.Code, Now.AddSeconds(2))).Should().BeNull("a code is single use");
    }

    [Fact]
    public async Task ConfirmAsync_RejectsAWrongCodeAndKeepsTheRequestLive()
    {
        var issued = (await Issue(User(1), NewEmail, Now))!;

        (await Confirm(User(1), OtherThan(issued.Code), Now.AddSeconds(1))).Should().BeNull();

        (await Confirm(User(1), issued.Code, Now.AddSeconds(2))).Should().NotBeNull();
    }

    [Fact]
    public async Task ConfirmAsync_FourWrongAttemptsLeaveTheRequestLive_AndTheFifthSpendsIt()
    {
        var issued = (await Issue(User(1), NewEmail, Now))!;
        var wrong = OtherThan(issued.Code);
        for (var attempt = 1; attempt <= 4; attempt++)
        {
            (await Confirm(User(1), wrong, Now.AddSeconds(attempt))).Should().BeNull();
        }

        (await Confirm(User(1), wrong, Now.AddSeconds(5))).Should().BeNull();

        (await Confirm(User(1), issued.Code, Now.AddSeconds(6))).Should().BeNull("five wrong codes spend the request");
    }

    [Fact]
    public async Task ConfirmAsync_RejectsAnExpiredCode()
    {
        var issued = (await Issue(User(1), NewEmail, Now))!;

        (await Confirm(User(1), issued.Code, Now.AddMinutes(10))).Should().BeNull();
    }

    [Fact]
    public async Task ConfirmAsync_VoidsTheRequestWhenThePasswordChangedSinceItWasMade()
    {
        var issued = (await Issue(User(1), NewEmail, Now))!;
        var otherStamp = EmailChangePasswordStamp.Of(SyntheticHash());

        (await Confirm(User(1), issued.Code, otherStamp, Now.AddSeconds(1))).Should().BeNull();
        (await Confirm(User(1), issued.Code, Stamp, Now.AddSeconds(2)))
            .Should().BeNull("a password change is final for the request, not a wrong guess");
    }

    [Fact]
    public async Task ConfirmAsync_WithNoPendingChange_ReturnsNull()
    {
        (await Confirm(User(1), "123456", Now)).Should().BeNull();
    }

    [Fact]
    public async Task RemoveAsync_ForgetsTheRequestButKeepsTheResendThrottle()
    {
        var issued = (await Issue(User(1), NewEmail, Now))!;
        await Forget(User(1));

        (await Confirm(User(1), issued.Code, Now.AddSeconds(1))).Should().BeNull();
        (await Issue(User(1), NewEmail, Now.AddSeconds(1))).Should().BeNull("but the resend window stays");
    }

    [Fact]
    public void PasswordStamp_IsADigestOfTheHash_NotTheHashItself()
    {
        var hash = SyntheticHash();

        var stamp = EmailChangePasswordStamp.Of(hash);

        stamp.Should().MatchRegex("^[0-9A-F]{64}$");
        stamp.Should().NotContain(hash);
        EmailChangePasswordStamp.Of(hash + "x").Should().NotBe(stamp, "a changed password means a changed stamp");
        EmailChangePasswordStamp.Of(null).Should().BeEmpty();
    }
}
