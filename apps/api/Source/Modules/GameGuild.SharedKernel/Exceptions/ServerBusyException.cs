namespace GameGuild;

/// <summary>
///     Raised when a command cannot start because the server is already running as many
///     commands as its database connections allow. The request is answered 503 with the
///     delay after which to send it again: it is a limit of the load, not a failure of
///     the request or of the server.
/// </summary>
public sealed class ServerBusyException : Exception
{
    public ServerBusyException(int retryAfterSeconds)
        : base("The server is busy. Please retry later.")
    {
        RetryAfter = TimeSpan.FromSeconds(Math.Max(1, retryAfterSeconds));
    }

    /// <summary>How long the client should wait before sending the request again.</summary>
    public TimeSpan RetryAfter { get; }
}
