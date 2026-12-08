using GameGuild.CQRS;
using GameGuild.Identity.Context.Actors;
using GameGuild.Social.Events.Contracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace GameGuild.Social.Events.Controllers;

/// <summary>Proposes an option for the week.</summary>
public sealed record SubmitEventProposalRequest(string Title, string? Description, string? Format, int? EstimatedMinutes);

/// <summary>Casts the member's vote, or changes it while the voting is open.</summary>
public sealed record CastProposalVoteRequest(Guid ProposalId);

/// <summary>Ends the cast without a winner; the reason is kept on the cast.</summary>
public sealed record VoidChoiceCycleRequest(string Reason);

[ApiController]
[Route("api/social/events/cycles")]
[Tags("social/events")]
[Authorize]
public sealed class ChoiceCyclesController(
    ISender sender,
    IActorContextAccessor actorContextAccessor) : ControllerBase
{
    /// <summary>Gets one cast with its live tally.</summary>
    /// <response code="404">No cast of the tenant has that identifier.</response>
    [HttpGet("{cycleId:guid}")]
    [ProducesResponseType(typeof(ChoiceCycleDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ChoiceCycleDto>> Get(Guid cycleId, CancellationToken cancellationToken)
    {
        var actor = actorContextAccessor.ActorContext;
        if (actor.TenantId is not { } tenantId)
        {
            return Forbid();
        }

        var cycle = await sender.Send(new GetChoiceCycleQuery(tenantId, cycleId, actor.SubjectIdAsGuid), cancellationToken)
            .ConfigureAwait(false);
        return cycle is null ? NotFound() : Ok(cycle);
    }

    /// <summary>
    ///     Proposes an option for the week while proposals are open. A member keeps at most one
    ///     active proposal per week by default.
    /// </summary>
    /// <response code="404">No cast of the tenant has that identifier.</response>
    /// <response code="422">Proposals are closed, the series is not running or the member already holds the limit.</response>
    [HttpPost("{cycleId:guid}/proposals")]
    [ProducesResponseType(typeof(EventProposalDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<ActionResult<EventProposalDto>> SubmitProposal(Guid cycleId, SubmitEventProposalRequest request, CancellationToken cancellationToken)
    {
        if (actorContextAccessor.ActorContext is not { TenantId: { } tenantId, SubjectIdAsGuid: { } authorUserId })
        {
            return Forbid();
        }

        var proposal = await sender.Send(
            new SubmitEventProposalCommand(
                tenantId,
                cycleId,
                authorUserId,
                request.Title,
                request.Description,
                request.Format,
                request.EstimatedMinutes),
            cancellationToken).ConfigureAwait(false);

        return CreatedAtAction(nameof(Get), new { cycleId }, proposal);
    }

    /// <summary>Casts the vote of the member, or changes it while the voting is open.</summary>
    /// <response code="404">No cast of the tenant has that identifier, or the option is not one of its proposals.</response>
    /// <response code="409">Another write on the same week won; reload the week and try again.</response>
    /// <response code="422">The voting is not open for this week.</response>
    [HttpPut("{cycleId:guid}/votes")]
    [ProducesResponseType(typeof(ProposalVoteDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ProposalVoteDto>> CastVote(Guid cycleId, CastProposalVoteRequest request, CancellationToken cancellationToken)
    {
        if (actorContextAccessor.ActorContext is not { TenantId: { } tenantId, SubjectIdAsGuid: { } userId })
        {
            return Forbid();
        }

        var vote = await sender.Send(new CastProposalVoteCommand(tenantId, cycleId, userId, request.ProposalId), cancellationToken)
            .ConfigureAwait(false);
        return Ok(vote);
    }

    /// <summary>
    ///     Closes the voting now and adopts the most voted option onto the week. Needs the host of
    ///     the series or a tenant administrator; a cast that is already decided answers its
    ///     decision again.
    /// </summary>
    /// <response code="403">The caller is neither the host of the series nor a tenant administrator.</response>
    /// <response code="404">No cast of the tenant has that identifier.</response>
    [HttpPost("{cycleId:guid}/resolve")]
    [ProducesResponseType(typeof(ChoiceCycleDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<ChoiceCycleDto>> Resolve(Guid cycleId, CancellationToken cancellationToken)
    {
        if (actorContextAccessor.ActorContext is not { TenantId: { } tenantId, SubjectIdAsGuid: { } actorUserId })
        {
            return Forbid();
        }

        var cycle = await sender.Send(
            new ResolveChoiceCycleCommand(tenantId, cycleId, actorUserId, actorContextAccessor.ActorContext.IsTenantAdmin),
            cancellationToken).ConfigureAwait(false);
        return Ok(cycle);
    }

    /// <summary>
    ///     Ends the cast without a winner; the week keeps the series title. Needs the host of the
    ///     series or a tenant administrator.
    /// </summary>
    /// <response code="403">The caller is neither the host of the series nor a tenant administrator.</response>
    /// <response code="404">No cast of the tenant has that identifier.</response>
    /// <response code="422">The cast is already decided.</response>
    [HttpPost("{cycleId:guid}/void")]
    [ProducesResponseType(typeof(ChoiceCycleDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<ChoiceCycleDto>> Void(Guid cycleId, VoidChoiceCycleRequest request, CancellationToken cancellationToken)
    {
        if (actorContextAccessor.ActorContext is not { TenantId: { } tenantId, SubjectIdAsGuid: { } actorUserId })
        {
            return Forbid();
        }

        var cycle = await sender.Send(
            new VoidChoiceCycleCommand(tenantId, cycleId, actorUserId, actorContextAccessor.ActorContext.IsTenantAdmin, request.Reason),
            cancellationToken).ConfigureAwait(false);
        return Ok(cycle);
    }
}
