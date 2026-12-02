using GameGuild.Commerce.Subscriptions;
using GameGuild.CQRS;
using Microsoft.Extensions.Logging;

namespace GameGuild.Commerce.Products;

/// <summary>
/// Handles creating or updating a marketplace <see cref="ProductSubscriptionPlan" /> tier and
/// synchronizing its backing <see cref="SubscriptionPlan" /> for authoritative composite checkout (#1298 J3 Slice 2).
/// </summary>
public sealed class UpsertProductSubscriptionPlanCommandHandler(
    IProductRepository productRepository,
    IProductSubscriptionPlanRepository productPlanRepository,
    ISubscriptionPlanRepository subscriptionPlanRepository,
    ILogger<UpsertProductSubscriptionPlanCommandHandler> logger,
    ISubscriptionPlanListCache? planListCache = null)
    : ICommandHandler<UpsertProductSubscriptionPlanCommand, ProductSubscriptionPlanDto>
{
    public async Task<ProductSubscriptionPlanDto> Handle(
        UpsertProductSubscriptionPlanCommand request,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);

        var product = await productRepository
            .GetByIdAsync(request.ProductId, cancellationToken, includePricing: false, isPublished: null)
            .ConfigureAwait(false)
            ?? throw new GameGuild.EntityNotFoundException("Product", request.ProductId);

        if (product.Type != ProductType.Subscription)
        {
            throw new ProductSubscriptionPlanException(
                $"Product {request.ProductId} has type {product.Type}; subscription tiers require ProductType.Subscription.");
        }

        var trimmedName = request.Name?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(trimmedName) || trimmedName.Length > 100)
        {
            throw new ProductSubscriptionPlanException("Subscription tier name is required and must be at most 100 characters.");
        }

        if (request.Price < 0m)
        {
            throw new ProductSubscriptionPlanException("Subscription tier price cannot be negative.");
        }

        if (request.IntervalCount != 1)
        {
            throw new ProductSubscriptionPlanException(
                "IntervalCount other than 1 is not currently supported by subscription billing.");
        }

        if (request.BillingInterval is not (BillingCycle.Monthly or BillingCycle.Quarterly or BillingCycle.SemiAnnually or BillingCycle.Annually))
        {
            throw new ProductSubscriptionPlanException(
                $"BillingInterval {request.BillingInterval} is not supported for marketplace subscription tiers. Supported intervals: Monthly, Quarterly, SemiAnnually, Annually.");
        }

        if (request.TrialPeriodDays is < 0)
        {
            throw new ProductSubscriptionPlanException("TrialPeriodDays cannot be negative.");
        }

        var currency = string.IsNullOrWhiteSpace(request.Currency)
            ? "USD"
            : request.Currency.Trim().ToUpperInvariant();
        if (currency.Length != 3)
        {
            throw new ProductSubscriptionPlanException("Currency must be a 3-letter ISO 4217 code.");
        }

        var priceInCents = (long)Math.Round(request.Price * 100m, MidpointRounding.AwayFromZero);
        var planFamily = SubscriptionPlan.NormalizePlanFamily(request.PlanFamily) ?? $"product:{product.Id:N}";
        var trialDays = Math.Max(0, request.TrialPeriodDays ?? 0);

        ProductSubscriptionPlan tier;
        var isNewTier = false;
        if (request.ProductSubscriptionPlanId.HasValue)
        {
            tier = await productPlanRepository
                .GetByIdAsync(request.ProductSubscriptionPlanId.Value, cancellationToken)
                .ConfigureAwait(false)
                ?? throw new GameGuild.EntityNotFoundException("ProductSubscriptionPlan", request.ProductSubscriptionPlanId.Value);

            if (tier.ProductId != product.Id)
            {
                throw new ProductSubscriptionPlanException(
                    $"Product subscription tier {tier.Id} does not belong to product {product.Id}.");
            }
        }
        else
        {
            isNewTier = true;
            tier = new ProductSubscriptionPlan
            {
                ProductId = product.Id,
                TenantId = product.TenantId
            };
        }

        var siblings = await productPlanRepository
            .GetByProductIdAsync(product.Id, includeInactive: true, cancellationToken)
            .ConfigureAwait(false);
        var effectiveDefault = request.IsDefault || (isNewTier && siblings.Count == 0);

        SubscriptionPlan backingPlan;
        var isNewBacking = false;
        if (tier.SubscriptionPlanId.HasValue)
        {
            backingPlan = await subscriptionPlanRepository
                .GetByIdAsync(tier.SubscriptionPlanId.Value, cancellationToken)
                .ConfigureAwait(false)
                ?? CreateBackingPlan(product, tier.Id, trimmedName, priceInCents, currency, request.Description);
            isNewBacking = backingPlan.Id != tier.SubscriptionPlanId.Value;
        }
        else
        {
            backingPlan = CreateBackingPlan(product, tier.Id, trimmedName, priceInCents, currency, request.Description);
            isNewBacking = true;
        }

        backingPlan.Name = BuildUniquePlanName(product.Name, trimmedName, tier.Id);
        backingPlan.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        backingPlan.Currency = currency;
        backingPlan.Type = priceInCents == 0 ? SubscriptionPlanType.Free : SubscriptionPlanType.Paid;
        backingPlan.TrialPeriodDays = trialDays;
        backingPlan.PlanFamily = planFamily;
        backingPlan.ProductId = product.Id;
        // Backing plans are purchasable ONLY when both the tier is active and the parent product is published.
        backingPlan.IsActive = request.IsActive && product.IsPublished && !product.IsDeleted;
        if (request.BillingInterval == BillingCycle.Annually)
        {
            backingPlan.AnnualPriceInCents = priceInCents;
            backingPlan.MonthlyPriceInCents = priceInCents;
        }
        else
        {
            backingPlan.MonthlyPriceInCents = priceInCents;
            backingPlan.AnnualPriceInCents = null;
        }

        if (isNewBacking)
        {
            await subscriptionPlanRepository.AddAsync(backingPlan, cancellationToken).ConfigureAwait(false);
        }
        else
        {
            await subscriptionPlanRepository.UpdateAsync(backingPlan, cancellationToken).ConfigureAwait(false);
        }

        // Persist an explicit interval price point for the active cadence and remove stale
        // interval overrides so changing cadences never leaves old prices purchasable.
        await subscriptionPlanRepository
            .UpsertIntervalPriceAsync(
                new SubscriptionPlanIntervalPrice(backingPlan.Id, request.BillingInterval, priceInCents),
                cancellationToken)
            .ConfigureAwait(false);
        await subscriptionPlanRepository
            .RemoveOtherIntervalPricesAsync(backingPlan.Id, request.BillingInterval, cancellationToken)
            .ConfigureAwait(false);

        if (effectiveDefault)
        {
            foreach (var sibling in siblings.Where(s => s.Id != tier.Id && s.IsDefault))
            {
                sibling.IsDefault = false;
                sibling.Touch();
                await productPlanRepository.UpdateAsync(sibling, cancellationToken).ConfigureAwait(false);
            }
        }

        tier.Name = trimmedName;
        tier.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        tier.Price = Math.Round(request.Price, 2, MidpointRounding.AwayFromZero);
        tier.Currency = currency;
        tier.BillingInterval = request.BillingInterval;
        tier.IntervalCount = request.IntervalCount;
        tier.TrialPeriodDays = trialDays > 0 ? trialDays : null;
        tier.IsActive = request.IsActive;
        tier.IsDefault = effectiveDefault;
        tier.SubscriptionPlanId = backingPlan.Id;
        tier.Touch();

        if (isNewTier)
        {
            await productPlanRepository.AddAsync(tier, cancellationToken).ConfigureAwait(false);
        }
        else
        {
            await productPlanRepository.UpdateAsync(tier, cancellationToken).ConfigureAwait(false);
        }

        await productPlanRepository.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        planListCache?.Invalidate();

        logger.LogInformation(
            "Upserted marketplace subscription tier {TierId} (backing plan {PlanId}, family {PlanFamily}) for product {ProductId} by actor {ActorId}",
            tier.Id,
            backingPlan.Id,
            planFamily,
            product.Id,
            request.ActorId);

        return tier.ToDto(planFamily);
    }

    private static SubscriptionPlan CreateBackingPlan(
        Product product,
        Guid tierId,
        string tierName,
        long priceInCents,
        string currency,
        string? description)
    {
        var slug = BuildUniqueSlug(product.Id, tierId);
        var name = BuildUniquePlanName(product.Name, tierName, tierId);
        return new SubscriptionPlan(name, slug, priceInCents, currency, description)
        {
            ProductId = product.Id,
            TenantId = product.TenantId
        };
    }

    private static string BuildUniqueSlug(Guid productId, Guid tierId)
    {
        var productToken = productId.ToString("N")[..12];
        var tierToken = tierId.ToString("N")[..12];
        return $"prod-{productToken}-{tierToken}";
    }

    private static string BuildUniquePlanName(string productName, string tierName, Guid tierId)
    {
        var suffix = $" [{tierId.ToString("N")[..8]}]";
        var baseName = $"{productName.Trim()} - {tierName.Trim()}";
        var maxPrefix = 100 - suffix.Length;
        if (baseName.Length > maxPrefix)
        {
            baseName = baseName[..maxPrefix].TrimEnd();
        }

        return baseName + suffix;
    }
}
