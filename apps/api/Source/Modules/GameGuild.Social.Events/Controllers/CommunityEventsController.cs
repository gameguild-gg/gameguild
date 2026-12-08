using GameGuild.CQRS;
using GameGuild.Identity.Context.Actors;
using GameGuild.Social.Events.Contracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace GameGuild.Social.Events.Controllers;

/// <summary>
///     Creates a draft series. The first occurrence anchors the rule and must fall on one of the
///     weekdays, at the local time of the series.
/// </summary>
public sealed record CreateEventSeriesRequest(
    string Title,
    string? Slug,
    string? Description,
    string TimeZoneId,
    DateTime FirstStartsAtUtc,
    IReadOnlyList<DayOfWeek> DaysOfWeek,
    int IntervalWeeks = 1,
    int DurationMinutes = 60,
    int HorizonWeeks = EventSeries.DefaultHorizonWeeks,
    int ProposalWindowDays = EventSeries.DefaultProposalWindowDays,
    int VoteWindowDays = EventSeries.DefaultVoteWindowDays,
    int MinProposals = EventSeries.DefaultMinProposals,
    int MaxProposalsPerMember = EventSeries.DefaultMaxProposalsPerMember,
    Guid? HostUserId = null);

/// <summary>Publish (also resumes a paused series), pause or conclude.</summary>
public sealed record SetEventSeriesStatusRequest(EventSeriesStatus Status);

/// <summary>Cancels one week; the reason is kept on the week.</summary>
public sealed record CancelEventOccurrenceRequest(string Reason);

