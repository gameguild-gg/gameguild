using GameGuild.CQRS;

namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Buyer-facing composite checkout command for platform subscription plans (issue #1298 J3).
///     Validates the active plan, enforces one active subscription per plan family per tenant,
///     quotes and applies an optional promo code server-side, creates the subscription in
///     <c>PendingActivation</c> (or activates immediately for a free plan without trial), and
///     returns a Stripe <c>SetupIntent</c> client secret so the buyer can attach a card on file
///     before activation or trial start.
/// </summary>
public sealed record StartSubscriptionCheckoutCommand(
    Guid TenantId,
    Guid UserId,
    Guid PlanId,
    BillingCycle BillingCycle,
    string? PromoCode = null,
    string? CustomerEmail = null,
    string? CustomerName = null,
    string? IdempotencyKey = null,
    string? FraudCountry = null,
    string? FraudSourceIpAddress = null,
    string? FraudDeviceFingerprint = null,
    string? FraudCardBin = null,
    string? FraudClientTimezone = null,
    Guid? ProductId = null) : ICommand<StartSubscriptionCheckoutResult>;

/// <summary>
///     Outcome of starting a composite subscription checkout (#1298 J3).
/// </summary>
public sealed record StartSubscriptionCheckoutResult(
    Guid SubscriptionId,
    Guid PlanId,
    string? PlanFamily,
    string Status,
    bool RequiresPaymentMethod,
    bool IsTrial,
    int TrialDays,
    decimal Amount,
    decimal OriginalAmount,
    decimal DiscountAmount,
    string Currency,
    string? AppliedPromoCode = null,
    string? StripeCustomerId = null,
    string? SetupIntentId = null,
    string? ClientSecret = null,
    Guid? ProductId = null);

/// <summary>
///     Domain refusal raised when composite subscription checkout cannot proceed (for example,
///     an inactive plan or a failed Stripe SetupIntent initialization). Mapped to 422 ProblemDetails.
/// </summary>
public sealed class SubscriptionCheckoutException(string message) : GameGuild.DomainException(message);
