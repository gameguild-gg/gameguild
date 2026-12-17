using System.Data.Common;
using FluentAssertions;
using GameGuild.API.Database;
using GameGuild.API.Eventing;
using GameGuild.Identity.Tenants;
using GameGuild.TestSupport.Finance.Economy;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.EntityFrameworkCore.Migrations.Operations;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace GameGuild.API.UnitTests.Database;

public sealed class OutboxFinalizationRollbackPostgreSqlTests
{
    [Fact]
    public async Task FinalizationRetryReloadsRolledBackStateWithoutRerunningTheConsumer()
    {
        await using var database = await EconomyPostgreSqlTestDatabase.CreateAsync("outbox_finalization_rollback");
        var initialization = new DbContextOptionsBuilder<ApplicationDbContext>().UseNpgsql(database.ConnectionString).Options;
        await InitializeAsync(initialization, database.ConnectionString);
        var probe = new FinalizationProbe();
        var clock = new FrozenClock();
        var interceptor = new FailFirstFinalizationCommit(probe);
        var options = new DbContextOptionsBuilder<ApplicationDbContext>().UseNpgsql(database.ConnectionString)
            .ReplaceService<IExecutionStrategyFactory, FinalizationRetryFactory>()
            .AddInterceptors(interceptor).Options;
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddSingleton(probe);
        services.AddSingleton<TimeProvider>(clock);
        services.AddScoped(_ => new ApplicationDbContext(options, enableEntityChangeAuditCapture: false));
        services.AddScoped<IInboxStore, InboxStore>();
        services.AddScoped<IOutboxDispatcher, OutboxDispatcher>();
        services.AddScoped<IIntegrationEventHandler<FinalizationEvent>, FinalizationHandler>();
        await using var provider = services.BuildServiceProvider();
        var tenant = new Tenant
        {
            Id = Guid.NewGuid(), Name = "Finalization verifier", AdminEmail = "finalization@synthetic.invalid",
            Slug = "finalization-" + Guid.NewGuid().ToString("N")
        };
        var source = new FinalizationEvent
        {
            TenantId = tenant.Id, ActorId = Guid.NewGuid(), AggregateType = "Tenant", AggregateId = tenant.Id.ToString(),
            CorrelationId = Guid.NewGuid(), OccurredAt = clock.GetUtcNow().UtcDateTime
        };
        await using (var arrange = provider.CreateAsyncScope())
        {
            var db = arrange.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            tenant.AddIntegrationEvent(source);
            db.Add(tenant);
            await db.SaveChangesAsync();
        }

        await using (var dispatch = provider.CreateAsyncScope())
        {
            (await dispatch.ServiceProvider.GetRequiredService<IOutboxDispatcher>().DispatchPendingAsync()).Should().Be(1);
        }

        await using var verify = provider.CreateAsyncScope();
        var observer = verify.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var message = await observer.Set<OutboxMessage>().SingleAsync(item => item.EventId == source.EventId);
        message.CompletedAtUtc.Should().BeCloseTo(clock.GetUtcNow(), TimeSpan.FromMilliseconds(1), "the retry must persist completion after the first transaction rolled back");
        message.ClaimedUntilUtc.Should().BeNull();
        var receipt = await observer.Set<InboxReceipt>().SingleAsync(item => item.EventId == source.EventId);
        receipt.CompletedAtUtc.Should().NotBeNull();
        receipt.AttemptCount.Should().Be(1);
        (await observer.Set<Tenant>().SingleAsync(item => item.Id == tenant.Id)).Name.Should().Be("Finalization verifier-handled");
        probe.HandlerCalls.Should().Be(1);
        probe.Retries.Should().Be(1);
        probe.Contexts.Should().HaveCount(2).And.OnlyHaveUniqueItems("each finalization attempt must reload state after rollback");
    }

    public sealed record FinalizationEvent : DurableIntegrationEventBase
    {
        public override string EventName => "test.finalization-rollback";
        public override string SourceModule => "Test.Transport";
    }

    private static async Task InitializeAsync(DbContextOptions<ApplicationDbContext> options, string connectionString)
    {
        await using var context = new ApplicationDbContext(options, enableEntityChangeAuditCapture: false);
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync();
        var model = context.GetService<IDesignTimeModel>().Model;
        // Host SaveChanges hooks can update additional mapped projections. Create the
        // complete current host schema so those hooks execute without being bypassed;
        // foreign keys are omitted to keep the bootstrap independent of table order.
        var operations = context.GetService<IMigrationsModelDiffer>().GetDifferences(null, model.GetRelationalModel());
        foreach (var table in operations.OfType<CreateTableOperation>())
        {
            table.ForeignKeys.Clear();
        }
        var ddl = operations.Where(operation => operation is not AddForeignKeyOperation).ToArray();
        foreach (var sql in context.GetService<IMigrationsSqlGenerator>().Generate(ddl, model))
        {
            await using var command = new NpgsqlCommand(sql.CommandText, connection);
            await command.ExecuteNonQueryAsync();
        }
    }

    private sealed class FinalizationProbe
    {
        public bool Injected { get; set; }
        public int HandlerCalls { get; set; }
        public int Retries { get; set; }
        public List<Guid> Contexts { get; } = [];
    }

    private sealed class FrozenClock : TimeProvider
    {
        private readonly DateTimeOffset _now = DateTimeOffset.UtcNow;
        public override DateTimeOffset GetUtcNow() => _now;
    }

    private sealed class FinalizationHandler(ApplicationDbContext db, FinalizationProbe probe) : IIntegrationEventHandler<FinalizationEvent>
    {
        public async Task HandleAsync(FinalizationEvent source, CancellationToken cancellationToken = default)
        {
            probe.HandlerCalls++;
            var tenant = await db.Set<Tenant>().SingleAsync(item => item.Id == source.TenantId, cancellationToken);
            tenant.Name += "-handled";
        }
    }

    private sealed class FailFirstFinalizationCommit(FinalizationProbe probe) : DbTransactionInterceptor
    {
        // Interface-mandated parameters intentionally unused: the interceptor only inspects eventData.
        public override ValueTask<InterceptionResult> TransactionCommittingAsync(DbTransaction transaction,
            TransactionEventData eventData, InterceptionResult result, CancellationToken cancellationToken = default)
        {
            if (eventData.Context is { } db && db.ChangeTracker.Entries<OutboxMessage>().Any(entry => entry.Entity.CompletedAtUtc is not null))
            {
                probe.Contexts.Add(db.ContextId.InstanceId);
                if (!probe.Injected)
                {
                    probe.Injected = true;
                    throw new FinalizationCommitException(probe);
                }
            }
            return ValueTask.FromResult(result);
        }
    }

    private sealed class FinalizationCommitException(FinalizationProbe probe) : Exception("Synthetic failure before finalization commit")
    {
        public FinalizationProbe Probe { get; } = probe;
    }

    public sealed class FinalizationRetryFactory(ExecutionStrategyDependencies dependencies) : IExecutionStrategyFactory
    {
        public IExecutionStrategy Create() => new FinalizationStrategy(dependencies);
    }

    private sealed class FinalizationStrategy(ExecutionStrategyDependencies dependencies)
        : ExecutionStrategy(dependencies, maxRetryCount: 1, maxRetryDelay: TimeSpan.Zero)
    {
        protected override bool ShouldRetryOn(Exception exception)
        {
            if (exception is not FinalizationCommitException failure)
            {
                return false;
            }
            failure.Probe.Retries++;
            return true;
        }
    }
}
