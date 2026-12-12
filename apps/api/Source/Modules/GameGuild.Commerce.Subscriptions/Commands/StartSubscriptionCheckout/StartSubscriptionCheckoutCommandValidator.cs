using FluentValidation;

namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Validates inputs for <see cref="StartSubscriptionCheckoutCommand"/>.
/// </summary>
public sealed class StartSubscriptionCheckoutCommandValidator : AbstractValidator<StartSubscriptionCheckoutCommand>
{
    public StartSubscriptionCheckoutCommandValidator()
    {
        RuleFor(x => x.TenantId).NotEmpty();
        RuleFor(x => x.UserId).NotEmpty();
        RuleFor(x => x.PlanId).NotEmpty();
        RuleFor(x => x.BillingCycle).IsInEnum();
        RuleFor(x => x.PromoCode)
            .MaximumLength(100)
            .When(x => !string.IsNullOrWhiteSpace(x.PromoCode));
        RuleFor(x => x.CustomerEmail)
            .EmailAddress()
            .MaximumLength(256)
            .When(x => !string.IsNullOrWhiteSpace(x.CustomerEmail));
        RuleFor(x => x.CustomerName)
            .MaximumLength(200)
            .When(x => !string.IsNullOrWhiteSpace(x.CustomerName));
        RuleFor(x => x.IdempotencyKey)
            .MaximumLength(200)
            .When(x => !string.IsNullOrWhiteSpace(x.IdempotencyKey));
    }
}
