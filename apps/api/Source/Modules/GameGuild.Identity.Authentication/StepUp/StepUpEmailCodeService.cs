using GameGuild.CQRS;
using GameGuild.Identity.Context.Actors;

namespace GameGuild.Identity.Authentication;

/// <summary>
///     Sends a one-time code to the account's enrolled email-MFA address for one
///     step-up challenge (#1380).
/// </summary>
public interface IStepUpEmailCodeService
{
    /// <summary>
    ///     Issues a code bound to the challenge and queues its delivery. Returns the
    ///     masked destination and how long the code stays live.
    /// </summary>
    Task<StepUpEmailCodeResponse> SendAsync(Guid challengeId, CancellationToken cancellationToken = default);
}

/// <summary>
///     The email step-up factor (#1380, leg A). A typed code binds the proof to the
///     live session in a way a clicked link cannot, which is why step-up takes a code
///     while the email link stays the single passwordless sign-in entry.
///     <para>
///         Step-up offers the factors an account is enrolled in — the same rule the
///         step-up-required response follows — so the destination is the enrolled
///         email-MFA address, which was verified when that factor was set up. It is
///         deliberately not the sign-in address: that one may be unverified, and an
///         unverified address proves nothing.
///     </para>
/// </summary>
public sealed class StepUpEmailCodeService(
    IActorContextAccessor actorContextAccessor,
    IStepUpChallengeStore challengeStore,
    IStepUpEmailCodeStore emailCodeStore,
    IStepUpChallengeLock challengeLock,
    IUserMfaConfigurationRepository mfaConfigurationRepository,
    IPublisher publisher,
    TimeProvider timeProvider) : IStepUpEmailCodeService
{
    /// <inheritdoc />
    public async Task<StepUpEmailCodeResponse> SendAsync(Guid challengeId, CancellationToken cancellationToken = default)
    {
        var subject = StepUpSubject.RequireFrom(actorContextAccessor);
        var challenge = challengeId == Guid.Empty
            ? null
            : await challengeStore.FindActiveAsync(challengeId, subject, timeProvider.GetUtcNow(), cancellationToken).ConfigureAwait(false);
        if (challenge is null)
        {
            throw new StepUpChallengeUnavailableException("Step-up challenge is unavailable.");
        }

        var configuration = await mfaConfigurationRepository.GetByUserIdAsync(subject.ActorId, cancellationToken).ConfigureAwait(false);
        if (configuration is not { IsEnabled: true } || string.IsNullOrWhiteSpace(configuration.EmailMfaAddress))
        {
            throw new StepUpVerificationFailedException("Email MFA is not enrolled for this account.");
        }

        // One request at a time per challenge: issuing is a check-then-set on the
        // cache, so a concurrent request must find the resend window this one opens
        // instead of racing past it. The clock is read once the lock is held, so a
        // request that waited for it is throttled against the time it actually issues.
        var emailAddress = configuration.EmailMfaAddress;
        var issued = await challengeLock.RunWithEmailCodeLockAsync(
            challengeId,
            token => emailCodeStore.IssueAsync(challengeId, timeProvider.GetUtcNow(), token),
            cancellationToken).ConfigureAwait(false);
        if (issued is null)
        {
            throw new StepUpEmailCodeThrottledException("A verification code was sent recently. Wait before requesting another.");
        }

        try
        {
            await publisher.Publish(
                new StepUpEmailCodeRequestedNotification
                {
                    UserId = subject.ActorId,
                    Email = emailAddress,
                    Code = issued.Code,
                    ExpiresAt = issued.ExpiresAt
                },
                cancellationToken).ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception)
        {
            // A live code the user never receives must not remain. The resend
            // throttle stays, so a failing queue cannot be hammered.
            await emailCodeStore.RemoveAsync(challengeId, CancellationToken.None).ConfigureAwait(false);
            throw;
        }

        return new StepUpEmailCodeResponse(
            EmailMfaService.MaskEmailAddress(emailAddress),
            (int)DistributedStepUpEmailCodeStore.CodeLifetime.TotalSeconds);
    }
}
