using GameGuild.Social.Events.ChoiceCast;
using GameGuild.Social.Events.Contracts;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace GameGuild.Social.Events.Services;

/// <summary>The weekly choice cast: proposals, votes, tally and adoption of the winner.</summary>
public interface IChoiceCastService
{
    Task<EventProposalDto> SubmitProposalAsync(SubmitEventProposalCommand command, CancellationToken cancellationToken = default);

    Task<ProposalVoteDto> CastVoteAsync(CastProposalVoteCommand command, CancellationToken cancellationToken = default);

    /// <summary>Host action: closes the voting now and tallies the votes cast so far. A cast that is already over is returned as it is.</summary>
    Task<ChoiceCycleDto> ResolveAsync(ResolveChoiceCycleCommand command, CancellationToken cancellationToken = default);

    /// <summary>Host action: ends the cast without content; the week keeps the series title.</summary>
    Task<ChoiceCycleDto> VoidAsync(VoidChoiceCycleCommand command, CancellationToken cancellationToken = default);

    Task<ChoiceCycleDto?> GetAsync(Guid tenantId, Guid cycleId, Guid? viewerUserId, CancellationToken cancellationToken = default);

    /// <summary>
    ///     The cast the community can act on now: the first cast still open among the next
    ///     upcoming weeks. With the default windows the next week is already decided while
    ///     the following one is being chosen, so this is not always the nearest week.
    /// </summary>
    Task<ChoiceCycleDto?> GetCurrentAsync(Guid tenantId, Guid seriesId, Guid? viewerUserId, CancellationToken cancellationToken = default);

    /// <summary>
    ///     Clock-driven pass over published series: opens the voting of every cast whose window
    ///     was reached and tallies every cast whose voting closed.
    /// </summary>
    Task<int> AdvanceDueCyclesAsync(DateTime nowUtc, CancellationToken cancellationToken = default);
}

