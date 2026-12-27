using GameGuild;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Npgsql.EntityFrameworkCore.PostgreSQL.Infrastructure.Internal;

namespace GameGuild.API.Database;

/// <summary>
///     Marks the execution flow of a command that holds a database transaction, so that a
///     context built under it comes from a reserved pool.
/// </summary>
/// <remarks>
///     <para>
///         More than eighty services create a scope of their own (audit, alerts, durable
///         events, credential stores), and several of them run while the transaction of the
///         caller stays open. From one pool that is a deadlock waiting for a full pool: every
///         command holds a connection and waits for one that only the other commands could
///         release. The context applies the rule to each of its instances (see
///         <see cref="ApplicationDbContext.OnConfiguring(DbContextOptionsBuilder)" />), so that
///         it holds however the context was registered.
///     </para>
///     <para>
///         The reserved contexts use the connection string of the application with another
///         application name, which gives them a pool of their own. Its size is deliberately
///         small: the writes are short, and the budget of the database is not raised by much.
///     </para>
/// </remarks>
internal static class ReservedConnectionScope
{
    /// <summary>Connections the reserved pool may hold at once.</summary>
    public const int PoolSize = 4;

    /// <summary>The name the server shows for the connections of the reserved pool.</summary>
    public const string ApplicationName = "gameguild-reserved-write";

    private static readonly AsyncLocal<Marker?> Current = new();

    /// <summary>True when the current flow runs under a command that has not ended.</summary>
    public static bool IsInsideCommand => Current.Value is { Active: true };

    /// <summary>
    ///     True for a scope other than the root provider and the one that owns the open
    ///     transaction of the current flow: its context must not wait for the pool of that
    ///     transaction.
    /// </summary>
    public static bool IsNested(IServiceProvider scope) =>
        Current.Value is { Active: true } marker && !ReferenceEquals(marker.Owner, scope);

    /// <summary>
    ///     Marks the flow as running the command of <paramref name="owner" /> on
    ///     <paramref name="context" /> until the returned object is disposed.
    /// </summary>
    public static IDisposable Enter(IServiceProvider owner, DbContext context)
    {
        ArgumentNullException.ThrowIfNull(owner);
        ArgumentNullException.ThrowIfNull(context);
        var before = Current.Value;
        var marker = new Marker(owner, context);
        Current.Value = marker;
        return new Leave(before, marker);
    }

    /// <summary>
    ///     Moves the context being configured to the reserved pool when it is first used
    ///     under the transaction of a command and is not the context of that command: the
    ///     connection string of its options with another name and size, which gives a pool of
    ///     its own. Everything else the options carry stays.
    /// </summary>
    public static void UseReservedPoolInsideACommand(DbContextOptionsBuilder optionsBuilder, DbContext context)
    {
        var marker = Current.Value;
        if (marker is not { Active: true } || ReferenceEquals(marker.Context, context))
        {
            return;
        }

        // Only the options built for PostgreSQL carry a pool to reserve from: a context
        // configured for another provider (as the test hosts that use an in-memory or a
        // SQLite database) is left exactly as it was. The extension of the provider is the
        // one place its connection string can be read from built options.
#pragma warning disable EF1001 // The type is public and is how the provider exposes its options.
        var connection = optionsBuilder.Options.Extensions
            .OfType<NpgsqlOptionsExtension>()
            .Select(extension => extension.ConnectionString)
            .FirstOrDefault(connectionString => !string.IsNullOrEmpty(connectionString));
#pragma warning restore EF1001
        if (connection is null)
        {
            return;
        }

        var reserved = new NpgsqlConnectionStringBuilder(connection)
        {
            ApplicationName = ApplicationName,
            MaxPoolSize = PoolSize
        }.ConnectionString;
        optionsBuilder.UseNpgsql(reserved);
    }

    private sealed class Marker(IServiceProvider owner, DbContext context)
    {
        public readonly IServiceProvider Owner = owner;

        public readonly DbContext Context = context;

        public volatile bool Active = true;
    }

    // The marker stops with the command, not with the flow: a task detached during the
    // command would otherwise keep the contexts it creates reserved for as long as it runs.
    private sealed class Leave(Marker? before, Marker marker) : IDisposable
    {
        public void Dispose()
        {
            marker.Active = false;
            Current.Value = before;
        }
    }
}

/// <summary>The module-facing view of <see cref="ReservedConnectionScope" />.</summary>
internal sealed class ReservedConnectionScopeAccessor : IReservedConnectionScope
{
    public bool IsUnderOpenTransaction(IServiceProvider scope) => ReservedConnectionScope.IsNested(scope);
}
