using Asp.Versioning;
using GameGuild.Configuration.PresentationLayer.RateLimiting;
using GameGuild.CQRS;
using GameGuild.Identity.Authorization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Subscription Lifecycle Controller - manages subscription state transitions and plan changes.
///     Handles activation, trials, cancellation, suspension, pausing/resuming,
///     plan upgrades/downgrades, renewal, and external ID integration.
///     All endpoints require authentication.
///     Rate limiting uses ExpensiveOperations policy for mutations.
/// </summary>
[ApiVersion("1.0")]
[Route("api")]
[Microsoft.AspNetCore.Http.Tags("commerce/subscriptions")]
[Authorize]
[EnableRateLimiting(RateLimitPolicies.ExpensiveOperations)]
public sealed class SubscriptionLifecycleController(ISender sender) : BaseApiController
{
    #region Activation & Trial

    /// <summary>
    ///     Activate subscription
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    /// <remarks>
    ///     Activates a subscription by ID. A back-office operation (issue #1434): activation is
    ///     what unlocks a plan's features, and nothing here checks that anything was paid. A
    ///     paid subscription activates itself through its payment; this is limited to callers
    ///     who configure monetization.
    /// </remarks>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:activate")]
    [EndpointSummary("Activate subscription")]
    [EndpointDescription("Activates a subscription by ID.")]
    [RequirePermission(MonetizationPermission.Keys.Configure)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> ActivateSubscription(Guid subscriptionId, CancellationToken ct)
    {
        await sender.Send(new ActivateSubscriptionCommand(subscriptionId), ct).ConfigureAwait(false);
        return NoContent();
    }

    /// <summary>
    ///     Start subscription trial
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="body">Trial configuration</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:start-trial")]
    [EndpointSummary("Start subscription trial")]
    [EndpointDescription("Starts a trial period for a subscription.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> StartSubscriptionTrial(Guid subscriptionId, [FromBody] StartTrialRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);
        await sender.Send(new StartSubscriptionTrialCommand(subscriptionId, body.TrialDays), ct).ConfigureAwait(false);
        return NoContent();
    }

    /// <summary>
    ///     End subscription trial
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="body">Trial ending configuration</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:end-trial")]
    [EndpointSummary("End subscription trial")]
    [EndpointDescription("Ends a trial period for a subscription.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> EndSubscriptionTrial(Guid subscriptionId, [FromBody] EndTrialRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);
        await sender.Send(new EndSubscriptionTrialCommand(subscriptionId, body.ConvertToPaid), ct).ConfigureAwait(false);
        return NoContent();
    }

    #endregion

    #region Cancellation & Suspension

    /// <summary>
    ///     Cancel subscription
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="body">Cancellation details</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:cancel")]
    [EndpointSummary("Cancel subscription")]
    [EndpointDescription("Cancels a subscription at once: its status turns to Cancelled and the plan's features stop. An effective date only stamps the end date on the record; nothing acts on it. A cancelled subscription is terminal (422 for an expired one).")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> CancelSubscription(Guid subscriptionId, [FromBody] CancelRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);
        await sender.Send(new CancelSubscriptionCommand(subscriptionId, Enum.Parse<CancellationReason>(body.Reason, true), body.Note, body.EffectiveDate), ct).ConfigureAwait(false);
        return NoContent();
    }

    /// <summary>
    ///     Suspend subscription
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="body">Suspension details</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:suspend")]
    [EndpointSummary("Suspend subscription")]
    [EndpointDescription("Suspends a subscription: its features stop and automatic renewal turns off until it is resumed. An overdue subscription is refused (422); it recovers only when its invoice is settled. The payment recovery's own reasons are refused (400): only it records them.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> SuspendSubscription(Guid subscriptionId, [FromBody] SuspendRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);
        await sender.Send(new SuspendSubscriptionCommand(subscriptionId, body.Reason), ct).ConfigureAwait(false);
        return NoContent();
    }

    /// <summary>
    ///     Pause subscription
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="body">Pause configuration</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:pause")]
    [EndpointSummary("Pause subscription")]
    [EndpointDescription("Pauses a subscription by suspending it: its features stop and automatic renewal turns off until it is resumed. A pause has no end date, so one is refused (400) rather than ignored. An overdue subscription is refused (422); it recovers only when its invoice is settled. The payment recovery's own reasons are refused (400): only it records them.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> PauseSubscription(Guid subscriptionId, [FromBody] PauseSubscriptionRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);
        // A pause has no end date. Refuse it here so the documented 400 is the
        // HTTP answer; the command handler keeps the same guard for non-HTTP callers.
        if (body.PauseUntil is not null)
        {
            return BadRequest(new { error = "Pausing has no end date: the subscription stays suspended until it is resumed." });
        }

        await sender.Send(new PauseSubscriptionCommand(subscriptionId, body.PauseUntil, body.Reason), ct).ConfigureAwait(false);
        return NoContent();
    }

    /// <summary>
    ///     Resume subscription
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:resume")]
    [EndpointSummary("Resume subscription")]
    [EndpointDescription("Resumes a suspended subscription: its status returns to Active and the automatic renewal recorded before the suspension is restored. Only a suspended subscription resumes (422 otherwise), and never one suspended over a payment: that one is reactivated only by a successful recovery payment.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> ResumeSubscription(Guid subscriptionId, CancellationToken ct)
    {
        await sender.Send(new ResumeSubscriptionCommand(subscriptionId), ct).ConfigureAwait(false);
        return NoContent();
    }

    /// <summary>
    ///     Reactivate subscription
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:reactivate")]
    [EndpointSummary("Reactivate subscription")]
    [EndpointDescription("Reactivates a suspended subscription. A cancelled subscription is terminal and cannot be reactivated, and one suspended over a payment is reactivated only by a successful recovery payment (422 otherwise). The reactivation attempt runs the fraud signal evaluation (the resubscribe path, issue #409): the client IP, device fingerprint and claimed timezone headers feed the change-time risk scoring.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> ReactivateSubscription(Guid subscriptionId, CancellationToken ct)
    {
        // Change-time fraud metadata (issue #409): same header contract as creation.
        var (sourceIpAddress, deviceFingerprint, clientTimezone) = ReadFraudAttemptHeaders();

        await sender.Send(new ReactivateSubscriptionCommand(
            subscriptionId,
            FraudSourceIpAddress: sourceIpAddress,
            FraudDeviceFingerprint: deviceFingerprint,
            FraudClientTimezone: clientTimezone), ct).ConfigureAwait(false);
        return NoContent();
    }

    #endregion

    #region Plan Changes & Renewal

    /// <summary>
    ///     Upgrade subscription plan
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="body">Upgrade details</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Upgrade result</returns>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:upgrade")]
    [EndpointSummary("Upgrade subscription plan")]
    [EndpointDescription("Upgrades a subscription to a higher-tier plan. The change attempt runs the fraud signal evaluation (issue #409): the client IP, device fingerprint and claimed timezone headers plus the body's payer email, country and card BIN feed the change-time risk scoring.")]
    [ProducesResponseType<SubscriptionUpgradeResult>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> UpgradeSubscription(Guid subscriptionId, [FromBody] UpgradeRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);

        // Change-time fraud metadata (issue #409): same contract as creation.
        var (sourceIpAddress, deviceFingerprint, clientTimezone) = ReadFraudAttemptHeaders();

        var result = await sender.Send(new UpgradeSubscriptionPlanCommand(
            subscriptionId,
            body.NewPlanId,
            body.EffectiveDate,
            body.PromoCodes,
            body.PromoCodeIdempotencyKey,
            FraudCountry: body.Country,
            FraudSourceIpAddress: sourceIpAddress,
            FraudDeviceFingerprint: deviceFingerprint,
            FraudPayerEmail: body.PayerEmail,
            FraudCardBin: body.CardBin,
            FraudClientTimezone: clientTimezone), ct).ConfigureAwait(false);
        return Ok(result);
    }

    /// <summary>
    ///     Downgrade subscription plan
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="body">Downgrade details</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Downgrade result</returns>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:downgrade")]
    [EndpointSummary("Downgrade subscription plan")]
    [EndpointDescription("Downgrades a subscription to a lower-tier plan. The change attempt runs the fraud signal evaluation (issue #409): the client IP, device fingerprint and claimed timezone headers plus the body's payer email, country and card BIN feed the change-time risk scoring.")]
    [ProducesResponseType<SubscriptionDowngradeResult>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> DowngradeSubscription(Guid subscriptionId, [FromBody] DowngradeRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);

        // Change-time fraud metadata (issue #409): same contract as creation.
        var (sourceIpAddress, deviceFingerprint, clientTimezone) = ReadFraudAttemptHeaders();

        var result = await sender.Send(new DowngradeSubscriptionPlanCommand(
            subscriptionId,
            body.NewPlanId,
            body.EffectiveDate,
            body.PromoCodes,
            body.PromoCodeIdempotencyKey,
            FraudCountry: body.Country,
            FraudSourceIpAddress: sourceIpAddress,
            FraudDeviceFingerprint: deviceFingerprint,
            FraudPayerEmail: body.PayerEmail,
            FraudCardBin: body.CardBin,
            FraudClientTimezone: clientTimezone), ct).ConfigureAwait(false);
        return Ok(result);
    }

    /// <summary>
    ///     Renew subscription
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:renew")]
    [EndpointSummary("Renew subscription")]
    [EndpointDescription("Manually renews a subscription for another billing cycle.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> RenewSubscription(Guid subscriptionId, CancellationToken ct)
    {
        try
        {
            await sender.Send(new ProcessSubscriptionRenewalCommand(subscriptionId), ct).ConfigureAwait(false);
            return NoContent();
        }
        catch (RequestValidationException exception)
        {
            return BadRequest(new { errors = exception.Errors });
        }
    }

    /// <summary>
    ///     Set subscription auto-renew
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="body">Auto-renew configuration</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:auto-renew")]
    [EndpointSummary("Set subscription auto-renew")]
    [EndpointDescription("Enables or disables auto-renewal for a subscription. A cancelled subscription is terminal, so its preference cannot be changed (422).")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> SetSubscriptionAutoRenew(Guid subscriptionId, [FromBody] AutoRenewRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);
        await sender.Send(new SetSubscriptionAutoRenewCommand(subscriptionId, body.AutoRenew), ct).ConfigureAwait(false);
        return NoContent();
    }

    #endregion

    #region External Integration

    /// <summary>
    ///     Set subscription external IDs
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="body">External IDs configuration</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpPost("v{version:apiVersion}/subscriptions/{subscriptionId:guid}:external-ids")]
    [EndpointSummary("Set subscription external IDs")]
    [EndpointDescription("Sets external system IDs for subscription integration.")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> SetSubscriptionExternalIds(Guid subscriptionId, [FromBody] ExternalIdsRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);
        await sender.Send(new SetSubscriptionExternalIdsCommand(subscriptionId, body.ExternalSubscriptionId, body.ExternalCustomerId), ct).ConfigureAwait(false);
        return NoContent();
    }

    #endregion

    #region Request DTOs

    public sealed record StartTrialRequest(int TrialDays);

    public sealed record EndTrialRequest(bool ConvertToPaid);

    public sealed record CancelRequest(string Reason, string? Note, DateTime? EffectiveDate);

    public sealed record SuspendRequest(string? Reason);

    public sealed record UpgradeRequest(
        Guid NewPlanId,
        DateTime? EffectiveDate,
        IReadOnlyList<string>? PromoCodes = null,
        string? PromoCodeIdempotencyKey = null,
        string? Country = null,
        string? PayerEmail = null,
        string? CardBin = null);

    public sealed record DowngradeRequest(
        Guid NewPlanId,
        DateTime? EffectiveDate,
        IReadOnlyList<string>? PromoCodes = null,
        string? PromoCodeIdempotencyKey = null,
        string? Country = null,
        string? PayerEmail = null,
        string? CardBin = null);

    public sealed record ChangeBillingCycleRequest(BillingCycle BillingCycle);

    public sealed record AutoRenewRequest(bool AutoRenew);

    public sealed record ExternalIdsRequest(string? ExternalSubscriptionId, string? ExternalCustomerId);

    /// <summary>Request to pause subscription billing</summary>
    public sealed record PauseSubscriptionRequest(DateTime? PauseUntil = null, string? Reason = null);

    #endregion

    /// <summary>
    ///     Reads the change-time fraud attempt headers (issue #409) — the same header
    ///     contract the subscription creation endpoints use: the client IP from the
    ///     connection, the device fingerprint and the claimed IANA timezone from headers.
    /// </summary>
    private (string? SourceIpAddress, string? DeviceFingerprint, string? ClientTimezone) ReadFraudAttemptHeaders()
    {
        var sourceIpAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var deviceFingerprint = Request.Headers["X-Device-Fingerprint"].ToString();
        var clientTimezone = Request.Headers["X-Client-Timezone"].ToString();

        return (
            string.IsNullOrWhiteSpace(sourceIpAddress) ? null : sourceIpAddress,
            string.IsNullOrWhiteSpace(deviceFingerprint) ? null : deviceFingerprint.Trim(),
            string.IsNullOrWhiteSpace(clientTimezone) ? null : clientTimezone.Trim());
    }
}
