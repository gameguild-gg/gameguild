namespace GameGuild.Social.Events;

/// <summary>
///     A recurring community event series: the weekly rule, the member who hosts it, and the
///     settings of the choice cast that picks each week's content. Future occurrences are
///     materialized in a rolling horizon so an evergreen series needs no end date.
/// </summary>
public class EventSeries : EntityBase
{
    public const int MinHorizonWeeks = 1;
    public const int MaxHorizonWeeks = 26;
    public const int MaxTitleLength = 160;
    public const int MaxDescriptionLength = 2000;
    public const int MaxSlugLength = 160;
    public const int MinWindowDays = 1;
    public const int MaxWindowDays = 28;

    /// <summary>
    ///     Voting closes 72 hours before an occurrence starts, so the host has three days to
    ///     prepare the winning session. A vote window shorter than that can never open.
    /// </summary>
    public const int MinVoteWindowDays = 4;

    /// <summary>Weeks of occurrences kept ahead of the clock (design §6).</summary>
    public const int DefaultHorizonWeeks = 8;
    public const int DefaultProposalWindowDays = 10;
    public const int DefaultVoteWindowDays = 7;
    public const int DefaultMinProposals = 2;
    public const int DefaultMaxProposalsPerMember = 1;

    private EventSeries()
    {
    }

    public new Guid? TenantId { get; private set; }

    /// <summary>Member who runs the series; with a tenant administrator, the only actor allowed to manage it.</summary>
    public Guid HostUserId { get; private set; }

    public string Slug { get; private set; } = string.Empty;

    /// <summary>Title of weeks whose choice cast ended void.</summary>
    public string Title { get; private set; } = string.Empty;

    public string? Description { get; private set; }

    /// <summary>IANA zone the rule's local wall time belongs to.</summary>
    public string TimeZoneId { get; private set; } = string.Empty;

    public EventRecurrenceRule Recurrence { get; private set; } = null!;

    public int HorizonWeeks { get; private set; }

    /// <summary>Number of the last occurrence generated so far; occurrences are numbered from 1.</summary>
    public int LastOccurrenceNo { get; private set; }

    /// <summary>Horizon instant the last hydration covered; the series is due again once the clock nears it.</summary>
    public DateTime? GeneratedUntilUtc { get; private set; }

    /// <summary>Days before an occurrence when its cycle starts accepting proposals.</summary>
    public int ProposalWindowDays { get; private set; }

    /// <summary>Days before an occurrence when voting opens.</summary>
    public int VoteWindowDays { get; private set; }

    /// <summary>Fewer active proposals than this makes the cycle void.</summary>
    public int MinProposals { get; private set; }

    public int MaxProposalsPerMember { get; private set; }

    public EventSeriesStatus Status { get; private set; }

    public DateTime? PublishedAt { get; private set; }

    public DateTime? ConcludedAt { get; private set; }

