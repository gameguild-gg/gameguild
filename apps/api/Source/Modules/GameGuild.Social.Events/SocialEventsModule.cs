using GameGuild.Social.Events.Services;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace GameGuild.Social.Events;

public static class SocialEventsDependencyInjection
{
    /// <summary>
    ///     Registers the community events module. Handlers and validators are discovered from
    ///     this assembly by the CQRS scan; the feature gate is a middleware of the request
    ///     pipeline (<see cref="CommunityEventsFeatureGateMiddlewareExtensions"/>); this adds
    ///     the services and the clock-driven worker.
    /// </summary>
    public static IServiceCollection AddSocialEventsModule(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<CommunityEventsOptions>(configuration.GetSection(CommunityEventsOptions.SectionName));
        services.AddScoped<IEventSeriesHydrationService, EventSeriesHydrationService>();
        services.AddScoped<IEventSeriesService, EventSeriesService>();
        services.AddScoped<IChoiceCastService, ChoiceCastService>();
        services.AddScoped<ICommunityEventsWorker, CommunityEventsWorker>();
        services.AddHostedService<CommunityEventsBackgroundService>();
        return services;
    }
}

public sealed class SocialEventsModule : ModuleBase
{
    public override string Name => "Social.Events";

    public override int Order => 166;

    public override IServiceCollection ConfigureServices(IServiceCollection services, IConfiguration configuration)
        => services.AddSocialEventsModule(configuration);

    public override IEndpointRouteBuilder MapEndpoints(IEndpointRouteBuilder endpoints) => endpoints;
}
