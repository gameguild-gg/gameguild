using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Moq;
using Xunit;

namespace GameGuild.Commerce.Orders.UnitTests;

/// <summary>
///     One fulfilment per order at a time (issue #1426): the lock the completion and the
///     provider's confirmation share, and the reload that makes the lock worth taking.
/// </summary>
public class OrderFulfilmentLockTests
{
    [Fact]
    public async Task ReloadAsync_RefreshesTheTrackedOrderFromTheRow()
    {
        var options = new DbContextOptionsBuilder<OrderContext>()
            .UseInMemoryDatabase($"order-fulfilment-lock-{Guid.NewGuid():N}")
            .Options;
        var order = OrderTestFactory.CreatePendingOrder();
        order.MarkAsPaidPendingFulfillment(Guid.NewGuid(), "pi_stale");
        await using (var seed = new OrderContext(options))
        {
            seed.Orders.Add(order);
            await seed.SaveChangesAsync();
        }

        await using var reader = new OrderContext(options);
        var tracked = await reader.Orders.SingleAsync(o => o.Id == order.Id);
        tracked.Status.Should().Be(OrderStatus.Paid);

        // Another writer fulfils the order while this instance is held.
        await using (var writer = new OrderContext(options))
        {
            var stored = await writer.Orders.SingleAsync(o => o.Id == order.Id);
            stored.MarkAsFulfilled();
            await writer.SaveChangesAsync();
        }

        tracked.Status.Should().Be(OrderStatus.Paid,
            "a tracked instance is not refreshed by reading the row again through the same context");
        await OrderFulfilmentLock.ReloadAsync(reader, tracked, CancellationToken.None);
        tracked.Status.Should().Be(OrderStatus.Fulfilled);
        tracked.FulfilledAt.Should().NotBeNull();
    }

    [Fact]
    public async Task AcquireAsync_AndReloadAsync_DoNothingWithoutPostgreSql()
    {
        // The in-memory test hosts take no lock; a mocked context can reload nothing.
        var order = OrderTestFactory.CreatePendingOrder();
        var mocked = new Mock<IApplicationDbContext>();

        await OrderFulfilmentLock.AcquireAsync(mocked.Object, order.Id, CancellationToken.None);
        await OrderFulfilmentLock.ReloadAsync(mocked.Object, order, CancellationToken.None);

        order.Status.Should().Be(OrderStatus.Pending);
        mocked.VerifyNoOtherCalls();

        var options = new DbContextOptionsBuilder<OrderContext>()
            .UseInMemoryDatabase($"order-fulfilment-lock-{Guid.NewGuid():N}")
            .Options;
        await using var memory = new OrderContext(options);
        await OrderFulfilmentLock.AcquireAsync(memory, order.Id, CancellationToken.None);
    }

    private sealed class OrderContext(DbContextOptions<OrderContext> options) : DbContext(options), IApplicationDbContext
    {
        public DbSet<Order> Orders => Set<Order>();

        // On a DbContext this is an extension method, so it is not inherited as an interface member.
        public Task<IDbContextTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default) =>
            Database.BeginTransactionAsync(cancellationToken);

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Only the order's own columns matter here: every navigation is dropped, and so is
            // every type it pointed to, so the test does not pull the rest of the commerce
            // model into memory.
            var entity = modelBuilder.Entity<Order>();
            foreach (var navigation in entity.Metadata.GetNavigations().Select(navigation => navigation.Name).ToList())
            {
                entity.Ignore(navigation);
            }

            foreach (var other in modelBuilder.Model.GetEntityTypes().Where(type => type.ClrType != typeof(Order)).ToList())
            {
                modelBuilder.Ignore(other.ClrType);
            }
        }
    }
}
