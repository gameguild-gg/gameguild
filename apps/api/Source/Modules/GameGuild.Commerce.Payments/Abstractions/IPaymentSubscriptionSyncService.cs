namespace GameGuild.Commerce.Payments;

/// <summary>Billing-period context of a subscription-linked payment (issue #419 prorated refunds).</summary>
/// <param name="PeriodStart">Inclusive start of the billing period the payment belongs to.</param>
/// <param name="PeriodEnd">Exclusive end of that billing period.</param>
/// <param name="OwnerUserId">User that owns the subscription, when known.</param>
public sealed record SubscriptionBillingPeriodContext(
    DateTime PeriodStart,
    DateTime PeriodEnd,
    Guid? OwnerUserId = null);

/// <summary>Result of activating a card-backed trial after Stripe SetupIntent confirmation (#1298 J3).</summary>
/// <param name="SubscriptionId">Subscription transitioned to Trialing.</param>
/// <param name="TrialEndDate">UTC date when the verified trial ends.</param>
/// <param name="AlreadyTrialing">True when the call was an idempotent replay on an already-trialing subscription.</param>
public sealed record SubscriptionTrialActivationResult(
    Guid SubscriptionId,
    DateTime TrialEndDate,
    bool AlreadyTrialing = false);

/// <summary>
///     Synchronizes subscription state after payment success, and exposes the read-side
///     billing-period context plus the refund adjustment seam used by the Payments module
///     (issue #419 proration and subscription adjustment on refund).
/// </summary>
public interface IPaymentSubscriptionSyncService
{
    Task SyncSuccessfulPaymentAsync(
        Guid paymentId,
        Guid? subscriptionId,
        decimal amount,
        string currency,
        int? billingCycleNumber,
        DateTime processedAt,
        CancellationToken cancellationToken = default);

    /// <summary>
    ///     Gets the billing period of a subscription-linked payment for refund proration
    ///     (issue #419). Null when the payment has no subscription link or the subscription no
    ///     longer exists — callers fail closed instead of guessing a period.
    /// </summary>
    Task<SubscriptionBillingPeriodContext?> GetBillingPeriodAsync(
        Guid paymentId,
        Guid? subscriptionId,
        CancellationToken cancellationToken = default);

    /// <summary>
    ///     Adjusts the subscription after a completed refund (issue #415 automatic subscription
    ///     adjustment on refund). A full refund suspends an active/past-due subscription with the
    ///     <see cref="PaymentDunningReasons.RefundIssued"/> reason so the customer no longer holds
    ///     access they were reimbursed for; partial refunds leave the subscription running.
    ///     Idempotent: already suspended or cancelled subscriptions are left untouched.
    /// </summary>
    Task AdjustForRefundAsync(
        Guid paymentId,
        Guid subscriptionId,
        decimal refundAmount,
        bool fullyRefunded,
        CancellationToken cancellationToken = default);

    /// <summary>
    ///     Verifies that the tenant still has no conflicting active subscription in the same
    ///     plan family right before finalizing checkout activation or trial start (#1298 J3).
    /// </summary>
    Task EnsurePlanFamilyAvailableForActivationAsync(
        Guid subscriptionId,
        CancellationToken cancellationToken = default) => Task.CompletedTask;

    /// <summary>
    ///     Transitions a card-verified <c>PendingActivation</c> subscription with pending trial days
    ///     into <c>Trialing</c> without charging cycle 1 today (#1298 J3: trial only with card on file).
    /// </summary>
    Task<SubscriptionTrialActivationResult> StartVerifiedTrialAsync(
        Guid subscriptionId,
        DateTime startedAtUtc,
        CancellationToken cancellationToken = default) =>
        throw new NotSupportedException("Verified trial activation is not implemented by this sync service.");

    /// <summary>
    ///     Activates a card-verified <c>PendingActivation</c> subscription whose effective cycle-1
    ///     charge is zero (for example, a 100%-discounted paid plan) without issuing a zero-amount
    ///     gateway charge (#1298 J3).
    /// </summary>
    Task ActivateZeroAmountSubscriptionAsync(
        Guid subscriptionId,
        CancellationToken cancellationToken = default) =>
        throw new NotSupportedException("Zero-amount subscription activation is not implemented by this sync service.");
}
