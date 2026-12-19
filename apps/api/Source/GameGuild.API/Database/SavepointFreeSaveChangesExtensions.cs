using Microsoft.EntityFrameworkCore;

namespace GameGuild.API.Database;

/// <summary>
/// Saves inside the caller's transaction without the <c>SAVEPOINT</c> that EF Core puts around
/// <c>SaveChanges</c> when a transaction is already open.
/// </summary>
/// <remarks>
/// PostgreSQL runs everything after a savepoint in a subtransaction. When a transaction locks a
/// row with <c>FOR UPDATE</c> and then updates it after a savepoint, the lock belongs to the
/// transaction and the update to the subtransaction, and PostgreSQL records that pair as a
/// MultiXact on the old row version. Use this where a row is locked and saved in the same
/// transaction and a failed save abandons that transaction, so the savepoint could not have
/// been used to recover anyway.
/// </remarks>
internal static class SavepointFreeSaveChangesExtensions
{
    public static async Task<int> SaveChangesWithoutSavepointAsync(
        this DbContext context,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(context);
        var database = context.Database;
        var autoSavepointsEnabled = database.AutoSavepointsEnabled;
        database.AutoSavepointsEnabled = false;
        try
        {
            return await context.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        finally
        {
            database.AutoSavepointsEnabled = autoSavepointsEnabled;
        }
    }
}
