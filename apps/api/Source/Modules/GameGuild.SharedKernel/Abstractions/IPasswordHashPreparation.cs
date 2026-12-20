namespace GameGuild;

/// <summary>
///     Computes a password hash before the transaction of a command opens. Hashing costs
///     hundreds of milliseconds of processor time; done inside the transaction, it keeps
///     a pooled connection for all that time.
/// </summary>
public interface IPasswordHashPreparation
{
    /// <summary>True when the request is a command whose password hash this preparation computes.</summary>
    bool CanPrepare(object request);

    /// <summary>Computes the hash of the password of the request and remembers it for its handler.</summary>
    ValueTask PrepareAsync(object request, CancellationToken cancellationToken);

    /// <summary>The hash prepared for the request, or null when none was.</summary>
    string? GetPreparedHash(object request);
}
