using System.Net.Sockets;
using System.Reflection;
using FluentAssertions;
using GameGuild.API.Database;
using GameGuild.API.Eventing;
using GameGuild.API.Setup;
using GameGuild.Configuration.ConfigurationFromAPI.InfrastructureLayer;
using GameGuild.Identity.Context.Actors;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Moq;
using Npgsql;

namespace GameGuild.API.UnitTests.Database;

public sealed class TimeoutExcludingRetryingExecutionStrategyTests
{
    private const int MaxRetryCount = 2;

    [Theory]
    [InlineData("command")]
    [InlineData("save")]
    [InlineData("pool")]
    [InlineData("bare")]
    public async Task ExecuteAsync_WhenTheOperationTimesOut_RunsItOnceAndRethrowsTheTimeout(string shape)
    {
        // Given
        Exception timeout = shape switch
        {
            // What Npgsql throws for a command that ran past its command timeout.
            "command" => new NpgsqlException(
                "Exception while reading from stream", new TimeoutException("Timeout during reading attempt")),
            // The same failure as SaveChanges reports it.
            "save" => new DbUpdateException(
                "An error occurred while saving the entity changes.",
                new NpgsqlException("Exception while reading from stream", new TimeoutException())),
            // A wait for a pooled connection that ran out.
            "pool" => new NpgsqlException("The connection pool has been exhausted", new TimeoutException()),
            _ => new TimeoutException()
        };
        await using var context = CreateContext();
        var strategy = context.Database.CreateExecutionStrategy();
        var executions = 0;

        // When
        var act = () => strategy.ExecuteAsync(() =>
        {
            executions++;
            return Task.FromException(timeout);
        });

        // Then
        (await act.Should().ThrowAsync<Exception>()).Which.Should().BeSameAs(timeout);
        executions.Should().Be(1, "the statement of a timed-out operation may still be running on the server");
    }

    [Fact]
    public async Task ExecuteAsync_WhenTheConnectionIsRefused_StillRetriesUpToTheLimit()
    {
        // Given
        await using var context = CreateContext();
        var strategy = context.Database.CreateExecutionStrategy();
        var executions = 0;

        // When
        var act = () => strategy.ExecuteAsync(() =>
        {
            executions++;
            return Task.FromException(new NpgsqlException(
                "Failed to connect", new SocketException((int)SocketError.ConnectionRefused)));
        });

        // Then
        await act.Should().ThrowAsync<RetryLimitExceededException>();
        executions.Should().Be(1 + MaxRetryCount);
    }

    [Fact]
    public void AddDatabase_WhenRetryOnFailureIsEnabled_UsesTheStrategyThatDoesNotReplayTimeouts()
    {
        // Given
        var services = new ServiceCollection();
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["ConnectionStrings:DefaultConnection"] = "Host=127.0.0.1;Database=unused;Username=synthetic;Password=synthetic"
        }).Build();
        services.AddLogging();
        services.AddDurableEventTransport();
        services.AddSingleton<IConfiguration>(configuration);
        services.AddSingleton(Mock.Of<IActorContextAccessor>());
        var databaseOptions = DatabaseOptions.CreateDefault();
        databaseOptions.EnableRetryOnFailure.Should().BeTrue("the default is what production runs with");

        // When
        typeof(InfrastructureLayerExtensions).GetMethod("AddDatabase", BindingFlags.NonPublic | BindingFlags.Static)!
            .Invoke(null, [services, configuration, databaseOptions]);

        // Then
        using var provider = services.BuildServiceProvider();
        using var scope = provider.CreateScope();
        var options = scope.ServiceProvider.GetRequiredService<DbContextOptions<ApplicationDbContext>>();
        using var context = new ApplicationDbContext(options, enableEntityChangeAuditCapture: false);
        context.Database.CreateExecutionStrategy().Should().BeOfType<TimeoutExcludingRetryingExecutionStrategy>();
    }

    private static DbContext CreateContext() =>
        new(new DbContextOptionsBuilder<DbContext>()
            .UseNpgsql("Host=unused", npgsql => npgsql.ExecutionStrategy(dependencies =>
                new TimeoutExcludingRetryingExecutionStrategy(dependencies, MaxRetryCount, TimeSpan.FromMilliseconds(1))))
            .Options);
}
