using GameGuild.CQRS;

namespace GameGuild.Commerce.Products;

/// <summary>
/// Creates or updates a marketplace <see cref="ProductSubscriptionPlan" /> tier and synchronizes
/// its backing authoritative <see cref="GameGuild.Commerce.Subscriptions.SubscriptionPlan" /> (#1298 J3 Slice 2).
/// </summary>
public sealed record UpsertProductSubscriptionPlanCommand(
    Guid ProductId,
    string Name,
    decimal Price,
    string Currency,
    BillingCycle BillingInterval,
    int IntervalCount = 1,
    int? TrialPeriodDays = null,
    bool IsActive = true,
    bool IsDefault = false,
    string? Description = null,
    string? PlanFamily = null,
    Guid? ProductSubscriptionPlanId = null,
    Guid? ActorId = null) : ICommand<ProductSubscriptionPlanDto>;

/// <summary>
/// Deactivates a marketplace <see cref="ProductSubscriptionPlan" /> tier and its backing
/// <see cref="GameGuild.Commerce.Subscriptions.SubscriptionPlan" /> (#1298 J3 Slice 2).
/// </summary>
public sealed record DeactivateProductSubscriptionPlanCommand(
    Guid ProductId,
    Guid ProductSubscriptionPlanId,
    Guid? ActorId = null) : ICommand<ProductSubscriptionPlanDto>;

/// <summary>
/// Domain refusal raised when a marketplace product subscription tier configuration is invalid.
/// </summary>
public sealed class ProductSubscriptionPlanException(string message) : GameGuild.DomainException(message);
