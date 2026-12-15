using System.Security.Claims;
using FluentAssertions;
using GameGuild.API.Core.Middleware;
using GameGuild.Configuration.PresentationLayer.RateLimiting;
using GameGuild.Resources;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace GameGuild.API.UnitTests.Core;

/// <summary>
///     Regression test for issue #1035: exhausting the brute-force Authentication policy budget
///     must not throttle reads served under the general Api policy, because they do not share a
///     partition key.
/// </summary>
public sealed class ApiPolicyDoesNotConsumeAuthenticationBudgetTests
{
    private const string UserId = "reader-1";
    private const int AuthenticationLimit = 2;

    [Fact]
    public async Task ApiEndpoint_RemainsAllowed_AfterAuthenticationBudgetIsExhausted()
    {
        var options = new RateLimitingOptions
        {
            Limit = 1_000,
            Period = TimeSpan.FromMinutes(1),
            AuthenticationRequestsPerMinute = AuthenticationLimit,
            ApiRequestsPerMinute = 60,
            EnableProgressivePenalties = false,
            ExemptPaths = []
        };
        var limiter = new CountingRateLimiter();
        using var serviceProvider = new ServiceCollection().BuildServiceProvider();
        var middleware = new RedisEndpointRateLimitingMiddleware(_ => Task.CompletedTask);

        for (var i = 0; i < AuthenticationLimit; i++)
        {
            var allowedContext = CreateContext(serviceProvider, RateLimitPolicies.Authentication);
            await middleware.InvokeAsync(allowedContext, limiter, options, new RateLimitAccessOptions());

            allowedContext.Response.StatusCode.Should().Be(StatusCodes.Status200OK, "the authentication budget has not been exhausted yet");
        }

        var rejectedContext = CreateContext(serviceProvider, RateLimitPolicies.Authentication);
        await middleware.InvokeAsync(rejectedContext, limiter, options, new RateLimitAccessOptions());

        rejectedContext.Response.StatusCode.Should().Be(StatusCodes.Status429TooManyRequests, "the authentication budget is exhausted");

        var authenticationKey = $"api:policy:{RateLimitPolicies.Authentication}:user:{UserId}";
        var authenticationAttemptsBeforeRead = limiter.FixedWindowCounts[authenticationKey];

        var readContext = CreateContext(serviceProvider, RateLimitPolicies.Api);
        await middleware.InvokeAsync(readContext, limiter, options, new RateLimitAccessOptions());

        readContext.Response.StatusCode.Should().Be(StatusCodes.Status200OK, "an Api-policy read must not be starved by the authentication budget");
        limiter.FixedWindowCounts[authenticationKey]
            .Should().Be(authenticationAttemptsBeforeRead, "the Api-policy read must not consume the authentication budget");
        limiter.SlidingWindowCounts.Should().ContainKey($"api:policy:{RateLimitPolicies.Api}:user:{UserId}");
    }

    private static DefaultHttpContext CreateContext(IServiceProvider serviceProvider, string policyName)
    {
        var context = new DefaultHttpContext
        {
            RequestServices = serviceProvider,
            Response = { Body = new MemoryStream() },
            User = new ClaimsPrincipal(new ClaimsIdentity(
                [new Claim(ClaimTypes.NameIdentifier, UserId)], "Bearer"))
        };
        context.Request.Path = "/api/v1/auth/external-logins";
        context.Connection.RemoteIpAddress = System.Net.IPAddress.Parse("192.0.2.40");
        context.SetEndpoint(new Endpoint(
            _ => Task.CompletedTask,
            new EndpointMetadataCollection(new EnableRateLimitingAttribute(policyName)),
            policyName));

        return context;
    }

    private sealed class CountingRateLimiter : IDistributedRateLimiter
    {
        private readonly Dictionary<string, int> _fixedWindowCounts = new(StringComparer.Ordinal);
        private readonly Dictionary<string, int> _slidingWindowCounts = new(StringComparer.Ordinal);

        public IReadOnlyDictionary<string, int> FixedWindowCounts => _fixedWindowCounts;
        public IReadOnlyDictionary<string, int> SlidingWindowCounts => _slidingWindowCounts;

        public Task<bool> IsAllowedFixedWindowAsync(string key, int maxRequests, TimeSpan window, CancellationToken cancellationToken)
        {
            _ = window;
            var next = _fixedWindowCounts.GetValueOrDefault(key) + 1;
            _fixedWindowCounts[key] = next;
            return Task.FromResult(next <= maxRequests);
        }

        public Task<bool> IsAllowedAsync(string key, int maxRequests, TimeSpan window, CancellationToken cancellationToken = default)
        {
            _ = window;
            var next = _slidingWindowCounts.GetValueOrDefault(key) + 1;
            _slidingWindowCounts[key] = next;
            return Task.FromResult(next <= maxRequests);
        }

        public Task<TimeSpan?> GetActivePenaltyAsync(string key, CancellationToken cancellationToken)
        {
            _ = key;
            _ = cancellationToken;
            return Task.FromResult<TimeSpan?>(null);
        }

        public Task<TimeSpan?> RecordRateLimitViolationAsync(string key, int violationThreshold, TimeSpan decayWindow, TimeSpan basePenalty, TimeSpan maxPenalty, CancellationToken cancellationToken)
        {
            _ = key;
            _ = violationThreshold;
            _ = decayWindow;
            _ = basePenalty;
            _ = maxPenalty;
            _ = cancellationToken;
            return Task.FromResult<TimeSpan?>(null);
        }

        public Task<TimeSpan?> GetTimeUntilResetAsync(string key, TimeSpan window, CancellationToken cancellationToken = default)
        {
            _ = key;
            _ = cancellationToken;
            return Task.FromResult<TimeSpan?>(window);
        }

        public Task<int> GetCurrentCountAsync(string key, TimeSpan window, CancellationToken cancellationToken = default)
        {
            _ = window;
            _ = cancellationToken;
            return Task.FromResult(_fixedWindowCounts.GetValueOrDefault(key));
        }

        public Task ResetAsync(string key, CancellationToken cancellationToken = default)
        {
            _ = cancellationToken;
            _fixedWindowCounts.Remove(key);
            _slidingWindowCounts.Remove(key);
            return Task.CompletedTask;
        }

        public Task<RateLimitDecision> TryAcquireTokenBucketAsync(string key, int tokenLimit, int tokensPerPeriod, TimeSpan replenishmentPeriod, CancellationToken cancellationToken)
        {
            _ = key;
            _ = tokenLimit;
            _ = tokensPerPeriod;
            _ = replenishmentPeriod;
            _ = cancellationToken;
            throw new NotSupportedException();
        }

        public Task<ConcurrencyLimitDecision> TryAcquireConcurrencyLeaseAsync(string key, int maxConcurrent, TimeSpan leaseDuration, CancellationToken cancellationToken)
        {
            _ = key;
            _ = maxConcurrent;
            _ = leaseDuration;
            _ = cancellationToken;
            throw new NotSupportedException();
        }
    }
}
