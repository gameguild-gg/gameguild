using GameGuild.CQRS;
using GameGuild.Social.Events.Contracts;
using GameGuild.Social.Events.Services;

namespace GameGuild.Social.Events.Handlers;

public sealed class CreateEventSeriesCommandHandler(IEventSeriesService service) : ICommandHandler<CreateEventSeriesCommand, EventSeriesDto>
{
    public Task<EventSeriesDto> Handle(CreateEventSeriesCommand request, CancellationToken cancellationToken)
        => service.CreateAsync(request, cancellationToken);
}

public sealed class SetEventSeriesStatusCommandHandler(IEventSeriesService service) : ICommandHandler<SetEventSeriesStatusCommand, EventSeriesDto>
{
    public Task<EventSeriesDto> Handle(SetEventSeriesStatusCommand request, CancellationToken cancellationToken)
        => service.SetStatusAsync(request, cancellationToken);
}

public sealed class CancelEventOccurrenceCommandHandler(IEventSeriesService service) : ICommandHandler<CancelEventOccurrenceCommand, EventOccurrenceDto>
{
    public Task<EventOccurrenceDto> Handle(CancelEventOccurrenceCommand request, CancellationToken cancellationToken)
        => service.CancelOccurrenceAsync(request, cancellationToken);
}

public sealed class GetEventSeriesQueryHandler(IEventSeriesService service) : IQueryHandler<GetEventSeriesQuery, EventSeriesDto?>
{
    public Task<EventSeriesDto?> Handle(GetEventSeriesQuery request, CancellationToken cancellationToken)
        => service.GetAsync(request.TenantId, request.SeriesId, cancellationToken);
}

public sealed class ListEventSeriesQueryHandler(IEventSeriesService service) : IQueryHandler<ListEventSeriesQuery, IReadOnlyList<EventSeriesDto>>
{
    public Task<IReadOnlyList<EventSeriesDto>> Handle(ListEventSeriesQuery request, CancellationToken cancellationToken)
        => service.ListAsync(request.TenantId, request.IncludeDrafts, cancellationToken);
}

public sealed class GetEventOccurrencesQueryHandler(IEventSeriesService service) : IQueryHandler<GetEventOccurrencesQuery, IReadOnlyList<EventOccurrenceDto>>
{
    public Task<IReadOnlyList<EventOccurrenceDto>> Handle(GetEventOccurrencesQuery request, CancellationToken cancellationToken)
        => service.GetOccurrencesAsync(request, cancellationToken);
}
