using GameGuild.Social.Events.Scheduling;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace GameGuild.Social.Events.Services;

/// <summary>
///     Generates future weeks of published series and closes the ones already past. A series is
///     materialized within a rolling horizon, so an evergreen weekly event never needs an end date
///     and never accumulates more rows than the horizon holds.
/// </summary>
public interface IEventSeriesHydrationService
{
    /// <summary>Generates the occurrences and cycles the series still lacks inside its horizon.</summary>
    Task<int> HydrateAsync(EventSeries series, DateTime nowUtc, CancellationToken cancellationToken = default);

    /// <summary>Hydrates every published series whose horizon has come close to the clock.</summary>
    Task<int> HydrateDueSeriesAsync(DateTime nowUtc, CancellationToken cancellationToken = default);

    /// <summary>Marks scheduled occurrences whose end has passed as completed.</summary>
    Task<int> CompletePastOccurrencesAsync(DateTime nowUtc, CancellationToken cancellationToken = default);
}

public sealed class EventSeriesHydrationService(
    IApplicationDbContext dbContext,
    ILogger<EventSeriesHydrationService> logger) : IEventSeriesHydrationService
{
    private const int CompletionBatchSize = 500;

    public async Task<int> HydrateAsync(EventSeries series, DateTime nowUtc, CancellationToken cancellationToken = default)
    {
        if (!series.IsRunning || !series.IsDueForHydration(nowUtc))
        {
            return 0;
        }

        var timeZone = TimeZoneInfo.FindSystemTimeZoneById(series.TimeZoneId);
        var horizonUtc = nowUtc.AddDays(series.HorizonWeeks * 7);
        var lastOccurrenceNo = series.LastOccurrenceNo;
        var created = 0;
        var addedOccurrences = new List<EventOccurrence>();
        var addedCycles = new List<ChoiceCycle>();

        try
        {
            foreach (var slot in EventRecurrenceExpander.Enumerate(series.Recurrence, timeZone, horizonUtc))
            {
                if (slot.OccurrenceNo <= lastOccurrenceNo)
                {
                    continue;
                }

                lastOccurrenceNo = slot.OccurrenceNo;

                // A week that ended while the series was paused or away never happened: it keeps
                // its number in the rule, but gets no row and no cast.
                if (slot.EndsAtUtc <= nowUtc)
                {
                    continue;
                }

                var occurrence = EventOccurrence.Create(series.Id, series.TenantId!.Value, slot);
                var cycle = ChoiceCycle.Open(series, occurrence);
                dbContext.Set<EventOccurrence>().Add(occurrence);
                dbContext.Set<ChoiceCycle>().Add(cycle);
                addedOccurrences.Add(occurrence);
                addedCycles.Add(cycle);
                created++;
            }

            series.RecordHydration(lastOccurrenceNo, horizonUtc);
            await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return created;
        }
        catch (DbUpdateException exception) when (CommunityEventsAccess.IsConcurrencyOrUniqueConflict(exception))
        {
            // Another host hydrated this series first: the unique (series, occurrence) index
            // turned this save into a no-op, so the week is not generated twice.
            logger.LogInformation(exception, "Series {SeriesId} was hydrated by another host at the same time.", series.Id);
            RevertHydrationChanges(series, addedOccurrences, addedCycles);
            return 0;
        }
    }

    public async Task<int> HydrateDueSeriesAsync(DateTime nowUtc, CancellationToken cancellationToken = default)
    {
        // The predicate of EventSeries.IsDueForHydration, written for the database.
        var dueSeriesIds = await dbContext.Set<EventSeries>()
            .AsNoTracking()
            .Where(series => series.Status == EventSeriesStatus.Published
                             && (series.GeneratedUntilUtc == null
                                 || series.GeneratedUntilUtc < nowUtc.AddDays(series.ProposalWindowDays + 7)))
            .Select(series => series.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var created = 0;
        foreach (var seriesId in dueSeriesIds)
        {
            var series = await dbContext.Set<EventSeries>()
                .SingleAsync(candidate => candidate.Id == seriesId, cancellationToken)
                .ConfigureAwait(false);
            created += await HydrateAsync(series, nowUtc, cancellationToken).ConfigureAwait(false);
        }

        return created;
    }

    public async Task<int> CompletePastOccurrencesAsync(DateTime nowUtc, CancellationToken cancellationToken = default)
    {
        var pastOccurrences = await dbContext.Set<EventOccurrence>()
            .Where(occurrence => occurrence.Status == EventOccurrenceStatus.Scheduled && occurrence.EndsAtUtc <= nowUtc)
            .OrderBy(occurrence => occurrence.EndsAtUtc)
            .Take(CompletionBatchSize)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        foreach (var occurrence in pastOccurrences)
        {
            occurrence.Complete(nowUtc);
        }

        await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return pastOccurrences.Count;
    }

    private void RevertHydrationChanges(
        EventSeries series,
        IReadOnlyList<EventOccurrence> addedOccurrences,
        IReadOnlyList<ChoiceCycle> addedCycles)
    {
        if (dbContext is not DbContext context)
        {
            return;
        }

        foreach (var occurrence in addedOccurrences)
        {
            context.Entry(occurrence).State = EntityState.Detached;
        }

        foreach (var cycle in addedCycles)
        {
            context.Entry(cycle).State = EntityState.Detached;
        }

        var seriesEntry = context.Entry(series);
        if (seriesEntry.State == EntityState.Modified)
        {
            seriesEntry.CurrentValues.SetValues(seriesEntry.OriginalValues);
            seriesEntry.State = EntityState.Unchanged;
        }
    }
}
