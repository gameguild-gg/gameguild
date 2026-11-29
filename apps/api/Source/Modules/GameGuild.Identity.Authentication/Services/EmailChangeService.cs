using GameGuild.CQRS;
using GameGuild.Identity.Users;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;

namespace GameGuild.Identity.Authentication;

/// <summary>
///     Changing the sign-in email of a signed-in account (#1380, part D.3): a code to
///     the address being adopted, a notice to the address being left behind, and nothing
///     committed until the code is confirmed.
/// </summary>
public interface IEmailChangeService
{
    /// <summary>
    ///     Proves the password, then issues a code for the new address and queues its
    ///     delivery and the notice to the current address. Nothing is committed.
    /// </summary>
    Task<EmailChangeResponse> RequestAsync(
        Guid userId,
        string newEmail,
        string currentPassword,
        CancellationToken cancellationToken);

    /// <summary>
    ///     Consumes the code and commits the change. The new address counts as verified:
    ///     receiving the code is the proof of that mailbox.
    /// </summary>
    Task<EmailChangeConfirmation> ConfirmAsync(Guid userId, string code, CancellationToken cancellationToken);
}

/// <inheritdoc />
public sealed class EmailChangeService(
    IUserRepository userRepository,
    IPasswordHasher passwordHasher,
    IEmailChangeStore store,
    IStepUpChallengeLock challengeLock,
    IPublisher publisher,
    TimeProvider timeProvider) : IEmailChangeService
{
    /// <inheritdoc />
    public async Task<EmailChangeResponse> RequestAsync(
        Guid userId,
        string newEmail,
        string currentPassword,
        CancellationToken cancellationToken)
    {
        var user = await userRepository.GetByIdAsync(userId, cancellationToken).ConfigureAwait(false);
        if (user is null)
        {
            throw new EmailChangeRejectedException("Your account could not be found.");
        }

        // The password proof: whoever asks must hold the account's password. An account
        // without one has nothing to prove with here yet.
        if (string.IsNullOrEmpty(user.PasswordHash))
        {
            throw new EmailChangeRejectedException("Set a password before changing your sign-in email.");
        }

        if (!passwordHasher.VerifyPassword(user.PasswordHash, currentPassword))
        {
            throw new EmailChangeRejectedException("Your current password is incorrect.");
        }

        // Addresses are stored and looked up in lower case, by convention.
        var normalized = newEmail.Trim().ToLowerInvariant();
        if (string.Equals(user.Email, normalized, StringComparison.OrdinalIgnoreCase))
        {
            throw new EmailChangeRejectedException("That is already your sign-in email.");
        }

        // Reserved includes a deleted account: its address can never be written again,
        // so a code must not be sent for it in the first place.
        if (await userRepository.IsEmailReservedAsync(normalized, cancellationToken).ConfigureAwait(false))
        {
            throw new EmailChangeRejectedException("That email address is already in use.", StatusCodes.Status409Conflict);
        }

        var previousEmail = user.Email;
        var passwordStamp = EmailChangePasswordStamp.Of(user.PasswordHash);

        // One request at a time per account: issuing is a check-then-set on the cache.
        var issued = await challengeLock.RunWithEmailChangeLockAsync(
            userId,
            token => store.IssueAsync(userId, normalized, passwordStamp, timeProvider.GetUtcNow(), token),
            cancellationToken).ConfigureAwait(false);
        if (issued is null)
        {
            throw new EmailChangeThrottledException("A confirmation code was sent recently. Wait before requesting another.");
        }

        try
        {
            await publisher.Publish(new EmailChangeCodeRequestedNotification
            {
                UserId = userId,
                NewEmail = normalized,
                Code = issued.Code,
                ExpiresAt = issued.ExpiresAt
            }, cancellationToken).ConfigureAwait(false);

            if (issued.IsFirstRequest)
            {
                await publisher.Publish(new EmailChangeNoticeNotification
                {
                    UserId = userId,
                    PreviousEmail = previousEmail,
                    NewEmailMasked = EmailMfaService.MaskEmailAddress(normalized),
                    ExpiresAt = issued.ExpiresAt
                }, cancellationToken).ConfigureAwait(false);
            }
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception)
        {
            // A live code the user never receives must not remain. The resend throttle
            // stays, so a failing queue cannot be hammered.
            await store.RemoveAsync(userId, CancellationToken.None).ConfigureAwait(false);
            throw;
        }

        return new EmailChangeResponse(
            EmailMfaService.MaskEmailAddress(normalized),
            (int)DistributedEmailChangeStore.CodeLifetime.TotalSeconds,
            (int)DistributedEmailChangeStore.ResendThrottleWindow.TotalSeconds);
    }

    /// <inheritdoc />
    public async Task<EmailChangeConfirmation> ConfirmAsync(Guid userId, string code, CancellationToken cancellationToken)
    {
        var user = await userRepository.GetByIdAsync(userId, cancellationToken).ConfigureAwait(false);
        if (user is null)
        {
            throw new EmailChangeRejectedException("Your account could not be found.");
        }

        // The code is bound to the password the request was made with. A password changed
        // since then voids the request, which is what the notice tells the owner to do.
        var confirmed = await challengeLock.RunWithEmailChangeLockAsync(
            userId,
            token => store.ConfirmAsync(userId, code, EmailChangePasswordStamp.Of(user.PasswordHash), timeProvider.GetUtcNow(), token),
            cancellationToken).ConfigureAwait(false);
        if (confirmed is null)
        {
            throw new EmailChangeRejectedException(
                "The code is wrong or has expired, or your password changed since you asked. Request a new code.");
        }

        // The address may have been taken between the request and now.
        if (await userRepository.IsEmailReservedAsync(confirmed.NewEmail, cancellationToken).ConfigureAwait(false))
        {
            throw new EmailChangeRejectedException("That email address is no longer available.", StatusCodes.Status409Conflict);
        }

        user.ChangeEmail(confirmed.NewEmail);
        await userRepository.UpdateAsync(user, cancellationToken).ConfigureAwait(false);
        try
        {
            await userRepository.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (UserAlreadyExistsException)
        {
            // A writer that took the address between the check above and the save. The
            // code is spent by now, so the user has to start again with another address.
            throw new EmailChangeRejectedException(
                "That email address is no longer available. Request a new code for another address.",
                StatusCodes.Status409Conflict);
        }

        return new EmailChangeConfirmation(EmailMfaService.MaskEmailAddress(confirmed.NewEmail));
    }
}
