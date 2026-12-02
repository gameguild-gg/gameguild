using GameGuild.Commerce.Subscriptions;
using GameGuild.CQRS;

namespace GameGuild.Commerce.Products;

/// <summary>
/// Query listing subscription plan tiers for a marketplace product (#1298 J3 Slice 2).
/// </summary>
public sealed record GetProductSubscriptionPlansQuery(
    Guid ProductId,
    bool IncludeInactive = false) : IQuery<IReadOnlyList<ProductSubscriptionPlanDto>>;

/// <summary>
/// Handler for <see cref="GetProductSubscriptionPlansQuery" />.
/// </summary>
public sealed class GetProductSubscriptionPlansQueryHandler(
    IProductSubscriptionPlanRepository productPlanRepository,
    ISubscriptionPlanRepository? subscriptionPlanRepository = null)
    : IQueryHandler<GetProductSubscriptionPlansQuery, IReadOnlyList<ProductSubscriptionPlanDto>>
{
    public async Task<IReadOnlyList<ProductSubscriptionPlanDto>> Handle(
        GetProductSubscriptionPlansQuery request,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);

        var tiers = await productPlanRepository
            .GetByProductIdAsync(request.ProductId, request.IncludeInactive, cancellationToken)
            .ConfigureAwait(false);

        var results = new List<ProductSubscriptionPlanDto>(tiers.Count);
        foreach (var tier in tiers)
        {
            string? planFamily = null;
            if (tier.SubscriptionPlanId.HasValue && subscriptionPlanRepository is not null)
            {
                var backing = await subscriptionPlanRepository
                    .GetByIdAsync(tier.SubscriptionPlanId.Value, cancellationToken)
                    .ConfigureAwait(false);
                planFamily = backing?.PlanFamily;
            }

            results.Add(tier.ToDto(planFamily));
        }

        return results;
    }
}
