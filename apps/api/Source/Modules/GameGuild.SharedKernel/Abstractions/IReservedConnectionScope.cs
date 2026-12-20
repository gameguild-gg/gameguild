namespace GameGuild;

/// <summary>
///     Tells a service resolved in a scope of its own whether that scope was created
///     under a command whose transaction is still open. Such a scope gets its context
///     from a pool of its own: from the pool of the command it would wait for a
///     connection that only the other commands could release, each of them waiting
///     the same way.
/// </summary>
public interface IReservedConnectionScope
{
    /// <summary>
    ///     True when <paramref name="scope" /> is neither the root provider nor the scope
    ///     that owns the open transaction of the current flow.
    /// </summary>
    bool IsUnderOpenTransaction(IServiceProvider scope);
}
