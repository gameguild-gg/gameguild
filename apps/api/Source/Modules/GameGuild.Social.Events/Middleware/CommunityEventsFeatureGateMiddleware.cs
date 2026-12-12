using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;

namespace GameGuild.Social.Events;

/// <summary>
///     Feature gate for the community events surface: when <c>CommunityEvents:Enabled</c> is
///     false every <c>/api/social/events</c> request short-circuits with 404. The gate runs
///     before authentication and authorization, so a deployment that has not opted in exposes
///     no surface at all: not a 401, not a 403, not even the validation of a request body.
/// </summary>
public sealed class CommunityEventsFeatureGateMiddleware(RequestDelegate next)
{
    /// <summary>Every route of the module lives under this prefix.</summary>
    public const string PathPrefix = "/api/social/events";

    public async Task InvokeAsync(HttpContext context, IOptionsMonitor<CommunityEventsOptions> options)
    {
        ArgumentNullException.ThrowIfNull(options);

        if (!options.CurrentValue.Enabled
            && context.Request.Path.StartsWithSegments(PathPrefix, StringComparison.OrdinalIgnoreCase))
        {
            context.Response.StatusCode = StatusCodes.Status404NotFound;
            return;
        }

        await next(context).ConfigureAwait(false);
    }
}

public static class CommunityEventsFeatureGateMiddlewareExtensions
{
    public static IApplicationBuilder UseCommunityEventsFeatureGate(this IApplicationBuilder app)
    {
        ArgumentNullException.ThrowIfNull(app);
        return app.UseMiddleware<CommunityEventsFeatureGateMiddleware>();
    }
}
