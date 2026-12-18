using GameGuild.CQRS;

namespace GameGuild.Commerce.Products;

/// <summary>
/// Query handler for getting a paginated list of products. Category filtering (issue #401)
/// resolves the requested category plus all descendants before querying products so a
/// parent category returns its whole subtree; the availability filter excludes (or
/// isolates) products whose tracked inventory is exhausted.
/// </summary>
public sealed class GetProductsPagedQueryHandler(
    IProductRepository productRepository,
    IProductCategoryRepository categoryRepository,
    IProductSubscriptionPlanRepository? productSubscriptionPlanRepository = null)
    : IQueryHandler<GetProductsPagedQuery, PagedResult<ProductDto>>
{
    public async Task<PagedResult<ProductDto>> Handle(GetProductsPagedQuery request, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);

        List<Guid>? categoryIds = null;
        if (request.CategoryId.HasValue)
        {
            categoryIds = await categoryRepository
                .GetCategoryAndDescendantIdsAsync(request.CategoryId.Value, request.TenantId, cancellationToken)
                .ConfigureAwait(false);
            if (categoryIds.Count == 0)
            {
                // Unknown category: deterministic empty result instead of an unfiltered listing.
                return new PagedResult<ProductDto>([], 0, request.Skip, request.Take);
            }
        }

        var (products, totalCount) = await productRepository.GetPagedAsync(
            type: request.Type,
            creatorId: request.CreatorId,
            searchTerm: request.SearchTerm,
            isBundle: request.IsBundle,
            isPublished: request.IncludeUnpublished ? null : true,
            skip: request.Skip,
            take: request.Take,
            sortBy: request.SortBy,
            sortDirection: request.SortDirection,
            tenantId: request.TenantId,
            cancellationToken: cancellationToken,
            categoryIds: categoryIds,
            inStockOnly: request.InStockOnly
        ).ConfigureAwait(false);

        var productList = products.ToList();
        var plansByProductId = new Dictionary<Guid, List<ProductSubscriptionPlanDto>>();
        if (productSubscriptionPlanRepository is not null)
        {
            var subscriptionProductIds = productList
                .Where(p => p.Type == ProductType.Subscription)
                .Select(p => p.Id)
                .Distinct()
                .ToList();
            if (subscriptionProductIds.Count > 0)
            {
                var batchedTiers = await productSubscriptionPlanRepository
                    .GetByProductIdsAsync(subscriptionProductIds, includeInactive: request.IncludeUnpublished, cancellationToken)
                    .ConfigureAwait(false);
                foreach (var group in batchedTiers.GroupBy(t => t.ProductId))
                {
                    // Same ordering as the navigation fallback below.
                    plansByProductId[group.Key] = group
                        .OrderByDescending(tier => tier.IsDefault)
                        .ThenBy(tier => tier.Price)
                        .ThenBy(tier => tier.Name)
                        .Select(tier => tier.ToDto())
                        .ToList();
                }
            }
        }

        var dtos = productList.Select(product =>
        {
            List<ProductSubscriptionPlanDto>? subPlans = null;
            if (plansByProductId.TryGetValue(product.Id, out var loadedPlans))
            {
                subPlans = loadedPlans;
            }
            else if (product.SubscriptionPlans.Count > 0)
            {
                subPlans = product.SubscriptionPlans
                    .Where(plan => request.IncludeUnpublished || plan.IsActive)
                    .OrderByDescending(plan => plan.IsDefault)
                    .ThenBy(plan => plan.Price)
                    .ThenBy(plan => plan.Name)
                    .Select(plan => plan.ToDto())
                    .ToList();
            }

            return new ProductDto(
                product.Id,
                product.Name,
                product.Description,
                product.ShortDescription,
                product.ImageUrl,
                product.Type,
                product.IsBundle,
                product.IsPublished,
                product.CreatorId,
                product.GetBundleProductIds().ToList(),
                product.CommissionConfig?.ReferralCommissionPercentage ?? 0m,
                product.CommissionConfig?.MaxAffiliateDiscount ?? 0m,
                product.CommissionConfig?.AffiliateCommissionPercentage ?? 30m,
                product.CreatedAt,
                product.UpdatedAt,
                TenantId: product.TenantId,
                CategoryId: product.CategoryId,
                SubscriptionPlans: subPlans
            );
        }).ToList();

        return new PagedResult<ProductDto>(
            dtos,
            totalCount,
            request.Skip,
            request.Take
        );
    }
}
