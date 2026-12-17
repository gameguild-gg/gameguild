using System.Text.RegularExpressions;
using FluentValidation;
using GameGuild.Social.Events.Contracts;

namespace GameGuild.Social.Events.Validation;

/// <summary>
///     Request validation of the community events API. Every rule here answers 400 before the
///     domain is reached; the entities keep their own guards for callers that skip the pipeline.
/// </summary>
public sealed partial class CreateEventSeriesCommandValidator : AbstractValidator<CreateEventSeriesCommand>
{
    public const int MaxMinProposals = 20;
    public const int MaxMaxProposalsPerMember = 10;

    public CreateEventSeriesCommandValidator()
    {
        RuleFor(command => command.TenantId).NotEmpty().WithMessage("Tenant ID is required.");
        RuleFor(command => command.HostUserId).NotEmpty().WithMessage("Host user ID is required.");
        RuleFor(command => command.Title).NotEmpty().WithMessage("Title is required.")
            .MaximumLength(EventSeries.MaxTitleLength).WithMessage($"Title cannot exceed {EventSeries.MaxTitleLength} characters.");
        RuleFor(command => command.Slug).MaximumLength(EventSeries.MaxSlugLength).WithMessage($"Slug cannot exceed {EventSeries.MaxSlugLength} characters.")
            .Matches(SlugPattern()).When(command => !string.IsNullOrWhiteSpace(command.Slug))
            .WithMessage("A slug may only contain letters, digits and hyphens.");
        RuleFor(command => command.Description).MaximumLength(EventSeries.MaxDescriptionLength)
            .WithMessage($"Description cannot exceed {EventSeries.MaxDescriptionLength} characters.");
        RuleFor(command => command.TimeZoneId).NotEmpty().WithMessage("Time zone is required.")
            .MaximumLength(100).WithMessage("Time zone cannot exceed 100 characters.")
            .Must(BeKnownTimeZone).WithMessage("Unknown time zone identifier; use an IANA id such as America/Sao_Paulo.");
        RuleFor(command => command.FirstStartsAtUtc).NotEmpty().WithMessage("The first start is required.")
            .GreaterThan(_ => SystemClock.UtcNow).WithMessage("The first occurrence must start in the future.")
            .Must(FallOnASeriesDay).WithMessage("The first occurrence must fall on one of the series weekdays in its time zone.");
        RuleFor(command => command.DaysOfWeek).NotEmpty().WithMessage("At least one weekday is required.")
            .Must(days => days is not null && days.All(day => Enum.IsDefined(day)))
            .WithMessage("Every weekday must be a valid day of the week.");
        RuleFor(command => command.IntervalWeeks).InclusiveBetween(EventRecurrenceRule.MinIntervalWeeks, EventRecurrenceRule.MaxIntervalWeeks)
            .WithMessage("The interval must be between 1 and 52 weeks.");
        RuleFor(command => command.DurationMinutes).InclusiveBetween(1, EventRecurrenceRule.MaxDurationMinutes)
            .WithMessage("The duration must be between 1 and 1440 minutes.");
        RuleFor(command => command.ProposalWindowDays).InclusiveBetween(EventSeries.MinWindowDays, EventSeries.MaxWindowDays)
            .WithMessage("The proposal window must be between 1 and 28 days.");
        RuleFor(command => command.VoteWindowDays).GreaterThanOrEqualTo(EventSeries.MinVoteWindowDays)
            .WithMessage("The vote window must be at least 4 days.")
            .LessThanOrEqualTo(EventSeries.MaxWindowDays)
            .Must((command, voteWindowDays) => voteWindowDays < command.ProposalWindowDays)
            .WithMessage("The vote window must be shorter than the proposal window.");
        RuleFor(command => command.HorizonWeeks).InclusiveBetween(EventSeries.MinHorizonWeeks, EventSeries.MaxHorizonWeeks)
            .WithMessage("The horizon must be between 1 and 26 weeks.")
            .Must((command, horizonWeeks) => horizonWeeks * 7 >= command.ProposalWindowDays + 7)
            .WithMessage("The horizon must leave a week beyond the proposal window.");
        RuleFor(command => command.MinProposals).InclusiveBetween(1, MaxMinProposals)
            .WithMessage($"The minimum number of proposals must be between 1 and {MaxMinProposals}.");
        RuleFor(command => command.MaxProposalsPerMember).InclusiveBetween(1, MaxMaxProposalsPerMember)
            .WithMessage($"The proposal limit per member must be between 1 and {MaxMaxProposalsPerMember}.");
    }

