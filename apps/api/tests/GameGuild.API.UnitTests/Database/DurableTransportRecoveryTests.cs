using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using GameGuild.API.Database;
using GameGuild.API.Eventing;
using GameGuild.Identity.Tenants;
using TestEvent = GameGuild.API.UnitTests.Database.DurableEventTransportTests.TestDurableEvent;

namespace GameGuild.API.UnitTests.Database;

public sealed class DurableTransportRecoveryTests
{
    private const string TransportName = "GameGuild.EventTransport";

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task NormalDeliveryDoesNotInventTransportReceipt(bool hasConsumer)
    {
        var clock = new RecoveryClock();
        var consumer = new RecoveryCounter();
        await using var provider = BuildProvider(clock, hasConsumer ? consumer : null);
        var eventId = await SeedAsync(provider, clock);

        await DispatchAsync(provider);
        await DispatchAsync(provider);

        await using var scope = provider.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var receipts = await db.Set<InboxReceipt>().Where(x => x.EventId == eventId).ToListAsync();
        receipts.Should().HaveCount(hasConsumer ? 1 : 0);
        receipts.Should().NotContain(x => x.ConsumerName == TransportName);
        (await db.Set<OutboxMessage>().SingleAsync(x => x.EventId == eventId)).CompletedAtUtc.Should().NotBeNull();
        consumer.Calls.Should().Be(hasConsumer ? 1 : 0);
    }

    [Fact]
    public async Task DeadTransportRequiresExplicitReplayEvenAfterEnvelopeRepair()
    {
        var clock = new RecoveryClock();
        var consumer = new RecoveryCounter();
        await using var provider = BuildProvider(clock, consumer);
        var eventId = await SeedAsync(provider, clock);
        var originalEventType = await SetEventTypeAsync(provider, eventId, "Invalid.Envelope");

        for (var attempt = 0; attempt < 5; attempt++)
        {
            await DispatchAsync(provider);
            clock.Advance(TimeSpan.FromMinutes(16));
        }

        await SetEventTypeAsync(provider, eventId, originalEventType);
        await DispatchAsync(provider);
        await using (var scope = provider.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var transport = await db.Set<InboxReceipt>().SingleAsync(x => x.EventId == eventId);
            transport.AttemptCount.Should().Be(5);
            transport.DeadLetteredAtUtc.Should().NotBeNull();
            transport.CompletedAtUtc.Should().BeNull();
            consumer.Calls.Should().Be(0);
            (await scope.ServiceProvider.GetRequiredService<IEventReplayService>()
                .ReplayAsync(eventId, TransportName)).Should().BeTrue();
        }

        await DispatchAsync(provider);
        await DispatchAsync(provider);
        await using var finalScope = provider.CreateAsyncScope();
        var finalDb = finalScope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var recovered = await finalDb.Set<InboxReceipt>().SingleAsync(x => x.EventId == eventId && x.ConsumerName == TransportName);
        recovered.AttemptCount.Should().Be(1);
        recovered.CompletedAtUtc.Should().Be(clock.GetUtcNow());
        recovered.DeadLetteredAtUtc.Should().BeNull();
        recovered.LastError.Should().BeNull();
        (await finalDb.Set<OutboxMessage>().SingleAsync(x => x.EventId == eventId)).CompletedAtUtc.Should().NotBeNull();
        consumer.Calls.Should().Be(1);
    }

