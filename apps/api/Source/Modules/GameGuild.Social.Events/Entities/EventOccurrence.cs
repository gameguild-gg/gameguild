using GameGuild.Social.Events.Scheduling;

namespace GameGuild.Social.Events;

/// <summary>
///     One materialized week of a series. The row exists ahead of the choice cast so proposals,
///     votes and the adopted content all attach to a stable identity.
/// </summary>
public class EventOccurrence : EntityBase
{
    public const int MaxTitleLength = 160;
    public const int MaxDescriptionLength = 2000;
    public const int MaxCancellationReasonLength = 500;

    private EventOccurrence()
    {
    }

    public new Guid? TenantId { get; private set; }

    public Guid SeriesId { get; private set; }

    /// <summary>1 for the first occurrence of the series, then one more per generated week.</summary>
    public int OccurrenceNo { get; private set; }

    public DateTime StartsAtUtc { get; private set; }

    public DateTime EndsAtUtc { get; private set; }

    /// <summary>Local date the rule produced; makes a time-zone policy drift visible.</summary>
    public DateOnly LocalStartDate { get; private set; }

    /// <summary>True when the local start fell in a spring-forward gap and was shifted past it.</summary>
    public bool DstAdjusted { get; private set; }

    public EventOccurrenceStatus Status { get; private set; }

    /// <summary>Adopted proposal title; null while the week keeps the series title.</summary>
    public string? Title { get; private set; }

    public string? Description { get; private set; }

    public Guid? AdoptedProposalId { get; private set; }

    public string? CancellationReason { get; private set; }

    public DateTime? CancelledAt { get; private set; }

    public DateTime? CompletedAt { get; private set; }

    public static EventOccurrence Create(Guid seriesId, Guid tenantId, EventOccurrenceSlot slot)
    {
        ArgumentNullException.ThrowIfNull(slot);

        return new EventOccurrence
        {
            TenantId = tenantId,
            SeriesId = seriesId,
            OccurrenceNo = slot.OccurrenceNo,
            StartsAtUtc = DateTime.SpecifyKind(slot.StartsAtUtc, DateTimeKind.Utc),
            EndsAtUtc = DateTime.SpecifyKind(slot.EndsAtUtc, DateTimeKind.Utc),
            LocalStartDate = slot.LocalStartDate,
            DstAdjusted = slot.DstAdjusted,
            Status = EventOccurrenceStatus.Scheduled
        };
    }

    /// <summary>True while the week can still receive content from its choice cast.</summary>
    public bool IsUpcoming(DateTime nowUtc) => Status == EventOccurrenceStatus.Scheduled && StartsAtUtc > nowUtc;

    public void Adopt(Guid proposalId, string title, string? description)
    {
        if (Status != EventOccurrenceStatus.Scheduled)
        {
            throw new InvalidStateTransitionException(nameof(EventOccurrence), Status.ToString(), "Adopted");
        }

        // Validated before anything is written: a refused title must leave the week as it was.
        var normalizedTitle = EventText.Require(title, MaxTitleLength, nameof(title));
        var normalizedDescription = EventText.Optional(description, MaxDescriptionLength, nameof(description));

        AdoptedProposalId = proposalId;
        Title = normalizedTitle;
        Description = normalizedDescription;
        MarkUpdated();
    }

    public void Cancel(string reason, DateTime nowUtc)
    {
        if (Status != EventOccurrenceStatus.Scheduled)
        {
            throw new InvalidStateTransitionException(nameof(EventOccurrence), Status.ToString(), nameof(EventOccurrenceStatus.Cancelled));
        }

        var normalizedReason = EventText.Require(reason, MaxCancellationReasonLength, nameof(reason));

        Status = EventOccurrenceStatus.Cancelled;
        CancellationReason = normalizedReason;
        CancelledAt = nowUtc;
        MarkUpdated(nowUtc);
    }

    public void Complete(DateTime nowUtc)
    {
        if (Status != EventOccurrenceStatus.Scheduled)
        {
            return;
        }

        Status = EventOccurrenceStatus.Completed;
        CompletedAt = nowUtc;
        MarkUpdated(nowUtc);
    }

    private void MarkUpdated(DateTime? nowUtc = null)
    {
        UpdatedAt = nowUtc ?? SystemClock.UtcNow;
        Version++;
    }
}
