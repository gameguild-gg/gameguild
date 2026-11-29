using System.Data;
using System.Data.Common;
using GameGuild.API.Database;
using GameGuild.API.IntegrationTests.Infrastructure;
using GameGuild.Configuration.ApplicationLayer;
using GameGuild.Identity.Authentication;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Npgsql;
using Xunit;

namespace GameGuild.API.IntegrationTests;

// The lock that holds code requests for one step-up challenge in turn (#1380). Two
// overlapping requests are only ever two database sessions, so the guarantee is proven
// against PostgreSQL itself: what the lock excludes, what it leaves independent, when it
// lets go, and what a retried transaction does. A waiter is observed in pg_locks rather
// than inferred from a delay.
[Collection(ApiPostgreSqlCollection.Name)]
public sealed class StepUpChallengeLockPostgreSqlTests(ApiPostgreSqlFixture fixture)
{
    private const string LockNamespace = "step-up:email-code:";
    private static readonly TimeSpan Limit = TimeSpan.FromSeconds(30);
    private static readonly TimeSpan PollInterval = TimeSpan.FromMilliseconds(50);

    private readonly DbContextOptions<ApplicationDbContext> options = new DbContextOptionsBuilder<ApplicationDbContext>().UseNpgsql(fixture.ConnectionString).Options;

    private ApplicationDbContext Context() => new(options, null, new UseCaseOperationContextAccessor());

    [Fact]
    public async Task TwoSectionsForOneChallenge_RunInTurn()
    {
        var challengeId = Guid.NewGuid();
        await using var firstContext = Context();
        await using var secondContext = Context();
        var firstHolds = Signal();
        var releaseFirst = Signal();

        var first = new PostgreSqlStepUpChallengeLock(firstContext).RunWithEmailCodeLockAsync(
            challengeId,
            async cancellationToken =>
            {
                firstHolds.TrySetResult();
                // Held open by the test, the way a slow issue step would hold it.
                await releaseFirst.Task.WaitAsync(cancellationToken);
                return "first";
            },
            CancellationToken.None);
        await firstHolds.Task.WaitAsync(Limit);

        var secondEntered = false;
        var second = new PostgreSqlStepUpChallengeLock(secondContext).RunWithEmailCodeLockAsync(
            challengeId,
            cancellationToken =>
            {
                secondEntered = true;
                return Task.FromResult("second");
            },
            CancellationToken.None);

        // The second request is queued behind the first — PostgreSQL reports it waiting
        // for this challenge's advisory lock — and has not begun a section of its own.
        await UntilAsync(() => SessionsWaitingForAsync(challengeId), waiting => waiting >= 1);
        Assert.False(secondEntered);
        Assert.False(first.IsCompleted);

        releaseFirst.TrySetResult();
        Assert.Equal("first", await first);
        Assert.Equal("second", await second.WaitAsync(Limit));
        Assert.True(secondEntered);
    }

    [Fact]
    public async Task SectionsForDifferentChallenges_RunTogether()
    {
        await using var firstContext = Context();
        await using var secondContext = Context();
        var firstInside = Signal();
        var secondInside = Signal();

        // Each section ends only once the other has begun, so the test cannot finish
        // unless two challenges are locked at the same time.
        var first = new PostgreSqlStepUpChallengeLock(firstContext).RunWithEmailCodeLockAsync(
            Guid.NewGuid(), cancellationToken => MeetAsync(firstInside, secondInside, cancellationToken), CancellationToken.None);
        var second = new PostgreSqlStepUpChallengeLock(secondContext).RunWithEmailCodeLockAsync(
            Guid.NewGuid(), cancellationToken => MeetAsync(secondInside, firstInside, cancellationToken), CancellationToken.None);

        Assert.Equal(["met", "met"], await Task.WhenAll(first, second).WaitAsync(Limit));
    }

    [Fact]
    public async Task ASectionThatThrows_ReleasesTheLock()
    {
        var challengeId = Guid.NewGuid();
        await using var context = Context();
        var challengeLock = new PostgreSqlStepUpChallengeLock(context);

        var act = () => challengeLock.RunWithEmailCodeLockAsync<int>(
            challengeId, cancellationToken => throw new InvalidOperationException("issue step failed"), CancellationToken.None);

        await Assert.ThrowsAsync<InvalidOperationException>(act);
        // Nothing is left queued behind the failed attempt.
        Assert.Equal(7, await challengeLock
            .RunWithEmailCodeLockAsync(challengeId, cancellationToken => Task.FromResult(7), CancellationToken.None)
            .WaitAsync(Limit));
    }

