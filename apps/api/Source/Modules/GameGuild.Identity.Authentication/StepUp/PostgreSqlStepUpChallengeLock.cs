using System.Data;
using GameGuild;
using Microsoft.EntityFrameworkCore;

namespace GameGuild.Identity.Authentication;

/// <summary>
///     Holds requests in turn, across every node, for a one-time code whose issue step
///     is a check-then-set on the distributed cache.
/// </summary>
public interface IStepUpChallengeLock
{
    /// <summary>
    ///     Runs <paramref name="criticalSection"/> while the email-code lock for the
    ///     step-up challenge is held. A concurrent caller for the same challenge waits
    ///     here until the section has finished, whichever node ran it.
    /// </summary>
    Task<T> RunWithEmailCodeLockAsync<T>(
        Guid challengeId,
        Func<CancellationToken, Task<T>> criticalSection,
        CancellationToken cancellationToken);

    /// <summary>
    ///     Runs <paramref name="criticalSection"/> while the pending email-change lock
    ///     for the user is held. One request at a time per account.
    /// </summary>
    Task<T> RunWithEmailChangeLockAsync<T>(
        Guid userId,
        Func<CancellationToken, Task<T>> criticalSection,
        CancellationToken cancellationToken);
}

/// <summary>
///     <see cref="IStepUpChallengeLock"/> over PostgreSQL transaction-level advisory
///     locks, the way <see cref="KeyRotationService"/> fences signing-key rotation.
///     <para>
///         Issuing a code is a check-then-set on the distributed cache — read the
///         resend throttle, write the code, write the throttle — and the cache offers
///         no compare-and-swap. Two requests that pass the check together would each
///         queue an email, and only the later code would verify. The lock is taken
///         inside a transaction that ends as soon as the section returns, so it cannot
///         outlive a crashed node, and it is waited on by every node that shares the
///         database — which an in-process lock would not be.
///     </para>
///     <para>
///         The database's execution strategy may run that transaction again after a
///         transient failure. A write to the cache survives the failure, so a retried
///         attempt finishes with what the first one issued instead of issuing again.
///     </para>
/// </summary>
public sealed class PostgreSqlStepUpChallengeLock(IApplicationDbContext context) : IStepUpChallengeLock
{
    private const string EmailCodeLockNamespace = "step-up:email-code:";
    private const string EmailChangeLockNamespace = "auth:email-change:";

    /// <inheritdoc />
    public Task<T> RunWithEmailCodeLockAsync<T>(
        Guid challengeId,
        Func<CancellationToken, Task<T>> criticalSection,
        CancellationToken cancellationToken) =>
        RunAsync(EmailCodeLockNamespace + challengeId.ToString("N"), criticalSection, cancellationToken);

    /// <inheritdoc />
    public Task<T> RunWithEmailChangeLockAsync<T>(
        Guid userId,
        Func<CancellationToken, Task<T>> criticalSection,
        CancellationToken cancellationToken) =>
        RunAsync(EmailChangeLockNamespace + userId.ToString("N"), criticalSection, cancellationToken);

    private async Task<T> RunAsync<T>(
        string key,
        Func<CancellationToken, Task<T>> criticalSection,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();

        // Non-relational unit-test contexts have no advisory locks to give.
        if (context is not DbContext dbContext || !dbContext.Database.IsRelational())
        {
            return await criticalSection(cancellationToken).ConfigureAwait(false);
        }

        if (dbContext.Database.ProviderName != "Npgsql.EntityFrameworkCore.PostgreSQL")
        {
            throw new InvalidOperationException("Emailed verification codes require the shared PostgreSQL context.");
        }

        if (dbContext.Database.CurrentTransaction is not null)
        {
            // The caller owns the transaction, and with it the lock, until it ends.
            await AcquireLockAsync(dbContext, key, cancellationToken).ConfigureAwait(false);
            return await criticalSection(cancellationToken).ConfigureAwait(false);
        }

        var result = default(T);
        var hasResult = false;
        return await dbContext.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
            // Disposing an uncommitted transaction rolls it back and frees the lock.
            await using var transaction = await dbContext.Database
                .BeginTransactionAsync(IsolationLevel.ReadCommitted, cancellationToken).ConfigureAwait(false);
            await AcquireLockAsync(dbContext, key, cancellationToken).ConfigureAwait(false);

            if (!hasResult)
            {
                // Set only once the section has returned: an attempt whose section
                // failed has nothing to keep, and a retry runs it again.
                result = await criticalSection(cancellationToken).ConfigureAwait(false);
                hasResult = true;
            }

            await transaction.CommitAsync(cancellationToken).ConfigureAwait(false);
            return result!;
        }).ConfigureAwait(false);
    }

    private static Task<int> AcquireLockAsync(DbContext dbContext, string key, CancellationToken cancellationToken) =>
        dbContext.Database.ExecuteSqlRawAsync(
            "SELECT pg_advisory_xact_lock(hashtextextended({0}, 0))",
            new object[] { key },
            cancellationToken);
}
