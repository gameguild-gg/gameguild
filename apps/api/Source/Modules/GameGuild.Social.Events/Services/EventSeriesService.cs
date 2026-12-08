using System.Globalization;
using System.Text;
using GameGuild.Social.Events.Contracts;
using Microsoft.EntityFrameworkCore;

namespace GameGuild.Social.Events.Services;

/// <summary>Lifecycle and reads of the recurring event series.</summary>
public interface IEventSeriesService
{
    Task<EventSeriesDto> CreateAsync(CreateEventSeriesCommand command, CancellationToken cancellationToken = default);

    Task<EventSeriesDto?> GetAsync(Guid tenantId, Guid seriesId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<EventSeriesDto>> ListAsync(Guid tenantId, bool includeDrafts, CancellationToken cancellationToken = default);

    Task<EventSeriesDto> SetStatusAsync(SetEventSeriesStatusCommand command, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<EventOccurrenceDto>> GetOccurrencesAsync(GetEventOccurrencesQuery query, CancellationToken cancellationToken = default);

    Task<EventOccurrenceDto> CancelOccurrenceAsync(CancelEventOccurrenceCommand command, CancellationToken cancellationToken = default);
}

public sealed class EventSeriesService(
    IApplicationDbContext dbContext,
    IEventSeriesHydrationService hydrationService) : IEventSeriesService
{
    public const string SeriesConcludedReason = "The series concluded.";

    private static readonly TimeSpan DefaultLookBack = TimeSpan.FromDays(56);
    private static readonly TimeSpan DefaultLookAhead = TimeSpan.FromDays(112);
    private static readonly TimeSpan MaxWindow = TimeSpan.FromDays(730);
    private const int MaxSlugAttempts = 5;

    public async Task<EventSeriesDto> CreateAsync(CreateEventSeriesCommand command, CancellationToken cancellationToken = default)
    {
        // Enforced here as well as in the controller: a command that reaches this service without
        // a tenant administrator behind it is refused, whatever sent it.
        if (!command.ActorIsTenantAdmin)
        {
            throw new AccessDeniedException("Only a tenant administrator can create a series.");
        }

        var timeZone = TimeZoneInfo.FindSystemTimeZoneById(command.TimeZoneId.Trim());
        var recurrence = EventRecurrenceRule.Create(
            command.FirstStartsAtUtc,
            command.DaysOfWeek,
            command.IntervalWeeks,
            command.DurationMinutes,
            timeZone);

        var slugIsDerived = string.IsNullOrWhiteSpace(command.Slug);
        var slug = await EnsureUniqueSlugAsync(
            command.TenantId,
            slugIsDerived ? Slugify(command.Title) : command.Slug!,
            slugIsDerived,
            cancellationToken).ConfigureAwait(false);

        var series = EventSeries.Create(
            command.TenantId,
            command.HostUserId,
            command.Title,
            slug,
            timeZone.Id,
            recurrence,
            command.HorizonWeeks,
            command.ProposalWindowDays,
            command.VoteWindowDays,
            command.MinProposals,
            command.MaxProposalsPerMember,
            command.Description);

        dbContext.Set<EventSeries>().Add(series);
        try
        {
            await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateException exception) when (CommunityEventsAccess.IsUniqueViolation(exception))
        {
            throw new CommunityEventsConflictException(
                "Another series of this tenant took the same slug at the same time.",
                exception);
        }

        return series.ToDto();
    }

    public async Task<EventSeriesDto?> GetAsync(Guid tenantId, Guid seriesId, CancellationToken cancellationToken = default)
    {
        var series = await dbContext.Set<EventSeries>()
            .AsNoTracking()
            .SingleOrDefaultAsync(candidate => candidate.Id == seriesId && candidate.TenantId == tenantId, cancellationToken)
            .ConfigureAwait(false);

        return series?.ToDto();
    }

    public async Task<IReadOnlyList<EventSeriesDto>> ListAsync(Guid tenantId, bool includeDrafts, CancellationToken cancellationToken = default)
    {
        var series = await dbContext.Set<EventSeries>()
            .AsNoTracking()
            .Where(candidate => candidate.TenantId == tenantId && (includeDrafts || candidate.Status != EventSeriesStatus.Draft))
            .OrderBy(candidate => candidate.Title)
            .ThenBy(candidate => candidate.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return series.Select(candidate => candidate.ToDto()).ToArray();
    }

    public async Task<EventSeriesDto> SetStatusAsync(SetEventSeriesStatusCommand command, CancellationToken cancellationToken = default)
    {
        var series = await CommunityEventsAccess.LoadSeriesAsync(dbContext, command.TenantId, command.SeriesId, cancellationToken)
            .ConfigureAwait(false);
        CommunityEventsAccess.EnsureManagedBy(series, command.ActorUserId, command.ActorIsTenantAdmin);
        var nowUtc = SystemClock.UtcNow;

        switch (command.Status)
        {
            case EventSeriesStatus.Published:
                series.Publish(nowUtc);
                await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                await hydrationService.HydrateAsync(series, nowUtc, cancellationToken).ConfigureAwait(false);
                break;

            case EventSeriesStatus.Paused:
                series.Pause(nowUtc);
                await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                break;

            case EventSeriesStatus.Concluded:
                await ConcludeAsync(series, nowUtc, cancellationToken).ConfigureAwait(false);
                break;

            default:
                throw new BusinessRuleViolationException(
                    "CommunityEvents.Series.UnsupportedStatus",
                    "A series can be published, paused or concluded.");
        }

        return series.ToDto();
    }

    public async Task<IReadOnlyList<EventOccurrenceDto>> GetOccurrencesAsync(GetEventOccurrencesQuery query, CancellationToken cancellationToken = default)
    {
        var series = await CommunityEventsAccess.LoadSeriesAsync(dbContext, query.TenantId, query.SeriesId, cancellationToken)
            .ConfigureAwait(false);

        var nowUtc = SystemClock.UtcNow;
        await hydrationService.HydrateAsync(series, nowUtc, cancellationToken).ConfigureAwait(false);

        var fromUtc = query.FromUtc is { } from ? CommunityEventsAccess.AsUtc(from) : nowUtc.Subtract(DefaultLookBack);
        var toUtc = query.ToUtc is { } to ? CommunityEventsAccess.AsUtc(to) : nowUtc.Add(DefaultLookAhead);
        if (toUtc <= fromUtc)
        {
            throw new BusinessRuleViolationException(
                "CommunityEvents.Occurrences.InvalidWindow",
                "The end of the window must be after its start.");
        }

        if (toUtc - fromUtc > MaxWindow)
        {
            toUtc = fromUtc.Add(MaxWindow);
        }

        var occurrences = await dbContext.Set<EventOccurrence>()
            .AsNoTracking()
            .Where(occurrence => occurrence.SeriesId == series.Id
                                  && occurrence.StartsAtUtc >= fromUtc
                                  && occurrence.StartsAtUtc < toUtc)
            .OrderBy(occurrence => occurrence.StartsAtUtc)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        // Every materialized week has exactly one cast; the link lets a client open the
        // results of a past week or the one that is about to happen.
        var occurrenceIds = occurrences.Select(occurrence => occurrence.Id).ToArray();
        var cycles = await dbContext.Set<ChoiceCycle>()
            .AsNoTracking()
            .Where(cycle => occurrenceIds.Contains(cycle.OccurrenceId))
            .Select(cycle => new { cycle.OccurrenceId, cycle.Id, cycle.Status })
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var cycleByOccurrence = cycles.ToDictionary(cycle => cycle.OccurrenceId);

        return occurrences
            .Select(occurrence =>
            {
                var cycle = cycleByOccurrence.GetValueOrDefault(occurrence.Id);
                return occurrence.ToDto(cycle?.Id, cycle?.Status);
            })
            .ToArray();
    }

    public async Task<EventOccurrenceDto> CancelOccurrenceAsync(CancelEventOccurrenceCommand command, CancellationToken cancellationToken = default)
    {
        var occurrence = await dbContext.Set<EventOccurrence>()
            .SingleOrDefaultAsync(candidate => candidate.Id == command.OccurrenceId && candidate.TenantId == command.TenantId, cancellationToken)
            .ConfigureAwait(false)
            ?? throw new EntityNotFoundException(nameof(EventOccurrence), command.OccurrenceId);

        var series = await CommunityEventsAccess.LoadSeriesAsync(dbContext, command.TenantId, occurrence.SeriesId, cancellationToken)
            .ConfigureAwait(false);
        CommunityEventsAccess.EnsureManagedBy(series, command.ActorUserId, command.ActorIsTenantAdmin);

        var nowUtc = SystemClock.UtcNow;
        occurrence.Cancel(command.Reason, nowUtc);
        await CommunityEventsAccess.CancelCyclesAsync(dbContext, [occurrence.Id], command.Reason, nowUtc, cancellationToken)
            .ConfigureAwait(false);
        await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

        return occurrence.ToDto();
    }

    private async Task ConcludeAsync(EventSeries series, DateTime nowUtc, CancellationToken cancellationToken)
    {
        series.Conclude(nowUtc);

        var futureOccurrences = await dbContext.Set<EventOccurrence>()
            .Where(occurrence => occurrence.SeriesId == series.Id
                                 && occurrence.Status == EventOccurrenceStatus.Scheduled
                                 && occurrence.StartsAtUtc > nowUtc)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        foreach (var occurrence in futureOccurrences)
        {
            occurrence.Cancel(SeriesConcludedReason, nowUtc);
        }

        await CommunityEventsAccess.CancelCyclesAsync(
            dbContext,
            futureOccurrences.Select(occurrence => occurrence.Id).ToArray(),
            SeriesConcludedReason,
            nowUtc,
            cancellationToken).ConfigureAwait(false);
        await dbContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private async Task<string> EnsureUniqueSlugAsync(Guid tenantId, string requestedSlug, bool slugIsDerived, CancellationToken cancellationToken)
    {
        var candidate = requestedSlug.Trim().ToLowerInvariant();
        var suffixPrefixLength = Math.Min(candidate.Length, EventSeries.MaxSlugLength - 9);
        var suffixPrefix = candidate[..suffixPrefixLength].TrimEnd('-');

        for (var attempt = 1; attempt <= MaxSlugAttempts; attempt++)
        {
            var suffix = Guid.NewGuid().ToString("N")[..8];
            var slug = attempt == 1
                ? candidate
                : string.IsNullOrEmpty(suffixPrefix) ? suffix : $"{suffixPrefix}-{suffix}";
            var isTaken = await dbContext.Set<EventSeries>()
                .AnyAsync(series => series.TenantId == tenantId && series.Slug == slug, cancellationToken)
                .ConfigureAwait(false);

            if (!isTaken)
            {
                return slug;
            }

            if (!slugIsDerived)
            {
                throw new CommunityEventsConflictException("Another series of this tenant already uses this slug.");
            }
        }

        throw new BusinessRuleViolationException(
            "CommunityEvents.Series.SlugUnavailable",
            "No free slug could be found for the series.");
    }

    /// <summary>Lower-case letters, digits and hyphens from a title; accents dropped.</summary>
    internal static string Slugify(string title)
    {
        var text = title.Trim().Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder(text.Length);

        foreach (var character in text)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(character) == UnicodeCategory.NonSpacingMark)
            {
                continue;
            }

            if (char.IsAsciiLetterOrDigit(character))
            {
                builder.Append(char.ToLowerInvariant(character));
            }
            else if (builder.Length > 0 && builder[^1] != '-')
            {
                builder.Append('-');
            }
        }

        var slug = builder.ToString().TrimEnd('-');
        return slug.Length == 0 ? "event-series" : slug[..Math.Min(slug.Length, EventSeries.MaxSlugLength)];
    }
}
