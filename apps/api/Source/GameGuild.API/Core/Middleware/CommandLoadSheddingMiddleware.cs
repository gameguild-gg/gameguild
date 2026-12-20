using GameGuild;
using GameGuild.API.Eventing;
using Microsoft.AspNetCore.Http;

namespace GameGuild.API.Core.Middleware;

/// <summary>
///     Answers with 503, before it touches the database, a state-changing request that
///     arrives while the commands of the server are saturated.
/// </summary>
/// <remarks>
///     Every request takes a connection of the pool to resolve its tenant before it reaches
///     its handler. Under a sustained overload, the requests that would only be shed at the
///     command pipeline would still take those connections, and the commands that do run
///     would wait for theirs behind the crowd. This middleware stands right before the
///     tenant resolution, so a request that cannot be served costs none. It tells requests
///     apart by their method: the few reads that are sent as POST share the answer for as
///     long as the server is saturated.
/// </remarks>
internal sealed class CommandLoadSheddingMiddleware(RequestDelegate next, CommandAdmission? admission = null)
{
    public async Task InvokeAsync(HttpContext context)
    {
        if (admission is not null && IsStateChanging(context.Request) && admission.IsSaturated)
        {
            var busy = admission.Shed();
            CommandAdmission.MarkAnswer(context, busy);
            throw busy;
        }

        await next(context).ConfigureAwait(false);
    }

    private static bool IsStateChanging(HttpRequest request) =>
        !HttpMethods.IsGet(request.Method)
        && !HttpMethods.IsHead(request.Method)
        && !HttpMethods.IsOptions(request.Method)
        && !HttpMethods.IsTrace(request.Method)
        // GraphQL sends a query and a mutation the same way: which is which is known only
        // at the handler, so a GraphQL request is left to the command pipeline.
        && !request.Path.StartsWithSegments("/graphql");
}
