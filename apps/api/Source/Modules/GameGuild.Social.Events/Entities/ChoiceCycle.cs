namespace GameGuild.Social.Events;

/// <summary>
///     One week's choice cast, anchored on the occurrence the community is choosing content for.
///     The windows derive from the occurrence start and the series settings.
/// </summary>
public class ChoiceCycle : EntityBase
{
    /// <summary>Voting closes this many hours before the occurrence starts.</summary>
    public const int VotingClosesHoursBefore = 72;

    public const int MaxResolutionNoteLength = 500;

    private ChoiceCycle()
    {
    }

    public new Guid? TenantId { get; private set; }

    public Guid SeriesId { get; private set; }

    public Guid OccurrenceId { get; private set; }

    public ChoiceCycleStatus Status { get; private set; }

    public DateTime ProposalsOpenAt { get; private set; }

    public DateTime VotingOpensAt { get; private set; }

    public DateTime VotingClosesAt { get; private set; }

    public Guid? WinningProposalId { get; private set; }

    public DateTime? ResolvedAt { get; private set; }

    public string? ResolutionNote { get; private set; }

    public static ChoiceCycle Open(EventSeries series, EventOccurrence occurrence)
    {
        ArgumentNullException.ThrowIfNull(series);
        ArgumentNullException.ThrowIfNull(occurrence);

        var startsAt = occurrence.StartsAtUtc;
        return new ChoiceCycle
        {
            TenantId = series.TenantId,
            SeriesId = series.Id,
            OccurrenceId = occurrence.Id,
            Status = ChoiceCycleStatus.Open,
            ProposalsOpenAt = startsAt.AddDays(-series.ProposalWindowDays),
            VotingOpensAt = startsAt.AddDays(-series.VoteWindowDays),
            VotingClosesAt = startsAt.AddHours(-VotingClosesHoursBefore)
        };
    }

    public bool IsFinal => Status is ChoiceCycleStatus.Adopted or ChoiceCycleStatus.Void or ChoiceCycleStatus.Cancelled;

    public bool AcceptsProposalsAt(DateTime nowUtc) =>
        Status == ChoiceCycleStatus.Open && nowUtc >= ProposalsOpenAt && nowUtc < VotingOpensAt;

    public bool AcceptsVotesAt(DateTime nowUtc) => Status == ChoiceCycleStatus.Voting && nowUtc < VotingClosesAt;

    /// <summary>Moves the cycle from proposals to voting.</summary>
    public void StartVoting(DateTime nowUtc)
    {
        if (Status != ChoiceCycleStatus.Open)
        {
            throw new InvalidStateTransitionException(nameof(ChoiceCycle), Status.ToString(), nameof(ChoiceCycleStatus.Voting));
        }

        Status = ChoiceCycleStatus.Voting;
        MarkUpdated(nowUtc);
    }

    /// <summary>
    ///     Takes part in a write about this cycle. Every proposal and every vote writes the cycle
    ///     row too, so a phase change or a resolution that happens at the same moment conflicts
    ///     with it instead of being counted after the fact.
    /// </summary>
    public void RecordActivity(DateTime nowUtc) => MarkUpdated(nowUtc);

    /// <summary>Moves the clock-driven phase forward when its window has been reached.</summary>
    public bool Advance(DateTime nowUtc)
    {
        if (Status == ChoiceCycleStatus.Open && nowUtc >= VotingOpensAt)
        {
            StartVoting(nowUtc);
            return true;
        }

        return false;
    }

    /// <summary>
    ///     Ends the cast with a winner. Voting is already over by the clock, or the host closed
    ///     it early; the winner becomes the occurrence's content in the same operation.
    /// </summary>
    public void Adopt(EventProposal winner, string? note, DateTime nowUtc)
    {
        ArgumentNullException.ThrowIfNull(winner);
        EnsureCanBeResolved();

        // Validated before anything is written: a refused note must leave the cast as it was.
        var normalizedNote = EventText.Optional(note, MaxResolutionNoteLength, nameof(note));

        Status = ChoiceCycleStatus.Adopted;
        WinningProposalId = winner.Id;
        ResolvedAt = nowUtc;
        ResolutionNote = normalizedNote;
        MarkUpdated(nowUtc);
    }

    /// <summary>Ends the cast without content: the week keeps the series title.</summary>
    public void Void(string note, DateTime nowUtc)
    {
        EnsureCanBeResolved();

        var normalizedNote = EventText.Require(note, MaxResolutionNoteLength, nameof(note));

        Status = ChoiceCycleStatus.Void;
        ResolvedAt = nowUtc;
        ResolutionNote = normalizedNote;
        MarkUpdated(nowUtc);
    }

    /// <summary>Ends the cast because its occurrence will not happen.</summary>
    public void Cancel(string note, DateTime nowUtc)
    {
        if (IsFinal)
        {
            return;
        }

        var normalizedNote = EventText.Require(note, MaxResolutionNoteLength, nameof(note));

        Status = ChoiceCycleStatus.Cancelled;
        ResolvedAt = nowUtc;
        ResolutionNote = normalizedNote;
        MarkUpdated(nowUtc);
    }

    private void EnsureCanBeResolved()
    {
        if (IsFinal)
        {
            throw new InvalidStateTransitionException(nameof(ChoiceCycle), Status.ToString(), "Resolved");
        }
    }

    private void MarkUpdated(DateTime nowUtc)
    {
        UpdatedAt = nowUtc;
        Version++;
    }
}