    public static EventSeries Create(
        Guid tenantId,
        Guid hostUserId,
        string title,
        string slug,
        string timeZoneId,
        EventRecurrenceRule recurrence,
        int horizonWeeks,
        int proposalWindowDays,
        int voteWindowDays,
        int minProposals,
        int maxProposalsPerMember,
        string? description = null)
    {
        ArgumentNullException.ThrowIfNull(recurrence);

        if (horizonWeeks is < MinHorizonWeeks or > MaxHorizonWeeks)
        {
            throw new ArgumentOutOfRangeException(nameof(horizonWeeks), horizonWeeks, "The horizon must be between 1 and 26 weeks.");
        }

        if (proposalWindowDays is < MinWindowDays or > MaxWindowDays)
        {
            throw new ArgumentOutOfRangeException(nameof(proposalWindowDays), proposalWindowDays, "The proposal window must be between 1 and 28 days.");
        }

        if (voteWindowDays is < MinVoteWindowDays || voteWindowDays >= proposalWindowDays)
        {
            throw new ArgumentOutOfRangeException(nameof(voteWindowDays), voteWindowDays, "The vote window must be at least 4 days and shorter than the proposal window.");
        }

        if (horizonWeeks * 7 < proposalWindowDays + 7)
        {
            throw new ArgumentException("The horizon must leave a week beyond the proposal window, or cycles would open late.", nameof(horizonWeeks));
        }

        if (minProposals < 1)
        {
            throw new ArgumentOutOfRangeException(nameof(minProposals), minProposals, "At least one proposal is required.");
        }

        if (maxProposalsPerMember < 1)
        {
            throw new ArgumentOutOfRangeException(nameof(maxProposalsPerMember), maxProposalsPerMember, "A member must be allowed at least one proposal.");
        }

        var normalizedSlug = EventText.Require(slug, MaxSlugLength, nameof(slug)).ToLowerInvariant();
        if (normalizedSlug.Any(character => !(char.IsAsciiLetterOrDigit(character) || character == '-')))
        {
            throw new ArgumentException("A slug may only contain lower-case letters, digits and hyphens.", nameof(slug));
        }

        return new EventSeries
        {
            TenantId = tenantId,
            HostUserId = hostUserId,
            Title = EventText.Require(title, MaxTitleLength, nameof(title)),
            Slug = normalizedSlug,
            Description = EventText.Optional(description, MaxDescriptionLength, nameof(description)),
            TimeZoneId = EventText.Require(timeZoneId, 100, nameof(timeZoneId)),
            Recurrence = recurrence,
            HorizonWeeks = horizonWeeks,
            ProposalWindowDays = proposalWindowDays,
            VoteWindowDays = voteWindowDays,
            MinProposals = minProposals,
            MaxProposalsPerMember = maxProposalsPerMember,
            Status = EventSeriesStatus.Draft
        };
    }

    /// <summary>True while occurrences are generated and cycles advance.</summary>
    public bool IsRunning => Status == EventSeriesStatus.Published;

    public bool CanBeManagedBy(Guid userId, bool isTenantAdmin) => isTenantAdmin || userId == HostUserId;

    /// <summary>True once the horizon has come close enough to the clock to generate more weeks.</summary>
    public bool IsDueForHydration(DateTime nowUtc) =>
        GeneratedUntilUtc is null || GeneratedUntilUtc.Value < nowUtc.AddDays(ProposalWindowDays + 7);

    public void Publish(DateTime nowUtc)
    {
        if (Status is not (EventSeriesStatus.Draft or EventSeriesStatus.Paused))
        {
            throw new InvalidStateTransitionException(nameof(EventSeries), Status.ToString(), nameof(EventSeriesStatus.Published));
        }

        Status = EventSeriesStatus.Published;
        PublishedAt ??= nowUtc;
        MarkUpdated(nowUtc);
    }

    public void Pause(DateTime nowUtc)
    {
        if (Status != EventSeriesStatus.Published)
        {
            throw new InvalidStateTransitionException(nameof(EventSeries), Status.ToString(), nameof(EventSeriesStatus.Paused));
        }

        Status = EventSeriesStatus.Paused;
        MarkUpdated(nowUtc);
    }

    public void Conclude(DateTime nowUtc)
    {
        if (Status == EventSeriesStatus.Concluded)
        {
            throw new InvalidStateTransitionException(nameof(EventSeries), Status.ToString(), nameof(EventSeriesStatus.Concluded));
        }

        Status = EventSeriesStatus.Concluded;
        ConcludedAt = nowUtc;
        MarkUpdated(nowUtc);
    }

    public void RecordHydration(int lastOccurrenceNo, DateTime generatedUntilUtc)
    {
        LastOccurrenceNo = lastOccurrenceNo;
        GeneratedUntilUtc = generatedUntilUtc;
        MarkUpdated(SystemClock.UtcNow);
    }

    private void MarkUpdated(DateTime nowUtc)
    {
        UpdatedAt = nowUtc;
        Version++;
    }
}
