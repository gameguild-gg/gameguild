namespace GameGuild.Social.Events;

/// <summary>One option the community can choose for a week.</summary>
public class EventProposal : EntityBase
{
    public const int MaxTitleLength = 160;
    public const int MaxDescriptionLength = 2000;
    public const int MaxFormatLength = 40;
    public const int MinEstimatedMinutes = 5;
    public const int MaxEstimatedMinutes = 1440;

    private EventProposal()
    {
    }

    public new Guid? TenantId { get; private set; }

    public Guid CycleId { get; private set; }

    public Guid AuthorUserId { get; private set; }

    public string Title { get; private set; } = string.Empty;

    public string? Description { get; private set; }

    /// <summary>Free-form label such as <c>talk</c>, <c>workshop</c> or <c>panel</c>.</summary>
    public string? Format { get; private set; }

    public int? EstimatedMinutes { get; private set; }

    public EventProposalStatus Status { get; private set; }

    /// <summary>Submission instant; the first tie-break of the tally.</summary>
    public DateTime SubmittedAt { get; private set; }

    public static EventProposal Create(
        ChoiceCycle cycle,
        Guid authorUserId,
        string title,
        string? description = null,
        string? format = null,
        int? estimatedMinutes = null)
    {
        ArgumentNullException.ThrowIfNull(cycle);

        if (estimatedMinutes is (< MinEstimatedMinutes or > MaxEstimatedMinutes))
        {
            throw new ArgumentOutOfRangeException(nameof(estimatedMinutes), estimatedMinutes, "The estimate must be between 5 and 1440 minutes.");
        }

        return new EventProposal
        {
            TenantId = cycle.TenantId,
            CycleId = cycle.Id,
            AuthorUserId = authorUserId,
            Title = EventText.Require(title, MaxTitleLength, nameof(title)),
            Description = EventText.Optional(description, MaxDescriptionLength, nameof(description)),
            Format = EventText.Optional(format, MaxFormatLength, nameof(format)),
            EstimatedMinutes = estimatedMinutes,
            Status = EventProposalStatus.Active,
            SubmittedAt = SystemClock.UtcNow
        };
    }

    public bool IsActive => Status == EventProposalStatus.Active;

    public void MarkWon()
    {
        Status = EventProposalStatus.Won;
        MarkUpdated();
    }

    public void MarkLost()
    {
        Status = EventProposalStatus.Lost;
        MarkUpdated();
    }

    private void MarkUpdated()
    {
        UpdatedAt = SystemClock.UtcNow;
        Version++;
    }
}
