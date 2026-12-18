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

        var familiesByPlanId = new Dictionary<Guid, string?>();
        if (subscriptionPlanRepository is not null)
        {
            var backingIds = tiers
                .Where(t => t.SubscriptionPlanId.HasValue)
                .Select(t => t.SubscriptionPlanId!.Value)
                .Distinct()
                .ToList();
            if (backingIds.Count > 0)
            {
                var backingPlans = await subscriptionPlanRepository
                    .GetByIdsAsync(backingIds, cancellationToken)
                    .ConfigureAwait(false);
                foreach (var backing in backingPlans)
                {
                    familiesByPlanId[backing.Id] = backing.PlanFamily;
                }
            }
        }

        return tiers
            .Select(tier =>
            {
                string? planFamily = null;
                if (tier.SubscriptionPlanId.HasValue)
                {
                    familiesByPlanId.TryGetValue(tier.SubscriptionPlanId.Value, out planFamily);
                }

                return tier.ToDto(planFamily);
            })
            .ToList();
    }
}