    [GeneratedRegex("^[A-Za-z0-9-]*$")]
    private static partial Regex SlugPattern();

    private static bool BeKnownTimeZone(string? timeZoneId)
    {
        if (string.IsNullOrWhiteSpace(timeZoneId))
        {
            return false;
        }

        try
        {
            TimeZoneInfo.FindSystemTimeZoneById(timeZoneId.Trim());
            return true;
        }
        catch (Exception exception) when (exception is TimeZoneNotFoundException or InvalidTimeZoneException)
        {
            return false;
        }
    }

    private static bool FallOnASeriesDay(CreateEventSeriesCommand command, DateTime firstStartsAtUtc)
    {
        if (command.DaysOfWeek is null || string.IsNullOrWhiteSpace(command.TimeZoneId))
        {
            return false;
        }

        try
        {
            var timeZone = TimeZoneInfo.FindSystemTimeZoneById(command.TimeZoneId.Trim());
            var localStart = TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(firstStartsAtUtc, DateTimeKind.Utc), timeZone);
            return command.DaysOfWeek.Contains(localStart.DayOfWeek);
        }
        catch (Exception exception) when (exception is TimeZoneNotFoundException or InvalidTimeZoneException)
        {
            return false;
        }
    }
}

public sealed class SetEventSeriesStatusCommandValidator : AbstractValidator<SetEventSeriesStatusCommand>
{
    public SetEventSeriesStatusCommandValidator()
    {
        RuleFor(command => command.TenantId).NotEmpty().WithMessage("Tenant ID is required.");
        RuleFor(command => command.SeriesId).NotEmpty().WithMessage("Series ID is required.");
        RuleFor(command => command.ActorUserId).NotEmpty().WithMessage("Actor user ID is required.");
        RuleFor(command => command.Status).IsInEnum().WithMessage("Unknown series status.");
    }
}

public sealed class CancelEventOccurrenceCommandValidator : AbstractValidator<CancelEventOccurrenceCommand>
{
    public CancelEventOccurrenceCommandValidator()
    {
        RuleFor(command => command.TenantId).NotEmpty().WithMessage("Tenant ID is required.");
        RuleFor(command => command.OccurrenceId).NotEmpty().WithMessage("Occurrence ID is required.");
        RuleFor(command => command.ActorUserId).NotEmpty().WithMessage("Actor user ID is required.");
        RuleFor(command => command.Reason).NotEmpty().WithMessage("Cancellation reason is required.")
            .MaximumLength(EventOccurrence.MaxCancellationReasonLength)
            .WithMessage($"Cancellation reason cannot exceed {EventOccurrence.MaxCancellationReasonLength} characters.");
    }
}

public sealed class SubmitEventProposalCommandValidator : AbstractValidator<SubmitEventProposalCommand>
{
    public SubmitEventProposalCommandValidator()
    {
        RuleFor(command => command.TenantId).NotEmpty().WithMessage("Tenant ID is required.");
        RuleFor(command => command.CycleId).NotEmpty().WithMessage("Cycle ID is required.");
        RuleFor(command => command.AuthorUserId).NotEmpty().WithMessage("Author user ID is required.");
        RuleFor(command => command.Title).NotEmpty().WithMessage("Title is required.")
            .MaximumLength(EventProposal.MaxTitleLength).WithMessage($"Title cannot exceed {EventProposal.MaxTitleLength} characters.");
        RuleFor(command => command.Description).MaximumLength(EventProposal.MaxDescriptionLength)
            .WithMessage($"Description cannot exceed {EventProposal.MaxDescriptionLength} characters.");
        RuleFor(command => command.Format).MaximumLength(EventProposal.MaxFormatLength)
            .WithMessage($"Format cannot exceed {EventProposal.MaxFormatLength} characters.");
        RuleFor(command => command.EstimatedMinutes).InclusiveBetween(EventProposal.MinEstimatedMinutes, EventProposal.MaxEstimatedMinutes)
            .When(command => command.EstimatedMinutes.HasValue)
            .WithMessage("The estimate must be between 5 and 1440 minutes.");
    }
}

