using GameGuild;
using GameGuild.Commerce.Products;

[assembly: UseCaseEventContract(typeof(UpsertProductSubscriptionPlanCommand), "commerce.products.upsert-product-subscription-plan",
    NoDomainEventReason = "Synchronizes the marketplace product subscription tier and backing SubscriptionPlan atomically; subscription lifecycle domain events fire at checkout and activation.")]
[assembly: UseCaseEventContract(typeof(DeactivateProductSubscriptionPlanCommand), "commerce.products.deactivate-product-subscription-plan",
    NoDomainEventReason = "Deactivates the marketplace product subscription tier and its backing SubscriptionPlan for new buyers while preserving existing subscriber lifecycles.")]
