using Microsoft.EntityFrameworkCore;

namespace GameGuild.Commerce.Products;

/// <summary>
/// EF Core repository for marketplace <see cref="ProductSubscriptionPlan" /> tiers (#1298 J3 Slice 2).
/// </summary>
public sealed class ProductSubscriptionPlanRepository(IApplicationDbContext context)
    : CommerceRepositoryBase<ProductSubscriptionPlan>(context), IProductSubscriptionPlanRepository
{
    public new async Task<ProductSubscriptionPlan?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await Query.FirstOrDefaultAsync(p => p.Id == id, cancellationToken).ConfigureAwait(false);
    }

    public async Task<IReadOnlyList<ProductSubscriptionPlan>> GetByProductIdAsync(
        Guid productId,
        bool includeInactive = false,
        CancellationToken cancellationToken = default)
    {
        var query = Query.Where(p => p.ProductId == productId);
        if (!includeInactive)
        {
            query = query.Where(p => p.IsActive);
        }

        return await query
            .OrderByDescending(p => p.IsDefault)
            .ThenBy(p => p.Price)
            .ThenBy(p => p.Name)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
    }

    public async Task<IReadOnlyList<ProductSubscriptionPlan>> GetByProductIdsAsync(
        IReadOnlyCollection<Guid> productIds,
        bool includeInactive = false,
        CancellationToken cancellationToken = default)
    {
        if (productIds.Count == 0)
        {
            return [];
        }

        var query = Query.Where(p => productIds.Contains(p.ProductId));
        if (!includeInactive)
        {
            query = query.Where(p => p.IsActive);
        }

        return await query
            .OrderByDescending(p => p.IsDefault)
            .ThenBy(p => p.Price)
            .ThenBy(p => p.Name)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
    }

    public async Task AddAsync(ProductSubscriptionPlan plan, CancellationToken cancellationToken = default)
    {
        await Entities.AddAsync(plan, cancellationToken).ConfigureAwait(false);
    }

    public new Task UpdateAsync(ProductSubscriptionPlan plan, CancellationToken cancellationToken = default)
    {
        Entities.Update(plan);
        return Task.CompletedTask;
    }

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        await Context.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }
}
