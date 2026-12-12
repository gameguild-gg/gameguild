using Asp.Versioning;
using GameGuild.CQRS;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace GameGuild.Identity.Authentication;

public sealed record CreateStepUpChallengeRequest(
    string OperationType,
    string TargetReference,
    string PayloadHash);

public sealed record VerifyStepUpChallengeRequest(MfaMethod Method, string Evidence);

[ApiController]
[ApiVersion("1.0")]
[Route("v{version:apiVersion}/auth/step-up")]
[Microsoft.AspNetCore.Http.Tags("auth/step-up")]
[Authorize]
public sealed class StepUpController(ISender sender) : AuthControllerBase
{
    [HttpPost("challenges")]
    [ProducesResponseType<StepUpChallengeResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> CreateChallenge(
        [FromBody] CreateStepUpChallengeRequest request,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        try
        {
            var response = await sender.Send(new CreateStepUpChallengeCommand(
                new StepUpOperationBinding(
                    request.OperationType,
                    request.TargetReference,
                    request.PayloadHash)),
                cancellationToken).ConfigureAwait(false);
            return StatusCode(StatusCodes.Status201Created, response);
        }
        catch (ArgumentException exception)
        {
            return InvalidRequest(exception.Message);
        }
        catch (StepUpContextUnavailableException exception)
        {
            return UnauthorizedProblem(exception.Message);
        }
    }

    [HttpPost("challenges/{challengeId:guid}:webauthn-options")]
    [ProducesResponseType<WebAuthnAuthenticationOptionsResult>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> BeginWebAuthn(
        Guid challengeId,
        CancellationToken cancellationToken)
    {
        try
        {
            return Ok(await sender.Send(new BeginStepUpWebAuthnCommand(challengeId), cancellationToken).ConfigureAwait(false));
        }
        catch (StepUpChallengeUnavailableException exception)
        {
            return ConflictProblem(exception.Message);
        }
        catch (StepUpVerificationFailedException exception)
        {
            return ConflictProblem(exception.Message);
        }
    }

    // #1380: the email step-up factor. Sends a one-time code to the account's
    // enrolled email-MFA address, bound to this challenge; the caller then
    // verifies it with MfaMethod.Email. Same challenge-bound shape as the
    // WebAuthn options endpoint.
    [HttpPost("challenges/{challengeId:guid}:send-email-code")]
    [ProducesResponseType<StepUpEmailCodeResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public async Task<IActionResult> SendEmailCode(Guid challengeId, CancellationToken cancellationToken)
    {
        try
        {
            return Ok(await sender.Send(new SendStepUpEmailCodeCommand(challengeId), cancellationToken).ConfigureAwait(false));
        }
        catch (StepUpContextUnavailableException exception)
        {
            // Step-up is bound to a session; a signed-in request without one is
            // refused outright, not a server fault.
            return UnauthorizedProblem(exception.Message);
        }
        catch (StepUpChallengeUnavailableException exception)
        {
            return ConflictProblem(exception.Message);
        }
        catch (StepUpVerificationFailedException exception)
        {
            return Problem(
                statusCode: StatusCodes.Status409Conflict,
                title: "Email step-up is unavailable",
                detail: exception.Message);
        }
        catch (StepUpEmailCodeThrottledException exception)
        {
            // The resend window is the wait; tell the client rather than make it guess.
            Response.Headers.RetryAfter = ((int)DistributedStepUpEmailCodeStore.ResendThrottleWindow.TotalSeconds).ToString(
                System.Globalization.CultureInfo.InvariantCulture);
            return Problem(
                statusCode: StatusCodes.Status429TooManyRequests,
                title: "Step-up email code was sent recently",
                detail: exception.Message);
        }
    }

    [HttpPost("challenges/{challengeId:guid}:verify")]
    [ProducesResponseType<StepUpReceiptResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> VerifyChallenge(
        Guid challengeId,
        [FromBody] VerifyStepUpChallengeRequest request,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        try
        {
            var outcome = await sender.Send(new VerifyStepUpChallengeCommand(
                challengeId,
                new StepUpVerification(request.Method, request.Evidence)),
                cancellationToken).ConfigureAwait(false);
            return outcome.Success && outcome.Receipt is { } receipt
                ? Ok(receipt)
                : InvalidRequest("MFA evidence is invalid.");
        }
        catch (ArgumentException exception)
        {
            return InvalidRequest(exception.Message);
        }
        catch (StepUpChallengeUnavailableException exception)
        {
            return ConflictProblem(exception.Message);
        }
        catch (StepUpVerificationFailedException exception)
        {
            return InvalidRequest(exception.Message);
        }
    }

    private ObjectResult InvalidRequest(string detail) => Problem(
        statusCode: StatusCodes.Status400BadRequest,
        title: "Step-up request is invalid",
        detail: detail);

    private ObjectResult ConflictProblem(string detail) => Problem(
        statusCode: StatusCodes.Status409Conflict,
        title: "Step-up challenge is unavailable",
        detail: detail);

    private ObjectResult UnauthorizedProblem(string detail) => Problem(
        statusCode: StatusCodes.Status401Unauthorized,
        title: "Step-up context is unavailable",
        detail: detail);
}
