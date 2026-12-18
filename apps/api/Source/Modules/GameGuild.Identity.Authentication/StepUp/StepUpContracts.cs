using System.ComponentModel.DataAnnotations;
using GameGuild.Identity.Context.Actors;

namespace GameGuild.Identity.Authentication;

public sealed record StepUpSubject(Guid TenantId, Guid ActorId, Guid SessionId)
{
    /// <summary>
    ///     The subject of a signed-in request: tenant, actor and session. All three are
    ///     required — a step-up challenge is bound to the session that created it.
    /// </summary>
    internal static StepUpSubject RequireFrom(IActorContextAccessor actorContextAccessor)
    {
        var actor = actorContextAccessor.ActorContext;
        if (!actor.IsAuthenticated ||
            actor.SubjectIdAsGuid is not { } actorId ||
            actor.TenantId is not { } tenantId ||
            !Guid.TryParse(actor.TypedAttributes.SessionId, out var sessionId))
        {
            throw new StepUpContextUnavailableException("An authenticated tenant and session context is required.");
        }

        return new StepUpSubject(tenantId, actorId, sessionId);
    }
}

public sealed record StepUpOperationBinding
{
    public StepUpOperationBinding(string operationType, string targetReference, string payloadHash)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(operationType);
        ArgumentException.ThrowIfNullOrWhiteSpace(targetReference);
        ArgumentException.ThrowIfNullOrWhiteSpace(payloadHash);
        if (operationType.Length > 128)
        {
            throw new ArgumentOutOfRangeException(nameof(operationType));
        }

        if (targetReference.Length > 256)
        {
            throw new ArgumentOutOfRangeException(nameof(targetReference));
        }

        if (payloadHash.Length != 64 || payloadHash.Any(character => !Uri.IsHexDigit(character)))
        {
            throw new ArgumentException("Payload hash must be a SHA-256 hexadecimal value.", nameof(payloadHash));
        }

        OperationType = operationType.Trim();
        TargetReference = targetReference.Trim();
        PayloadHash = payloadHash.ToLowerInvariant();
    }

    public string OperationType { get; }
    public string TargetReference { get; }
    public string PayloadHash { get; }
}

public sealed record StepUpVerification
{
    public StepUpVerification(MfaMethod method, string evidence)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(evidence);
        Method = method;
        Evidence = evidence;
    }

    public MfaMethod Method { get; }
    public string Evidence { get; }
}

public sealed record StepUpChallengeResponse(Guid ChallengeId, DateTimeOffset ExpiresAt);

public sealed record StepUpReceiptResponse(string Receipt, DateTimeOffset ExpiresAt);

/// <summary>
///     An emailed step-up code that was just sent (#1380): where it went, masked, and
///     for how long it is live. The same shape the email-MFA setup returns.
/// </summary>
public sealed record StepUpEmailCodeResponse(string EmailMasked, int ExpiresInSeconds);

public sealed class StepUpChallenge
{
    public static int MaximumVerificationAttempts { get; } = 5;

    public int VerificationAttempts { get; set; }

    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Guid ActorId { get; set; }
    public Guid SessionId { get; set; }

    [MaxLength(128)]
    public string OperationType { get; set; } = string.Empty;

    [MaxLength(256)]
    public string TargetReference { get; set; } = string.Empty;

    [MaxLength(64)]
    public string PayloadHash { get; set; } = string.Empty;

    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset ExpiresAt { get; set; }

    [MaxLength(64)]
    public string? WebAuthnChallengeHash { get; set; }

    public DateTimeOffset? VerifiedAt { get; set; }
    public MfaMethod? VerificationMethod { get; set; }

    [MaxLength(64)]
    public string? ReceiptHash { get; set; }

    public DateTimeOffset? ConsumedAt { get; set; }
}

public interface IStepUpChallengeStore
{
    Task AddAsync(StepUpChallenge challenge, CancellationToken cancellationToken);

    Task<int> PruneExpiredAsync(DateTimeOffset now, int batchSize, CancellationToken cancellationToken);

    Task<StepUpChallenge?> FindActiveAsync(
        Guid challengeId,
        StepUpSubject subject,
        DateTimeOffset now,
        CancellationToken cancellationToken);

    Task<bool> TryReserveVerificationAttemptAsync(
        Guid challengeId,
        StepUpSubject subject,
        DateTimeOffset now,
        CancellationToken cancellationToken);

    Task<bool> MarkVerifiedAsync(
        Guid challengeId,
        StepUpSubject subject,
        string receiptHash,
        MfaMethod method,
        DateTimeOffset verifiedAt,
        CancellationToken cancellationToken);

    Task<bool> BindWebAuthnChallengeAsync(
        Guid challengeId,
        StepUpSubject subject,
        string challengeHash,
        DateTimeOffset now,
        CancellationToken cancellationToken);

    Task<bool> MarkWebAuthnVerifiedAsync(
        Guid challengeId,
        StepUpSubject subject,
        string challengeHash,
        string receiptHash,
        DateTimeOffset verifiedAt,
        CancellationToken cancellationToken);

    Task<bool> ConsumeAsync(
        StepUpSubject subject,
        StepUpOperationBinding binding,
        string receiptHash,
        DateTimeOffset consumedAt,
        CancellationToken cancellationToken);
}

public interface IStepUpReceiptService
{
    Task<StepUpChallengeResponse> CreateChallengeAsync(
        StepUpOperationBinding binding,
        CancellationToken cancellationToken = default);

    Task<WebAuthnAuthenticationOptionsResult> BeginWebAuthnAsync(
        Guid challengeId,
        CancellationToken cancellationToken = default);

    Task<StepUpReceiptResponse> VerifyAsync(
        Guid challengeId,
        StepUpVerification verification,
        CancellationToken cancellationToken = default);

    Task ConsumeAsync(
        StepUpOperationBinding binding,
        string receipt,
        CancellationToken cancellationToken = default);
}

public sealed class StepUpContextUnavailableException(string message) : InvalidOperationException(message);
public sealed class StepUpChallengeUnavailableException(string message) : InvalidOperationException(message);
public sealed class StepUpVerificationFailedException(string message) : InvalidOperationException(message);

/// <summary>An emailed step-up code was sent for this challenge moments ago; the resend window is still open.</summary>
public sealed class StepUpEmailCodeThrottledException(string message) : InvalidOperationException(message);
public sealed class StepUpReceiptInvalidException(string message) : InvalidOperationException(message);

/// <summary>
///     A sensitive action refused to run because the caller did not present a valid step-up
///     receipt (issue #1191). Carries the operation binding the client must re-create a
///     challenge for. Controllers translate this into a 423 response whose body is a
///     <see cref="StepUpAuthenticationRequiredResponse"/> built by
///     <see cref="IStepUpRequiredResponder"/>.
/// </summary>
public sealed class StepUpRequiredException(
    string message,
    string operationType,
    string targetReference,
    string payloadHash,
    Exception? innerException = null)
    : InvalidOperationException(message, innerException)
{
    public string OperationType { get; } = operationType;
    public string TargetReference { get; } = targetReference;
    public string PayloadHash { get; } = payloadHash;
}
