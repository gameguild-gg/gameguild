using System.Diagnostics;
using System.Reflection;
using System.Text;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using GameGuild.API.Database;
using GameGuild.CQRS;
using GameGuild.Identity.Context.Actors;

namespace GameGuild.API.Eventing;

internal sealed class UseCaseOperationBehavior<TRequest, TResponse>(
    ApplicationDbContext context,
    IActorContextAccessor actorContextAccessor,
    IUseCaseOperationContextAccessor operationContextAccessor,
    IUseCaseEventContractRegistry? eventContractRegistry = null,
    IUseCaseEventVerifier? eventVerifier = null,
    GameGuild.Identity.Authentication.ITokenRevocationPostCommitCoordinator? tokenRevocationPostCommit = null,
    ILogger<UseCaseOperationBehavior<TRequest, TResponse>>? logger = null,
    IServiceProvider? provider = null,
    CommandAdmission? admission = null,
    IEnumerable<IPasswordHashPreparation>? passwordPreparations = null,
    IHttpContextAccessor? httpContextAccessor = null)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequestBase
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken cancellationToken)
    {
        if (!IsCommand())
        {
            return await next().ConfigureAwait(false);
        }

        // A command sent from inside another command, or from a scope created under one,
        // shares its transaction or its reserved pool: it takes no turn of its own.
        using var owner = provider is not null && !ReservedConnectionScope.IsInsideCommand
            ? ReservedConnectionScope.Enter(provider, context)
            : null;
        using var slot = owner is not null && admission is not null
            ? await TakeTurnAsync(admission, httpContextAccessor, cancellationToken).ConfigureAwait(false)
            : null;

        // Work that needs no transaction runs before one is opened, so that it holds no
        // connection while it runs.
        var preparing = Stopwatch.StartNew();
        if (passwordPreparations is not null)
        {
            foreach (var preparation in passwordPreparations)
            {
                if (preparation.CanPrepare(request))
                {
                    await preparation.PrepareAsync(request, cancellationToken).ConfigureAwait(false);
                }
            }
        }

        admission?.ObservePreparation(preparing.Elapsed);

        var contract = eventContractRegistry?.GetRequired(typeof(TRequest));
        var parentOperation = operationContextAccessor.Current;
        var actor = actorContextAccessor.ActorContext;
        var operationContext = new UseCaseOperationContext(
            contract?.OperationCode ?? ResolveOperationCode(),
            typeof(TRequest).Name,
            actor.TenantId ?? DurableIntegrationEventTenants.Platform,
            actor.SubjectIdAsGuid ?? DurableIntegrationEventActors.System,
            Guid.NewGuid(),
            null);
        using var operation = operationContextAccessor.Begin(operationContext);

        if (!context.Database.IsRelational() || context.Database.CurrentTransaction is not null)
        {
            var response = await next().ConfigureAwait(false);
            if (!CommandOutcome.ShouldRollback(response))
            {
                await EnsureOperationEventStoredAsync(request, operationContext, cancellationToken).ConfigureAwait(false);
                if (contract is not null && eventVerifier is not null)
                {
                    await eventVerifier.VerifyAsync(contract, operationContext, cancellationToken).ConfigureAwait(false);
                }

                // Nested commands leave their audit snapshots for the outer transaction owner.
                // An outer command or a non-relational test host can flush after successful handling.
                if (parentOperation is null)
                {
                    await context.FlushPendingPermissionAuditChangesAsync(cancellationToken).ConfigureAwait(false);
                }
            }
            else if (parentOperation is null)
            {
                context.DiscardPendingPermissionAuditChanges();
            }
            return response;
        }

        var executionStrategy = context.Database.CreateExecutionStrategy();
        return await executionStrategy.ExecuteAsync(async () =>
        {
            var opening = Stopwatch.StartNew();
            await using var transaction = await context.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);
            admission?.ObserveConnectionWait(opening.Elapsed);
            try
            {
                var response = await next().ConfigureAwait(false);
                if (CommandOutcome.ShouldRollback(response))
                {
                    await transaction.RollbackAsync(CancellationToken.None).ConfigureAwait(false);
                    // Issue #1179: cache deny-list writes deferred during the handler die with
                    // the rollback — the database state they accompany never happened.
                    tokenRevocationPostCommit?.DiscardPending();
                    context.DiscardPendingPermissionAuditChanges();
                    context.ChangeTracker.Clear();
                    operationContext.ResetForRetry();
                    return response;
                }

                await EnsureOperationEventStoredAsync(request, operationContext, cancellationToken).ConfigureAwait(false);
                if (contract is not null && eventVerifier is not null)
                {
                    await eventVerifier.VerifyAsync(contract, operationContext, cancellationToken).ConfigureAwait(false);
                }

                await transaction.CommitAsync(cancellationToken).ConfigureAwait(false);
                // Issue #1179: only now are deferred session access-token deny-list writes
                // durable alongside the committed terminations.
                if (tokenRevocationPostCommit is not null)
                {
                    await tokenRevocationPostCommit.FlushCommittedAsync(cancellationToken).ConfigureAwait(false);
                }

                await context.FlushPendingPermissionAuditChangesAsync(cancellationToken).ConfigureAwait(false);
                return response;
            }
            catch
            {
                try
                {
                    // Request cancellation must not cancel cleanup of its uncommitted writes.
                    await transaction.RollbackAsync(CancellationToken.None).ConfigureAwait(false);
                }
                catch (Exception rollbackError)
                {
                    // Preserve the command's original failure, including its cancellation token.
                    // Only the error type is logged; authentication command data is never logged.
                    logger?.LogError("Command transaction rollback failed ({ErrorType})", rollbackError.GetType().Name);
                }
                finally
                {
                    tokenRevocationPostCommit?.DiscardPending();
                    context.DiscardPendingPermissionAuditChanges();
                    context.ChangeTracker.Clear();
                    operationContext.ResetForRetry();
                }
                throw;
            }
        }).ConfigureAwait(false);
    }

    private static async Task<IDisposable?> TakeTurnAsync(
        CommandAdmission admission,
        IHttpContextAccessor? httpContextAccessor,
        CancellationToken cancellationToken)
    {
        // The command of a request is answered when it cannot start in time. A command of the
        // server itself (a background service, a flow detached from its request) has nobody
        // to answer: it waits for its turn, however long the load lasts.
        if (httpContextAccessor is not null && httpContextAccessor.HttpContext is null)
        {
            return await admission.WaitForTurnAsync(cancellationToken).ConfigureAwait(false);
        }

        try
        {
            return await admission.EnterAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (ServerBusyException busy)
        {
            // The exception middleware answers the request; the mark is for the request log.
            if (httpContextAccessor?.HttpContext is { } httpContext)
            {
                CommandAdmission.MarkAnswer(httpContext, busy);
            }

            throw;
        }
    }

    private async Task EnsureOperationEventStoredAsync(
        TRequest request,
        UseCaseOperationContext operationContext,
        CancellationToken cancellationToken)
    {
        if (!operationContext.BusinessMutationObserved || operationContext.OperationEventCaptured)
        {
            return;
        }

        var aggregateId = typeof(TRequest).GetProperties(BindingFlags.Instance | BindingFlags.Public)
            .Where(property => property.Name.EndsWith("Id", StringComparison.Ordinal))
            .Select(property => property.GetValue(request)?.ToString())
            .FirstOrDefault(value => !string.IsNullOrWhiteSpace(value))
            ?? operationContext.CorrelationId.ToString();
        var operationEvent = operationContext.GetOrCreateOperationEvent(typeof(TRequest).Name, aggregateId);
        DurableIntegrationEventValidator.Validate(operationEvent);
        context.Set<OutboxMessage>().Add(new OutboxMessage
        {
            EventId = operationEvent.EventId,
            TenantId = operationEvent.TenantId,
            ActorId = operationEvent.ActorId,
            EventName = operationEvent.EventName,
            EventType = DurableIntegrationEventValidator.GetStableTypeName(operationEvent.GetType()),
            SourceModule = operationEvent.SourceModule,
            AggregateType = operationEvent.AggregateType,
            AggregateId = operationEvent.AggregateId,
            CorrelationId = operationEvent.CorrelationId,
            CausationId = operationEvent.CausationId,
            OccurredAtUtc = operationEvent.OccurredAt,
            SchemaVersion = operationEvent.SchemaVersion,
            Payload = DurableEventSerializer.Serialize(operationEvent),
            CreatedAtUtc = DateTimeOffset.UtcNow
        });
        operationContext.MarkBusinessMutationObserved();
        await context.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        operationContext.MarkOperationEventCaptured();
    }

    private static bool IsCommand() =>
        typeof(ICommand).IsAssignableFrom(typeof(TRequest))
        || typeof(TRequest).GetInterfaces().Any(contract =>
            contract.IsGenericType && contract.GetGenericTypeDefinition() == typeof(ICommand<>));

    private static string ResolveOperationCode()
    {
        var explicitCode = typeof(TRequest).GetCustomAttribute<UseCaseOperationCodeAttribute>()?.Code;
        if (!string.IsNullOrWhiteSpace(explicitCode))
        {
            return explicitCode;
        }

        var typeName = typeof(TRequest).Name;
        var stem = typeName.EndsWith("Command", StringComparison.Ordinal)
            ? typeName[..^"Command".Length]
            : typeName;
        var code = new StringBuilder(stem.Length + 8);
        for (var index = 0; index < stem.Length; index++)
        {
            var character = stem[index];
            if (index > 0 && char.IsUpper(character))
            {
                code.Append('-');
            }

            code.Append(char.ToLowerInvariant(character));
        }

        return code.ToString();
    }
}
