using Asp.Versioning;
using GameGuild.Commerce;
using GameGuild.Configuration.PresentationLayer.RateLimiting;
using GameGuild.CQRS;
using GameGuild.Identity.Context.Actors;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Logging;

namespace GameGuild.Commerce.Payments;

/// <summary>
///     API controller for payment operations.
///     All endpoints require authentication; sensitive financial data must be protected.
///     Rate limiting is applied to prevent DoS attacks and abuse:
///     - ExpensiveOperations policy for mutations (payment processing, refunds)
///     - Api policy for query endpoints
/// </summary>
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
[Microsoft.AspNetCore.Http.Tags("payments")]
[Authorize]
[EnableRateLimiting(RateLimitPolicies.ExpensiveOperations)]
public sealed class PaymentsController(
    ISender sender,
    IActorContextAccessor actorContextAccessor,
    IStripeCustomerService stripeCustomerService,
    ISubscriptionPaymentContextService subscriptionPaymentContextService,
    IPaymentRetryMethodChangeService retryMethodChangeService,
    ILogger<PaymentsController> logger,
    IPaymentSubscriptionSyncService? paymentSubscriptionSyncService = null) : BaseApiController
{
    /// <summary>
    ///     Retrieve all payment transactions with optional filtering
    /// </summary>
    /// <param name="tenantId">Optional tenant ID filter</param>
    /// <param name="status">Optional payment status filter (pending, completed, failed, cancelled, refunded)</param>
    /// <param name="startDate">Optional start date filter for payments (inclusive)</param>
    /// <param name="endDate">Optional end date filter for payments (inclusive)</param>
    /// <param name="page">Page number for pagination (default: 1)</param>
    /// <param name="pageSize">Number of items per page (default: 20, max: 100)</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Paginated list of payment transactions matching the specified criteria</returns>
    /// <remarks>
    ///     Retrieves a paginated list of all payment transactions with support for filtering by tenant, status,
    ///     and date range. This is the primary endpoint for payment administration and reporting.
    ///     Supported status filters:
    ///     - pending: Payments currently being processed
    ///     - completed: Successfully processed payments
    ///     - failed: Payments that encountered errors
    ///     - cancelled: Payments cancelled before completion
    ///     - refunded: Payments that have been refunded
    ///     Query Parameters:
    ///     - tenantId: Filter payments for specific tenant
    ///     - status: Filter by payment status
    ///     - startDate: Include payments from this date onwards (ISO 8601 format)
    ///     - endDate: Include payments up to this date (ISO 8601 format)
    ///     - page: Pagination page number (1-based)
    ///     - pageSize: Items per page (1-100)
    ///     Use cases:
    ///     - Financial reporting and reconciliation
    ///     - Payment monitoring and analytics
    ///     - Administrative payment management
    ///     - Audit trail generation
    /// </remarks>
    [HttpGet]
    [EnableRateLimiting(RateLimitPolicies.Api)]
    [EndpointSummary("Retrieve all payment transactions with optional filtering")]
    [EndpointDescription("Retrieves a paginated list of all payment transactions with support for filtering by tenant, status, and date range. This is the primary endpoint for payment administration and reporting.")]
    [ProducesResponseType<IEnumerable<PaymentResult>>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> GetAll(
        [FromQuery] Guid? tenantId,
        [FromQuery] string? status,
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default
    )
    {
        if (page < 1) page = 1;
        if (pageSize < 1 || pageSize > 100) pageSize = 20;

        var actorContext = actorContextAccessor.ActorContext;
        if (actorContext.IsAuthenticated && !actorContext.IsSystemAdmin)
        {
            var requestedTenantId = tenantId ?? actorContext.TenantId ?? Guid.Empty;
            var validationError = ValidateTenantAccess(requestedTenantId, "list payments");
            if (validationError != null) return validationError;

            tenantId = actorContext.TenantId;
        }

        return Ok(await sender.Send(new GetAllPaymentsQuery(tenantId, status, startDate, endDate, page, pageSize), ct).ConfigureAwait(false));
    }

    /// <summary>
    ///     Process a new payment transaction
    /// </summary>
    /// <param name="body">Payment processing request containing tenant ID, subscription ID, amount, and payment method</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Payment result with transaction ID and processing status</returns>
    /// <remarks>
    ///     Initiates a new payment transaction for a subscription. This endpoint handles the complete payment
    ///     processing workflow including payment method validation, amount verification, and transaction execution.
    ///     Returns the payment result immediately with a transaction ID that can be used to track payment status.
    ///     Processing workflow:
    ///     1. Validate payment method and amount
    ///     2. Verify subscription and tenant information
    ///     3. Process payment through configured payment gateway
    ///     4. Update subscription status based on result
    ///     5. Generate transaction record
    ///     Request body must include:
    ///     - TenantId: Organization identifier
    ///     - SubscriptionId: Target subscription
    ///     - Amount: Payment amount in base currency units
    ///     - PaymentMethodId: Stripe payment method identifier starting with pm_
    ///     Returns CreatedAtRoute with payment details for successful transactions.
    /// </remarks>
    [HttpPost]
    [EndpointSummary("Process a new payment transaction")]
    [EndpointDescription(
        "Initiates a new payment transaction for a subscription. This endpoint handles the complete payment processing workflow including payment method validation, amount verification, and transaction execution. Returns the payment result immediately with a transaction ID that can be used to track payment status."
    )]
    [ProducesResponseType<PaymentResult>(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> Process([FromBody] ProcessPaymentRequest body, CancellationToken ct)
    {
        if (body.TenantId == Guid.Empty)
        {
            return BadRequest(new { error = "TenantId cannot be empty" });
        }

        // SECURITY: Validate TenantId from authenticated context (prevents cross-tenant attack)
        var validationError = ValidateTenantAccess(body.TenantId, "process payment");
        if (validationError != null) return validationError;

        if (body.Amount <= 0)
        {
            return BadRequest(new { error = "Amount must be greater than zero" });
        }

        if (string.IsNullOrWhiteSpace(body.PaymentMethodId))
        {
            return BadRequest(new { error = "PaymentMethodId is required" });
        }

        if (!GatewayPaymentMethodTokens.IsKnownGatewayToken(body.PaymentMethodId, body.GatewayProvider))
        {
            return BadRequest(new { error = GatewayPaymentMethodTokens.ValidationMessage });
        }

        // Fraud-signal delivery metadata (issue #409): the client IP of the attempt and the
        // optional device fingerprint header feed the IP/device blacklist signals; the payer
        // email (optional, from the body) feeds the disposable-email and email blacklist
        // signals. The card BIN (optional, from the body — the PCI-permitted non-sensitive
        // prefix) feeds the high-risk BIN range signal, and the claimed client timezone
        // header feeds the GeoIP timezone-mismatch signal. AVS/CVV outcomes are NOT accepted
        // here: they are server-known gateway facts threaded by server-side callers only.
        var sourceIpAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
        var deviceFingerprint = Request.Headers["X-Device-Fingerprint"].ToString();
        var clientTimezone = Request.Headers["X-Client-Timezone"].ToString();
        var payerEmail = string.IsNullOrWhiteSpace(body.PayerEmail) ? null : body.PayerEmail.Trim();
        var cardBin = NormalizeCardBin(body.CardBin);

        var result = await sender.Send(
            new ProcessPaymentCommand(
                body.TenantId,
                body.SubscriptionId,
                body.Amount,
                body.PaymentMethodId,
                body.Country,
                body.GatewayProvider,
                string.IsNullOrWhiteSpace(sourceIpAddress) ? null : sourceIpAddress,
                string.IsNullOrWhiteSpace(deviceFingerprint) ? null : deviceFingerprint.Trim(),
                payerEmail,
                cardBin,
                ClientTimezone: string.IsNullOrWhiteSpace(clientTimezone) ? null : clientTimezone.Trim()), ct).ConfigureAwait(false);

        return CreatedAtRoute("GetPaymentById", new { paymentId = result.PaymentId }, result);
    }

    /// <summary>
    ///     Normalizes an optional card BIN to its 6-8 digit form. Anything malformed is
    ///     dropped to null (the signal simply does not fire) rather than rejecting the
    ///     payment request — the fraud gate treats absence as absence of evidence.
    /// </summary>
    private static string? NormalizeCardBin(string? cardBin) =>
        string.IsNullOrWhiteSpace(cardBin)
        || cardBin.Trim().Length is < 6 or > 8
        || !cardBin.Trim().All(char.IsDigit)
            ? null
            : cardBin.Trim();

    /// <summary>
    ///     Creates a Stripe SetupIntent for a subscription checkout.
    /// </summary>
    [HttpPost("setup-intents")]
    [EndpointSummary("Create a Stripe SetupIntent for subscription checkout")]
    [EndpointDescription("Creates or reuses a Stripe customer for the subscription and returns a SetupIntent client secret for PaymentElement-based card collection.")]
    [ProducesResponseType<CreateSetupIntentResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CreateSetupIntent([FromBody] CreateSetupIntentRequest body, CancellationToken ct)
    {
        if (body.TenantId == Guid.Empty)
        {
            return BadRequest(new { error = "TenantId cannot be empty" });
        }

        if (body.SubscriptionId == Guid.Empty)
        {
            return BadRequest(new { error = "SubscriptionId cannot be empty" });
        }

        var validationError = ValidateTenantAccess(body.TenantId, "create a setup intent");
        if (validationError != null) return validationError;

        var setupIntentResult = await sender.Send(new CreateSetupIntentCommand(
            body.TenantId,
            body.SubscriptionId,
            body.CustomerEmail,
            body.CustomerName), ct).ConfigureAwait(false);
        if (setupIntentResult.NotFound) return NotFound();
        if (!setupIntentResult.Success) return BadRequest(new { error = setupIntentResult.Error });

        return Ok(new CreateSetupIntentResponse(
            setupIntentResult.SubscriptionId,
            setupIntentResult.CustomerId!,
            setupIntentResult.SetupIntentId!,
            setupIntentResult.ClientSecret!));
    }

    /// <summary>
    ///     Completes a subscription checkout after Stripe confirms the SetupIntent.
    /// </summary>
    [HttpPost("subscription-checkouts:complete")]
    [EndpointSummary("Complete subscription checkout after setup confirmation")]
    [EndpointDescription("Sets the confirmed Stripe payment method as the customer's default and processes the first subscription charge, or starts the card-backed trial when the subscription has pending trial days.")]
    [ProducesResponseType<PaymentResult>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CompleteSubscriptionCheckout([FromBody] CompleteSubscriptionCheckoutRequest body, CancellationToken ct)
    {
        if (body.TenantId == Guid.Empty)
        {
            return BadRequest(new { error = "TenantId cannot be empty" });
        }

        if (body.SubscriptionId == Guid.Empty)
        {
            return BadRequest(new { error = "SubscriptionId cannot be empty" });
        }

        if (string.IsNullOrWhiteSpace(body.PaymentMethodId))
        {
            return BadRequest(new { error = "PaymentMethodId is required" });
        }

        if (!StripePaymentMethodIdentifier.IsValid(body.PaymentMethodId))
        {
            return BadRequest(new { error = StripePaymentMethodIdentifier.ValidationMessage });
        }

        var validationError = ValidateTenantAccess(body.TenantId, "complete subscription checkout");
        if (validationError != null) return validationError;

        var subscription = await subscriptionPaymentContextService.GetPaymentContextAsync(body.SubscriptionId, ct).ConfigureAwait(false);
        if (subscription == null) return NotFound();

        if (subscription.TenantId != body.TenantId)
        {
            return BadRequest(new { error = "Subscription does not belong to the specified tenant." });
        }

        var isPendingTrial = subscription.PendingTrialDays > 0;
        var isAlreadyTrialing = string.Equals(subscription.Status, "Trialing", StringComparison.OrdinalIgnoreCase);
        var isPendingZeroCharge = !isPendingTrial
            && !isAlreadyTrialing
            && subscription.Amount <= 0
            && string.Equals(subscription.Status, "PendingActivation", StringComparison.OrdinalIgnoreCase);
        var isAlreadyActiveZeroCharge = !isPendingTrial
            && !isAlreadyTrialing
            && subscription.Amount <= 0
            && string.Equals(subscription.Status, "Active", StringComparison.OrdinalIgnoreCase);

        if (isAlreadyTrialing)
        {
            return Ok(new PaymentResult
            {
                TenantId = body.TenantId,
                Success = true,
                Status = PaymentStatus.Succeeded,
                Amount = new Money(0m, subscription.Currency),
                PaymentMethodId = body.PaymentMethodId,
                TransactionId = $"trial:{body.SubscriptionId:N}",
                ProcessedAt = SystemClock.UtcNow
            });
        }

        if (isAlreadyActiveZeroCharge)
        {
            return Ok(new PaymentResult
            {
                TenantId = body.TenantId,
                Success = true,
                Status = PaymentStatus.Succeeded,
                Amount = new Money(0m, subscription.Currency),
                PaymentMethodId = body.PaymentMethodId,
                TransactionId = $"zero:{body.SubscriptionId:N}",
                ProcessedAt = SystemClock.UtcNow
            });
        }

        if (!isPendingTrial && !isPendingZeroCharge && subscription.Amount <= 0)
        {
            return BadRequest(new { error = "Only paid subscriptions require checkout completion." });
        }

        if (string.IsNullOrWhiteSpace(subscription.ExternalCustomerId))
        {
            return BadRequest(new { error = "Subscription does not have a Stripe customer associated with it yet." });
        }

        if ((isPendingTrial || isPendingZeroCharge) && paymentSubscriptionSyncService is null)
        {
            return StatusCode(StatusCodes.Status500InternalServerError, new { error = "Subscription activation sync service is unavailable." });
        }

        if (paymentSubscriptionSyncService is not null)
        {
            try
            {
                await paymentSubscriptionSyncService
                    .EnsurePlanFamilyAvailableForActivationAsync(body.SubscriptionId, ct)
                    .ConfigureAwait(false);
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
        }

        // Pause queued retries for this subscription while the payment method is swapped, so no
        // automated retry charges the failed instrument mid-change (issue #415). If the swap
        // fails, the retries stay paused; on success they resume against the new method.
        await retryMethodChangeService.PauseForMethodChangeAsync(body.TenantId, body.SubscriptionId, ct).ConfigureAwait(false);

        var defaultPaymentMethodResult = await stripeCustomerService.SetDefaultPaymentMethodAsync(
            new GatewayDefaultPaymentMethodRequest(subscription.ExternalCustomerId, body.PaymentMethodId),
            ct).ConfigureAwait(false);

        if (!defaultPaymentMethodResult.Success)
        {
            return BadRequest(new { error = defaultPaymentMethodResult.ErrorMessage ?? "Stripe could not store the confirmed payment method for future billing." });
        }

        await retryMethodChangeService.ResumeAfterMethodChangeAsync(body.TenantId, body.SubscriptionId, body.PaymentMethodId, ct).ConfigureAwait(false);

        // Mirror the confirmed gateway method into the local payment-method registry
        // (issue #414). Additive only — a registry failure must not fail the charge.
        await UpsertLocalPaymentMethodAsync(body, ct).ConfigureAwait(false);

        if (isPendingTrial)
        {
            try
            {
                await paymentSubscriptionSyncService!
                    .StartVerifiedTrialAsync(body.SubscriptionId, SystemClock.UtcNow, ct)
                    .ConfigureAwait(false);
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

            return Ok(new PaymentResult
            {
                TenantId = body.TenantId,
                Success = true,
                Status = PaymentStatus.Succeeded,
                Amount = new Money(0m, subscription.Currency),
                PaymentMethodId = body.PaymentMethodId,
                TransactionId = $"trial:{body.SubscriptionId:N}",
                ProcessedAt = SystemClock.UtcNow
            });
        }

        if (isPendingZeroCharge)
        {
            try
            {
                await paymentSubscriptionSyncService!
                    .ActivateZeroAmountSubscriptionAsync(body.SubscriptionId, ct)
                    .ConfigureAwait(false);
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

            return Ok(new PaymentResult
            {
                TenantId = body.TenantId,
                Success = true,
                Status = PaymentStatus.Succeeded,
                Amount = new Money(0m, subscription.Currency),
                PaymentMethodId = body.PaymentMethodId,
                TransactionId = $"zero:{body.SubscriptionId:N}",
                ProcessedAt = SystemClock.UtcNow
            });
        }

        var result = await sender.Send(
            new ProcessPaymentCommand(body.TenantId, body.SubscriptionId, subscription.Amount, body.PaymentMethodId),
            ct).ConfigureAwait(false);

        return Ok(result);
    }

    /// <summary>
    ///     Retrieve a specific payment by its unique identifier
    /// </summary>
    /// <param name="paymentId">The unique identifier of the payment to retrieve</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Payment details including status, amount, and transaction information</returns>
    /// <remarks>
    ///     Retrieves detailed information about a specific payment transaction, including its current status,
    ///     amount, payment method, and processing details. Use this endpoint to track payment progress
    ///     and verify transaction completion.
    ///     Response includes:
    ///     - Payment ID and transaction details
    ///     - Current payment status (pending, completed, failed, etc.)
    ///     - Payment method information
    ///     - Amount and currency
    ///     - Timestamps for creation and updates
    ///     - Associated subscription and tenant information
    /// </remarks>
    [HttpGet("{paymentId:guid}", Name = "GetPaymentById")]
    [EnableRateLimiting(RateLimitPolicies.Api)]
    [EndpointSummary("Retrieve a specific payment by its unique identifier")]
    [EndpointDescription(
        "Retrieves detailed information about a specific payment transaction, including its current status, amount, payment method, and processing details. Use this endpoint to track payment progress and verify transaction completion."
    )]
    [ProducesResponseType<PaymentResult>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(Guid paymentId, CancellationToken ct)
    {
        var r = await sender.Send(new GetPaymentByIdQuery(paymentId), ct).ConfigureAwait(false);

        if (r == null) return NotFound();

        var validationError = ValidateTenantAccess(r.TenantId, "read payment");
        if (validationError != null) return validationError;

        return Ok(r);
    }

    /// <summary>
    ///     Cancel a payment transaction
    /// </summary>
    /// <param name="paymentId">The unique identifier of the payment to cancel</param>
    /// <param name="body">Cancellation request containing reason and optional metadata</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Payment cancellation result with cancellation details</returns>
    /// <remarks>
    ///     Cancels a payment transaction that is in progress or pending. This endpoint can be used to
    ///     cancel payments before they are processed, or to handle user-initiated cancellations during checkout.
    ///     Once canceled, a payment cannot be processed and may require a new payment attempt.
    ///     Cancellation scenarios:
    ///     - User abandons checkout process
    ///     - Administrative cancellation
    ///     - Fraud prevention trigger
    ///     - Duplicate transaction prevention
    ///     - Session timeout or expiration
    ///     - Payment method validation failure
    ///     Cancellation handling:
    ///     - Updates payment status to "canceled"
    ///     - Records cancellation reason and timestamp
    ///     - Releases any held resources or reservations
    ///     - Notifies relevant systems of cancellation
    ///     - Provides audit trail for investigation
    ///     Request body options:
    ///     - CancellationReason: Required reason for audit trail
    ///     - CanceledBy: Optional user ID for tracking
    ///     - Notes: Optional additional context
    ///     Important notes:
    ///     - Only pending or processing payments can be canceled
    ///     - Completed payments cannot be canceled (use refund instead)
    ///     - Cancellation is immediate and irreversible
    ///     - Some payment methods may have specific cancellation rules
    /// </remarks>
    [HttpPost("{paymentId:guid}:cancel")]
    [EndpointSummary("Cancel a payment transaction")]
    [EndpointDescription(
        "Cancels a payment transaction that is in progress or pending. Custom action per Google API guidelines. Once canceled, a payment cannot be processed and may require a new payment attempt."
    )]
    [ProducesResponseType<PaymentCancellationResult>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Cancel(Guid paymentId, [FromBody] CancelPaymentRequest body, CancellationToken ct)
    {
        var payment = await sender.Send(new GetPaymentByIdQuery(paymentId), ct).ConfigureAwait(false);
        if (payment == null) return NotFound();

        var validationError = ValidateTenantAccess(payment.TenantId, "cancel payment");
        if (validationError != null) return validationError;

        var result = await sender.Send(new CancelPaymentCommand(paymentId, body.CancellationReason, body.CanceledBy), ct).ConfigureAwait(false);

        return Ok(result);
    }

    /// <summary>
    ///     Process a refund for a completed payment
    /// </summary>
    /// <param name="paymentId">The unique identifier of the payment to refund</param>
    /// <param name="body">Refund request containing optional amount and reason</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Refund processing result with refund ID and status</returns>
    /// <remarks>
    ///     Processes a full or partial refund for a previously completed payment transaction.
    ///     If no amount is specified, a full refund will be processed. The refund reason is optional
    ///     but recommended for record keeping and customer service purposes. Refunds are processed
    ///     back to the original payment method and may take several business days to appear.
    ///     Refund types:
    ///     - Full refund: Refunds the entire payment amount
    ///     - Partial refund: Refunds a specified portion of the payment
    ///     Request body options:
    ///     - Amount: Specific refund amount (null for full refund)
    ///     - Reason: Optional reason for audit and customer service
    ///     Processing notes:
    ///     - Refunds are processed to the original payment method
    ///     - Processing time varies by payment processor (2-10 business days)
    ///     - Refund fees may apply depending on payment method
    ///     - Only successful payments can be refunded
    ///     - Multiple partial refunds allowed up to original amount
    ///     Response includes refund ID for tracking and customer communication.
    /// </remarks>
    [HttpPost("{paymentId:guid}:refund")]
    [EndpointSummary("Process a refund for a completed payment")]
    [EndpointDescription(
        "Processes a full or partial refund for a completed payment. Custom action per Google API guidelines. Refunds are processed back to the original payment method."
    )]
    [ProducesResponseType<ProcessRefundResult>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Refund(Guid paymentId, [FromBody] RefundRequest body, CancellationToken ct)
    {
        var payment = await sender.Send(new GetPaymentByIdQuery(paymentId), ct).ConfigureAwait(false);
        if (payment == null) return NotFound();

        var validationError = ValidateTenantAccess(payment.TenantId, "refund payment");
        if (validationError != null) return validationError;

        // The refund reason is required for compliance (issue #415): refunds feed financial
        // reporting and chargeback evidence, so an unattributed refund is rejected.
        if (string.IsNullOrWhiteSpace(body.Reason))
        {
            return BadRequest(new { error = "A refund reason is required" });
        }

        // Null amount means "refund everything that is left" (full refund of the remaining
        // balance). The query result carries the net (not yet refunded) amount, so coalescing
        // here yields a full refund instead of the historical 0 — which the domain rejected.
        var remainingAmount = payment.Amount?.Amount ?? 0m;
        var refundAmount = body.Amount ?? remainingAmount;
        if (refundAmount <= 0)
        {
            return BadRequest(new { error = "Amount must be positive; the payment has no remaining refundable amount." });
        }

        var r = await sender.Send(new ProcessRefundCommand(paymentId, refundAmount, body.Reason), ct).ConfigureAwait(false);

        return Ok(r);
    }

    /// <summary>
    ///     Retry a failed payment transaction
    /// </summary>
    /// <param name="paymentId">The unique identifier of the failed payment to retry</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Payment retry result with updated transaction status</returns>
    /// <remarks>
    ///     Attempts to reprocess a previously failed payment transaction using the same payment method and amount.
    ///     This is useful when payments fail due to temporary issues like network problems or insufficient funds
    ///     that have since been resolved. The retry operation creates a new transaction attempt while maintaining
    ///     the link to the original payment record.
    ///     Retry scenarios:
    ///     - Temporary network connectivity issues resolved
    ///     - Insufficient funds now available
    ///     - Payment gateway was temporarily unavailable
    ///     - Rate limiting issues have cleared
    ///     - Card issuer temporary restrictions lifted
    ///     Important notes:
    ///     - Only failed payments can be retried
    ///     - Successful payments will return a 400 Bad Request
    ///     - Retry preserves original payment details
    ///     - New transaction ID is generated for the retry attempt
    ///     - Original payment record maintains audit trail
    /// </remarks>
    [HttpPost("{paymentId:guid}:retry")]
    [EndpointSummary("Retry a failed payment transaction")]
    [EndpointDescription(
        "Retries a failed payment using the original payment method. Custom action per Google API guidelines. Creates a new transaction attempt while maintaining the link to the original payment record."
    )]
    [ProducesResponseType<PaymentRetryResult>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Retry(Guid paymentId, CancellationToken ct)
    {
        var payment = await sender.Send(new GetPaymentByIdQuery(paymentId), ct).ConfigureAwait(false);
        if (payment == null) return NotFound();

        var validationError = ValidateTenantAccess(payment.TenantId, "retry payment");
        if (validationError != null) return validationError;

        var r = await sender.Send(new RetryPaymentCommand(paymentId), ct).ConfigureAwait(false);

        return Ok(r);
    }

    /// <summary>
    ///     Payment success and failed-payment recovery metrics for an inclusive window.
    /// </summary>
    /// <param name="fromUtc">Inclusive window start (UTC)</param>
    /// <param name="toUtc">Inclusive window end (UTC)</param>
    /// <param name="tenantId">Optional tenant ID filter</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Success rate, retry-recovery rate, recovered amounts per currency, dunning outcomes, failure-code distribution and recognition timing</returns>
    /// <remarks>
    ///     Aggregates the recovery analytics that billing administrators need to steer retry and
    ///     dunning strategy (issues #403/#415): first-attempt success rate, retry-recovery rate,
    ///     recovered amounts grouped by currency, dunning outcome counters (pending retry, due for
    ///     retry, exhausted), the failure-code distribution of failed payments and the
    ///     creation-to-settlement timing of succeeded payments. Non-admin actors are scoped to
    ///     their own tenant.
    /// </remarks>
    [HttpGet("recovery-metrics")]
    [EnableRateLimiting(RateLimitPolicies.Api)]
    [EndpointSummary("Get payment recovery metrics for a period")]
    [EndpointDescription(
        "Returns payment success and failed-payment recovery metrics for an inclusive window: first-attempt success rate, retry-recovery rate, recovered amounts grouped by currency, dunning outcome counters, failure-code distribution and revenue recognition timing. Non-admin actors are scoped to their own tenant."
    )]
    [ProducesResponseType<PaymentRecoveryMetrics>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetRecoveryMetrics(
        [FromQuery] DateTimeOffset fromUtc,
        [FromQuery] DateTimeOffset toUtc,
        [FromQuery] Guid? tenantId = null,
        CancellationToken ct = default)
    {
        if (fromUtc > toUtc)
        {
            return BadRequest(new { error = "fromUtc must be earlier than or equal to toUtc" });
        }

        var actorContext = actorContextAccessor.ActorContext;
        if (actorContext.IsAuthenticated && !actorContext.IsSystemAdmin)
        {
            var requestedTenantId = tenantId ?? actorContext.TenantId ?? Guid.Empty;
            var validationError = ValidateTenantAccess(requestedTenantId, "read payment recovery metrics");
            if (validationError != null) return validationError;

            tenantId = actorContext.TenantId;
        }

        var metrics = await sender.Send(
            new GetPaymentRecoveryMetricsQuery(fromUtc.UtcDateTime, toUtc.UtcDateTime, tenantId), ct).ConfigureAwait(false);

        return Ok(metrics);
    }

    /// <summary>
    ///     Failed payments that are due for a retry right now (retry-queue candidates).
    /// </summary>
    /// <param name="tenantId">Optional tenant ID filter</param>
    /// <param name="take">Maximum number of candidates to return (1–100, default 50)</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Failed payments with retries remaining whose scheduled next-retry time has passed, soonest first</returns>
    /// <remarks>
    ///     Returns the candidate set an automated retry queue would consume (issue #403; the queue
    ///     itself is tracked in #415): failed payments with retry budget left whose configured
    ///     backoff has elapsed, ordered by the scheduled next-retry time. Non-admin actors are
    ///     scoped to their own tenant.
    /// </remarks>
    [HttpGet("retrying-candidates")]
    [EnableRateLimiting(RateLimitPolicies.Api)]
    [EndpointSummary("List failed payments due for retry")]
    [EndpointDescription(
        "Returns failed payments that still have retry budget left and whose scheduled next-retry time has passed, soonest first. This is the candidate set for an automated retry queue. Non-admin actors are scoped to their own tenant."
    )]
    [ProducesResponseType<IEnumerable<PaymentResult>>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetRetryingCandidates(
        [FromQuery] Guid? tenantId = null,
        [FromQuery] int take = 50,
        CancellationToken ct = default)
    {
        var actorContext = actorContextAccessor.ActorContext;
        if (actorContext.IsAuthenticated && !actorContext.IsSystemAdmin)
        {
            var requestedTenantId = tenantId ?? actorContext.TenantId ?? Guid.Empty;
            var validationError = ValidateTenantAccess(requestedTenantId, "list retrying payment candidates");
            if (validationError != null) return validationError;

            tenantId = actorContext.TenantId;
        }

        var candidates = await sender.Send(new GetRetryingPaymentCandidatesQuery(tenantId, take), ct).ConfigureAwait(false);

        return Ok(candidates);
    }

    /// <summary>
    ///     Retry-attempt history for one payment (issue #415)
    /// </summary>
    /// <param name="paymentId">The unique identifier of the payment</param>
    /// <param name="ct">Cancellation token</param>
    /// <returns>Persisted retry attempts, ordered by attempt number</returns>
    /// <remarks>
    ///     Every executed retry attempt — manual or dispatched by the automated retry queue — is
    ///     persisted as a history entry recording when the attempt was scheduled and executed,
    ///     its outcome, the gateway that ran it, and the gateway failure code and transaction
    ///     reference when the attempt failed. Use this to audit dunning timelines and explain
    ///     recovery outcomes.
    /// </remarks>
    [HttpGet("{paymentId:guid}:retry-attempts")]
    [EnableRateLimiting(RateLimitPolicies.Api)]
    [EndpointSummary("Get the retry-attempt history for a payment")]
    [EndpointDescription(
        "Returns the persisted retry-attempt history for a payment, ordered by attempt number: scheduled and executed timestamps, outcome, gateway, failure code and gateway transaction reference per attempt."
    )]
    [ProducesResponseType<IEnumerable<PaymentRetryAttemptDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetRetryAttempts(Guid paymentId, CancellationToken ct)
    {
        var payment = await sender.Send(new GetPaymentByIdQuery(paymentId), ct).ConfigureAwait(false);
        if (payment == null) return NotFound();

        var validationError = ValidateTenantAccess(payment.TenantId, "read payment retry attempts");
        if (validationError != null) return validationError;

        var attempts = await sender.Send(new GetPaymentRetryAttemptsQuery(paymentId), ct).ConfigureAwait(false);

        return Ok(attempts);
    }

    /// <summary>
    ///     Per-gateway health and performance metrics over the rolling 24h/7d/30d windows
    ///     (issue #413 follow-up): success rates, average processing latency and volume per
    ///     gateway, plus the live circuit-breaker state of every known gateway. Requires the
    ///     <c>payments:admin</c> permission; non-admin actors are scoped to their own tenant.
    /// </summary>
    [HttpGet("gateways/metrics")]
    [EnableRateLimiting(RateLimitPolicies.Api)]
    [EndpointSummary("Get per-gateway payment metrics and circuit state")]
    [EndpointDescription(
        "Returns per-gateway rolling-window (24h/7d/30d) success rate, average processing latency and volume aggregates computed from payment records, together with the current circuit-breaker state of every known gateway. Requires the payments:admin permission; non-admin actors are scoped to their own tenant."
    )]
    [ProducesResponseType<GatewayMetricsReport>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetGatewayMetrics(CancellationToken ct)
    {
        Guid? tenantId = null;
        var actorContext = actorContextAccessor.ActorContext;
        if (actorContext.IsAuthenticated && !actorContext.IsSystemAdmin)
        {
            if (actorContext.TenantId is null)
            {
                return new ObjectResult(new { error = "A tenant context is required to read gateway metrics." })
                {
                    StatusCode = StatusCodes.Status403Forbidden
                };
            }

            tenantId = actorContext.TenantId;
        }

        var metrics = await sender.Send(new GetGatewayMetricsQuery(tenantId), ct).ConfigureAwait(false);

        return Ok(metrics);
    }

    /// <summary>
    ///     Expanded per-gateway analytics (issue #413 analytics remainders): error rate by
    ///     type (failed payments grouped by gateway error code), cost analysis (succeeded
    ///     volume priced through the configured per-gateway fee schedule) and geographic
    ///     performance (attempts and success rate per billing country), each over the rolling
    ///     24h/7d/30d windows. Requires the <c>payments:admin</c> permission; non-admin actors
    ///     are scoped to their own tenant.
    /// </summary>
    [HttpGet("gateways/analytics")]
    [EnableRateLimiting(RateLimitPolicies.Api)]
    [EndpointSummary("Get expanded per-gateway analytics")]
    [EndpointDescription(
        "Returns the expanded per-gateway analytics: the error-rate-by-type breakdown (failed payments grouped by gateway error code), the per-gateway cost analysis (succeeded volume priced through the configured fee schedule, 30d window) and the geographic performance breakdown (attempts and success rate per billing country), each over the rolling 24h/7d/30d windows. Requires the payments:admin permission; non-admin actors are scoped to their own tenant."
    )]
    [ProducesResponseType<GatewayAnalyticsReport>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetGatewayAnalytics(CancellationToken ct)
    {
        Guid? tenantId = null;
        var actorContext = actorContextAccessor.ActorContext;
        if (actorContext.IsAuthenticated && !actorContext.IsSystemAdmin)
        {
            if (actorContext.TenantId is null)
            {
                return new ObjectResult(new { error = "A tenant context is required to read gateway analytics." })
                {
                    StatusCode = StatusCodes.Status403Forbidden
                };
            }

            tenantId = actorContext.TenantId;
        }

        var analytics = await sender.Send(new GetGatewayAnalyticsQuery(tenantId), ct).ConfigureAwait(false);

        return Ok(analytics);
    }

    /// <summary>
    ///     Validates one gateway's API credentials with a cheap provider round trip (issue
    ///     #413): Stripe <c>GET /v1/balance</c>, the PayPal OAuth2 token request, or the
    ///     respective probe of the other registered adapters. The effective credential is
    ///     resolved from the encrypted credential store first and the configuration fallback
    ///     second. Requires the <c>payments:admin</c> permission. Fail-closed semantics: an
    ///     unknown provider is a 404, a disabled adapter or missing credentials is an explicit
    ///     failed result — never a simulated pass outside simulation mode.
    /// </summary>
    /// <param name="providerId">Registered gateway provider identifier (stripe, paypal, authorizenet, braintree, adyen).</param>
    /// <param name="ct">Cancellation token.</param>
    [HttpPost("gateways/{providerId}/test-connection")]
    [EnableRateLimiting(RateLimitPolicies.ExpensiveOperations)]
    [EndpointSummary("Validate a payment gateway's API credentials")]
    [EndpointDescription(
        "Performs the cheapest authenticated call of the gateway (for example Stripe GET /v1/balance or the PayPal OAuth2 token request) to validate that the effective credentials — encrypted-store first, configuration fallback second — actually work. Requires the payments:admin permission. An unknown provider fails with 404; a disabled adapter or a missing credential returns an explicit failed result."
    )]
    [ProducesResponseType<GatewayConnectionTestResult>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> TestGatewayConnection([FromRoute] string providerId, CancellationToken ct)
    {
        try
        {
            var result = await sender.Send(new TestGatewayConnectionCommand(providerId), ct).ConfigureAwait(false);
            return Ok(result);
        }
        catch (GatewaySelectionFailedException exception)
        {
            return NotFound(new { error = exception.Message });
        }
    }

    /// <summary>
    ///     Provisions one payment-gateway credential into the encrypted-at-rest store (issue
    ///     #413): the plaintext value is encrypted with ASP.NET DataProtection (AES-256 under
    ///     the application key ring) before it touches the database, and any previously active
    ///     credential of the same slot is deactivated atomically. Requires the
    ///     <c>payments:admin</c> permission. The response carries only a SHA-256 fingerprint —
    ///     the plaintext is never persisted, returned or logged.
    /// </summary>
    /// <param name="providerId">Registered gateway provider identifier.</param>
    /// <param name="secretName">Credential slot on that gateway (api_key, client_secret, transaction_key, ...).</param>
    /// <param name="body">Provisioning request carrying the plaintext credential value.</param>
    /// <param name="ct">Cancellation token.</param>
    [HttpPut("gateways/{providerId}/credentials/{secretName}")]
    [EnableRateLimiting(RateLimitPolicies.ExpensiveOperations)]
    [EndpointSummary("Provision an encrypted gateway credential")]
    [EndpointDescription(
        "Stores a gateway API credential encrypted at rest (ASP.NET DataProtection, AES-256 under the application key ring) and deactivates the previously active credential of the same slot. The response contains identity metadata and a SHA-256 fingerprint of the plaintext for equality checks — the plaintext itself is never persisted, returned or logged. Requires the payments:admin permission."
    )]
    [ProducesResponseType<GatewayCredentialProvisionResult>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> ProvisionGatewayCredential(
        [FromRoute] string providerId,
        [FromRoute] string secretName,
        [FromBody] ProvisionGatewayCredentialRequest body,
        CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(body?.Value))
        {
            return BadRequest(new { error = "A credential value is required." });
        }

        try
        {
            var result = await sender.Send(
                new ProvisionGatewayCredentialCommand(providerId, secretName, body.Value), ct).ConfigureAwait(false);
            return Ok(result);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { error = exception.Message });
        }
    }

    /// <summary>
    ///     Deactivates the active credential of one (provider, secret name) slot (issue #413).
    ///     The encrypted row stays for audit; the slot resolves to "no credential" afterwards
    ///     so the gateway falls back to its configuration credential or fails closed. Requires
    ///     the <c>payments:admin</c> permission.
    /// </summary>
    /// <param name="providerId">Registered gateway provider identifier.</param>
    /// <param name="secretName">Credential slot to deactivate.</param>
    /// <param name="ct">Cancellation token.</param>
    [HttpDelete("gateways/{providerId}/credentials/{secretName}")]
    [EnableRateLimiting(RateLimitPolicies.ExpensiveOperations)]
    [EndpointSummary("Deactivate an encrypted gateway credential")]
    [EndpointDescription(
        "Deactivates the active encrypted credential of the (provider, secret name) slot. The encrypted row is retained for audit; reads of the slot resolve to no credential, so the gateway falls back to its configuration credential or fails closed. Idempotent: deactivating a slot without an active credential reports Deactivated=false. Requires the payments:admin permission."
    )]
    [ProducesResponseType<GatewayCredentialDeactivationResult>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> DeactivateGatewayCredential(
        [FromRoute] string providerId,
        [FromRoute] string secretName,
        CancellationToken ct)
    {
        var result = await sender.Send(
            new DeactivateGatewayCredentialCommand(providerId, secretName), ct).ConfigureAwait(false);
        return Ok(result);
    }

    /// <summary>
    ///     Refund and dispute analytics for an inclusive window (issue #419 follow-up):
    ///     refund counts and amounts by status, currency and UTC day, dispute resolution
    ///     rates and the average time to resolution. Requires the
    ///     <c>payments:admin</c> permission; non-admin actors are scoped to their own tenant.
    /// </summary>
    /// <param name="fromUtc">Inclusive window start (UTC).</param>
    /// <param name="toUtc">Inclusive window end (UTC).</param>
    /// <param name="ct">Cancellation token.</param>
    [HttpGet("refunds/metrics")]
    [EnableRateLimiting(RateLimitPolicies.Api)]
    [EndpointSummary("Get refund and dispute analytics for a period")]
    [EndpointDescription(
        "Returns refund analytics for an inclusive window — counts and refunded amounts by status, currency and UTC day — plus dispute resolution rates (win/loss ratio of decided disputes) and the average time to dispute resolution. Requires the payments:admin permission; non-admin actors are scoped to their own tenant."
    )]
    [ProducesResponseType<RefundAnalyticsReport>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetRefundMetrics(
        [FromQuery] DateTimeOffset fromUtc,
        [FromQuery] DateTimeOffset toUtc,
        CancellationToken ct)
    {
        if (fromUtc > toUtc)
        {
            return BadRequest(new { error = "fromUtc must be earlier than or equal to toUtc" });
        }

        Guid? tenantId = null;
        var actorContext = actorContextAccessor.ActorContext;
        if (actorContext.IsAuthenticated && !actorContext.IsSystemAdmin)
        {
            if (actorContext.TenantId is null)
            {
                return new ObjectResult(new { error = "A tenant context is required to read refund metrics." })
                {
                    StatusCode = StatusCodes.Status403Forbidden
                };
            }

            tenantId = actorContext.TenantId;
        }

        var metrics = await sender.Send(
            new GetRefundAnalyticsQuery(fromUtc.UtcDateTime, toUtc.UtcDateTime, tenantId), ct).ConfigureAwait(false);

        return Ok(metrics);
    }

    public sealed record ProcessPaymentRequest(
        Guid TenantId,
        Guid SubscriptionId,
        decimal Amount,
        string PaymentMethodId,
        string? Country = null,
        string? GatewayProvider = null,
        string? PayerEmail = null,
        string? CardBin = null);

    public sealed record CreateSetupIntentRequest(Guid TenantId, Guid SubscriptionId, string? CustomerEmail, string? CustomerName);

    public sealed record CreateSetupIntentResponse(Guid SubscriptionId, string CustomerId, string SetupIntentId, string ClientSecret);

    public sealed record CompleteSubscriptionCheckoutRequest(Guid TenantId, Guid SubscriptionId, string PaymentMethodId);

    public sealed record RefundRequest(decimal? Amount, string? Reason);

    public sealed record CancelPaymentRequest(string CancellationReason, Guid? CanceledBy = null, string? Notes = null);

    #region Private Methods

    /// <summary>
    ///     Mirrors a confirmed checkout payment method into the local registry (issue #414).
    ///     Failures are logged and swallowed: the gateway state is already authoritative and
    ///     the first charge must proceed.
    /// </summary>
    private async Task UpsertLocalPaymentMethodAsync(CompleteSubscriptionCheckoutRequest body, CancellationToken ct)
    {
        try
        {
            var upsertResult = await sender.Send(
                new UpsertCheckoutPaymentMethodCommand(body.TenantId, body.SubscriptionId, body.PaymentMethodId),
                ct).ConfigureAwait(false);

            if (!upsertResult.IsSuccess)
            {
                logger.LogWarning(
                    "Local payment-method registry upsert skipped for subscription {SubscriptionId}: {Reason}",
                    body.SubscriptionId,
                    upsertResult.Error?.Description ?? "unknown error");
            }
        }
        catch (Exception exception)
        {
            logger.LogWarning(
                exception,
                "Local payment-method registry upsert failed for subscription {SubscriptionId}; checkout continues.",
                body.SubscriptionId);
        }
    }

    /// <summary>
    ///     Validates that the authenticated user has access to the specified tenant.
    ///     Uses shared TenantValidationExtensions for DRY compliance.
    /// </summary>
    private IActionResult? ValidateTenantAccess(Guid requestedTenantId, string operation)
        => actorContextAccessor.ActorContext.IsSystemAdmin
            ? null
            : actorContextAccessor.ValidateTenantAccessAsActionResult(requestedTenantId, operation);

    #endregion
}
