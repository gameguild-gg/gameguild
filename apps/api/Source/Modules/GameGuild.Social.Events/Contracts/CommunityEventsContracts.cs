using GameGuild.CQRS;

namespace GameGuild.Social.Events.Contracts;

/// <summary>A recurring community event series with the settings of its cast.</summary>
public sealed record EventSeriesDto(
    Guid Id,
    Guid? TenantId,
    string Slug,
    string Title,
    string? Description,
    Guid HostUserId,
    string TimeZoneId,
    int IntervalWeeks,
    IReadOnlyList<string> DaysOfWeek,
    int DurationMinutes,
    DateTime FirstStartsAtUtc,
    int HorizonWeeks,
    int ProposalWindowDays,
    int VoteWindowDays,
    int MinProposals,
    int MaxProposalsPerMember,
    EventSeriesStatus Status,
    DateTime CreatedAt,
    DateTime UpdatedAt);

/// <summary>
///     One week of a series. <see cref="Title"/> stays null until a cast adopts an option onto
///     the week.
/// </summary>
public sealed record EventOccurrenceDto(
    Guid Id,
    Guid SeriesId,
    int OccurrenceNo,
    DateTime StartsAtUtc,
    DateTime EndsAtUtc,
    DateOnly LocalStartDate,
    bool DstAdjusted,
    EventOccurrenceStatus Status,
    string? Title,
    string? Description,
    Guid? AdoptedProposalId,
    string? CancellationReason,
    Guid? ChoiceCycleId,
    ChoiceCycleStatus? ChoiceCycleStatus);

/// <summary>An option proposed for one week, with the votes it has so far.</summary>
public sealed record EventProposalDto(
    Guid Id,
    Guid CycleId,
    Guid AuthorUserId,
    string Title,
    string? Description,
    string? Format,
    int? EstimatedMinutes,
    EventProposalStatus Status,
    int VoteCount,
    bool IsMine);

/// <summary>The vote of one member on one cast.</summary>
public sealed record ProposalVoteDto(
    Guid Id,
    Guid CycleId,
    Guid ProposalId);

/// <summary>One cycle with its live tally, ordered by votes and then by submission time.</summary>
public sealed record ChoiceCycleDto(
    Guid Id,
    Guid SeriesId,
    Guid OccurrenceId,
    ChoiceCycleStatus Status,
    DateTime ProposalsOpenAt,
    DateTime VotingOpensAt,
    DateTime VotingClosesAt,
    DateTime OccurrenceStartsAtUtc,
    Guid? WinningProposalId,
    string? ResolutionNote,
    int VoteCount,
    Guid? ViewerVoteProposalId,
    IReadOnlyList<EventProposalDto> Proposals);

/// <summary>
///     Creates a draft series. Only a tenant administrator may create one: the flag comes from the
///     validated actor and the service refuses the command without it, whatever sent it.
/// </summary>
public sealed record CreateEventSeriesCommand(
    Guid TenantId,
    Guid HostUserId,
    string Title,
    string? Slug,
    string? Description,
    string TimeZoneId,
    DateTime FirstStartsAtUtc,
    IReadOnlyList<DayOfWeek> DaysOfWeek,
    int IntervalWeeks,
    int DurationMinutes,
    int HorizonWeeks,
    int ProposalWindowDays,
    int VoteWindowDays,
    int MinProposals,
    int MaxProposalsPerMember,
    bool ActorIsTenantAdmin) : ICommand<EventSeriesDto>;

/// <summary>Moves a series to <see cref="EventSeriesStatus.Published"/> (publish or resume), <see cref="EventSeriesStatus.Paused"/> or <see cref="EventSeriesStatus.Concluded"/>.</summary>
public sealed record SetEventSeriesStatusCommand(
    Guid TenantId,
    Guid SeriesId,
    Guid ActorUserId,
    bool ActorIsTenantAdmin,
    EventSeriesStatus Status) : ICommand<EventSeriesDto>;

public sealed record CancelEventOccurrenceCommand(
    Guid TenantId,
    Guid OccurrenceId,
    Guid ActorUserId,
    bool ActorIsTenantAdmin,
    string Reason) : ICommand<EventOccurrenceDto>;

public sealed record SubmitEventProposalCommand(
    Guid TenantId,
    Guid CycleId,
    Guid AuthorUserId,
    string Title,
    string? Description,
    string? Format,
    int? EstimatedMinutes) : ICommand<EventProposalDto>;

public sealed record CastProposalVoteCommand(
    Guid TenantId,
    Guid CycleId,
    Guid UserId,
    Guid ProposalId) : ICommand<ProposalVoteDto>;

/// <summary>Host action: closes the voting now and tallies the votes cast so far.</summary>
public sealed record ResolveChoiceCycleCommand(
    Guid TenantId,
    Guid CycleId,
    Guid ActorUserId,
    bool ActorIsTenantAdmin) : ICommand<ChoiceCycleDto>;

/// <summary>Host action: ends the cast without content; the week keeps the series title.</summary>
public sealed record VoidChoiceCycleCommand(
    Guid TenantId,
    Guid CycleId,
    Guid ActorUserId,
    bool ActorIsTenantAdmin,
    string Reason) : ICommand<ChoiceCycleDto>;

public sealed record GetEventSeriesQuery(Guid TenantId, Guid SeriesId) : IQuery<EventSeriesDto?>;

public sealed record ListEventSeriesQuery(Guid TenantId, bool IncludeDrafts) : IQuery<IReadOnlyList<EventSeriesDto>>;

public sealed record GetEventOccurrencesQuery(
    Guid TenantId,
    Guid SeriesId,
    DateTime? FromUtc,
    DateTime? ToUtc) : IQuery<IReadOnlyList<EventOccurrenceDto>>;

/// <summary>The cycle of the next upcoming occurrence: the week the community is choosing now.</summary>
public sealed record GetCurrentChoiceCycleQuery(Guid TenantId, Guid SeriesId, Guid? ViewerUserId) : IQuery<ChoiceCycleDto?>;

public sealed record GetChoiceCycleQuery(Guid TenantId, Guid CycleId, Guid? ViewerUserId) : IQuery<ChoiceCycleDto?>;
