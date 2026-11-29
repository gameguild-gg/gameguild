using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Caching.Distributed;

namespace GameGuild.Identity.Authentication;

/// <summary>
///     The pending sign-in email changes (#1380, part D.3): one per account, kept where
///     every node sees the same pending change and the same resend throttle. Only the
///     SHA-256 digest of the code and a digest of the password hash are ever stored.
///     <para>
///         Each operation is a read followed by a write, and the cache offers no
///         compare-and-swap. The store is safe only while the caller holds the account's
///         lock (<see cref="IStepUpChallengeLock.RunWithEmailChangeLockAsync{T}"/>), which
///         keeps two requests for one account from interleaving.
///     </para>
/// </summary>
public interface IEmailChangeStore
{
    /// <summary>
    ///     Issues a code for changing this account's sign-in email, or returns null when
    ///     one was issued within the resend window.
    /// </summary>
    Task<EmailChangeIssued?> IssueAsync(
        Guid userId,
        string newEmail,
        string passwordStamp,
        DateTimeOffset now,
        CancellationToken cancellationToken);

    /// <summary>
    ///     Consumes the pending change when the code matches, is still live and the
    ///     password has not changed since the request. A wrong code counts against the
    ///     code's own attempt ceiling; a changed password voids the request.
    /// </summary>
    Task<EmailChangeConfirmed?> ConfirmAsync(
        Guid userId,
        string code,
        string passwordStamp,
        DateTimeOffset now,
        CancellationToken cancellationToken);

    /// <summary>
    ///     Forgets the pending change, keeping the resend throttle, when its email
    ///     could not be queued.
    /// </summary>
    Task RemoveAsync(Guid userId, CancellationToken cancellationToken = default);
}

/// <summary>
///     <see cref="IEmailChangeStore"/> over the distributed cache. The mechanics are
///     those of <see cref="DistributedStepUpEmailCodeStore"/>: crypto-random six-digit
///     codes, digest-only storage, constant-time comparison including a dummy digest on
///     the miss path so timings stay uniform, single use, a ten-minute life, five
///     attempts and a sixty-second resend window. The key is the account, so an account
///     has one pending change at a time and a new request replaces it.
/// </summary>
public sealed class DistributedEmailChangeStore(IDistributedCache cache) : IEmailChangeStore
{
    /// <summary>How long an issued code can be confirmed.</summary>
    public static readonly TimeSpan CodeLifetime = TimeSpan.FromMinutes(10);

    /// <summary>Minimum interval between two requests for the same account.</summary>
    public static readonly TimeSpan ResendThrottleWindow = TimeSpan.FromSeconds(60);

    /// <summary>Wrong-code attempts tolerated before the pending change is dropped.</summary>
    public static int MaxVerificationAttempts => 5;

    // Cache eviction is only a safety net; the logical life of an entry is enforced
    // against the clock the caller supplies.
    private static readonly TimeSpan EvictionSlack = TimeSpan.FromMinutes(5);
    private const string PendingKeyPrefix = "emailchange:pending:";
    private const string ThrottleKeyPrefix = "emailchange:throttle:";

    private static readonly byte[] DummyDigest = SHA256.HashData(Encoding.UTF8.GetBytes("email-change-code-timing-equalizer"));

    private static readonly JsonSerializerOptions EntryJson = new(JsonSerializerDefaults.General);

    /// <inheritdoc />
    public async Task<EmailChangeIssued?> IssueAsync(
        Guid userId,
        string newEmail,
        string passwordStamp,
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        var throttleKey = ThrottleKey(userId);
        var throttle = await ReadAsync<ThrottleEntry>(throttleKey, cancellationToken).ConfigureAwait(false);
        if (throttle is not null && now.ToUnixTimeMilliseconds() - throttle.IssuedAtUnixMs < ResendThrottleWindow.TotalMilliseconds)
        {
            return null;
        }

        // A resend to the address already pending is not a new request: the address being
        // left behind was already told about it.
        var pendingKey = PendingKey(userId);
        var existing = await ReadAsync<PendingEntry>(pendingKey, cancellationToken).ConfigureAwait(false);
        var isFirstRequest = existing is null || !string.Equals(existing.NewEmail, newEmail, StringComparison.Ordinal);

        // Crypto-random six-digit code (uniform via the rejection-free Int32 overload).
        var code = RandomNumberGenerator.GetInt32(0, 1_000_000).ToString("D6", System.Globalization.CultureInfo.InvariantCulture);
        var expiresAt = now.Add(CodeLifetime);
        await WriteAsync(
            pendingKey,
            new PendingEntry(newEmail, SHA256.HashData(Encoding.UTF8.GetBytes(code)), passwordStamp, expiresAt.ToUnixTimeMilliseconds(), 0),
            CodeLifetime + EvictionSlack,
            cancellationToken).ConfigureAwait(false);
        await WriteAsync(
            throttleKey,
            new ThrottleEntry(now.ToUnixTimeMilliseconds()),
            ResendThrottleWindow + EvictionSlack,
            cancellationToken).ConfigureAwait(false);
        return new EmailChangeIssued(code, newEmail, expiresAt, isFirstRequest);
    }

    /// <inheritdoc />
    public async Task<EmailChangeConfirmed?> ConfirmAsync(
        Guid userId,
        string code,
        string passwordStamp,
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        var pendingKey = PendingKey(userId);
        var entry = await ReadAsync<PendingEntry>(pendingKey, cancellationToken).ConfigureAwait(false);

        // Constant-time comparison on every path, including a missing entry, so the
        // digest match itself never becomes a timing oracle.
        var matches = CryptographicOperations.FixedTimeEquals(entry?.CodeDigest ?? DummyDigest, Digest(code));
        if (entry is null)
        {
            return null;
        }

        if (entry.ExpiresAtUnixMs <= now.ToUnixTimeMilliseconds())
        {
            await cache.RemoveAsync(pendingKey, cancellationToken).ConfigureAwait(false);
            return null;
        }

        if (!matches)
        {
            var failedAttempts = entry.FailedAttempts + 1;
            if (failedAttempts >= MaxVerificationAttempts)
            {
                await cache.RemoveAsync(pendingKey, cancellationToken).ConfigureAwait(false);
            }
            else
            {
                await WriteAsync(pendingKey, entry with { FailedAttempts = failedAttempts }, CodeLifetime + EvictionSlack, cancellationToken).ConfigureAwait(false);
            }

            return null;
        }

        if (!string.Equals(entry.PasswordStamp, passwordStamp, StringComparison.Ordinal))
        {
            // The password changed after the request. Whoever changed it may be the real
            // owner shutting out the requester, so the request dies with the old password.
            await cache.RemoveAsync(pendingKey, cancellationToken).ConfigureAwait(false);
            return null;
        }

        await cache.RemoveAsync(pendingKey, cancellationToken).ConfigureAwait(false);
        return new EmailChangeConfirmed(entry.NewEmail);
    }

    /// <inheritdoc />
    public Task RemoveAsync(Guid userId, CancellationToken cancellationToken = default) =>
        cache.RemoveAsync(PendingKey(userId), cancellationToken);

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

    private static string PendingKey(Guid userId) => PendingKeyPrefix + userId.ToString("N");

    private static string ThrottleKey(Guid userId) => ThrottleKeyPrefix + userId.ToString("N");

    private sealed record PendingEntry(string NewEmail, byte[] CodeDigest, string PasswordStamp, long ExpiresAtUnixMs, int FailedAttempts);

    private sealed record ThrottleEntry(long IssuedAtUnixMs);
}
