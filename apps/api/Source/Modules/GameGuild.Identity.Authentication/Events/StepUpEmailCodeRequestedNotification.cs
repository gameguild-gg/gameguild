using GameGuild.CQRS;

namespace GameGuild.Identity.Authentication;

/// <summary>
///     Notification raised when a step-up email code should be delivered (#1380). The code
///     proves the live session, not the sign-in: it is bound to one step-up challenge.
/// </summary>
public sealed class StepUpEmailCodeRequestedNotification : INotification
{
    public required Guid UserId { get; init; }

    /// <summary>Destination email address; carried in protected notification metadata.</summary>
    public required string Email { get; init; }

    public required string Code { get; init; }

    /// <summary>When the code stops being live; the email states it as an absolute time.</summary>
    public required DateTimeOffset ExpiresAt { get; init; }
}
