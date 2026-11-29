using GameGuild.CQRS;

namespace GameGuild.Identity.Authentication;

/// <summary>
///     Raised when the code confirming a sign-in email change should be delivered
///     (#1380, part D.3). It goes to the address being adopted, and proves that mailbox.
/// </summary>
public sealed class EmailChangeCodeRequestedNotification : INotification
{
    public required Guid UserId { get; init; }

    /// <summary>The address being adopted; the notification row names it as its recipient.</summary>
    public required string NewEmail { get; init; }

    public required string Code { get; init; }

    /// <summary>When the code stops being live; the email states it as an absolute time.</summary>
    public required DateTimeOffset ExpiresAt { get; init; }
}

/// <summary>
///     Raised with the code, to the address being left behind, so that whoever reads
///     that mailbox learns of the request before it can take effect.
/// </summary>
public sealed class EmailChangeNoticeNotification : INotification
{
    public required Guid UserId { get; init; }

    /// <summary>The address being left behind; the notification row names it as its recipient.</summary>
    public required string PreviousEmail { get; init; }

    /// <summary>The address being adopted, masked. The notice has no need to spell it out.</summary>
    public required string NewEmailMasked { get; init; }

    /// <summary>When the request lapses unless it is confirmed.</summary>
    public required DateTimeOffset ExpiresAt { get; init; }
}
