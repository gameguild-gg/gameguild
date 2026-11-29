using System.Data;
using GameGuild;
using Microsoft.EntityFrameworkCore;

namespace GameGuild.Identity.Authentication;

/// <summary>
///     Holds requests for one step-up challenge in turn, across every node.
/// </summary>
public interface IStepUpChallengeLock
{
    /// <summary>
    ///     Runs <paramref name="criticalSection"/> while the email-code lock for the
    ///     challenge is held. A concurrent caller for the same challenge waits here
    ///     until the section has finished, whichever node ran it.
    /// </summary>
    Task<T> RunWithEmailCodeLockAsync<T>(
        Guid challengeId,
        Func<CancellationToken, Task<T>> criticalSection,
        CancellationToken cancellationToken = default);
}

/// <summary>
///     <see cref="IStepUpChallengeLock"/> over a PostgreSQL transaction-level advisory
///     lock, the way <see cref="KeyRotationService"/> fences signing-key rotation.
///     <para>
///         Issuing a code is a check-then-set on the distributed cache — read the
///         resend throttle, write the code, write the throttle — and the cache offers
///         no compare-and-swap. Two requests that pass the check together would each
///         queue an email, and only the later code would verify. The lock is taken
///         inside a transaction that ends as soon as the section returns, so it cannot
///         outlive a crashed node, and it is waited on by every node that shares the
///         database — which an in-process lock would not be.
///     </para>
/// </summary>
public sealed class PostgreSqlStepUpChallengeLock(IApplicationDbContext context) : IStepUpChallengeLock
{
    private const string LockNamespace = "step-up:email-code:";

    /// <inheritdoc />
    public async Task<T> RunWithEmailCodeLockAsync<T>(
        Guid challengeId,
        Func<CancellationToken, Task<T>> criticalSection,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        // Non-relational unit-test contexts have no advisory locks to give.
        if (context is not DbContext dbContext || !dbContext.Database.IsRelational())
        {
            return await criticalSection(cancellationToken).ConfigureAwait(false);
        }

        if (dbContext.Database.ProviderName != "Npgsql.EntityFrameworkCore.PostgreSQL")
        {
            throw new InvalidOperationException("Step-up email codes require the shared PostgreSQL context.");
        }

        if (dbContext.Database.CurrentTransaction is not null)
        {
            // The caller owns the transaction, and with it the lock, until it ends.
            return await AcquireAndRunAsync(dbContext, challengeId, criticalSection, cancellationToken).ConfigureAwait(false);
        }

        return await dbContext.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
            // Disposing an uncommitted transaction rolls it back and frees the lock.
            await using var transaction = await dbContext.Database
                .BeginTransactionAsync(IsolationLevel.ReadCommitted, cancellationToken).ConfigureAwait(false);
            var result = await AcquireAndRunAsync(dbContext, challengeId, criticalSection, cancellationToken).ConfigureAwait(false);
            await transaction.CommitAsync(cancellationToken).ConfigureAwait(false);
            return result;
        }).ConfigureAwait(false);
    }

    private static async Task<T> AcquireAndRunAsync<T>(
        DbContext dbContext,
        Guid challengeId,
        Func<CancellationToken, Task<T>> criticalSection,
        CancellationToken cancellationToken)
    {
        await dbContext.Database.ExecuteSqlRawAsync(
            "SELECT pg_advisory_xact_lock(hashtextextended({0}, 0))",
            new object[] { LockNamespace + challengeId.ToString("N") },
            cancellationToken).ConfigureAwait(false);
        return await criticalSection(cancellationToken).ConfigureAwait(false);
    }
}
