using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Caching.Distributed;

namespace GameGuild.Identity.Authentication;

/// <summary>A step-up email code at the moment it was issued — in the clear this once, for its delivery.</summary>
public sealed record StepUpEmailCodeIssued(string Code, DateTimeOffset ExpiresAt);

/// <summary>
///     The emailed step-up codes (#1380): one live code per step-up challenge, bound to
///     it, kept where every node sees the same code and the same resend throttle. Only
///     the SHA-256 digest of a code is ever stored.
/// </summary>
public interface IStepUpEmailCodeStore
{
    /// <summary>
    ///     Issues a new code for the challenge, or returns null when one was issued
    ///     within the resend window.
    /// </summary>
    Task<StepUpEmailCodeIssued?> IssueAsync(
        Guid challengeId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default);

    /// <summary>
    ///     Consumes the code when it matches and is still live; a wrong code counts
    ///     against the code's own attempt ceiling.
    /// </summary>
    Task<bool> VerifyAndConsumeAsync(
        Guid challengeId,
        string code,
        DateTimeOffset now,
        CancellationToken cancellationToken = default);

    /// <summary>
    ///     Forgets the live code — keeping the resend throttle — when its delivery
    ///     could not be queued.
    /// </summary>
    Task RemoveAsync(Guid challengeId, CancellationToken cancellationToken = default);
}

/// <summary>
///     <see cref="IStepUpEmailCodeStore"/> over the distributed cache. The mechanics are
///     those of <see cref="EmailMfaService"/>: crypto-random six-digit codes, digest-only
///     storage, constant-time comparison including a dummy digest on the miss path so
///     timings stay uniform, single use, a ten-minute life, five attempts and a
///     sixty-second resend window. The difference is the key: a code belongs to a step-up
///     challenge, not to an account, so it cannot be replayed against another challenge
///     and dies with its challenge. Guessing is also capped durably by the challenge's
///     own verification budget, so the attempt count here is a second line, not the only
///     one.
/// </summary>
public sealed class DistributedStepUpEmailCodeStore(IDistributedCache cache) : IStepUpEmailCodeStore
{
    /// <summary>How long an issued code can be verified.</summary>
    public static readonly TimeSpan CodeLifetime = TimeSpan.FromMinutes(10);

    /// <summary>Minimum interval between two code requests for the same challenge.</summary>
    public static readonly TimeSpan ResendThrottleWindow = TimeSpan.FromSeconds(60);

    /// <summary>Wrong-code attempts tolerated before the code is invalidated.</summary>
    public const int MaxVerificationAttempts = 5;

    // Cache eviction is only a safety net; the logical life of an entry is enforced
    // against the clock the caller supplies.
    private static readonly TimeSpan EvictionSlack = TimeSpan.FromMinutes(5);
    private const string CodeKeyPrefix = "stepup:emailcode:";
    private const string ThrottleKeyPrefix = "stepup:emailcode:throttle:";

    private static readonly byte[] DummyDigest = SHA256.HashData(Encoding.UTF8.GetBytes("step-up-email-code-timing-equalizer"));

    private static readonly JsonSerializerOptions EntryJson = new(JsonSerializerDefaults.General);

    /// <inheritdoc />
    public async Task<StepUpEmailCodeIssued?> IssueAsync(
        Guid challengeId,
        DateTimeOffset now,
        CancellationToken cancellationToken = default)
    {
        var throttleKey = ThrottleKey(challengeId);
        var throttle = await ReadAsync<ThrottleEntry>(throttleKey, cancellationToken).ConfigureAwait(false);
        if (throttle is not null && now.ToUnixTimeMilliseconds() - throttle.IssuedAtUnixMs < ResendThrottleWindow.TotalMilliseconds)
        {
            return null;
        }

        // Crypto-random six-digit code (uniform via the rejection-free Int32 overload).
        var code = RandomNumberGenerator.GetInt32(0, 1_000_000).ToString("D6", System.Globalization.CultureInfo.InvariantCulture);
        var expiresAt = now.Add(CodeLifetime);
        await WriteAsync(
            CodeKey(challengeId),
            new EmailCodeEntry(SHA256.HashData(Encoding.UTF8.GetBytes(code)), expiresAt.ToUnixTimeMilliseconds(), 0),
            CodeLifetime + EvictionSlack,
            cancellationToken).ConfigureAwait(false);
        await WriteAsync(
            throttleKey,
            new ThrottleEntry(now.ToUnixTimeMilliseconds()),
            ResendThrottleWindow + EvictionSlack,
            cancellationToken).ConfigureAwait(false);
        return new StepUpEmailCodeIssued(code, expiresAt);
    }

    /// <inheritdoc />
    public async Task<bool> VerifyAndConsumeAsync(
        Guid challengeId,
        string code,
        DateTimeOffset now,
        CancellationToken cancellationToken = default)
    {
        var suppliedDigest = Digest(code);
        var codeKey = CodeKey(challengeId);
        var entry = await ReadAsync<EmailCodeEntry>(codeKey, cancellationToken).ConfigureAwait(false);

        // Constant-time comparison on every path, including a missing entry, so the
        // digest match itself never becomes a timing oracle.
        var matches = CryptographicOperations.FixedTimeEquals(entry?.Digest ?? DummyDigest, suppliedDigest);
        if (entry is null)
        {
            return false;
        }

        if (entry.ExpiresAtUnixMs <= now.ToUnixTimeMilliseconds())
        {
            await cache.RemoveAsync(codeKey, cancellationToken).ConfigureAwait(false);
            return false;
        }

        if (!matches)
        {
            var failedAttempts = entry.FailedAttempts + 1;
            if (failedAttempts >= MaxVerificationAttempts)
            {
                await cache.RemoveAsync(codeKey, cancellationToken).ConfigureAwait(false);
            }
            else
            {
                await WriteAsync(codeKey, entry with { FailedAttempts = failedAttempts }, CodeLifetime + EvictionSlack, cancellationToken).ConfigureAwait(false);
            }

            return false;
        }

        await cache.RemoveAsync(codeKey, cancellationToken).ConfigureAwait(false);
        return true;
    }

    /// <inheritdoc />
    public Task RemoveAsync(Guid challengeId, CancellationToken cancellationToken = default) =>
        cache.RemoveAsync(CodeKey(challengeId), cancellationToken);

    private static byte[] Digest(string code) =>
        SHA256.HashData(Encoding.UTF8.GetBytes(string.IsNullOrWhiteSpace(code) ? string.Empty : code.Trim()));

    private async Task<T?> ReadAsync<T>(string key, CancellationToken cancellationToken)
    {
        var payload = await cache.GetAsync(key, cancellationToken).ConfigureAwait(false);
        return payload is null ? default : JsonSerializer.Deserialize<T>(payload, EntryJson);
    }

    private Task WriteAsync<T>(string key, T value, TimeSpan lifetime, CancellationToken cancellationToken) =>
        cache.SetAsync(
            key,
            JsonSerializer.SerializeToUtf8Bytes(value, EntryJson),
            new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = lifetime },
            cancellationToken);

    private static string CodeKey(Guid challengeId) => CodeKeyPrefix + challengeId.ToString("N");

    private static string ThrottleKey(Guid challengeId) => ThrottleKeyPrefix + challengeId.ToString("N");

    private sealed record EmailCodeEntry(byte[] Digest, long ExpiresAtUnixMs, int FailedAttempts);

    private sealed record ThrottleEntry(long IssuedAtUnixMs);
}
