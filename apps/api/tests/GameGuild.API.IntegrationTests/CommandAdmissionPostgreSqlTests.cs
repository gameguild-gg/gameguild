using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using FluentAssertions;
using GameGuild.API.Database;
using GameGuild.API.Eventing;
using GameGuild.API.IntegrationTests.Infrastructure;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace GameGuild.API.IntegrationTests;

/// <summary>
///     The connection discipline of commands against a real host: a scope created under
///     the transaction of a command never waits for the pool of that transaction, and a
///     request that cannot be served is answered instead of left waiting.
/// </summary>
[Collection(ApiPostgreSqlCollection.Name)]
public sealed class CommandAdmissionPostgreSqlTests(ApiPostgreSqlFixture fixture)
{
    private const string SignUpEndpoint = "/v1/auth/sign-up";

    [Fact]
    public void AScopeCreatedUnderTheTransactionOfACommandGetsItsContextFromTheReservedPool()
    {
        using var factory = CreateFactory();
        using var owner = factory.Services.CreateScope();
        // The pipeline resolves the context of a command before the command starts.
        using var ownContext = owner.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        using var createdUnderTheCommand = factory.Services.CreateScope();

        using (ReservedConnectionScope.Enter(owner.ServiceProvider, ownContext))
        {
            // The context of the command keeps the connection of its pool.
            ConnectionOf(ownContext).ApplicationName.Should().NotBe(ReservedConnectionScope.ApplicationName);

            // A context first used under it (an audit write, an alert, a durable event) comes
            // from the reserved pool, whatever registration built its options.
            using var contextOfAScope = createdUnderTheCommand.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var reserved = ConnectionOf(contextOfAScope);
            reserved.ApplicationName.Should().Be(ReservedConnectionScope.ApplicationName);
            reserved.MaxPoolSize.Should().Be(ReservedConnectionScope.PoolSize);
            reserved.Database.Should().Be(ConnectionOf(ownContext).Database);
        }

        // Once the command ended, a new scope is an ordinary one again.
        using var afterTheCommand = factory.Services.CreateScope();
        using var contextAfterTheCommand = afterTheCommand.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        ConnectionOf(contextAfterTheCommand).ApplicationName.Should().NotBe(ReservedConnectionScope.ApplicationName);
    }

    [Fact]
    public async Task AStateChangingRequestIsAnsweredAtOnceWhileEveryTurnIsTaken()
    {
        using var factory = CreateFactory(services => services.PostConfigure<CommandAdmissionOptions>(options =>
        {
            options.MaxInFlightCommands = 1;
            options.QueueWaitSeconds = 0;
        }));
        var admission = factory.Services.GetRequiredService<CommandAdmission>();
        admission.Snapshot().InFlightLimit.Should().Be(1);
        using var client = factory.CreateClient();
        var taken = await admission.EnterAsync(CancellationToken.None);

        using var shed = await client.PostAsJsonAsync(SignUpEndpoint, SignUp());

        shed.StatusCode.Should().Be(HttpStatusCode.ServiceUnavailable);
        shed.Headers.TryGetValues("Retry-After", out var retryAfter).Should().BeTrue();
        int.TryParse(retryAfter!.First(), out _).Should().BeTrue();
        admission.Snapshot().Shed.Should().Be(1);

        // The body says what to do in the words of the middleware: the generic text of an
        // internal error does not take its place.
        using var problem = await JsonDocument.ParseAsync(await shed.Content.ReadAsStreamAsync());
        var detail = problem.RootElement.EnumerateObject()
            .First(property => string.Equals(property.Name, "detail", StringComparison.OrdinalIgnoreCase))
            .Value.GetString();
        detail.Should().Contain("retry after");

        // The turn is free again: the same request is served. A command of one of the
        // background services of the host may hold the only turn for a moment, and the
        // request is then answered exactly as it was above.
        taken.Dispose();
        HttpResponseMessage? served = null;
        for (var attempt = 0; attempt < 10 && served?.StatusCode != HttpStatusCode.Created; attempt++)
        {
            served?.Dispose();
            served = await client.PostAsJsonAsync(SignUpEndpoint, SignUp());
        }

        using var answer = served!;
        answer.StatusCode.Should().Be(HttpStatusCode.Created);
    }

    private WebApplicationFactory<Program> CreateFactory(Action<IServiceCollection>? configure = null) =>
        fixture.CreateFactory(builder => builder.ConfigureTestServices(services => configure?.Invoke(services)));

    private static NpgsqlConnectionStringBuilder ConnectionOf(DbContext context) =>
        new(context.Database.GetConnectionString()!);

    private static object SignUp() => new
    {
        email = $"admission-{Guid.NewGuid():N}@example.test",
        password = CreateSyntheticPassword(),
        username = $"admission-{Guid.NewGuid():N}"
    };

    // Built at runtime so that no quoted literal sits next to a credential-shaped name.
    private static string CreateSyntheticPassword() => $"Synthetic1!{Guid.NewGuid():N}";
}
