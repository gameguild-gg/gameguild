using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace GameGuild.Commerce.Orders;

/// <summary>
///     One fulfilment per order at a time (issue #1426). The buyer's completion and the
///     provider's webhook confirmation can arrive for the same order together, and an order
///     carries no concurrency token: without this, both could pass the "already fulfilled"
///     check and commit stock twice. This takes the order's transaction-scoped advisory lock
///     and reloads the row, so whichever gets there second sees the order as the first left
///     it and stops. A context that is not PostgreSQL, as in the in-memory test hosts, takes
///     no lock and is not reloaded.
/// </summary>
public static class OrderFulfilmentLock
{
    private const string PostgreSqlProvider = "Npgsql.EntityFrameworkCore.PostgreSQL";

    /// <summary>
    ///     Takes the lock of one order. A transaction must be open: the lock lives exactly as
    ///     long as it does.
    /// </summary>
    public static Task AcquireAsync(IApplicationDbContext context, Guid orderId, CancellationToken cancellationToken)
    {
        if (context is not DbContext dbContext || dbContext.Database.ProviderName != PostgreSqlProvider)
        {
            return Task.CompletedTask;
        }

        return dbContext.Database.ExecuteSqlRawAsync(
            "SELECT pg_advisory_xact_lock({0})",
            [CreateLockKey(orderId)],
            cancellationToken);
    }

    /// <summary>
    ///     Reloads the order's own columns from the row as it stands now. The tracked instance
    ///     is kept, so the caller goes on writing through it.
    /// </summary>
    public static async Task ReloadAsync(IApplicationDbContext context, Order order, CancellationToken cancellationToken)
    {
        if (context is DbContext dbContext)
        {
            await dbContext.Entry(order).ReloadAsync(cancellationToken).ConfigureAwait(false);
        }
    }

    private static long CreateLockKey(Guid orderId)
    {
        Span<byte> hash = stackalloc byte[32];
        SHA256.HashData(orderId.ToByteArray(), hash);
        return BitConverter.ToInt64(hash);
    }
}
