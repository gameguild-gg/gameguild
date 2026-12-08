using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace GameGuild.Social.Events.Services;

/// <summary>One clock-driven pass over the community event series of every tenant.</summary>
public interface ICommunityEventsWorker
{
    /// <returns>Occurrences generated plus casts moved forward.</returns>
    Task<int> ProcessDueAsync(CancellationToken cancellationToken = default);
}

public sealed class CommunityEventsWorker(
    IEventSeriesHydrationService hydrationService,
    IChoiceCastService choiceCastService) : ICommunityEventsWorker
{
    public async Task<int> ProcessDueAsync(CancellationToken cancellationToken = default)
    {
        var nowUtc = SystemClock.UtcNow;
        var generated = await hydrationService.HydrateDueSeriesAsync(nowUtc, cancellationToken).ConfigureAwait(false);
        var advanced = await choiceCastService.AdvanceDueCyclesAsync(nowUtc, cancellationToken).ConfigureAwait(false);
        await hydrationService.CompletePastOccurrencesAsync(nowUtc, cancellationToken).ConfigureAwait(false);
        return generated + advanced;
    }
}

/// <summary>
///     Hosted loop of the community events. It touches no database while
///     <c>CommunityEvents:Enabled</c> is false, which is how the feature ships.
/// </summary>
public sealed class CommunityEventsBackgroundService(
    IServiceScopeFactory scopeFactory,
    IOptionsMonitor<CommunityEventsOptions> options,
    ILogger<CommunityEventsBackgroundService> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var interval = TimeSpan.FromSeconds(Math.Max(30, options.CurrentValue.WorkerIntervalSeconds));
        logger.LogInformation("Community events worker started with a {Interval} pass interval.", interval);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                if (options.CurrentValue.Enabled)
                {
                    await using var scope = scopeFactory.CreateAsyncScope();
                    await scope.ServiceProvider.GetRequiredService<ICommunityEventsWorker>()
                        .ProcessDueAsync(stoppingToken)
                        .ConfigureAwait(false);
                }
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                return;
            }
            catch (Exception exception)
            {
                logger.LogError(exception, "Community events worker pass failed");
            }

            try
            {
                await Task.Delay(interval, stoppingToken).ConfigureAwait(false);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                return;
            }
        }
    }
}