[ApiController]
[Route("api/social/events")]
// One tag for both controllers of the module, so the generated client exposes a single module.
[Tags("social/events")]
[Authorize]
public sealed class CommunityEventsController(
    ISender sender,
    IActorContextAccessor actorContextAccessor) : ControllerBase
{
    /// <summary>Lists the series of the tenant; drafts are listed only by a tenant administrator.</summary>
    [HttpGet("series")]
    [ProducesResponseType(typeof(IReadOnlyList<EventSeriesDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<EventSeriesDto>>> List([FromQuery] bool includeDrafts, CancellationToken cancellationToken)
    {
        var actor = actorContextAccessor.ActorContext;
        if (actor.TenantId is not { } tenantId)
        {
            return Forbid();
        }

        // Drafts are work in progress; only a tenant administrator lists them all.
        var series = await sender.Send(
            new ListEventSeriesQuery(tenantId, includeDrafts && actor.IsTenantAdmin),
            cancellationToken).ConfigureAwait(false);
        return Ok(series);
    }

    /// <summary>
    ///     Creates a draft series. Creating one needs a tenant administrator, decided on the
    ///     validated actor (as the tenant administration endpoints do) rather than on a policy row.
    /// </summary>
    /// <response code="403">The caller is not a tenant administrator, or has no tenant.</response>
    [HttpPost("series")]
    [ProducesResponseType(typeof(EventSeriesDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<EventSeriesDto>> Create(CreateEventSeriesRequest request, CancellationToken cancellationToken)
    {
        var actor = actorContextAccessor.ActorContext;
        var hostUserId = request.HostUserId ?? actor.SubjectIdAsGuid;
        if (actor.TenantId is not { } tenantId || hostUserId is not { } hostId || !actor.IsTenantAdmin)
        {
            return Forbid();
        }

        var series = await sender.Send(
            new CreateEventSeriesCommand(
                tenantId,
                hostId,
                request.Title,
                request.Slug,
                request.Description,
                request.TimeZoneId,
                request.FirstStartsAtUtc,
                request.DaysOfWeek,
                request.IntervalWeeks,
                request.DurationMinutes,
                request.HorizonWeeks,
                request.ProposalWindowDays,
                request.VoteWindowDays,
                request.MinProposals,
                request.MaxProposalsPerMember,
                actor.IsTenantAdmin),
            cancellationToken).ConfigureAwait(false);

        return CreatedAtAction(nameof(Get), new { seriesId = series.Id }, series);
    }

    /// <summary>Gets one series of the tenant.</summary>
    /// <response code="404">No series of the tenant has that identifier.</response>
    [HttpGet("series/{seriesId:guid}")]
    [ProducesResponseType(typeof(EventSeriesDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<EventSeriesDto>> Get(Guid seriesId, CancellationToken cancellationToken)
    {
        if (actorContextAccessor.ActorContext.TenantId is not { } tenantId)
        {
            return Forbid();
        }

        var series = await sender.Send(new GetEventSeriesQuery(tenantId, seriesId), cancellationToken).ConfigureAwait(false);
        return series is null ? NotFound() : Ok(series);
    }

    /// <summary>
    ///     Publishes a draft (also resumes a paused series), pauses or concludes a series. Needs the
    ///     host of the series or a tenant administrator.
    /// </summary>
    /// <response code="403">The caller is neither the host of the series nor a tenant administrator.</response>
    /// <response code="404">No series of the tenant has that identifier.</response>
    /// <response code="422">The series cannot move to the requested status.</response>
    [HttpPost("series/{seriesId:guid}/status")]
    [ProducesResponseType(typeof(EventSeriesDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<ActionResult<EventSeriesDto>> SetStatus(Guid seriesId, SetEventSeriesStatusRequest request, CancellationToken cancellationToken)
    {
        if (actorContextAccessor.ActorContext is not { TenantId: { } tenantId, SubjectIdAsGuid: { } actorUserId })
        {
            return Forbid();
        }

        var series = await sender.Send(
            new SetEventSeriesStatusCommand(
                tenantId,
                seriesId,
                actorUserId,
                actorContextAccessor.ActorContext.IsTenantAdmin,
                request.Status),
            cancellationToken).ConfigureAwait(false);
        return Ok(series);
    }

    /// <summary>
    ///     Lists the weeks of a series inside a window; without a window, from eight weeks back to
    ///     sixteen weeks ahead. Each week carries the identifier and status of its cast.
    /// </summary>
    /// <response code="404">No series of the tenant has that identifier.</response>
    [HttpGet("series/{seriesId:guid}/occurrences")]
    [ProducesResponseType(typeof(IReadOnlyList<EventOccurrenceDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IReadOnlyList<EventOccurrenceDto>>> Occurrences(
        Guid seriesId,
        [FromQuery] DateTime? fromUtc,
        [FromQuery] DateTime? toUtc,
        CancellationToken cancellationToken)
    {
        if (actorContextAccessor.ActorContext.TenantId is not { } tenantId)
        {
            return Forbid();
        }

        var occurrences = await sender.Send(
            new GetEventOccurrencesQuery(tenantId, seriesId, fromUtc, toUtc),
            cancellationToken).ConfigureAwait(false);
        return Ok(occurrences);
    }

    /// <summary>
    ///     Gets the cast to act on: the first one still open among the next weeks, or the nearest
    ///     week when every one of them is already decided.
    /// </summary>
    /// <response code="404">No series of the tenant has that identifier, or the series has no week left.</response>
    [HttpGet("series/{seriesId:guid}/cycle/current")]
    [ProducesResponseType(typeof(ChoiceCycleDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ChoiceCycleDto>> CurrentCycle(Guid seriesId, CancellationToken cancellationToken)
    {
        var actor = actorContextAccessor.ActorContext;
        if (actor.TenantId is not { } tenantId)
        {
            return Forbid();
        }

        var cycle = await sender.Send(
            new GetCurrentChoiceCycleQuery(tenantId, seriesId, actor.SubjectIdAsGuid),
            cancellationToken).ConfigureAwait(false);
        return cycle is null ? NotFound() : Ok(cycle);
    }

    /// <summary>
    ///     Cancels one week and ends its cast. Needs the host of the series or a tenant administrator.
    /// </summary>
    /// <response code="403">The caller is neither the host of the series nor a tenant administrator.</response>
    /// <response code="404">No week of the tenant has that identifier.</response>
    /// <response code="422">The week is already cancelled.</response>
    [HttpPost("occurrences/{occurrenceId:guid}/cancel")]
    [ProducesResponseType(typeof(EventOccurrenceDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<ActionResult<EventOccurrenceDto>> CancelOccurrence(Guid occurrenceId, CancelEventOccurrenceRequest request, CancellationToken cancellationToken)
    {
        if (actorContextAccessor.ActorContext is not { TenantId: { } tenantId, SubjectIdAsGuid: { } actorUserId })
        {
            return Forbid();
        }

        var occurrence = await sender.Send(
            new CancelEventOccurrenceCommand(
                tenantId,
                occurrenceId,
                actorUserId,
                actorContextAccessor.ActorContext.IsTenantAdmin,
                request.Reason),
            cancellationToken).ConfigureAwait(false);
        return Ok(occurrence);
    }
}
