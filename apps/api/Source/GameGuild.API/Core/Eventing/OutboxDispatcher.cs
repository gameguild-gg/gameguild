using System.Diagnostics;
using System.Reflection;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using GameGuild.API.Database;

namespace GameGuild.API.Eventing;

public sealed class OutboxDispatcher(
    ApplicationDbContext db,
    IServiceScopeFactory scopeFactory,
    TimeProvider timeProvider,
    ILogger<OutboxDispatcher> logger) : IOutboxDispatcher
{
    internal const int BatchSize = 50;
    private const string TransportConsumerName = "GameGuild.EventTransport";
    private static readonly TimeSpan ClaimDuration = TimeSpan.FromMinutes(2);

    public async Task<int> DispatchPendingAsync(CancellationToken cancellationToken = default)
    {
        var stopwatch = Stopwatch.StartNew();
        var now = timeProvider.GetUtcNow();
        var messages = await ClaimAsync(now, cancellationToken).ConfigureAwait(false);
        foreach (var message in messages)
        {
            try
            {
                await DispatchAsync(message, cancellationToken).ConfigureAwait(false);
            }
            catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
            {
                throw;
            }
            catch (Exception exception)
            {
                await RecordTransportFailureAsync(message, exception, cancellationToken).ConfigureAwait(false);
            }
        }

        EventTransportMetrics.RecordDispatchCycle(messages.Count, stopwatch.Elapsed);
        return messages.Count;
    }

    private async Task<IReadOnlyList<OutboxMessage>> ClaimAsync(
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        var executionStrategy = db.Database.CreateExecutionStrategy();
        return await executionStrategy.ExecuteAsync(async () =>
        {
            var isPostgres = db.Database.ProviderName?.Contains("Npgsql", StringComparison.Ordinal) == true;
            await using var transaction = isPostgres
                ? await db.Database.BeginTransactionAsync(cancellationToken).ConfigureAwait(false)
                : null;

            List<OutboxMessage> messages;
            if (isPostgres)
            {
                messages = await db.Set<OutboxMessage>().FromSqlInterpolated($$"""
                SELECT message.*
                FROM "gameguild.integration"."outbox_messages" AS message
                WHERE message."CompletedAtUtc" IS NULL
                  AND message."DeadLetteredAtUtc" IS NULL
                  AND (message."ClaimedUntilUtc" IS NULL OR message."ClaimedUntilUtc" <= {{now}})
                  AND (
                    NOT EXISTS (
                      SELECT 1 FROM "gameguild.integration"."inbox_receipts" receipt
                      WHERE receipt."EventId" = message."EventId")
                    OR EXISTS (
                      SELECT 1 FROM "gameguild.integration"."inbox_receipts" receipt
                      WHERE receipt."EventId" = message."EventId"
                        AND receipt."CompletedAtUtc" IS NULL
                        AND receipt."DeadLetteredAtUtc" IS NULL
                        AND receipt."NextAttemptAtUtc" <= {{now}})
                    OR NOT EXISTS (
                      SELECT 1 FROM "gameguild.integration"."inbox_receipts" receipt
                      WHERE receipt."EventId" = message."EventId"
                        AND receipt."CompletedAtUtc" IS NULL
                        AND receipt."DeadLetteredAtUtc" IS NULL))
                  AND NOT EXISTS (
                    SELECT 1
                    FROM "gameguild.integration"."outbox_messages" earlier
                    WHERE earlier."TenantId" = message."TenantId"
                      AND earlier."AggregateType" = message."AggregateType"
                      AND earlier."AggregateId" = message."AggregateId"
                      AND earlier."CompletedAtUtc" IS NULL
                      AND earlier."DeadLetteredAtUtc" IS NULL
                      AND (earlier."OccurredAtUtc", earlier."EventId") < (message."OccurredAtUtc", message."EventId"))
                ORDER BY message."OccurredAtUtc", message."EventId"
                LIMIT {{BatchSize}}
                FOR UPDATE SKIP LOCKED
                """).ToListAsync(cancellationToken).ConfigureAwait(false);
            }
            else
            {
                var receipts = await db.Set<InboxReceipt>().AsNoTracking().ToListAsync(cancellationToken)
                    .ConfigureAwait(false);
                var candidates = await db.Set<OutboxMessage>()
                    .Where(message => message.CompletedAtUtc == null
                                      && message.DeadLetteredAtUtc == null
                                      && (message.ClaimedUntilUtc == null || message.ClaimedUntilUtc <= now))
                    .OrderBy(message => message.OccurredAtUtc)
                    .ThenBy(message => message.EventId)
                    .ToListAsync(cancellationToken)
                    .ConfigureAwait(false);
                var blockers = await db.Set<OutboxMessage>().AsNoTracking()
                    .Where(message => message.CompletedAtUtc == null && message.DeadLetteredAtUtc == null)
                    .ToListAsync(cancellationToken)
                    .ConfigureAwait(false);
                messages = candidates
                    .Where(message =>
                    {
                        var eventReceipts = receipts.Where(receipt => receipt.EventId == message.EventId).ToList();
                        var isDue = eventReceipts.Count == 0 || eventReceipts.All(receipt =>
                                receipt.CompletedAtUtc is not null || receipt.DeadLetteredAtUtc is not null)
                            || eventReceipts.Any(receipt =>
                                receipt.CompletedAtUtc is null
                                && receipt.DeadLetteredAtUtc is null
                                && receipt.NextAttemptAtUtc <= now);
                        var hasEarlierBlocker = blockers.Any(earlier =>
                            earlier.EventId != message.EventId
                            && earlier.TenantId == message.TenantId
                            && earlier.AggregateType == message.AggregateType
                            && earlier.AggregateId == message.AggregateId
                            && (earlier.OccurredAtUtc < message.OccurredAtUtc
                                || earlier.OccurredAtUtc == message.OccurredAtUtc
                                && string.CompareOrdinal(earlier.EventId.ToString(), message.EventId.ToString()) < 0));
                        return isDue && !hasEarlierBlocker;
                    })
                    .OrderBy(message => message.OccurredAtUtc)
                    .ThenBy(message => message.EventId)
                    .Take(BatchSize)
                    .ToList();
            }

            foreach (var message in messages)
            {
                message.ClaimedUntilUtc = now + ClaimDuration;
            }

            // The rows were locked FOR UPDATE above. Saving them under EF's savepoint would
            // make PostgreSQL write a MultiXact for every claimed message.
            await db.SaveChangesWithoutSavepointAsync(cancellationToken).ConfigureAwait(false);
            if (transaction is not null)
            {
                await transaction.CommitAsync(cancellationToken).ConfigureAwait(false);
            }

            return messages;
        }).ConfigureAwait(false);
    }

    private async Task DispatchAsync(OutboxMessage message, CancellationToken cancellationToken)
    {
        var integrationEvent = DurableEventSerializer.Deserialize(message);
        var handlerContract = typeof(IIntegrationEventHandler<>).MakeGenericType(integrationEvent.GetType());
        await using var discoveryScope = scopeFactory.CreateAsyncScope();
        var handlerTypes = ((IEnumerable<object>?)discoveryScope.ServiceProvider.GetService(
                typeof(IEnumerable<>).MakeGenericType(handlerContract)))?.Select(handler => handler.GetType()).ToList() ?? [];
        handlerTypes = handlerTypes
            .GroupBy(handlerType => handlerType.FullName ?? handlerType.Name, StringComparer.Ordinal)
            .Select(group => group.First())
            .ToList();

        foreach (var handlerType in handlerTypes)
        {
            await DispatchConsumerAsync(
                    message.EventId,
                    integrationEvent,
                    handlerContract,
                    handlerType,
                    cancellationToken)
                .ConfigureAwait(false);
        }

        var currentConsumerNames = handlerTypes
            .Select(handlerType => handlerType.FullName ?? handlerType.Name)
            .ToHashSet(StringComparer.Ordinal);
        await db.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
        {
            // Finalization may roll back after changing tracked completion state. Each
            // attempt owns a fresh context so neither retries nor failure recording can
            // persist those rolled-back values from the original claim context.
            await using var finalizationScope = scopeFactory.CreateAsyncScope();
            var finalizationDb = finalizationScope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            await FinalizeAsync(finalizationDb, message.EventId, currentConsumerNames, cancellationToken)
                .ConfigureAwait(false);
        }).ConfigureAwait(false);
        // The finalization context owns the current state. Do not retain the stale
        // claimed envelope if this dispatcher scope is reused for another cycle.
        db.Entry(message).State = EntityState.Detached;
    }

    private async Task FinalizeAsync(
        ApplicationDbContext finalizationDb, Guid eventId, IReadOnlySet<string> currentConsumerNames,
        CancellationToken cancellationToken)
    {
        await using var transaction = finalizationDb.Database.IsRelational() && finalizationDb.Database.CurrentTransaction is null
            ? await finalizationDb.Database.BeginTransactionAsync(cancellationToken).ConfigureAwait(false) : null;
        if (finalizationDb.Database.ProviderName?.Contains("Npgsql", StringComparison.Ordinal) == true)
        {
            // An expired claim can leave two dispatchers finalizing the same delivery.
            // Serialize their final writes with cleanup before reading consumer receipts.
            var locked = await finalizationDb.Database.SqlQuery<Guid>($$"""
                SELECT "EventId" AS "Value" FROM "gameguild.integration".outbox_messages
                WHERE "EventId" = {{eventId}} FOR UPDATE
                """).ToListAsync(cancellationToken).ConfigureAwait(false);
            if (locked.Count == 0)
            {
                if (!await finalizationDb.Set<OutboxDeliveryReceipt>().AnyAsync(receipt =>
                    receipt.EventId == eventId && receipt.CompletedAtUtc != null, cancellationToken)
                    .ConfigureAwait(false))
                {
                    throw new InvalidOperationException("An unfinished integration event disappeared before finalization.");
                }
                return;
            }
        }

        var message = await finalizationDb.Set<OutboxMessage>()
            .SingleAsync(item => item.EventId == eventId, cancellationToken).ConfigureAwait(false);
        if (message.CompletedAtUtc is not null || message.DeadLetteredAtUtc is not null)
        {
            return;
        }

        var receipts = await finalizationDb.Set<InboxReceipt>().AsNoTracking()
            .Where(receipt => receipt.EventId == eventId)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        var finishedAt = timeProvider.GetUtcNow();
        await CompleteRecoveredTransportAsync(finalizationDb, eventId, finishedAt, cancellationToken).ConfigureAwait(false);
        var currentReceipts = receipts
            .Where(receipt => currentConsumerNames.Contains(receipt.ConsumerName))
            .ToList();
        var allConsumersTerminal = currentReceipts.Count == currentConsumerNames.Count
            && currentReceipts.All(receipt =>
                receipt.CompletedAtUtc is not null || receipt.DeadLetteredAtUtc is not null);
        if (currentConsumerNames.Count == 0
            || allConsumersTerminal && currentReceipts.All(receipt => receipt.CompletedAtUtc is not null))
        {
            message.CompletedAtUtc = finishedAt;
        }
        else if (allConsumersTerminal && currentReceipts.Any(receipt => receipt.DeadLetteredAtUtc is not null))
        {
            message.DeadLetteredAtUtc = finishedAt;
        }

        message.ClaimedUntilUtc = null;
        // Same row that was locked FOR UPDATE above: no savepoint, so no MultiXact.
        await finalizationDb.SaveChangesWithoutSavepointAsync(cancellationToken).ConfigureAwait(false);
        if (transaction is not null)
        {
            await transaction.CommitAsync(cancellationToken).ConfigureAwait(false);
        }
    }

    private static async Task CompleteRecoveredTransportAsync(
        ApplicationDbContext finalizationDb, Guid eventId, DateTimeOffset now, CancellationToken cancellationToken)
    {
        // A repaired envelope has passed deserialization and handler discovery. Its prior
        // transport failure is complete even when a consumer has an independent retry.
        // Keep the receipt as audit history and never create one for normal deliveries.
        var pending = finalizationDb.Set<InboxReceipt>().Where(receipt => receipt.EventId == eventId
            && receipt.ConsumerName == TransportConsumerName && receipt.CompletedAtUtc == null
            && receipt.DeadLetteredAtUtc == null);
        if (finalizationDb.Database.IsRelational())
        {
            // The predicate and counter update share one statement so competing recovered
            // dispatches cannot count or complete the transport twice.
            await pending.ExecuteUpdateAsync(update => update
                .SetProperty(receipt => receipt.AttemptCount, receipt => receipt.AttemptCount + 1)
                .SetProperty(receipt => receipt.CompletedAtUtc, (DateTimeOffset?)now)
                .SetProperty(receipt => receipt.LastError, (string?)null)
                .SetProperty(receipt => receipt.UpdatedAtUtc, now), cancellationToken).ConfigureAwait(false);
            return;
        }

        var receipt = await pending.SingleOrDefaultAsync(cancellationToken).ConfigureAwait(false);
        if (receipt is null)
        {
            return;
        }
        receipt.AttemptCount++;
        receipt.CompletedAtUtc = now;
        receipt.LastError = null;
        receipt.UpdatedAtUtc = now;
    }

    private async Task DispatchConsumerAsync(
        Guid eventId,
        IDurableIntegrationEvent integrationEvent,
        Type handlerContract,
        Type handlerType,
        CancellationToken cancellationToken)
    {
        var consumerName = handlerType.FullName ?? handlerType.Name;
        Exception? failure = null;
        await using (var consumerScope = scopeFactory.CreateAsyncScope())
        {
            var consumerDb = consumerScope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var executionStrategy = consumerDb.Database.CreateExecutionStrategy();
            var completed = await executionStrategy.ExecuteAsync(async () =>
            {
                await using var transaction = consumerDb.Database.IsRelational()
                    ? await consumerDb.Database.BeginTransactionAsync(cancellationToken).ConfigureAwait(false)
                    : null;
                try
                {
                    var consumerInbox = consumerScope.ServiceProvider.GetRequiredService<IInboxStore>();
                    var receipt = await consumerInbox.TryLockAsync(
                            eventId,
                            consumerName,
                            timeProvider.GetUtcNow(),
                            cancellationToken)
                        .ConfigureAwait(false);
                    if (receipt is null)
                    {
                        if (transaction is not null)
                        {
                            await transaction.RollbackAsync(cancellationToken).ConfigureAwait(false);
                        }

                        return true;
                    }

                    var handler = ((IEnumerable<object>?)consumerScope.ServiceProvider.GetService(
                            typeof(IEnumerable<>).MakeGenericType(handlerContract)))
                        ?.First(candidate => candidate.GetType() == handlerType)
                        ?? throw new InvalidOperationException($"Consumer '{consumerName}' could not be resolved.");
                    var task = (Task?)handlerContract.GetMethod(nameof(IIntegrationEventHandler<IIntegrationEvent>.HandleAsync))!
                        .Invoke(handler, [integrationEvent, cancellationToken]);
                    await (task ?? throw new InvalidOperationException($"Consumer '{consumerName}' returned no task."))
                        .ConfigureAwait(false);
                    await consumerInbox.CompleteAsync(receipt, timeProvider.GetUtcNow(), cancellationToken)
                        .ConfigureAwait(false);
                    if (transaction is not null)
                    {
                        await transaction.CommitAsync(cancellationToken).ConfigureAwait(false);
                    }

                    EventTransportMetrics.RecordConsumerCompletion(integrationEvent.EventName, consumerName);
                    return true;
                }
                catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
                {
                    if (transaction is not null)
                    {
                        await transaction.RollbackAsync(CancellationToken.None).ConfigureAwait(false);
                    }

                    throw;
                }
                catch (Exception exception)
                {
                    failure = exception is TargetInvocationException { InnerException: not null }
                        ? exception.InnerException
                        : exception;
                    if (transaction is not null)
                    {
                        await transaction.RollbackAsync(CancellationToken.None).ConfigureAwait(false);
                    }

                    return false;
                }
            }).ConfigureAwait(false);
            if (completed)
            {
                return;
            }
        }

        await using var failureScope = scopeFactory.CreateAsyncScope();
        var failureInbox = failureScope.ServiceProvider.GetRequiredService<IInboxStore>();
        var failureReceipt = await failureInbox.RecordFailureAsync(
                eventId,
                consumerName,
                failure!,
                timeProvider.GetUtcNow(),
                cancellationToken)
            .ConfigureAwait(false);
        EventTransportMetrics.RecordConsumerFailure(
            integrationEvent.EventName,
            consumerName,
            failureReceipt.DeadLetteredAtUtc is not null);
        logger.LogWarning(
            failure,
            "Integration event consumer {ConsumerName} failed for event {EventId}",
            consumerName,
            eventId);
    }

    private async Task RecordTransportFailureAsync(
        OutboxMessage message,
        Exception exception,
        CancellationToken cancellationToken)
    {
        const string consumerName = TransportConsumerName;
        await using (var failureScope = scopeFactory.CreateAsyncScope())
        {
            var failureInbox = failureScope.ServiceProvider.GetRequiredService<IInboxStore>();
            var receipt = await failureInbox.RecordFailureAsync(
                    message.EventId,
                    consumerName,
                    exception,
                    timeProvider.GetUtcNow(),
                    cancellationToken)
                .ConfigureAwait(false);
            if (receipt.DeadLetteredAtUtc is not null)
            {
                message.DeadLetteredAtUtc = receipt.DeadLetteredAtUtc;
            }

            EventTransportMetrics.RecordConsumerFailure(
                message.EventName,
                consumerName,
                receipt.DeadLetteredAtUtc is not null);
        }

        message.ClaimedUntilUtc = null;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        logger.LogError(exception, "Integration event transport failed for event {EventId}", message.EventId);
    }
}
