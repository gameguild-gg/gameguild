using Microsoft.EntityFrameworkCore.Storage;
using Npgsql.EntityFrameworkCore.PostgreSQL;

namespace GameGuild.API.Database;

/// <summary>
/// Retries the failures the Npgsql provider classifies as transient, except a timeout.
/// </summary>
/// <remarks>
/// The provider counts a command timeout as transient, and the use-case pipeline runs a whole
/// use case inside the strategy. Replaying is the wrong answer to a timeout: Npgsql abandons
/// its connection, but the server can still be running the statement, so every replay puts one
/// more session behind whatever the first one waits for, and the request holds its thread for
/// the whole retry schedule before it fails. A timeout while connecting or while waiting for a
/// pooled connection says the database is already saturated; replaying adds to that as well.
/// Refused or dropped connections, serialization failures and deadlocks are retried as before.
/// </remarks>
public sealed class TimeoutExcludingRetryingExecutionStrategy(
    ExecutionStrategyDependencies dependencies,
    int maxRetryCount,
    TimeSpan maxRetryDelay)
    : NpgsqlRetryingExecutionStrategy(dependencies, maxRetryCount, maxRetryDelay, errorCodesToAdd: null)
{
    protected override bool ShouldRetryOn(Exception? exception) =>
        !IsTimeout(exception) && base.ShouldRetryOn(exception);

    private static bool IsTimeout(Exception? exception)
    {
        // Npgsql reports a timeout as an NpgsqlException that wraps a TimeoutException.
        for (var current = exception; current is not null; current = current.InnerException)
        {
            if (current is TimeoutException)
            {
                return true;
            }
        }

        return false;
    }
}
