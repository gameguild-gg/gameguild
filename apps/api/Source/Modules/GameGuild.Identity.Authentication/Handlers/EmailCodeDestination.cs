namespace GameGuild.Identity.Authentication;

/// <summary>
///     Where an emailed verification code is sent. The dispatch sweep takes the address
///     named on the notification row and falls back to the account's sign-in address when
///     the row names none. A code is promised to the address it was issued for, which is
///     not always that one, so it is never queued without a destination.
/// </summary>
internal static class EmailCodeDestination
{
    /// <summary>The address a code must be sent to, or an exception when there is none.</summary>
    public static string Of(string? email)
    {
        if (string.IsNullOrWhiteSpace(email))
        {
            throw new InvalidOperationException("A verification code was requested without an email address to send it to.");
        }

        return email;
    }
}
