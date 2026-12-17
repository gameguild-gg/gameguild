using GameGuild.Commerce;
using GameGuild.Commerce.Payments;
using GameGuild.CQRS;
using Microsoft.Extensions.Logging;

namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Handles buyer-facing composite subscription checkout (issue #1298 J3):
///     validates the active plan, enforces per-tenant plan-family exclusivity, quotes an
///     optional promo code server-side, runs creation-time fraud screening, persists the
///     subscription, and for paid/trial plans creates a Stripe SetupIntent so card-on-file
///     verification precedes activation or trial start.
/// </summary>
public sealed class StartSubscriptionCheckoutCommandHandler(
    ISubscriptionRepository subscriptionRepository,
    ISubscriptionPlanRepository planRepository,
    ISubscriptionPlanFamilyGuard planFamilyGuard,
    ISender sender,
    ILogger<StartSubscriptionCheckoutCommandHandler> logger,
    ISubscriptionPromoCoordinator? promoCoordinator = null,
    IFraudDetectionService? fraudDetectionService = null,
    ISubscriptionIntervalPricingService? intervalPricingService = null,
    IPublisher? publisher = null) : ICommandHandler<StartSubscriptionCheckoutCommand, StartSubscriptionCheckoutResult>
{
    private const int MaxFraudMetadataLength = 2000;

    public async Task<StartSubscriptionCheckoutResult> Handle(
        StartSubscriptionCheckoutCommand request,
        CancellationToken cancellationToken)
    {
        var plan = await planRepository.GetByIdAsync(request.PlanId, cancellationToken).ConfigureAwait(false)
            ?? throw new GameGuild.EntityNotFoundException("SubscriptionPlan", request.PlanId);

        if (!plan.IsActive)
        {
            throw new SubscriptionCheckoutException($"Subscription plan {request.PlanId} is not active and cannot be purchased.");
        }

        if (plan.RequiresCustomQuote())
        {
            throw new SubscriptionPlanCustomQuotePendingException(request.PlanId);
        }

        // Verify optional product binding (#1298 J3 Slice 2): callers cannot attach an unrelated
        // product context (e.g., to qualify for a product-scoped promo code).
        var effectiveProductId = plan.ProductId;
        if (request.ProductId.HasValue && (!effectiveProductId.HasValue || effectiveProductId.Value != request.ProductId.Value))
        {
            throw new SubscriptionCheckoutException(
                $"Subscription plan {request.PlanId} is not linked to marketplace product {request.ProductId.Value}.");
        }

        // Enforce 1 active/trialing/past-due/suspended subscription per plan family per tenant.
        await planFamilyGuard
            .EnsureNoConflictingFamilySubscriptionAsync(request.TenantId, plan, cancellationToken: cancellationToken)
            .ConfigureAwait(false);

        var planPrice = intervalPricingService is not null
            ? await intervalPricingService.ResolvePriceForCycleAsync(plan, request.BillingCycle, cancellationToken).ConfigureAwait(false)
            : FallbackPlanPrice(plan, request.BillingCycle);
        var authoritativeAmount = planPrice.Amount;
        var currency = string.IsNullOrWhiteSpace(planPrice.Currency) ? "USD" : planPrice.Currency;

        var creationAssessment = await AssessCreationAsync(request, currency, authoritativeAmount, cancellationToken).ConfigureAwait(false);
        if (creationAssessment is { Decision: FraudDecision.Block })
        {
            logger.LogWarning(
                "Subscription checkout for tenant {TenantId} plan {PlanId} refused by fraud gate: score {Score}, reason {Reason}",
                request.TenantId,
                request.PlanId,
                creationAssessment.Score,
                creationAssessment.Reason);
            throw new SubscriptionFraudBlockedException(request.TenantId, request.PlanId, creationAssessment.Score);
        }

        // Server-side promo code validation and quote (fail closed before creating anything).
        SubscriptionPromoQuoteResult? promoQuote = null;
        var trimmedPromo = string.IsNullOrWhiteSpace(request.PromoCode) ? null : request.PromoCode.Trim();
        if (trimmedPromo is not null)
        {
            if (promoCoordinator is null)
            {
                throw new InvalidOperationException(
                    "A promo code was supplied but no promo coordinator is registered for subscription checkout.");
            }

            promoQuote = await promoCoordinator.QuoteForSubscriptionCreationAsync(
                new SubscriptionPromoQuoteRequest(
                    request.PlanId,
                    authoritativeAmount,
                    [trimmedPromo],
                    request.UserId,
                    ProductId: effectiveProductId),
                cancellationToken).ConfigureAwait(false);

            if (promoQuote.AppliedCodes.Count == 0)
            {
                throw new SubscriptionPromoCodesRejectedException(
                    request.PlanId,
                    promoQuote.RejectedCodes.Select(r => $"{r.Code}: {r.Reason}"));
            }
        }

        var effectiveAmount = promoQuote?.FinalAmount ?? authoritativeAmount;
        var promoTrialDays = promoQuote?.AppliedCodes.Sum(c => c.TrialExtensionDays ?? 0) ?? 0;
        var effectiveTrialDays = Math.Max(0, plan.TrialPeriodDays) + Math.Max(0, promoTrialDays);
        var promoFreeMonths = promoQuote?.AppliedCodes.Sum(c => c.FreeMonthsGranted ?? 0) ?? 0;
        var appliedCode = promoQuote?.AppliedCodes.FirstOrDefault()?.Code;
        var discountAmount = Math.Max(0m, authoritativeAmount - effectiveAmount);

        var requiresCard = !(plan.Type == SubscriptionPlanType.Free && effectiveAmount <= 0m && effectiveTrialDays == 0);
        if (requiresCard && string.IsNullOrWhiteSpace(request.CustomerEmail))
        {
            throw new ArgumentException("CustomerEmail is required to start card-backed subscription checkout.", nameof(request));
        }

        var startDate = SystemClock.UtcNow;
        // Never pass trialEndDate directly into the constructor when a card is required:
        // trials start ONLY after Stripe confirms the SetupIntent and saves the card on file.
        var subscription = new Subscription(
            request.TenantId,
            request.PlanId,
            request.UserId,
            request.BillingCycle,
            new Money(effectiveAmount, currency),
            startDate,
            trialEndDate: null);

        if (requiresCard && effectiveTrialDays > 0)
        {
            subscription.SetPendingTrialDays(effectiveTrialDays);
        }

        if (promoFreeMonths > 0)
        {
            subscription.SkipBillingPeriods(promoFreeMonths);
        }

        if (!requiresCard)
        {
            subscription.Activate();
        }

        await subscriptionRepository.AddAsync(subscription, cancellationToken).ConfigureAwait(false);

        if (creationAssessment is { Decision: FraudDecision.Review })
        {
            var evidence = creationAssessment.ToEvidenceJson();
            // Wrap so stored metadata stays valid JSON even when evidence is truncated:
            // lifecycle guards parse Subscription.Metadata.
            subscription.UpdateMetadata(evidence.Length <= MaxFraudMetadataLength
                ? evidence
                : SerializeTruncatedEvidence(evidence));
            await subscriptionRepository.UpdateAsync(subscription, cancellationToken).ConfigureAwait(false);
        }

        if (!requiresCard)
        {
            await RecordPromoAndPublishAsync(
                subscription,
                request,
                promoQuote,
                cancellationToken).ConfigureAwait(false);

            return new StartSubscriptionCheckoutResult(
                subscription.Id,
                plan.Id,
                plan.PlanFamily,
                subscription.Status.ToString(),
                RequiresPaymentMethod: false,
                IsTrial: false,
                TrialDays: 0,
                Amount: effectiveAmount,
                OriginalAmount: authoritativeAmount,
                DiscountAmount: discountAmount,
                Currency: currency,
                AppliedPromoCode: appliedCode,
                ProductId: effectiveProductId);
        }

        var setupResult = await sender.Send(
            new CreateSetupIntentCommand(
                request.TenantId,
                subscription.Id,
                request.CustomerEmail!.Trim(),
                string.IsNullOrWhiteSpace(request.CustomerName) ? null : request.CustomerName.Trim()),
            cancellationToken).ConfigureAwait(false);

        if (!setupResult.Success
            || string.IsNullOrWhiteSpace(setupResult.CustomerId)
            || string.IsNullOrWhiteSpace(setupResult.SetupIntentId)
            || string.IsNullOrWhiteSpace(setupResult.ClientSecret))
        {
            subscription.Cancel(CancellationReason.PaymentFailed, setupResult.Error ?? "Stripe SetupIntent creation failed.");
            await subscriptionRepository.UpdateAsync(subscription, cancellationToken).ConfigureAwait(false);
            throw new SubscriptionCheckoutException(setupResult.Error ?? "Could not initialize Stripe card setup for subscription checkout.");
        }

        await RecordPromoAndPublishAsync(
            subscription,
            request,
            promoQuote,
            cancellationToken).ConfigureAwait(false);

        return new StartSubscriptionCheckoutResult(
            subscription.Id,
            plan.Id,
            plan.PlanFamily,
            subscription.Status.ToString(),
            RequiresPaymentMethod: true,
            IsTrial: effectiveTrialDays > 0,
            TrialDays: effectiveTrialDays,
            Amount: effectiveAmount,
            OriginalAmount: authoritativeAmount,
            DiscountAmount: discountAmount,
            Currency: currency,
            AppliedPromoCode: appliedCode,
            StripeCustomerId: setupResult.CustomerId,
            SetupIntentId: setupResult.SetupIntentId,
            ClientSecret: setupResult.ClientSecret,
            ProductId: effectiveProductId);
    }

    private async Task RecordPromoAndPublishAsync(
        Subscription subscription,
        StartSubscriptionCheckoutCommand request,
        SubscriptionPromoQuoteResult? promoQuote,
        CancellationToken cancellationToken)
    {
        if (promoQuote is { AppliedCodes.Count: > 0 } && promoCoordinator is not null)
        {
            var promoIdempotencyKey = !string.IsNullOrWhiteSpace(request.IdempotencyKey)
                ? $"sub-checkout:{request.IdempotencyKey.Trim()}"
                : $"sub-checkout:{subscription.Id:N}";

            try
            {
                var recordedIds = await promoCoordinator.RecordSubscriptionUsageAsync(
                    new SubscriptionPromoUsageRecordRequest(
                        subscription.Id,
                        request.UserId,
                        promoQuote.AppliedCodes,
                        promoQuote.Currency,
                        OrderId: null,
                        IdempotencyKey: promoIdempotencyKey),
                    cancellationToken).ConfigureAwait(false);

                if (recordedIds.Count < promoQuote.AppliedCodes.Count)
                {
                    throw new SubscriptionCheckoutException(
                        "Promo code redemption limit was reached while completing subscription checkout.");
                }
            }
            catch (OperationCanceledException)
            {
                throw;
            }
            catch
            {
                subscription.Cancel(CancellationReason.PaymentFailed, "Promo code usage recording failed.");
                // Compensation must survive the (possibly cancelled) token so the Cancel is persisted.
                await subscriptionRepository.UpdateAsync(subscription, CancellationToken.None).ConfigureAwait(false);
                throw;
            }
        }

        if (publisher is not null)
        {
            await publisher
                .Publish(new SubscriptionCreatedEvent(subscription.Id, request.TenantId, request.PlanId), cancellationToken)
                .ConfigureAwait(false);

            if (subscription.Status == SubscriptionStatus.Active)
            {
                await publisher
                    .Publish(new SubscriptionActivatedEvent(subscription.Id, request.TenantId), cancellationToken)
                    .ConfigureAwait(false);
            }
        }
    }

    private string SerializeTruncatedEvidence(string evidence)
    {
        // Wrapper overhead budget: {"truncated":true,"evidence":...} ≈ 30 chars + JSON-escaping.
        var innerBudget = Math.Max(0, MaxFraudMetadataLength - 40);
        var inner = evidence.Length <= innerBudget ? evidence : evidence[..innerBudget];
        var payload = System.Text.Json.JsonSerializer.Serialize(new { truncated = true, evidence = inner });
        // Final guard: JSON escaping can inflate the wrapper past the cap.
        return payload.Length <= MaxFraudMetadataLength
            ? payload
            : System.Text.Json.JsonSerializer.Serialize(new { truncated = true });
    }

    private async Task<FraudAssessment?> AssessCreationAsync(
        StartSubscriptionCheckoutCommand request,
        string currency,
        decimal authoritativeAmount,
        CancellationToken cancellationToken)
    {
        if (fraudDetectionService is null)
        {
            return null;
        }

        return await fraudDetectionService
            .AssessSubscriptionCreationAsync(
                new FraudSignalContext(
                    request.TenantId,
                    PaymentId: Guid.Empty,
                    SubscriptionId: Guid.Empty,
                    ExternalCustomerId: null,
                    PaymentMethodId: null,
                    Amount: authoritativeAmount,
                    Currency: currency,
                    BillingCycleNumber: 1,
                    Country: request.FraudCountry,
                    SourceIpAddress: request.FraudSourceIpAddress,
                    DeviceFingerprint: request.FraudDeviceFingerprint,
                    PayerEmail: request.CustomerEmail,
                    CardBin: request.FraudCardBin,
                    ClientTimezone: request.FraudClientTimezone),
                cancellationToken)
            .ConfigureAwait(false);
    }

    private static Money FallbackPlanPrice(SubscriptionPlan plan, BillingCycle cycle)
    {
        var cents = SubscriptionIntervalPricingService.DeriveFallbackPriceInCents(plan, cycle);
        if (cents < 0)
        {
            cents = 0;
        }

        return new Money(cents / 100m, plan.Currency);
    }
}