public sealed class CastProposalVoteCommandValidator : AbstractValidator<CastProposalVoteCommand>
{
    public CastProposalVoteCommandValidator()
    {
        RuleFor(command => command.TenantId).NotEmpty().WithMessage("Tenant ID is required.");
        RuleFor(command => command.CycleId).NotEmpty().WithMessage("Cycle ID is required.");
        RuleFor(command => command.UserId).NotEmpty().WithMessage("User ID is required.");
        RuleFor(command => command.ProposalId).NotEmpty().WithMessage("Proposal ID is required.");
    }
}

public sealed class ResolveChoiceCycleCommandValidator : AbstractValidator<ResolveChoiceCycleCommand>
{
    public ResolveChoiceCycleCommandValidator()
    {
        RuleFor(command => command.TenantId).NotEmpty().WithMessage("Tenant ID is required.");
        RuleFor(command => command.CycleId).NotEmpty().WithMessage("Cycle ID is required.");
        RuleFor(command => command.ActorUserId).NotEmpty().WithMessage("Actor user ID is required.");
    }
}

public sealed class VoidChoiceCycleCommandValidator : AbstractValidator<VoidChoiceCycleCommand>
{
    public VoidChoiceCycleCommandValidator()
    {
        RuleFor(command => command.TenantId).NotEmpty().WithMessage("Tenant ID is required.");
        RuleFor(command => command.CycleId).NotEmpty().WithMessage("Cycle ID is required.");
        RuleFor(command => command.ActorUserId).NotEmpty().WithMessage("Actor user ID is required.");
        RuleFor(command => command.Reason).NotEmpty().WithMessage("A reason is required.")
            .MaximumLength(ChoiceCycle.MaxResolutionNoteLength)
            .WithMessage($"The reason cannot exceed {ChoiceCycle.MaxResolutionNoteLength} characters.");
    }
}

public sealed class GetEventSeriesQueryValidator : AbstractValidator<GetEventSeriesQuery>
{
    public GetEventSeriesQueryValidator()
    {
        RuleFor(query => query.TenantId).NotEmpty().WithMessage("Tenant ID is required.");
        RuleFor(query => query.SeriesId).NotEmpty().WithMessage("Series ID is required.");
    }
}

public sealed class ListEventSeriesQueryValidator : AbstractValidator<ListEventSeriesQuery>
{
    public ListEventSeriesQueryValidator()
    {
        RuleFor(query => query.TenantId).NotEmpty().WithMessage("Tenant ID is required.");
    }
}

public sealed class GetEventOccurrencesQueryValidator : AbstractValidator<GetEventOccurrencesQuery>
{
    public GetEventOccurrencesQueryValidator()
    {
        RuleFor(query => query.TenantId).NotEmpty().WithMessage("Tenant ID is required.");
        RuleFor(query => query.SeriesId).NotEmpty().WithMessage("Series ID is required.");
    }
}

public sealed class GetCurrentChoiceCycleQueryValidator : AbstractValidator<GetCurrentChoiceCycleQuery>
{
    public GetCurrentChoiceCycleQueryValidator()
    {
        RuleFor(query => query.TenantId).NotEmpty().WithMessage("Tenant ID is required.");
        RuleFor(query => query.SeriesId).NotEmpty().WithMessage("Series ID is required.");
    }
}

public sealed class GetChoiceCycleQueryValidator : AbstractValidator<GetChoiceCycleQuery>
{
    public GetChoiceCycleQueryValidator()
    {
        RuleFor(query => query.TenantId).NotEmpty().WithMessage("Tenant ID is required.");
        RuleFor(query => query.CycleId).NotEmpty().WithMessage("Cycle ID is required.");
    }
}