    [Fact]
    public async Task CancellationBeforeRecoveryFinalizationPreservesTransportForLaterDelivery()
    {
        var clock = new RecoveryClock();
        using var cancellation = new CancellationTokenSource();
        var consumer = new RecoveryCounter(cancellation);
        await using var provider = BuildProvider(clock, consumer);
        var eventId = await SeedAsync(provider, clock);
        var originalEventType = await SetEventTypeAsync(provider, eventId, "Invalid.Envelope");
        await DispatchAsync(provider);
        await SetEventTypeAsync(provider, eventId, originalEventType);
        clock.Advance(TimeSpan.FromMinutes(1));

        var cancelledDispatch = () => DispatchAsync(provider, cancellation.Token);
        await cancelledDispatch.Should().ThrowAsync<OperationCanceledException>();
        await using (var scope = provider.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var transport = await db.Set<InboxReceipt>().SingleAsync(x => x.EventId == eventId && x.ConsumerName == TransportName);
            transport.AttemptCount.Should().Be(1);
            transport.CompletedAtUtc.Should().BeNull();
            transport.LastError.Should().NotBeNullOrEmpty();
            (await db.Set<OutboxMessage>().SingleAsync(x => x.EventId == eventId)).CompletedAtUtc.Should().BeNull();
        }

        clock.Advance(TimeSpan.FromMinutes(3));
        await DispatchAsync(provider);
        await DispatchAsync(provider);
        await using var finalScope = provider.CreateAsyncScope();
        var finalDb = finalScope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var recovered = await finalDb.Set<InboxReceipt>().SingleAsync(x => x.EventId == eventId && x.ConsumerName == TransportName);
        recovered.AttemptCount.Should().Be(2);
        recovered.CompletedAtUtc.Should().Be(clock.GetUtcNow());
        recovered.LastError.Should().BeNull();
        consumer.Calls.Should().Be(2);
    }

    private static ServiceProvider BuildProvider(RecoveryClock clock, RecoveryCounter? consumer)
    {
        var services = new ServiceCollection();
        var database = Guid.NewGuid().ToString();
        services.AddDbContext<ApplicationDbContext>(options => options.UseInMemoryDatabase(database));
        services.AddSingleton<TimeProvider>(clock);
        services.AddScoped<IInboxStore, InboxStore>();
        services.AddScoped<IOutboxDispatcher, OutboxDispatcher>();
        services.AddScoped<IEventReplayService, EventReplayService>();
        services.AddLogging();
        if (consumer is not null)
        {
            services.AddSingleton<IIntegrationEventHandler<TestEvent>>(consumer);
        }
        return services.BuildServiceProvider();
    }

    private static async Task<Guid> SeedAsync(IServiceProvider provider, TimeProvider clock)
    {
        var tenant = new Tenant { Id = Guid.NewGuid(), Name = "Transport recovery", Slug = $"recovery-{Guid.NewGuid():N}", AdminEmail = "admin@synthetic.invalid" };
        var integrationEvent = new TestEvent
        {
            EventId = Guid.NewGuid(), TenantId = tenant.Id, ActorId = Guid.NewGuid(),
            AggregateType = "Tenant", AggregateId = tenant.Id.ToString(), CorrelationId = Guid.NewGuid(),
            CausationId = Guid.NewGuid(), OccurredAt = clock.GetUtcNow().UtcDateTime
        };
        await using var scope = provider.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        tenant.AddIntegrationEvent(integrationEvent);
        db.Add(tenant);
        await db.SaveChangesAsync();
        return integrationEvent.EventId;
    }

    private static async Task<string> SetEventTypeAsync(IServiceProvider provider, Guid eventId, string eventType)
    {
        await using var scope = provider.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var message = await db.Set<OutboxMessage>().SingleAsync(x => x.EventId == eventId);
        var previous = message.EventType;
        message.EventType = eventType;
        await db.SaveChangesAsync();
        return previous;
    }

    private static async Task DispatchAsync(IServiceProvider provider, CancellationToken cancellationToken = default)
    {
        await using var scope = provider.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<IOutboxDispatcher>().DispatchPendingAsync(cancellationToken);
    }

    private sealed class RecoveryCounter(CancellationTokenSource? cancelFirst = null) : IIntegrationEventHandler<TestEvent>
    {
        public int Calls { get; private set; }
        // Interface-mandated parameters intentionally unused: the counter only records invocation count.
        public Task HandleAsync(TestEvent integrationEvent, CancellationToken cancellationToken = default)
        {
            Calls++;
            if (Calls == 1 && cancelFirst is not null)
            {
                cancelFirst.Cancel();
                return Task.FromCanceled(cancelFirst.Token);
            }
            return Task.CompletedTask;
        }
    }

    private sealed class RecoveryClock : TimeProvider
    {
        private DateTimeOffset _now = new(2026, 10, 30, 12, 0, 0, TimeSpan.Zero);
        public override DateTimeOffset GetUtcNow() => _now;
        public void Advance(TimeSpan elapsed) => _now += elapsed;
    }
}
