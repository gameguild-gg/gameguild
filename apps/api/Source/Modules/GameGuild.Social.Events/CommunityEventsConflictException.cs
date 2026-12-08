namespace GameGuild.Social.Events;

/// <summary>
///     A write lost a race on the same week: another vote, proposal or host decision landed
///     first. Derives from <see cref="DuplicateEntityException"/> so the middleware answers
///     <c>409 Conflict</c> and the client reloads the cycle instead of retrying blind.
/// </summary>
public sealed class CommunityEventsConflictException : DuplicateEntityException
{
    public CommunityEventsConflictException(string message) : base(message)
    {
    }

    public CommunityEventsConflictException(string message, Exception innerException) : base(message, innerException)
    {
    }
}
