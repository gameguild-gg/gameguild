using GameGuild.Commerce.Subscriptions;
using GameGuild.CQRS;
using Microsoft.Extensions.Logging;

namespace GameGuild.Commerce.Products;

/// <summary>
/// Deactivates a marketplace <see cref="ProductSubscriptionPlan" /> tier and its backing
/// <see cref="SubscriptionPlan" /> so new buyers can no longer subscribe to it (#1298 J3 Slice 2).
/// </summary>
public sealed class DeactivateProductSubscriptionPlanCommandHandler(
    IProductSubscriptionPlanRepository productPlanRepository,
    ISubscriptionPlanRepository subscriptionPlanRepository,
    ILogger<DeactivateProductSubscriptionPlanCommandHandler> logger,
    ISubscriptionPlanListCache? planListCache = null)
    : ICommandHandler<DeactivateProductSubscriptionPlanCommand, ProductSubscriptionPlanDto>
{
    public async Task<ProductSubscriptionPlanDto> Handle(
        DeactivateProductSubscriptionPlanCommand request,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);

        var tier = await productPlanRepository
            .GetByIdAsync(request.ProductSubscriptionPlanId, cancellationToken)
            .ConfigureAwait(false)
            ?? throw new GameGuild.EntityNotFoundException("ProductSubscriptionPlan", request.ProductSubscriptionPlanId);

        if (tier.ProductId != request.ProductId)
        {
            throw new ProductSubscriptionPlanException(
                $"Product subscription tier {tier.Id} does not belong to product {request.ProductId}.");
        }

        tier.IsActive = false;
        tier.IsDefault = false;
        tier.Touch();
        await productPlanRepository.UpdateAsync(tier, cancellationToken).ConfigureAwait(false);

        string? planFamily = null;
        if (tier.SubscriptionPlanId.HasValue)
        {
            var backingPlan = await subscriptionPlanRepository
                .GetByIdAsync(tier.SubscriptionPlanId.Value, cancellationToken)
                .ConfigureAwait(false);
            if (backingPlan is not null)
            {
                backingPlan.IsActive = false;
                planFamily = backingPlan.PlanFamily;
                await subscriptionPlanRepository.UpdateAsync(backingPlan, cancellationToken).ConfigureAwait(false);
            }
        }

        await productPlanRepository.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        planListCache?.Invalidate();

        logger.LogInformation(
            "Deactivated marketplace subscription tier {TierId} for product {ProductId} by actor {ActorId}",
            tier.Id,
            request.ProductId,
            request.ActorId);

        return tier.ToDto(planFamily);
    }
}
