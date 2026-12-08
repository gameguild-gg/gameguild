using GameGuild.Social.Events.Contracts;

namespace GameGuild.Social.Events.Services;

internal static class CommunityEventsMappings
{
    public static EventSeriesDto ToDto(this EventSeries series) =>
        new(
            series.Id,
            series.TenantId,
            series.Slug,
            series.Title,
            series.Description,
            series.HostUserId,
            series.TimeZoneId,
            series.Recurrence.IntervalWeeks,
            series.Recurrence.DaysOfWeek.Select(day => day.ToString()).ToArray(),
            series.Recurrence.DurationMinutes,
            series.Recurrence.FirstStartsAtUtc,
            series.HorizonWeeks,
            series.ProposalWindowDays,
            series.VoteWindowDays,
            series.MinProposals,
            series.MaxProposalsPerMember,
            series.Status,
            series.CreatedAt,
            series.UpdatedAt);

    public static EventOccurrenceDto ToDto(this EventOccurrence occurrence) => occurrence.ToDto(null, null);

    public static EventOccurrenceDto ToDto(this EventOccurrence occurrence, Guid? choiceCycleId, ChoiceCycleStatus? choiceCycleStatus) =>
        new(
            occurrence.Id,
            occurrence.SeriesId,
            occurrence.OccurrenceNo,
            occurrence.StartsAtUtc,
            occurrence.EndsAtUtc,
            occurrence.LocalStartDate,
            occurrence.DstAdjusted,
            occurrence.Status,
            occurrence.Title,
            occurrence.Description,
            occurrence.AdoptedProposalId,
            occurrence.CancellationReason,
            choiceCycleId,
            choiceCycleStatus);

    public static EventProposalDto ToDto(this EventProposal proposal, int voteCount, bool isMine) =>
        new(
            proposal.Id,
            proposal.CycleId,
            proposal.AuthorUserId,
            proposal.Title,
            proposal.Description,
            proposal.Format,
            proposal.EstimatedMinutes,
            proposal.Status,
            voteCount,
            isMine);
}
