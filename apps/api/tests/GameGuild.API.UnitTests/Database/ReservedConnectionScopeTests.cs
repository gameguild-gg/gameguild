using FluentAssertions;
using GameGuild.API.Database;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace GameGuild.API.UnitTests.Database;

public sealed class ReservedConnectionScopeTests
{
    [Fact]
    public void IsNested_OutsideACommand_IsFalseForEveryScope()
    {
        using var services = new ServiceCollection().BuildServiceProvider();
        using var scope = services.CreateScope();

        ReservedConnectionScope.IsInsideCommand.Should().BeFalse();
        ReservedConnectionScope.IsNested(scope.ServiceProvider).Should().BeFalse();
        ReservedConnectionScope.IsNested(services).Should().BeFalse();
    }

    [Fact]
    public void IsNested_UnderTheTransactionOfACommand_IsFalseForItsOwnerAndTrueForAnyOtherScope()
    {
        using var services = new ServiceCollection().BuildServiceProvider();
        using var owner = services.CreateScope();
        using var createdUnderTheCommand = services.CreateScope();

        using (ReservedConnectionScope.Enter(owner.ServiceProvider, CommandContext()))
        {
            ReservedConnectionScope.IsInsideCommand.Should().BeTrue();

            // The scope that owns the transaction keeps its own connection.
            ReservedConnectionScope.IsNested(owner.ServiceProvider).Should().BeFalse();

            // A scope created under it (an audit write, an alert, a durable event) must not
            // wait for a connection of the pool the owner holds one of.
            ReservedConnectionScope.IsNested(createdUnderTheCommand.ServiceProvider).Should().BeTrue();
            ReservedConnectionScope.IsNested(services).Should().BeTrue();
        }

        ReservedConnectionScope.IsInsideCommand.Should().BeFalse();
        ReservedConnectionScope.IsNested(createdUnderTheCommand.ServiceProvider).Should().BeFalse();
    }

    [Fact]
    public async Task IsNested_InAFlowDetachedDuringTheCommand_EndsWithTheCommand()
    {
        using var services = new ServiceCollection().BuildServiceProvider();
        using var owner = services.CreateScope();
        using var other = services.CreateScope();
        var released = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        Task<bool> detached;

        using (ReservedConnectionScope.Enter(owner.ServiceProvider, CommandContext()))
        {
            // A task started during the command inherits the flow of the command.
            detached = Task.Run(async () =>
            {
                await released.Task;
                return ReservedConnectionScope.IsNested(other.ServiceProvider);
            });
        }

        // The command ended before the detached task looked.
        released.SetResult();
        var nestedWhenItRuns = await detached;

        // Its scopes are not reserved for as long as it runs.
        nestedWhenItRuns.Should().BeFalse();
    }

    [Fact]
    public async Task IsNested_InAFlowThatRunsDuringTheCommand_IsNested()
    {
        using var services = new ServiceCollection().BuildServiceProvider();
        using var owner = services.CreateScope();
        using var other = services.CreateScope();
        bool nestedWhileTheCommandRuns;

        using (ReservedConnectionScope.Enter(owner.ServiceProvider, CommandContext()))
        {
            nestedWhileTheCommandRuns = await Task.Run(() => ReservedConnectionScope.IsNested(other.ServiceProvider));
        }

        nestedWhileTheCommandRuns.Should().BeTrue();
    }

    [Fact]
    public void Accessor_TellsAModuleWhetherItsScopeIsUnderAnOpenTransaction()
    {
        IReservedConnectionScope accessor = new ReservedConnectionScopeAccessor();
        using var services = new ServiceCollection().BuildServiceProvider();
        using var owner = services.CreateScope();
        using var auditScope = services.CreateScope();

        accessor.IsUnderOpenTransaction(auditScope.ServiceProvider).Should().BeFalse();

        using (ReservedConnectionScope.Enter(owner.ServiceProvider, CommandContext()))
        {
            accessor.IsUnderOpenTransaction(owner.ServiceProvider).Should().BeFalse();
            accessor.IsUnderOpenTransaction(auditScope.ServiceProvider).Should().BeTrue();
        }
    }

    [Fact]
    public void AContextFirstUsedUnderTheTransactionOfACommand_ComesFromTheReservedPool()
    {
        using var services = new ServiceCollection().BuildServiceProvider();
        using var owner = services.CreateScope();
        using var commandContext = new ApplicationDbContext(ConnectionOptions());
        using var contextOfAScope = new ApplicationDbContext(ConnectionOptions());
        using var contextUsedBeforeTheCommand = new ApplicationDbContext(ConnectionOptions());
        ConnectionOf(contextUsedBeforeTheCommand).ApplicationName.Should().NotBe(ReservedConnectionScope.ApplicationName);

        using (ReservedConnectionScope.Enter(owner.ServiceProvider, commandContext))
        {
            // The context of the command keeps the pool of the application, whenever it is first used.
            var own = ConnectionOf(commandContext);
            own.ApplicationName.Should().NotBe(ReservedConnectionScope.ApplicationName);
            own.MaxPoolSize.Should().NotBe(ReservedConnectionScope.PoolSize);

            // A context first used under the command comes from the reserved pool, whatever
            // its connection string says: only the name and the size of its pool change.
            var reserved = ConnectionOf(contextOfAScope);
            reserved.ApplicationName.Should().Be(ReservedConnectionScope.ApplicationName);
            reserved.MaxPoolSize.Should().Be(ReservedConnectionScope.PoolSize);
            reserved.Host.Should().Be(ConnectionOf(commandContext).Host);
            reserved.Database.Should().Be(ConnectionOf(commandContext).Database);

            // One configured before the command is not moved.
            ConnectionOf(contextUsedBeforeTheCommand).ApplicationName.Should().NotBe(ReservedConnectionScope.ApplicationName);
        }

        // Once the command ended, a context is an ordinary one again.
        using var afterTheCommand = new ApplicationDbContext(ConnectionOptions());
        ConnectionOf(afterTheCommand).ApplicationName.Should().NotBe(ReservedConnectionScope.ApplicationName);
    }

    [Fact]
    public void AContextBuiltForAnotherProvider_IsLeftAloneUnderACommand()
    {
        using var services = new ServiceCollection().BuildServiceProvider();
        using var owner = services.CreateScope();
        using var inMemory = new ApplicationDbContext(
            new DbContextOptionsBuilder<ApplicationDbContext>().UseInMemoryDatabase("reserved").Options);
        using var sqlite = new ApplicationDbContext(
            new DbContextOptionsBuilder<ApplicationDbContext>().UseSqlite("Data Source=:memory:").Options);

        using (ReservedConnectionScope.Enter(owner.ServiceProvider, CommandContext()))
        {
            // Only the options built for PostgreSQL carry a pool to reserve from.
            inMemory.Database.IsInMemory().Should().BeTrue();
            sqlite.Database.IsSqlite().Should().BeTrue();
        }
    }

    private static DbContext CommandContext() => new ApplicationDbContext(
        new DbContextOptionsBuilder<ApplicationDbContext>().UseInMemoryDatabase("command").Options);

    private static DbContextOptions<ApplicationDbContext> ConnectionOptions() =>
        new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseNpgsql("Host=localhost;Database=reserved;Username=reserved")
            .Options;

    private static NpgsqlConnectionStringBuilder ConnectionOf(DbContext context) =>
        new(context.Database.GetConnectionString()!);
}
