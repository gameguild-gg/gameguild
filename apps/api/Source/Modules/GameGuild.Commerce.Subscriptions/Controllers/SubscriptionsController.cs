using System.Security.Claims;
using Asp.Versioning;
using GameGuild.Commerce;
using GameGuild.Configuration.PresentationLayer.RateLimiting;
using GameGuild.CQRS;
using GameGuild.Identity.Authorization;
using GameGuild.Identity.Context.Actors;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Subscriptions CRUD Controller - RESTful API for subscription resource operations.
///     Handles creation, retrieval, update, and deletion of subscriptions.
///     All endpoints require authentication to protect sensitive subscription data.
///     Rate limiting is applied to prevent DoS attacks and enumeration:
///     - ExpensiveOperations policy for mutations (create, update, delete)
///     - Api policy for query endpoints
/// </summary>
[ApiVersion("1.0")]
[Route("api")]
[Microsoft.AspNetCore.Http.Tags("commerce/subscriptions")]
[Authorize]
[EnableRateLimiting(RateLimitPolicies.ExpensiveOperations)]
public sealed class SubscriptionsController(ISender sender, IActorContextAccessor actorContextAccessor) : BaseApiController
{
    #region Collection Operations - /v1/subscriptions

    /// <summary>
    ///     Create a new subscription
    /// </summary>
    /// <param name="body">Subscription creation request</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Created subscription</returns>
    /// <remarks>
    ///     Creates a new subscription with the provided information. A back-office operation
    ///     until the authoritative subscription checkout exists (issue #1434): nothing here
    ///     checks that an order was fulfilled, so it is limited to callers who configure
    ///     monetization. A buyer gets a subscription through checkout only.
    /// </remarks>
    [HttpPost("v{version:apiVersion}/subscriptions")]
    [EndpointSummary("Create a new subscription")]
    [EndpointDescription("Creates a new subscription with the provided information.")]
    [RequirePermission(MonetizationPermission.Keys.Configure)]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> CreateSubscription([FromBody] CreateSubscriptionRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);

        // SECURITY: Validate TenantId from authenticated context (prevents cross-tenant attack)
        var validationError = ValidateTenantAccess(body.TenantId, "create subscription");
        if (validationError != null) return validationError;

        // Creation-time fraud metadata (issue #409): the client IP, device fingerprint and
        // claimed timezone of the creation attempt feed the creation-time risk scoring; the
        // payer email, billing country and card BIN come from the body.
        var sourceIpAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var deviceFingerprint = Request.Headers["X-Device-Fingerprint"].ToString();
        var clientTimezone = Request.Headers["X-Client-Timezone"].ToString();

        var id = await sender.Send(new CreateSubscriptionCommand(
            body.TenantId,
            body.PlanId,
            body.CreatedByUserId,
            body.BillingCycle,
            body.Amount,
            FulfilledOrderId: body.FulfilledOrderId,
            StartDate: body.StartDate,
            TrialDays: body.TrialDays,
            PromoCodes: body.PromoCodes,
            PromoCodeIdempotencyKey: body.PromoCodeIdempotencyKey,
            ProductId: body.ProductId,
            FraudCountry: body.Country,
            FraudSourceIpAddress: string.IsNullOrWhiteSpace(sourceIpAddress) ? null : sourceIpAddress,
            FraudDeviceFingerprint: string.IsNullOrWhiteSpace(deviceFingerprint) ? null : deviceFingerprint.Trim(),
            FraudPayerEmail: body.PayerEmail,
            FraudCardBin: body.CardBin,
            FraudClientTimezone: string.IsNullOrWhiteSpace(clientTimezone) ? null : clientTimezone.Trim()), ct).ConfigureAwait(false);

