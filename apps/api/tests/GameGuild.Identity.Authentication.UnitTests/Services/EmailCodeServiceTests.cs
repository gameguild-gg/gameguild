using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using FluentAssertions;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace GameGuild.Identity.Authentication.UnitTests.Services;

public sealed class EmailCodeServiceTests : IDisposable
{
    private const string Email = "code-owner@example.test";

    private readonly MutableTimeProvider _clock = new();
    private readonly MemoryDistributedCache _cache = new(Microsoft.Extensions.Options.Options.Create(new MemoryDistributedCacheOptions()));
    private readonly EmailCodeService _service;

    public EmailCodeServiceTests()
    {
        SystemClock.SetProvider(_clock);
        _service = new EmailCodeService(NullLogger<EmailCodeService>.Instance, _cache);
    }

    public void Dispose()
    {
        SystemClock.Reset();
    }

    [Fact]
    public async Task GenerateEmailCodeAsync_ReturnsSixDigitCode_AndStoresOnlyItsDigest()
    {
        var userId = Guid.NewGuid();
        var code = await _service.GenerateEmailCodeAsync(userId, Email);

        code.Should().NotBeNull().And.MatchRegex("^[0-9]{6}$");

        // The entry key is the SHA-256 digest of the normalized address (no plaintext email),
        // and the stored JSON state carries only the code's digest (issue #1272: the state is
        // JSON in IDistributedCache, still digest-only at rest).
        var entryKey = "emailcode:entry:" + Convert.ToHexString(
            SHA256.HashData(Encoding.UTF8.GetBytes(Email.Trim().ToLowerInvariant())));
        var payload = _cache.GetString(entryKey);
        payload.Should().NotBeNull();
        entryKey.Should().NotContain(Email);
        payload.Should().NotContain(code!, "the plaintext code is never stored");

        var state = JsonSerializer.Deserialize<EmailCodeService.EmailCodeState>(payload!, new JsonSerializerOptions(JsonSerializerDefaults.Web));
        state.Should().NotBeNull();
        state!.CodeDigest.Should().Be(Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(code!))));
        state.UserId.Should().Be(userId);
        state.Email.Should().Be(Email);
    }

    [Fact]
    public async Task VerifyEmailCodeAsync_CorrectCodeSucceeds_AndIsSingleUse()
    {
        var userId = Guid.NewGuid();
        var code = await _service.GenerateEmailCodeAsync(userId, Email);

        var first = await _service.VerifyEmailCodeAsync(Email, code!);
        var second = await _service.VerifyEmailCodeAsync(Email, code!);

        first.Success.Should().BeTrue();
        first.UserId.Should().Be(userId);
        first.Email.Should().Be(Email);
        second.Success.Should().BeFalse();
    }

    [Fact]
    public async Task VerifyEmailCodeAsync_ExpiresAfterTenMinutes()
    {
        var userId = Guid.NewGuid();
        var code = await _service.GenerateEmailCodeAsync(userId, Email);

        _clock.AdvanceBy(EmailCodeService.CodeLifetime.Add(TimeSpan.FromSeconds(1)));

        var result = await _service.VerifyEmailCodeAsync(Email, code!);
        result.Success.Should().BeFalse();
        result.FailureReason.Should().Be("Expired code");
    }

    [Fact]
    public async Task VerifyEmailCodeAsync_WrongCodesExhaustTheFiveAttemptLimit()
    {
        var userId = Guid.NewGuid();
        var code = await _service.GenerateEmailCodeAsync(userId, Email);

        for (var attempt = 1; attempt <= EmailCodeService.MaxVerificationAttempts; attempt++)
        {
            var wrong = WrongCode(code!);
            (await _service.VerifyEmailCodeAsync(Email, wrong)).Success.Should().BeFalse();
        }

        // The attempt budget is spent: even the correct code no longer verifies.
        var result = await _service.VerifyEmailCodeAsync(Email, code!);
        result.Success.Should().BeFalse();
    }

    [Fact]
    public async Task VerifyEmailCodeAsync_CorrectCodeStillWorksBeforeAttemptLimit()
    {
        var userId = Guid.NewGuid();
        var code = await _service.GenerateEmailCodeAsync(userId, Email);

        for (var attempt = 1; attempt < EmailCodeService.MaxVerificationAttempts; attempt++)
        {
            (await _service.VerifyEmailCodeAsync(Email, WrongCode(code!))).Success.Should().BeFalse();
        }

        var result = await _service.VerifyEmailCodeAsync(Email, code!);
        result.Success.Should().BeTrue();
        result.UserId.Should().Be(userId);
    }

    [Fact]
    public async Task VerifyEmailCodeAsync_UnknownEmailFailsWithoutThrowing()
    {
        var act = async () => await _service.VerifyEmailCodeAsync("nobody@example.test", "123456");

        await act.Should().NotThrowAsync();
        (await act()).Success.Should().BeFalse();
    }

    [Fact]
    public async Task VerifyEmailCodeAsync_EmptyCodeFailsSafely()
    {
        await _service.GenerateEmailCodeAsync(Guid.NewGuid(), Email);

        var result = await _service.VerifyEmailCodeAsync(Email, string.Empty);
        result.Success.Should().BeFalse();
    }

    [Fact]
    public async Task VerifyEmailCodeAsync_NormalizesEmailCaseAndSurroundingWhitespace()
    {
        var userId = Guid.NewGuid();
        var code = await _service.GenerateEmailCodeAsync(userId, " Code-Owner@Example.TEST ");

        var result = await _service.VerifyEmailCodeAsync("code-owner@example.test", code!);
        result.Success.Should().BeTrue();
        result.UserId.Should().Be(userId);
    }

    [Fact]
    public async Task GenerateEmailCodeAsync_ThrottlesResendsWithinSixtySeconds()
    {
        var userId = Guid.NewGuid();
        var first = await _service.GenerateEmailCodeAsync(userId, Email);
        var throttled = await _service.GenerateEmailCodeAsync(userId, Email);

        first.Should().NotBeNull();
        throttled.Should().BeNull();

        _clock.AdvanceBy(EmailCodeService.ResendThrottleWindow.Add(TimeSpan.FromSeconds(1)));

        var renewed = await _service.GenerateEmailCodeAsync(userId, Email);
        renewed.Should().NotBeNull().And.NotBe(first);
    }

    [Theory]
    [InlineData(0, true)]
    [InlineData(59_999, true)]
    [InlineData(60_000, false)]
    [InlineData(60_001, false)]
    public async Task GenerateEmailCodeAsync_UsesTheExactUtcResendWindow(int elapsedMilliseconds, bool expectedThrottled)
    {
        var userId = Guid.NewGuid();
        await _service.GenerateEmailCodeAsync(userId, Email);
        _clock.AdvanceBy(TimeSpan.FromMilliseconds(elapsedMilliseconds));

        var result = await _service.GenerateEmailCodeAsync(userId, Email);

        (result is null).Should().Be(expectedThrottled);
    }

    [Theory]
    [InlineData("2026-10-09T12:00:00.0000000Z")]
    [InlineData("2026-10-09T09:00:00.0000000-03:00")]
    [InlineData("2026-10-09T17:30:00.0000000+05:30")]
    public async Task GenerateEmailCodeAsync_UsesTheCachedInstantRegardlessOfOffset(string timestamp)
    {
        var throttleKey = "emailcode:throttle:" + Convert.ToHexString(
            SHA256.HashData(Encoding.UTF8.GetBytes(Email)));
        await _cache.SetStringAsync(throttleKey, timestamp);
        _clock.AdvanceBy(TimeSpan.FromSeconds(59));

        var throttled = await _service.GenerateEmailCodeAsync(Guid.NewGuid(), Email);

        (throttled is null).Should().BeTrue();

        _clock.AdvanceBy(TimeSpan.FromSeconds(1));
        var renewed = await _service.GenerateEmailCodeAsync(Guid.NewGuid(), Email);

        (renewed is not null).Should().BeTrue();
    }

    [Theory]
    [InlineData("en-US")]
    [InlineData("pt-BR")]
    [InlineData("ar-SA")]
    public async Task GenerateEmailCodeAsync_ParsesCachedUtcTimestampRegardlessOfCulture(string cultureName)
    {
        var previousCulture = CultureInfo.CurrentCulture;
        try
        {
            CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo(cultureName);
            var userId = Guid.NewGuid();
            await _service.GenerateEmailCodeAsync(userId, Email);

            var throttled = await _service.GenerateEmailCodeAsync(userId, Email);

            (throttled is null).Should().BeTrue();
        }
        finally
        {
            CultureInfo.CurrentCulture = previousCulture;
        }
    }

    [Fact]
    public async Task GenerateEmailCodeAsync_RenewalReplacesThePreviousCode()
    {
        var userId = Guid.NewGuid();
        var first = (await _service.GenerateEmailCodeAsync(userId, Email))!;

        _clock.AdvanceBy(EmailCodeService.ResendThrottleWindow.Add(TimeSpan.FromSeconds(1)));
        var renewed = (await _service.GenerateEmailCodeAsync(userId, Email))!;

        (await _service.VerifyEmailCodeAsync(Email, first)).Success.Should().BeFalse();
        (await _service.VerifyEmailCodeAsync(Email, renewed)).Success.Should().BeTrue();
    }

    // The throttle stores SystemClock.UtcNow in round-trip form. Read back without
    // RoundtripKind, the trailing "Z" becomes local time and the instant shifts by the host
    // offset, so the behavioural test above only fails without the fix on a host outside
    // UTC. This one asserts the kind as well as the ticks, so it fails on any host.
    [Fact]
    public void TryReadIssuedAt_ReadsTheStoredInstantAsUtcOnAnyHost()
    {
        var issuedAt = new DateTime(2026, 12, 6, 13, 0, 0, DateTimeKind.Utc);

        EmailCodeService.TryReadIssuedAt(issuedAt.ToString("O"), out var read).Should().BeTrue();

        read.Ticks.Should().Be(issuedAt.Ticks);
        read.Kind.Should().Be(DateTimeKind.Utc);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("not-an-instant")]
    public void TryReadIssuedAt_WithAMissingOrMalformedInstant_ReturnsFalse(string? raw)
    {
        EmailCodeService.TryReadIssuedAt(raw, out _).Should().BeFalse();
    }


    [Fact]
    public async Task VerifyEmailCodeAsync_LogPrivacy_UnknownCodeKeepsGenericFailureWithoutEmailOrCode()
    {
        var logger = new GameGuild.Identity.Authentication.UnitTests.Handlers.TestLogger<EmailCodeService>();
        var subject = new EmailCodeService(logger, _cache);
        var email = $"unknown-{Guid.NewGuid():N}@privacy.example.test";
        const string code = "942761";

        var result = await subject.VerifyEmailCodeAsync(email, code);

        result.Success.Should().BeFalse();
        result.FailureReason.Should().Be("Invalid code");
        logger.Entries.Should().ContainSingle();
        GameGuild.Identity.Authentication.UnitTests.Handlers.EmailLogPrivacyAssertions.RequirePrivateValuesAbsent(logger, email, code, LogRedaction.MaskEmail(email));
    }

    private static string WrongCode(string code)
    {
        var digit = code[0] == '0' ? '1' : '0';
        return new string(digit, 1) + code[1..];
    }

    private sealed class MutableTimeProvider : TimeProvider
    {
        private DateTimeOffset _now = new(2026, 10, 9, 12, 0, 0, TimeSpan.Zero);

        public void AdvanceBy(TimeSpan delta) => _now = _now.Add(delta);

        public override DateTimeOffset GetUtcNow() => _now;
    }
}
