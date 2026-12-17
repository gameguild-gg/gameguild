using GameGuild.CQRS;
using GameGuild.Identity.Context.Actors;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Tenant scope for every endpoint that is addressed by a subscription id. The
///     subscription is loaded once and the request is answered the way the by-id read
///     always answered: 404 when it does not exist or belongs to another tenant, 400 when
///     the caller has no tenant. Only a system administrator without a tenant may reach
///     any subscription. Registered globally (#1298 J3): an action is scoped when, and
///     only when, its route carries <c>{subscriptionId}</c>, so a new endpoint cannot
///     forget it, and none of the other twenty-five reads and lifecycle actions stays
///     open to another tenant's caller.
/// </summary>
public sealed class SubscriptionTenantScopeFilter(
    ISender sender,
    IActorContextAccessor actorContextAccessor) : IAsyncAuthorizationFilter
{
    /// <summary>
    ///     The route parameter every subscription endpoint is addressed by.
    /// </summary>
    public static string RouteParameterName => "subscriptionId";

    /// <summary>
    ///     The key under which the loaded subscription is kept on the request.
    /// </summary>
    public static string ItemKey => "GameGuild.Commerce.Subscriptions.Subscription";

    /// <inheritdoc />
    public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        ArgumentNullException.ThrowIfNull(context);

        if (!Guid.TryParse(context.RouteData.Values[RouteParameterName]?.ToString(), out var subscriptionId))
        {
            return;
        }

        var subscription = await sender
            .Send(new GetSubscriptionByIdQuery(subscriptionId), context.HttpContext.RequestAborted)
            .ConfigureAwait(false);
        if (subscription is null)
        {
            context.Result = new NotFoundResult();
            return;
        }

        var actorContext = actorContextAccessor.ActorContext;
        if (actorContext.IsAuthenticated)
        {
            if (!actorContext.TenantId.HasValue && !actorContext.IsSystemAdmin)
            {
                context.Result = new BadRequestObjectResult(new { error = "Tenant context is required" });
                return;
            }

            if (actorContext.TenantId.HasValue && subscription.TenantId != actorContext.TenantId.Value)
            {
                context.Result = new NotFoundResult();
                return;
            }
        }

        context.HttpContext.Items[ItemKey] = subscription;
    }
}
