using GameGuild.CQRS;
using GameGuild.Social.Events.Contracts;
using GameGuild.Social.Events.Services;

namespace GameGuild.Social.Events.Handlers;

public sealed class SubmitEventProposalCommandHandler(IChoiceCastService service) : ICommandHandler<SubmitEventProposalCommand, EventProposalDto>
{
    public Task<EventProposalDto> Handle(SubmitEventProposalCommand request, CancellationToken cancellationToken)
        => service.SubmitProposalAsync(request, cancellationToken);
}

public sealed class CastProposalVoteCommandHandler(IChoiceCastService service) : ICommandHandler<CastProposalVoteCommand, ProposalVoteDto>
{
    public Task<ProposalVoteDto> Handle(CastProposalVoteCommand request, CancellationToken cancellationToken)
        => service.CastVoteAsync(request, cancellationToken);
}

public sealed class ResolveChoiceCycleCommandHandler(IChoiceCastService service) : ICommandHandler<ResolveChoiceCycleCommand, ChoiceCycleDto>
{
    public Task<ChoiceCycleDto> Handle(ResolveChoiceCycleCommand request, CancellationToken cancellationToken)
        => service.ResolveAsync(request, cancellationToken);
}

public sealed class VoidChoiceCycleCommandHandler(IChoiceCastService service) : ICommandHandler<VoidChoiceCycleCommand, ChoiceCycleDto>
{
    public Task<ChoiceCycleDto> Handle(VoidChoiceCycleCommand request, CancellationToken cancellationToken)
        => service.VoidAsync(request, cancellationToken);
}

public sealed class GetCurrentChoiceCycleQueryHandler(IChoiceCastService service) : IQueryHandler<GetCurrentChoiceCycleQuery, ChoiceCycleDto?>
{
    public Task<ChoiceCycleDto?> Handle(GetCurrentChoiceCycleQuery request, CancellationToken cancellationToken)
        => service.GetCurrentAsync(request.TenantId, request.SeriesId, request.ViewerUserId, cancellationToken);
}

public sealed class GetChoiceCycleQueryHandler(IChoiceCastService service) : IQueryHandler<GetChoiceCycleQuery, ChoiceCycleDto?>
{
    public Task<ChoiceCycleDto?> Handle(GetChoiceCycleQuery request, CancellationToken cancellationToken)
        => service.GetAsync(request.TenantId, request.CycleId, request.ViewerUserId, cancellationToken);
}