public sealed class ChoiceCastService(
    IApplicationDbContext dbContext,
    IEventSeriesHydrationService hydrationService,
    ILogger<ChoiceCastService> logger) : IChoiceCastService
{
    /// <summary>Resolution note of a cast that was never closed before its week passed.</summary>
    public const string OccurrencePassedNote = "The week passed before the cast was resolved.";

    private const string HostClosedPrefix = "Closed early by the host. ";

    /// <summary>Weeks looked at when picking the current cast; two are enough for the default windows.</summary>
    private const int CurrentCastScanDepth = 4;

    public async Task<EventProposalDto> SubmitProposalAsync(SubmitEventProposalCommand command, CancellationToken cancellationToken = default)
    {
        var (cycle, series) = await LoadCycleAsync(command.TenantId, command.CycleId, cancellationToken).ConfigureAwait(false);
        var nowUtc = SystemClock.UtcNow;
        EnsureRunning(series);
        cycle.Advance(nowUtc);

        if (!cycle.AcceptsProposalsAt(nowUtc))
        {
            var message = cycle.Status switch
            {
                ChoiceCycleStatus.Open => "Proposals for this week have not opened yet.",
                ChoiceCycleStatus.Voting => "Proposals are closed for this week; voting has started.",
                _ => "This week's cast is already over."
            };
            throw new BusinessRuleViolationException("CommunityEvents.ChoiceCast.ProposalsClosed", message);
        }

        var activeByAuthor = await dbContext.Set<EventProposal>()
            .CountAsync(
                proposal => proposal.CycleId == cycle.Id
                            && proposal.AuthorUserId == command.AuthorUserId
                            && proposal.Status == EventProposalStatus.Active,
                cancellationToken)
            .ConfigureAwait(false);
        if (activeByAuthor >= series.MaxProposalsPerMember)
        {
            throw new BusinessRuleViolationException(
                "CommunityEvents.ChoiceCast.ProposalLimit",
                $"A member may keep at most {series.MaxProposalsPerMember} proposal(s) in one week.");
        }

        var proposal = EventProposal.Create(
            cycle,
            command.AuthorUserId,
            command.Title,
            command.Description,
            command.Format,
            command.EstimatedMinutes);
        cycle.RecordActivity(nowUtc);
        dbContext.Set<EventProposal>().Add(proposal);
        await SaveWithConflictGuardAsync(
            "The week changed while the proposal was recorded. Reload the week and try again.",
            cancellationToken).ConfigureAwait(false);

        return proposal.ToDto(0, isMine: true);
    }

    public async Task<ProposalVoteDto> CastVoteAsync(CastProposalVoteCommand command, CancellationToken cancellationToken = default)
    {
        var (cycle, series) = await LoadCycleAsync(command.TenantId, command.CycleId, cancellationToken).ConfigureAwait(false);
        var nowUtc = SystemClock.UtcNow;
        EnsureRunning(series);
        cycle.Advance(nowUtc);

        if (!cycle.AcceptsVotesAt(nowUtc))
        {
            var message = cycle.Status switch
            {
                ChoiceCycleStatus.Open => "Voting has not opened yet for this week.",
                ChoiceCycleStatus.Voting => "Voting is closed for this week.",
                _ => "This week's cast is already over."
            };
            throw new BusinessRuleViolationException("CommunityEvents.ChoiceCast.VotingClosed", message);
        }

        var proposal = await dbContext.Set<EventProposal>()
            .SingleOrDefaultAsync(candidate => candidate.Id == command.ProposalId && candidate.CycleId == cycle.Id, cancellationToken)
            .ConfigureAwait(false)
            ?? throw new EntityNotFoundException(nameof(EventProposal), command.ProposalId);
        if (!proposal.IsActive)
        {
            throw new BusinessRuleViolationException(
                "CommunityEvents.ChoiceCast.ProposalInactive",
                "This proposal is no longer an option for the week.");
        }

        var vote = await dbContext.Set<ProposalVote>()
            .SingleOrDefaultAsync(candidate => candidate.CycleId == cycle.Id && candidate.UserId == command.UserId, cancellationToken)
            .ConfigureAwait(false);
        if (vote is null)
        {
            vote = ProposalVote.Cast(cycle, command.UserId, proposal.Id);
            dbContext.Set<ProposalVote>().Add(vote);
        }
        else
        {
            vote.Change(proposal.Id);
        }

        cycle.RecordActivity(nowUtc);
        await SaveWithConflictGuardAsync(
            "The week changed while the vote was recorded. Reload the week and try again.",
            cancellationToken).ConfigureAwait(false);

        return new ProposalVoteDto(vote.Id, cycle.Id, vote.ProposalId);
    }

    public async Task<ChoiceCycleDto> ResolveAsync(ResolveChoiceCycleCommand command, CancellationToken cancellationToken = default)
    {
        var (cycle, series) = await LoadCycleAsync(command.TenantId, command.CycleId, cancellationToken).ConfigureAwait(false);
        CommunityEventsAccess.EnsureManagedBy(series, command.ActorUserId, command.ActorIsTenantAdmin);
        var nowUtc = SystemClock.UtcNow;

        if (!cycle.IsFinal)
        {
            EnsureRunning(series);
            try
            {
                await ResolveNowAsync(cycle, series, HostClosedPrefix, nowUtc, cancellationToken).ConfigureAwait(false);
            }
            catch (DbUpdateException exception) when (CommunityEventsAccess.IsConcurrencyOrUniqueConflict(exception))
            {
                throw new CommunityEventsConflictException(
                    "The week changed while it was being resolved. Reload the week and try again.",
                    exception);
            }
        }

        return await MapAsync(cycle, command.ActorUserId, cancellationToken).ConfigureAwait(false);
    }

    public async Task<ChoiceCycleDto> VoidAsync(VoidChoiceCycleCommand command, CancellationToken cancellationToken = default)
    {
        var (cycle, series) = await LoadCycleAsync(command.TenantId, command.CycleId, cancellationToken).ConfigureAwait(false);
        CommunityEventsAccess.EnsureManagedBy(series, command.ActorUserId, command.ActorIsTenantAdmin);

        // Already decided (a double click, or the worker finished it first): the
        // call is a no-op, exactly like ResolveAsync, instead of driving a
        // transition on a final cast.
        if (cycle.IsFinal)
        {
            return await MapAsync(cycle, command.ActorUserId, cancellationToken).ConfigureAwait(false);
        }

        var nowUtc = SystemClock.UtcNow;

        EnsureRunning(series);
        cycle.Void(command.Reason, nowUtc);
        EndProposals(await LoadActiveProposalsAsync(cycle.Id, cancellationToken).ConfigureAwait(false), null);
        try
        {
            await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateException exception) when (CommunityEventsAccess.IsConcurrencyOrUniqueConflict(exception))
        {
            throw new CommunityEventsConflictException(
                "The week changed while it was being voided. Reload the week and try again.",
                exception);
        }

        return await MapAsync(cycle, command.ActorUserId, cancellationToken).ConfigureAwait(false);
    }

    public async Task<ChoiceCycleDto?> GetAsync(Guid tenantId, Guid cycleId, Guid? viewerUserId, CancellationToken cancellationToken = default)
    {
        var cycle = await dbContext.Set<ChoiceCycle>()
            .SingleOrDefaultAsync(candidate => candidate.Id == cycleId && candidate.TenantId == tenantId, cancellationToken)
            .ConfigureAwait(false);
        if (cycle is null)
        {
            return null;
        }

        var series = await CommunityEventsAccess.LoadSeriesAsync(dbContext, tenantId, cycle.SeriesId, cancellationToken)
            .ConfigureAwait(false);
        var currentCycle = await AdvanceOnReadAsync(cycle, series, SystemClock.UtcNow, cancellationToken).ConfigureAwait(false);
        return await MapAsync(currentCycle, viewerUserId, cancellationToken).ConfigureAwait(false);
    }

    public async Task<ChoiceCycleDto?> GetCurrentAsync(Guid tenantId, Guid seriesId, Guid? viewerUserId, CancellationToken cancellationToken = default)
    {
        var series = await CommunityEventsAccess.LoadSeriesAsync(dbContext, tenantId, seriesId, cancellationToken)
            .ConfigureAwait(false);
        var nowUtc = SystemClock.UtcNow;
        await hydrationService.HydrateAsync(series, nowUtc, cancellationToken).ConfigureAwait(false);

        var upcomingOccurrenceIds = await dbContext.Set<EventOccurrence>()
            .Where(occurrence => occurrence.SeriesId == series.Id
                                 && occurrence.Status == EventOccurrenceStatus.Scheduled
                                 && occurrence.StartsAtUtc > nowUtc)
            .OrderBy(occurrence => occurrence.StartsAtUtc)
            .Select(occurrence => occurrence.Id)
            .Take(CurrentCastScanDepth)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        if (upcomingOccurrenceIds.Count == 0)
        {
            return null;
        }

        var cycles = await dbContext.Set<ChoiceCycle>()
            .Where(cycle => upcomingOccurrenceIds.Contains(cycle.OccurrenceId))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var ordered = upcomingOccurrenceIds
            .Select(occurrenceId => cycles.FirstOrDefault(cycle => cycle.OccurrenceId == occurrenceId))
            .Where(cycle => cycle is not null)
            .Select(cycle => cycle!)
            .ToArray();

        // The cast still open is the one to act on; when every next week is already decided,
        // the nearest one shows what is coming.
        if (ordered.Length == 0)
        {
            return null;
        }

        var current = ordered.FirstOrDefault(cycle => !cycle.IsFinal) ?? ordered[0];
        var currentCycle = await AdvanceOnReadAsync(current, series, nowUtc, cancellationToken).ConfigureAwait(false);
        return await MapAsync(currentCycle, viewerUserId, cancellationToken).ConfigureAwait(false);
    }

    public async Task<int> AdvanceDueCyclesAsync(DateTime nowUtc, CancellationToken cancellationToken = default)
    {
        var dueCycleIds = await dbContext.Set<ChoiceCycle>()
            .AsNoTracking()
            .Where(cycle => (cycle.Status == ChoiceCycleStatus.Open && nowUtc >= cycle.VotingOpensAt)
                            || (cycle.Status == ChoiceCycleStatus.Voting && nowUtc >= cycle.VotingClosesAt))
            .OrderBy(cycle => cycle.VotingOpensAt)
            .Select(cycle => cycle.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var advanced = 0;
        foreach (var cycleId in dueCycleIds)
        {
            try
            {
                if (await AdvanceOneAsync(cycleId, nowUtc, cancellationToken).ConfigureAwait(false))
                {
                    advanced++;
                }
            }
            catch (DbUpdateException exception) when (CommunityEventsAccess.IsConcurrencyOrUniqueConflict(exception))
            {
                // A vote, a proposal or the host's own decision reached this week first. Its rows
                // are consistent; the next pass takes the cast from where that write left it.
                logger.LogInformation(exception, "Week {CycleId} changed while it was being advanced.", cycleId);
                ResetTracker();
            }
        }

        return advanced;
    }

    private async Task<bool> AdvanceOneAsync(Guid cycleId, DateTime nowUtc, CancellationToken cancellationToken)
    {
        var cycle = await dbContext.Set<ChoiceCycle>()
            .SingleOrDefaultAsync(candidate => candidate.Id == cycleId, cancellationToken)
            .ConfigureAwait(false);
        if (cycle is null)
        {
            return false;
        }

        var series = await dbContext.Set<EventSeries>()
            .SingleOrDefaultAsync(candidate => candidate.Id == cycle.SeriesId, cancellationToken)
            .ConfigureAwait(false);
        if (series is null || !series.IsRunning)
        {
            return false;
        }

        var occurrence = await dbContext.Set<EventOccurrence>()
            .SingleOrDefaultAsync(candidate => candidate.Id == cycle.OccurrenceId, cancellationToken)
            .ConfigureAwait(false);
        if (occurrence is null)
        {
            return false;
        }

        if (!occurrence.IsUpcoming(nowUtc))
        {
            cycle.Void(OccurrencePassedNote, nowUtc);
            EndProposals(await LoadActiveProposalsAsync(cycle.Id, cancellationToken).ConfigureAwait(false), null);
            await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return true;
        }

        cycle.Advance(nowUtc);
        if (cycle.Status == ChoiceCycleStatus.Voting && nowUtc >= cycle.VotingClosesAt)
        {
            await ResolveNowAsync(cycle, series, null, nowUtc, cancellationToken).ConfigureAwait(false);
            return true;
        }

        await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return cycle.Status == ChoiceCycleStatus.Voting;
    }

    /// <summary>
    ///     Closes the cast and applies the tally in one save. The cycle row takes part in every
    ///     proposal and vote write, so a vote that lands between the tally and the save fails
    ///     its own write instead of being counted after the fact, and this save fails instead of
    ///     adopting against rows that moved.
    /// </summary>
    private async Task ResolveNowAsync(ChoiceCycle cycle, EventSeries series, string? notePrefix, DateTime nowUtc, CancellationToken cancellationToken)
    {
        var proposals = await dbContext.Set<EventProposal>()
            .Where(proposal => proposal.CycleId == cycle.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var votes = await dbContext.Set<ProposalVote>()
            .Where(vote => vote.CycleId == cycle.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var outcome = ChoiceCastTally.Tally(proposals, votes, series.MinProposals);
        var note = string.IsNullOrEmpty(notePrefix) ? outcome.Note : notePrefix + outcome.Note;

        var occurrence = await dbContext.Set<EventOccurrence>()
            .SingleAsync(candidate => candidate.Id == cycle.OccurrenceId, cancellationToken)
            .ConfigureAwait(false);

        if (outcome.IsVoid || occurrence.Status != EventOccurrenceStatus.Scheduled)
        {
            cycle.Void(note, nowUtc);
            EndProposals(proposals, null);
        }
        else
        {
            var winner = proposals.Single(proposal => proposal.Id == outcome.WinningProposalId);
            cycle.Adopt(winner, note, nowUtc);
            occurrence.Adopt(winner.Id, winner.Title, winner.Description);
            winner.MarkWon();
            EndProposals(proposals, winner.Id);
        }

        await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    /// <summary>Reads move a cast to its voting phase as soon as the clock reaches it, without waiting for the worker.</summary>
    private async Task<ChoiceCycle> AdvanceOnReadAsync(ChoiceCycle cycle, EventSeries series, DateTime nowUtc, CancellationToken cancellationToken)
    {
        if (!series.IsRunning || !cycle.Advance(nowUtc))
        {
            return cycle;
        }

        try
        {
            await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return cycle;
        }
        catch (DbUpdateException exception) when (CommunityEventsAccess.IsConcurrencyOrUniqueConflict(exception))
        {
            // Another host or the worker moved this cast first; nothing is left to
            // save. The in-memory instance still holds the transition that lost, so
            // the response must be mapped from the committed row instead.
            ResetTracker();
            return await dbContext.Set<ChoiceCycle>()
                .AsNoTracking()
                .SingleAsync(candidate => candidate.Id == cycle.Id, cancellationToken)
                .ConfigureAwait(false);
        }
    }

    private async Task<ChoiceCycleDto> MapAsync(ChoiceCycle cycle, Guid? viewerUserId, CancellationToken cancellationToken)
    {
        var proposals = await dbContext.Set<EventProposal>()
            .AsNoTracking()
            .Where(proposal => proposal.CycleId == cycle.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var votesByProposal = await dbContext.Set<ProposalVote>()
            .AsNoTracking()
            .Where(vote => vote.CycleId == cycle.Id)
            .GroupBy(vote => vote.ProposalId)
            .Select(group => new { ProposalId = group.Key, Count = group.Count() })
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var counts = votesByProposal.ToDictionary(item => item.ProposalId, item => item.Count);
        var voteCount = counts.Values.Sum();

        var viewerVoteProposalId = default(Guid?);
        if (viewerUserId is { } viewer)
        {
            viewerVoteProposalId = await dbContext.Set<ProposalVote>()
                .AsNoTracking()
                .Where(vote => vote.CycleId == cycle.Id && vote.UserId == viewer)
                .Select(vote => (Guid?)vote.ProposalId)
                .SingleOrDefaultAsync(cancellationToken)
                .ConfigureAwait(false);
        }

        var occurrenceStartsAtUtc = await dbContext.Set<EventOccurrence>()
            .Where(occurrence => occurrence.Id == cycle.OccurrenceId)
            .Select(occurrence => occurrence.StartsAtUtc)
            .SingleAsync(cancellationToken)
            .ConfigureAwait(false);

        return new ChoiceCycleDto(
            cycle.Id,
            cycle.SeriesId,
            cycle.OccurrenceId,
            cycle.Status,
            cycle.ProposalsOpenAt,
            cycle.VotingOpensAt,
            cycle.VotingClosesAt,
            occurrenceStartsAtUtc,
            cycle.WinningProposalId,
            cycle.ResolutionNote,
            voteCount,
            viewerVoteProposalId,
            proposals
                .OrderByDescending(proposal => counts.GetValueOrDefault(proposal.Id))
                .ThenBy(proposal => proposal.SubmittedAt)
                .ThenBy(proposal => proposal.Id)
                .Select(proposal => proposal.ToDto(counts.GetValueOrDefault(proposal.Id), proposal.AuthorUserId == viewerUserId))
                .ToArray());
    }

    private async Task<(ChoiceCycle Cycle, EventSeries Series)> LoadCycleAsync(Guid tenantId, Guid cycleId, CancellationToken cancellationToken)
    {
        var cycle = await dbContext.Set<ChoiceCycle>()
            .SingleOrDefaultAsync(candidate => candidate.Id == cycleId && candidate.TenantId == tenantId, cancellationToken)
            .ConfigureAwait(false)
            ?? throw new EntityNotFoundException(nameof(ChoiceCycle), cycleId);
        var series = await CommunityEventsAccess.LoadSeriesAsync(dbContext, tenantId, cycle.SeriesId, cancellationToken)
            .ConfigureAwait(false);
        return (cycle, series);
    }

    private async Task<List<EventProposal>> LoadActiveProposalsAsync(Guid cycleId, CancellationToken cancellationToken) =>
        await dbContext.Set<EventProposal>()
            .Where(proposal => proposal.CycleId == cycleId && proposal.Status == EventProposalStatus.Active)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

    /// <summary>Marks every active proposal of a cast as lost, except the one that won.</summary>
    private static void EndProposals(IEnumerable<EventProposal> proposals, Guid? exceptProposalId)
    {
        // Compared in memory: a null identifier in the query would never match a row.
        foreach (var proposal in proposals.Where(proposal => proposal.IsActive && proposal.Id != exceptProposalId))
        {
            proposal.MarkLost();
        }
    }

    private async Task SaveWithConflictGuardAsync(string message, CancellationToken cancellationToken)
    {
        try
        {
            await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateException exception) when (CommunityEventsAccess.IsConcurrencyOrUniqueConflict(exception))
        {
            throw new CommunityEventsConflictException(message, exception);
        }
    }

    private static void EnsureRunning(EventSeries series)
    {
        if (!series.IsRunning)
        {
            throw new BusinessRuleViolationException(
                "CommunityEvents.Series.NotRunning",
                "Proposals and votes need a published series.");
        }
    }

    private void ResetTracker()
    {
        if (dbContext is DbContext context)
        {
            context.ChangeTracker.Clear();
        }
    }
}
