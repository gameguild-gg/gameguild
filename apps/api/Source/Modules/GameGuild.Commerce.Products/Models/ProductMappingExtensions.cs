namespace GameGuild.Commerce.Products;

/// <summary>
/// Extension methods for mapping entities to DTOs
/// </summary>
public static class ProductMappingExtensions
{
    /// <summary>
    /// Maps a Product entity to ProductDto
    /// </summary>
    public static ProductDto ToDto(this Product product, List<ProductPricingDto>? pricing = null)
    {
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
#pragma warning disable CS0618 // Suppress obsolete warning for backwards compatibility
            product.GetBundleItemIds(),
#pragma warning restore CS0618
            product.CommissionConfig?.ReferralCommissionPercentage ?? 30m,
            product.CommissionConfig?.MaxAffiliateDiscount ?? 0m,
            product.CommissionConfig?.AffiliateCommissionPercentage ?? 30m,
            product.CreatedAt,
            product.UpdatedAt,
            pricing,
            product.TenantId,
            product.CategoryId
        );
    }

    /// <summary>
    /// Maps a ProductCategory entity to ProductCategoryDto, computing the depth and the
    /// slug path by walking <paramref name="categoriesById"/> up the parent chain
    /// (issue #401). Unknown ancestors end the walk defensively (corrupt-data guard).
    /// </summary>
    public static ProductCategoryDto ToDto(
        this ProductCategory category,
        IReadOnlyDictionary<Guid, ProductCategory>? categoriesById = null,
        int? productCount = null)
    {
        var depth = 0;
        var path = new List<string> { category.Slug };
        var visited = new HashSet<Guid> { category.Id };
        var parentId = category.ParentCategoryId;
        while (parentId is not null && visited.Add(parentId.Value))
        {
            if (categoriesById is null || !categoriesById.TryGetValue(parentId.Value, out var parent))
                break;

            path.Insert(0, parent.Slug);
            depth++;
            parentId = parent.ParentCategoryId;
        }

        return new ProductCategoryDto(
            category.Id,
            category.Name,
            category.Slug,
            category.Description,
            category.ParentCategoryId,
            depth,
            path,
            category.GetAttributes(),
            category.DisplayOrder,
            productCount,
            category.CreatedAt,
            category.UpdatedAt,
            category.TenantId);
    }

    /// <summary>
    /// Maps a PromoCode entity to PromoCodeDto
    /// </summary>
    public static PromoCodeDto ToDto(this PromoCode promoCode, int? usageCount = null)
    {
        return new PromoCodeDto(
            promoCode.Id,
            promoCode.Code,
            promoCode.Name,
            promoCode.Description,
            promoCode.Type,
            promoCode.DiscountPercentage,
            promoCode.DiscountAmount,
            promoCode.MaxDiscountAmount,
            promoCode.Currency,
            promoCode.MinimumOrderAmount,
            promoCode.MaxUses,
            promoCode.MaxUsesPerUser,
            promoCode.CurrentUses,
            promoCode.FreeTrialExtensionDays,
            promoCode.DurationMonths,
            promoCode.ApplyToRenewal,
            promoCode.ValidFrom,
            promoCode.ValidUntil,
            promoCode.IsActive,
            promoCode.IsExclusive,
            promoCode.StackingPriority,
            promoCode.CampaignId,
            promoCode.ProductId,
            usageCount ?? promoCode.CurrentUses,
            promoCode.CreatedAt,
            promoCode.UpdatedAt,
            promoCode.PlanId,
            promoCode.TimeZoneId,
            promoCode.EligibleCustomerType
        );
    }

    /// <summary>
    /// Maps a PromoCampaign entity to PromoCampaignDto (issue #418). Wall-clock window
    /// values are rendered in the campaign's timezone; CAC is acquisition spend divided
    /// by attributed customers when both sides exist.
    /// </summary>
    public static PromoCampaignDto ToDto(
        this PromoCampaign campaign,
        int codeCount,
        int attributedCustomers,
        decimal? acquisitionSpend = null)
    {
        var (timeZone, _) = PromoValidityWindow.ResolveTimeZone(campaign.TimeZoneId);
        var spend = acquisitionSpend ?? campaign.AcquisitionSpend;
        decimal? cac = spend is > 0 && attributedCustomers > 0
            ? Math.Round(spend.Value / attributedCustomers, 2, MidpointRounding.AwayFromZero)
            : null;

        return new PromoCampaignDto(
            campaign.Id,
            campaign.Name,
            campaign.Key,
            campaign.Description,
            campaign.Status,
            campaign.StartsAtUtc,
            campaign.EndsAtUtc,
            PromoValidityWindow.ToWallClock(campaign.StartsAtUtc, timeZone),
            PromoValidityWindow.ToWallClock(campaign.EndsAtUtc, timeZone),
            timeZone.Id,
            campaign.Budget,
            campaign.AcquisitionSpend,
            campaign.Currency,
            codeCount,
            attributedCustomers,
            cac,
            campaign.Status == PromoCampaignStatus.Active && campaign.IsWindowOpen(),
            campaign.CreatedAt,
            campaign.UpdatedAt);
    }

    /// <summary>
    /// Maps a PromoStackingRule entity to PromoStackingRuleDto
    /// </summary>
    public static PromoStackingRuleDto ToDto(this PromoStackingRule rule)
    {
        return new PromoStackingRuleDto(
            rule.Id,
            rule.Name,
            rule.Description,
            rule.IsActive,
            rule.Priority,
            rule.MaxStackableCount,
            rule.AllowExclusiveStacking,
            rule.MaxTotalDiscountPercentage,
            rule.MaxTotalDiscountAmount,
            rule.ConflictStrategy
        );
    }

    /// <summary>
    /// Maps a ProductPricing entity to ProductPricingDto
    /// </summary>
    public static ProductPricingDto ToDto(this ProductPricing pricing)
    {
        var isSaleActive = pricing.SalePrice.HasValue
            && pricing.IsSaleActive();

        return new ProductPricingDto(
            pricing.Id,
            pricing.ProductId,
            pricing.Name,
            pricing.BasePrice,
            pricing.SalePrice,
            pricing.Currency,
            pricing.SaleStartDate,
            pricing.SaleEndDate,
            pricing.IsDefault,
            isSaleActive ? pricing.SalePrice!.Value : pricing.BasePrice,
            isSaleActive,
            pricing.GetCurrentActiveVersion()?.Id
        );
    }

    /// <summary>
    /// Maps a ProductSubscriptionPlan entity to ProductSubscriptionPlanDto (#1298 J3 Slice 2)
    /// </summary>
    public static ProductSubscriptionPlanDto ToDto(
        this ProductSubscriptionPlan plan,
        string? planFamily = null)
    {
        return new ProductSubscriptionPlanDto(
            plan.Id,
            plan.ProductId,
            plan.SubscriptionPlanId,
            plan.Name,
            plan.Description,
            plan.Price,
            plan.Currency,
            plan.BillingInterval,
            plan.IntervalCount,
            plan.TrialPeriodDays,
            plan.IsActive,
            plan.IsDefault,
            planFamily ?? $"product:{plan.ProductId:N}");
    }
}