    [Fact]
    public async Task ACallersTransaction_KeepsTheLockUntilItEnds()
    {
        // The command pipeline runs handlers inside its own transaction, which is the
        // shape the send path takes in production.
        var challengeId = Guid.NewGuid();
        await using var holderContext = Context();
        await using var holderTransaction = await holderContext.Database.BeginTransactionAsync(IsolationLevel.ReadCommitted);
        var holder = new PostgreSqlStepUpChallengeLock(holderContext);

        Assert.Equal(1, await holder.RunWithEmailCodeLockAsync(
            challengeId, cancellationToken => Task.FromResult(1), CancellationToken.None));

        await using var waiterContext = Context();
        var waiterEntered = false;
        var waiter = new PostgreSqlStepUpChallengeLock(waiterContext).RunWithEmailCodeLockAsync(
            challengeId,
            cancellationToken =>
            {
                waiterEntered = true;
                return Task.FromResult(2);
            },
            CancellationToken.None);

        // The section returned, but the caller's transaction is still open — so the
        // lock is too, and the next request waits instead of racing the resend check.
        await UntilAsync(() => SessionsWaitingForAsync(challengeId), waiting => waiting >= 1);
        Assert.False(waiterEntered);

        await holderTransaction.CommitAsync();
        Assert.Equal(2, await waiter.WaitAsync(Limit));
        Assert.True(waiterEntered);
    }

    [Fact]
    public async Task ATransientFailureAtCommit_RetriesWithoutIssuingASecondTime()
    {
        // The database's execution strategy runs the whole transaction again after a
        // transient failure. A write to the cache survives that failure, so a retried
        // attempt must finish with what the first one issued instead of issuing again.
        var challengeId = Guid.NewGuid();
        var failFirstCommit = new FailFirstCommit();
        await using var context = new ApplicationDbContext(
            new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseNpgsql(fixture.ConnectionString, npgsql => npgsql.EnableRetryOnFailure(1, TimeSpan.Zero, null))
                .AddInterceptors(failFirstCommit)
                .Options,
            null,
            new UseCaseOperationContextAccessor());
        var issues = 0;

        var result = await new PostgreSqlStepUpChallengeLock(context).RunWithEmailCodeLockAsync(
            challengeId, cancellationToken => Task.FromResult(++issues), CancellationToken.None);

        Assert.True(failFirstCommit.Commits == 2, $"the transaction ran twice, once to fail and once to commit; it ran {failFirstCommit.Commits}");
        Assert.True(issues == 1, $"the section issued only on the first attempt; it issued {issues}");
        Assert.Equal(1, result);
    }

    // Fails the first commit the way a lost connection would, which the retrying
    // strategy treats as transient.
    private sealed class FailFirstCommit : DbTransactionInterceptor
    {
        public int Commits { get; private set; }

        public override ValueTask<InterceptionResult> TransactionCommittingAsync(
            DbTransaction transaction,
            TransactionEventData eventData,
            InterceptionResult result,
            CancellationToken cancellationToken = default)
        {
            Commits++;
            return Commits == 1
                ? ValueTask.FromException<InterceptionResult>(new TimeoutException("the connection was lost at commit"))
                : base.TransactionCommittingAsync(transaction, eventData, result, cancellationToken);
        }
    }

    private static TaskCompletionSource Signal() => new(TaskCreationOptions.RunContinuationsAsynchronously);

    private static async Task<string> MeetAsync(TaskCompletionSource inside, TaskCompletionSource other, CancellationToken cancellationToken)
    {
        inside.TrySetResult();
        await other.Task.WaitAsync(cancellationToken);
        return "met";
    }

    private static async Task UntilAsync(Func<Task<long>> measure, Func<long, bool> done)
    {
        // Limit, at one attempt every PollInterval. Counted, so no clock is involved.
        var attempts = (int)(Limit.TotalMilliseconds / PollInterval.TotalMilliseconds);
        for (var attempt = 0; attempt < attempts; attempt++)
        {
            if (done(await measure()))
            {
                return;
            }

            await Task.Delay(PollInterval);
        }

        throw new TimeoutException("PostgreSQL never reported the queued request.");
    }

    private async Task<long> SessionsWaitingForAsync(Guid challengeId)
    {
        await using var connection = new NpgsqlConnection(fixture.ConnectionString);
        await connection.OpenAsync();
        await using var command = connection.CreateCommand();
        // A 64-bit advisory key is shown as two halves; a queued request is the row not granted.
        command.CommandText = """
            SELECT count(*)
            FROM pg_locks
            WHERE locktype = 'advisory'
              AND NOT granted
              AND ((classid::bigint << 32) | objid::bigint) = hashtextextended($1, 0)
            """;
        command.Parameters.AddWithValue(LockNamespace + challengeId.ToString("N"));
        return (long)(await command.ExecuteScalarAsync())!;
    }
}
