namespace GameGuild.Commerce.Products;

/// <summary>
/// Repository interface for marketplace <see cref="ProductSubscriptionPlan" /> tiers (#1298 J3 Slice 2).
/// </summary>
public interface IProductSubscriptionPlanRepository
{
    /// <summary>
    /// Gets a product subscription plan tier by identifier.
    /// </summary>
    Task<ProductSubscriptionPlan?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Lists subscription plan tiers for a marketplace product.
    /// </summary>
    Task<IReadOnlyList<ProductSubscriptionPlan>> GetByProductIdAsync(
        Guid productId,
        bool includeInactive = false,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Batch-lists subscription plan tiers for multiple marketplace products in one query (#1298 J3 Slice 2).
    /// </summary>
    Task<IReadOnlyList<ProductSubscriptionPlan>> GetByProductIdsAsync(
        IReadOnlyCollection<Guid> productIds,
        bool includeInactive = false,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Adds a new product subscription plan tier.
    /// </summary>
    Task AddAsync(ProductSubscriptionPlan plan, CancellationToken cancellationToken = default);

    /// <summary>
    /// Marks an existing product subscription plan tier as updated.
    /// </summary>
    Task UpdateAsync(ProductSubscriptionPlan plan, CancellationToken cancellationToken = default);

    /// <summary>
    /// Persists pending changes.
    /// </summary>
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