        return CreatedAtAction(nameof(GetSubscriptionById), new { subscriptionId = id }, new { id });
    }

    /// <summary>
    ///     Starts a buyer-facing composite subscription checkout for an active platform plan.
    /// </summary>
    /// <param name="body">Composite subscription checkout request</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Checkout outcome with Stripe SetupIntent client secret when a card on file is required</returns>
    /// <remarks>
    ///     Starts a buyer-facing composite subscription checkout for an active platform plan (issue #1298 J3).
    ///     Derives tenant and user identity from the authenticated actor context, enforces one active
    ///     subscription per plan family per tenant, validates and applies any supplied promo code on the
    ///     server, and initializes a Stripe SetupIntent for paid or trial plans so a card is saved on file
    ///     before activation or trial start.
    /// </remarks>
    [HttpPost("v{version:apiVersion}/subscriptions:checkout")]
    [EndpointSummary("Start composite subscription checkout")]
    [EndpointDescription("Starts a buyer-facing composite subscription checkout for an active platform plan.")]
    [ProducesResponseType<StartSubscriptionCheckoutResult>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> Checkout([FromBody] StartSubscriptionCheckoutRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);

        var actor = actorContextAccessor.ActorContext;
        if (!actor.IsAuthenticated || !actor.TenantId.HasValue || actor.SubjectIdAsGuid is not { } userId || userId == Guid.Empty)
        {
            return Forbid();
        }

        var customerEmail = !string.IsNullOrWhiteSpace(body.CustomerEmail)
            ? body.CustomerEmail.Trim()
            : User.FindFirstValue(ClaimTypes.Email) ?? User.FindFirstValue("email");
        var customerName = !string.IsNullOrWhiteSpace(body.CustomerName)
            ? body.CustomerName.Trim()
            : User.FindFirstValue(ClaimTypes.Name) ?? User.FindFirstValue("name");

        var sourceIpAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var deviceFingerprint = Request.Headers["X-Device-Fingerprint"].ToString();
        var clientTimezone = Request.Headers["X-Client-Timezone"].ToString();

        try
        {
            var result = await sender.Send(new StartSubscriptionCheckoutCommand(
                actor.TenantId.Value,
                userId,
                body.PlanId,
                body.BillingCycle,
                PromoCode: body.PromoCode,
                CustomerEmail: customerEmail,
                CustomerName: customerName,
                IdempotencyKey: body.IdempotencyKey,
                FraudCountry: body.Country,
                FraudSourceIpAddress: string.IsNullOrWhiteSpace(sourceIpAddress) ? null : sourceIpAddress,
                FraudDeviceFingerprint: string.IsNullOrWhiteSpace(deviceFingerprint) ? null : deviceFingerprint.Trim(),
                FraudCardBin: body.CardBin,
                FraudClientTimezone: string.IsNullOrWhiteSpace(clientTimezone) ? null : clientTimezone.Trim(),
                ProductId: body.ProductId), ct).ConfigureAwait(false);

            return Ok(result);
        }
        catch (SubscriptionPlanFamilyConflictException conflict)
        {
            return Conflict(new
            {
                code = SubscriptionPlanFamilyConflictException.ErrorCode,
                error = conflict.Message,
                planFamily = conflict.PlanFamilyKey,
                conflictingSubscriptionId = conflict.ConflictingSubscriptionId
            });
        }
        catch (ArgumentException argumentException)
        {
            return BadRequest(new { error = argumentException.Message });
        }
    }

    /// <summary>
    ///     Get subscriptions with pagination, search, and filtering
    /// </summary>
    /// <param name="page">Page number for pagination (default: 1)</param>
    /// <param name="pageSize">Number of subscriptions per page (default: 20, max: 100)</param>
    /// <param name="status">Filter by status</param>
    /// <param name="tenantId">Filter by tenant ID</param>
    /// <param name="planId">Filter by plan ID</param>
    /// <param name="expiring">Filter for expiring subscriptions (within specified days)</param>
    /// <param name="expiringDays">Number of days to look ahead for expiring subscriptions (default: 30)</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Paginated list of subscriptions</returns>
    [HttpGet("v{version:apiVersion}/subscriptions")]
    [EnableRateLimiting(RateLimitPolicies.Api)]
    [EndpointSummary("Get subscriptions with pagination, search, and filtering")]
    [EndpointDescription("Retrieves a paginated list of subscriptions with optional filtering. Use query parameters: status (active, trialing, cancelled, etc.), tenantId, planId, and expiring=true for expiring subscriptions.")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetSubscriptions(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] SubscriptionStatus? status = null,
        [FromQuery] Guid? tenantId = null,
        [FromQuery] Guid? planId = null,
        [FromQuery] bool? expiring = null,
        [FromQuery] int expiringDays = 30,
        CancellationToken ct = default
    )
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 20;
        if (pageSize > 100) pageSize = 100;

        var actorContext = actorContextAccessor.ActorContext;
        if (actorContext.IsAuthenticated)
        {
            if (!actorContext.TenantId.HasValue && !actorContext.IsSystemAdmin)
            {
                return BadRequest(new { error = "Tenant context is required" });
            }

            if (!actorContext.IsSystemAdmin &&
                tenantId.HasValue &&
                actorContext.TenantId.HasValue &&
                tenantId.Value != actorContext.TenantId.Value)
            {
                return Forbid();
            }

            tenantId ??= actorContext.TenantId;
        }

        // If expiring filter is set, delegate to expiring subscriptions query
        if (expiring == true)
        {
            var expiringResult = await sender.Send(new GetExpiringSubscriptionsQuery(expiringDays), ct).ConfigureAwait(false);
            // #1298 J3: the query spans every tenant. The tenant was resolved above, where
            // a caller without one was already refused; only a system administrator may
            // still have none, and every tenant is theirs.
            return Ok(expiringResult.Where(subscription => tenantId is null || subscription.TenantId == tenantId));
        }

        var result = await sender.Send(new GetPagedSubscriptionsQuery(page, pageSize, status, tenantId, planId), ct).ConfigureAwait(false);
        return Ok(result);
    }

    #endregion

    #region Individual Item Operations - /v1/subscriptions/{subscriptionId}

    /// <summary>
    ///     Check if subscription exists by ID
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>200 if exists, 404 if not</returns>
    [HttpHead("v{version:apiVersion}/subscriptions/{subscriptionId:guid}")]
    [EndpointSummary("Check if subscription exists by ID")]
    [EndpointDescription("Checks if a subscription exists by ID without returning the body.")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CheckSubscriptionExistsById(Guid subscriptionId, CancellationToken ct)
    {
        var subscription = await sender.Send(new GetSubscriptionByIdQuery(subscriptionId), ct).ConfigureAwait(false);
        if (subscription is null) return NotFound();

        var actorContext = actorContextAccessor.ActorContext;
        if (actorContext.IsAuthenticated)
        {
            if (!actorContext.TenantId.HasValue)
            {
                return BadRequest(new { error = "Tenant context is required" });
            }

            if (subscription.TenantId != actorContext.TenantId.Value)
            {
                return NotFound();
            }
        }

        return Ok();
    }

    /// <summary>
    ///     Get subscription by ID
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Subscription details</returns>
    [HttpGet("v{version:apiVersion}/subscriptions/{subscriptionId:guid}")]
    [EnableRateLimiting(RateLimitPolicies.Api)]
    [EndpointSummary("Get subscription by ID")]
    [EndpointDescription("Retrieves detailed information for a specific subscription.")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetSubscriptionById(Guid subscriptionId, CancellationToken ct)
    {
        var subscription = await sender.Send(new GetSubscriptionByIdQuery(subscriptionId), ct).ConfigureAwait(false);
        if (subscription is null) return NotFound();

        var actorContext = actorContextAccessor.ActorContext;
        if (actorContext.IsAuthenticated)
        {
            if (!actorContext.TenantId.HasValue)
            {
                return BadRequest(new { error = "Tenant context is required" });
            }

            if (subscription.TenantId != actorContext.TenantId.Value)
            {
                return NotFound();
            }
        }

        return Ok(subscription);
    }

    /// <summary>
    ///     Partially update a subscription
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="body">Partial update request</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpPatch("v{version:apiVersion}/subscriptions/{subscriptionId:guid}")]
    [EndpointSummary("Partially update subscription")]
    [EndpointDescription("Updates specific fields of a subscription. Only provided fields are updated.")]
    [RequirePermission(MonetizationPermission.Keys.Configure)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> PatchSubscription(Guid subscriptionId, [FromBody] PatchSubscriptionRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);
        await sender.Send(new PatchSubscriptionCommand(
            subscriptionId,
            body.BillingCycle,
            body.AutoRenew,
            body.ExternalSubscriptionId,
            body.ExternalCustomerId,
            body.Metadata), ct).ConfigureAwait(false);
        return NoContent();
    }

    /// <summary>
    ///     Full update of a subscription
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="body">Full update request</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpPut("v{version:apiVersion}/subscriptions/{subscriptionId:guid}")]
    [EndpointSummary("Full update subscription")]
    [EndpointDescription("Performs a full replacement of subscription data. All fields will be updated.")]
    [RequirePermission(MonetizationPermission.Keys.Configure)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> PutSubscription(Guid subscriptionId, [FromBody] PutSubscriptionRequest body, CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(body);
        await sender.Send(new UpdateSubscriptionCommand(
            subscriptionId,
            body.PlanId,
            body.BillingCycle,
            body.Amount,
            body.AutoRenew,
            body.ExternalSubscriptionId,
            body.ExternalCustomerId), ct).ConfigureAwait(false);
        return NoContent();
    }

    /// <summary>
    ///     Delete a subscription
    /// </summary>
    /// <param name="subscriptionId">Subscription ID</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>No content on success</returns>
    [HttpDelete("v{version:apiVersion}/subscriptions/{subscriptionId:guid}")]
    [EndpointSummary("Delete subscription")]
    [EndpointDescription("Permanently deletes a subscription. Use cancel action for soft removal.")]
    [RequirePermission(MonetizationPermission.Keys.Configure)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteSubscription(Guid subscriptionId, CancellationToken ct)
    {
        await sender.Send(new DeleteSubscriptionCommand(subscriptionId), ct).ConfigureAwait(false);
        return NoContent();
    }

    #endregion

    #region Request DTOs

    // POST /subscriptions
    /// <summary>Request to create a subscription</summary>
    /// <param name="TenantId">The tenant ID</param>
    /// <param name="PlanId">The subscription plan ID</param>
    /// <param name="CreatedByUserId">The user who created the subscription</param>
    /// <param name="BillingCycle">The billing cycle (Monthly, Yearly, etc.)</param>
    /// <param name="Amount">The subscription amount</param>
    /// <param name="Currency">The currency code</param>
    /// <param name="FulfilledOrderId">Optional Order ID that triggered this subscription (Economic Model: Order→Subscription causality)</param>
    /// <param name="StartDate">Optional start date</param>
    /// <param name="TrialDays">Optional trial period in days</param>
    /// <param name="PromoCodes">Optional promo codes applied at creation (issue #418)</param>
    /// <param name="PromoCodeIdempotencyKey">Optional replay-protection key for the promo application</param>
    /// <param name="ProductId">Optional product context for product-scoped promo codes</param>
    /// <param name="Country">Optional ISO 3166-1 alpha-2 billing country; feeds the creation-time fraud signals (issue #409)</param>
    /// <param name="PayerEmail">Optional payer email; feeds the creation-time disposable-email/blacklist fraud signals (issue #409)</param>
    /// <param name="CardBin">Optional 6-8 digit card BIN prefix; feeds the creation-time BIN-range fraud signal (issue #409)</param>
    public sealed record CreateSubscriptionRequest(
        Guid TenantId,
        Guid PlanId,
        Guid CreatedByUserId,
        BillingCycle BillingCycle,
        decimal Amount,
        string Currency,
        Guid? FulfilledOrderId = null,
        DateTime? StartDate = null,
        int? TrialDays = null,
        IReadOnlyList<string>? PromoCodes = null,
        string? PromoCodeIdempotencyKey = null,
        Guid? ProductId = null,
        string? Country = null,
        string? PayerEmail = null,
        string? CardBin = null);

    /// <summary>Buyer-facing request to start composite subscription checkout (#1298 J3)</summary>
    public sealed record StartSubscriptionCheckoutRequest(
        Guid PlanId,
        BillingCycle BillingCycle,
        string? PromoCode = null,
        string? CustomerEmail = null,
        string? CustomerName = null,
        string? IdempotencyKey = null,
        string? Country = null,
        string? CardBin = null,
        Guid? ProductId = null);

    /// <summary>Request to partially update a subscription</summary>
    public sealed record PatchSubscriptionRequest(
        BillingCycle? BillingCycle = null,
        bool? AutoRenew = null,
        string? ExternalSubscriptionId = null,
        string? ExternalCustomerId = null,
        string? Metadata = null);

    /// <summary>Request to fully update a subscription</summary>
    public sealed record PutSubscriptionRequest(
        Guid PlanId,
        BillingCycle BillingCycle,
        decimal Amount,
        bool AutoRenew,
        string? ExternalSubscriptionId = null,
        string? ExternalCustomerId = null);

    #endregion

    #region Private Methods

    /// <summary>
    ///     Validates that the authenticated user has access to the specified tenant.
    ///     Uses shared TenantValidationExtensions for DRY compliance.
    /// </summary>
    private IActionResult? ValidateTenantAccess(Guid requestedTenantId, string operation)
        => actorContextAccessor.ValidateTenantAccessAsActionResult(requestedTenantId, operation);

    #endregion
}
