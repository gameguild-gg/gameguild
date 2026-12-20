using FluentAssertions;
using GameGuild;
using GameGuild.API.Eventing;
using GameGuild.API.Core.Middleware;
using Microsoft.AspNetCore.Http;

namespace GameGuild.API.UnitTests.Middleware;

public sealed class CommandLoadSheddingMiddlewareTests
{
    // One turn, nothing may wait, and the turn is taken.
    private static async Task<(CommandAdmission Admission, IDisposable Slot)> SaturatedAsync()
    {
        var admission = new CommandAdmission(3, new CommandAdmissionOptions { QueueWaitSeconds = 0 });
        var slot = await admission.EnterAsync(CancellationToken.None);
        admission.IsSaturated.Should().BeTrue();
        return (admission, slot);
    }

    private static HttpContext Request(string method, string path)
    {
        var context = new DefaultHttpContext();
        context.Request.Method = method;
        context.Request.Path = path;
        return context;
    }

    [Fact]
    public async Task InvokeAsync_WhenAStateChangingRequestArrivesWhileSaturated_IsAnsweredBeforeThePipelineRuns()
    {
        var (admission, slot) = await SaturatedAsync();
        var pipelineRan = false;
        var middleware = new CommandLoadSheddingMiddleware(
            _ =>
            {
                pipelineRan = true;
                return Task.CompletedTask;
            },
            admission);
        var context = Request("POST", "/v1/auth/sign-up");

        var act = () => middleware.InvokeAsync(context);

        (await act.Should().ThrowAsync<ServerBusyException>()).Which.RetryAfter.Should().Be(TimeSpan.FromSeconds(1));
        pipelineRan.Should().BeFalse();
        admission.Snapshot().Shed.Should().Be(1);

        // The answer is marked before the exception middleware writes it: the request log
        // then tells a request that was shed from one that failed.
        context.Response.StatusCode.Should().Be(StatusCodes.Status503ServiceUnavailable);
        context.Response.Headers.RetryAfter.ToString().Should().Be("1");
    }

    [Fact]
    public async Task InvokeAsync_ForAGraphQLOrAReadOnlyRequest_RunsThePipelineEvenWhileSaturated()
    {
        // GraphQL sends queries and mutations the same way: which is which is known only
        // at the handler, so none of them is shed at the door.
        var (admission, slot) = await SaturatedAsync();
        var ran = new List<string>();
        var middleware = new CommandLoadSheddingMiddleware(
            context =>
            {
                ran.Add(context.Request.Method + " " + context.Request.Path);
                return Task.CompletedTask;
            },
            admission);

        await middleware.InvokeAsync(Request("GET", "/v1/auth/sign-up"));
        await middleware.InvokeAsync(Request("HEAD", "/v1/health"));
        await middleware.InvokeAsync(Request("OPTIONS", "/v1/auth/sign-up"));
        await middleware.InvokeAsync(Request("POST", "/graphql"));

        ran.Should().BeEquivalentTo(
            "GET /v1/auth/sign-up",
            "HEAD /v1/health",
            "OPTIONS /v1/auth/sign-up",
            "POST /graphql");
        admission.Snapshot().Shed.Should().Be(0);
    }

    [Fact]
    public async Task InvokeAsync_WhenATurnIsFree_RunsThePipeline()
    {
        var admission = new CommandAdmission(3, new CommandAdmissionOptions { QueueWaitSeconds = 0 });
        var ran = false;
        var middleware = new CommandLoadSheddingMiddleware(
            _ =>
            {
                ran = true;
                return Task.CompletedTask;
            },
            admission);

        await middleware.InvokeAsync(Request("POST", "/v1/auth/sign-up"));

        ran.Should().BeTrue();
    }

    [Fact]
    public async Task InvokeAsync_InAHostWithoutCommandAdmission_RunsThePipeline()
    {
        var ran = false;
        var middleware = new CommandLoadSheddingMiddleware(
            _ =>
            {
                ran = true;
                return Task.CompletedTask;
            });

        await middleware.InvokeAsync(Request("POST", "/v1/auth/sign-up"));

        ran.Should().BeTrue();
    }
}
