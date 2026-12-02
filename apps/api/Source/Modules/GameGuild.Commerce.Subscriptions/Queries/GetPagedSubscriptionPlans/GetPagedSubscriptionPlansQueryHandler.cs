using GameGuild.CQRS;

namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     Query handler for getting paged subscription plans
/// </summary>
public sealed class GetPagedSubscriptionPlansQueryHandler(ISubscriptionPlanRepository subscriptionPlanRepository) 
    : IQueryHandler<GetPagedSubscriptionPlansQuery, IEnumerable<SubscriptionPlan>>
{
    public async Task<IEnumerable<SubscriptionPlan>> Handle(GetPagedSubscriptionPlansQuery request, CancellationToken cancellationToken)
    {
        var skip = (request.Page - 1) * request.PageSize;
        var pagedResult = await subscriptionPlanRepository.GetPagedScopedAsync(
            skip,
            request.PageSize,
            request.SearchTerm,
            includeDeleted: false,
            isActive: request.IsActive,
            isFeatured: request.IsFeatured,
            productId: request.ProductId,
            includeProductPlans: request.IncludeProductPlans,
            cancellationToken).ConfigureAwait(false);

        return pagedResult.Items;
    }
}
