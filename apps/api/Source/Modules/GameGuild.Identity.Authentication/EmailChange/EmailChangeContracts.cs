using System.Security.Cryptography;
using Microsoft.AspNetCore.Http;

namespace GameGuild.Identity.Authentication;

/// <summary>
///     A pending sign-in email change at the moment its code was issued.
///     <see cref="IsFirstRequest"/> is false for a resend to the address already pending.
/// </summary>
public sealed record EmailChangeIssued(string Code, string NewEmail, DateTimeOffset ExpiresAt, bool IsFirstRequest);

/// <summary>The change a correct code unlocked.</summary>
public sealed record EmailChangeConfirmed(string NewEmail);

/// <summary>The answer to a request for a change: what the account is told about it.</summary>
public sealed record EmailChangeResponse(string EmailMasked, int ExpiresInSeconds, int RetryAfterSeconds);

/// <summary>The answer to a confirmed change.</summary>
public sealed record EmailChangeConfirmation(string EmailMasked);

/// <summary>
///     A change that cannot be carried out. The message is written for the user, and the
///     status is the one to answer with: 400 for a request that is not acceptable, 409
///     when the address belongs to another account.
/// </summary>
public sealed class EmailChangeRejectedException(string message, int statusCode = StatusCodes.Status400BadRequest) : Exception(message)
{
    public int StatusCode { get; } = statusCode;
}

/// <summary>The request is valid, but a code was sent too recently.</summary>
public sealed class EmailChangeThrottledException(string message) : Exception(message);

/// <summary>
///     Binds a pending email change to the password it was requested with. A password
///     changed in the meantime voids the request: that is what makes "reset your
///     password" a real remedy when the request was not the owner's.
/// </summary>
public static class EmailChangePasswordStamp
{
    public static string Of(string? passwordHash) =>
        passwordHash is null
            ? string.Empty
            : Convert.ToHexString(SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(passwordHash)));
}
