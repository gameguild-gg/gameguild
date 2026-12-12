using GameGuild.Social.Events.Contracts;
using Microsoft.EntityFrameworkCore;

namespace GameGuild.Social.Events.Services;

/// <summary>Shared tenant-scoped access to a series.</summary>
internal static class CommunityEventsAccess
{
    /// <summary>
    ///     Loads a series of the tenant. A series of another tenant answers the same as a missing
    ///     one, so its existence is not revealed.
    /// </summary>
    public static async Task<EventSeries> LoadSeriesAsync(IApplicationDbContext dbContext, Guid tenantId, Guid seriesId, CancellationToken cancellationToken)
    {
        var series = await dbContext.Set<EventSeries>()
            .SingleOrDefaultAsync(candidate => candidate.Id == seriesId && candidate.TenantId == tenantId, cancellationToken)
            .ConfigureAwait(false);

        return series ?? throw new EntityNotFoundException(nameof(EventSeries), seriesId);
    }

    public static void EnsureManagedBy(EventSeries series, Guid actorUserId, bool actorIsTenantAdmin)
    {
        if (!series.CanBeManagedBy(actorUserId, actorIsTenantAdmin))
        {
            throw new AccessDeniedException("Only the series host or a tenant administrator can manage a series.");
        }
    }

    /// <summary>Cancels every still-open cycle of the given occurrences and ends their proposals.</summary>
    public static async Task<int> CancelCyclesAsync(
        IApplicationDbContext dbContext,
        IReadOnlyCollection<Guid> occurrenceIds,
        string reason,
        DateTime nowUtc,
        CancellationToken cancellationToken)
    {
        if (occurrenceIds.Count == 0)
        {
            return 0;
        }

        var openCycles = await dbContext.Set<ChoiceCycle>()
            .Where(cycle => occurrenceIds.Contains(cycle.OccurrenceId)
                            && (cycle.Status == ChoiceCycleStatus.Open || cycle.Status == ChoiceCycleStatus.Voting))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        foreach (var cycle in openCycles)
        {
            cycle.Cancel(reason, nowUtc);
        }

        await MarkProposalsLostAsync(dbContext, openCycles.Select(cycle => cycle.Id).ToArray(), cancellationToken)
            .ConfigureAwait(false);
        return openCycles.Count;
    }

    public static async Task MarkProposalsLostAsync(IApplicationDbContext dbContext, IReadOnlyCollection<Guid> cycleIds, CancellationToken cancellationToken)
    {
        if (cycleIds.Count == 0)
        {
            return;
        }

        var activeProposals = await dbContext.Set<EventProposal>()
            .Where(proposal => cycleIds.Contains(proposal.CycleId) && proposal.Status == EventProposalStatus.Active)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        foreach (var proposal in activeProposals)
        {
            proposal.MarkLost();
        }
    }

    public static DateTime AsUtc(DateTime value) =>
        value.Kind switch
        {
            DateTimeKind.Utc => value,
            DateTimeKind.Local => value.ToUniversalTime(),
            _ => DateTime.SpecifyKind(value, DateTimeKind.Utc)
        };

    /// <summary>
    ///     Returns true when a persistence failure is an optimistic-concurrency conflict or a
    ///     unique-index violation (PostgreSQL SQLSTATE 23505 or SQLite unique/PK constraint).
    ///     Other database errors (outages, timeouts, foreign-key errors) propagate untouched.
    /// </summary>
    public static bool IsConcurrencyOrUniqueConflict(DbUpdateException exception) =>
        exception is DbUpdateConcurrencyException || IsUniqueViolation(exception);

    public static bool IsUniqueViolation(DbUpdateException exception)
    {
        for (var current = exception.InnerException; current is not null; current = current.InnerException)
        {
            if (current is System.Data.Common.DbException { SqlState: "23505" })
            {
                return true;
            }

            if (current.GetType().Name == "SqliteException"
                && current.GetType().GetProperty("SqliteExtendedErrorCode")?.GetValue(current) is int extendedCode
                && (extendedCode == 2067 || extendedCode == 1555))
            {
                return true;
            }
        }

        return false;
    }
}
