using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace GameGuild.Commerce.Orders;

/// <summary>
/// Orders module registration
/// </summary>
public static class OrdersModule
{
    /// <summary>
    /// Configure services for the Orders module
    /// </summary>
    public static IServiceCollection AddOrdersModule(this IServiceCollection services)
    {
        // Register repositories
        services.AddScoped<IOrderRepository, OrderRepository>();
        services.AddScoped<IProviderSettledOrderHandler, ProviderSettledOrderHandler>();
        services.TryAddScoped<IOrderPaymentAuthority, DenyOrderPaymentAuthority>();
        services.TryAddScoped<IOrderPaymentProcessor, DenyOrderPaymentProcessor>();
        services.TryAddScoped<IOrderPaymentIntentPreparer, DenyOrderPaymentIntentPreparer>();
        services.TryAddScoped<IOrderPaymentRefunder, DenyOrderPaymentRefunder>();
        services.TryAddScoped<IOrderMarketplaceSettlementAuthority, DenyOrderMarketplaceSettlementAuthority>();

        // IOrderService removed — all operations now use CQRS commands/queries dispatched via ISender.
        // CQRS handlers are automatically registered by assembly scanning in ApplicationLayerExtensions

        return services;
    }

    /// <summary>
    /// Configure EF Core model for the Orders module
    /// </summary>
    public static void ConfigureOrdersModel(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Order>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.UserId);
            entity.HasIndex(e => e.Status);
            entity.HasIndex(e => e.IdempotencyKey).IsUnique();
            entity.HasIndex(e => e.CreatedAt);
            entity.HasIndex(e => e.TenantId);
            entity.Property(e => e.IdempotencyKey).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Subtotal).HasPrecision(10, 2);
            entity.Property(e => e.DiscountTotal).HasPrecision(10, 2);
            entity.Property(e => e.TaxAmount).HasPrecision(10, 2);
            entity.Property(e => e.Total).HasPrecision(10, 2);
            entity.Property(e => e.RefundAmount).HasPrecision(10, 2);
            entity.Property(e => e.Currency).HasMaxLength(3).HasDefaultValue("USD");
            entity.Property(e => e.PaymentProviderReference).HasMaxLength(200);
            entity.Property(e => e.PaymentMethod).HasMaxLength(50);
            entity.Property(e => e.IpAddress).HasMaxLength(45);
            entity.Property(e => e.UserAgent).HasMaxLength(500);
            entity.Property(e => e.RefundReason).HasMaxLength(500);
            entity.Property(e => e.Metadata).HasColumnType("jsonb");

            entity.HasMany(e => e.LineItems)
                .WithOne(li => li.Order)
                .HasForeignKey(li => li.OrderId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<OrderLineItem>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.OrderId);
            entity.HasIndex(e => e.ProductId);
            entity.Property(e => e.ProductNameSnapshot).IsRequired().HasMaxLength(200);
            entity.Property(e => e.UnitPriceSnapshot).HasPrecision(10, 2);
            entity.Property(e => e.BasePriceSnapshot).HasPrecision(10, 2);
            entity.Property(e => e.SalePriceSnapshot).HasPrecision(10, 2);
            entity.Property(e => e.CurrencySnapshot).IsRequired().HasMaxLength(3);
            entity.Property(e => e.DiscountAmount).HasPrecision(10, 2);
            entity.Property(e => e.LineTotal).HasPrecision(10, 2);
            entity.Property(e => e.PromoCodesApplied).HasMaxLength(500);
            entity.Property(e => e.ProductPricingId).IsRequired();
            entity.Property(e => e.ProductPricingVersionId).IsRequired();
            entity.Property(e => e.PriceVersionSnapshot).IsRequired();
            entity.Property(e => e.PricingTierNameSnapshot).HasMaxLength(100);
            entity.Property(e => e.BillingIntervalSnapshot).HasMaxLength(20);

            entity.HasOne(e => e.Product)
                .WithMany()
                .HasForeignKey(e => e.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.UserProduct)
                .WithMany()
                .HasForeignKey(e => e.UserProductId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<MarketplaceCart>(entity =>
        {
            entity.HasKey(cart => cart.Id);
            entity.Property(cart => cart.TenantId).IsRequired();
            entity.Property(cart => cart.Version).IsConcurrencyToken();
            entity.HasIndex(cart => new { cart.TenantId, cart.UserId, cart.State })
                .HasFilter("\"State\" = 0 AND \"DeletedAt\" IS NULL")
                .IsUnique();
            entity.HasMany(cart => cart.Items)
                .WithOne(item => item.Cart)
                .HasForeignKey(item => item.CartId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<MarketplaceCartItem>(entity =>
        {
            entity.HasKey(item => item.Id);
            entity.Property(item => item.TenantId).IsRequired();
            entity.Property(item => item.IdempotencyKey).HasMaxLength(100).IsRequired();
            entity.HasIndex(item => new { item.CartId, item.ProductPricingVersionId }).IsUnique();
            entity.HasIndex(item => new { item.CartId, item.IdempotencyKey }).IsUnique();
        });

        // OrderAuditLog configuration - immutable audit trail for order state transitions
        modelBuilder.Entity<OrderAuditLog>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.OrderId);
            entity.HasIndex(e => e.TenantId);
            entity.HasIndex(e => e.OccurredAt);
            entity.HasIndex(e => e.NewStatus);

            entity.Property(e => e.OrderId).IsRequired();
            entity.Property(e => e.PreviousStatus).IsRequired();
            entity.Property(e => e.NewStatus).IsRequired();
            entity.Property(e => e.OccurredAt).IsRequired();
            entity.Property(e => e.Reason).HasMaxLength(1000);
            entity.Property(e => e.ExternalPaymentId).HasMaxLength(200);
            entity.Property(e => e.InitiatedBy).HasMaxLength(100);
            entity.Property(e => e.IpAddress).HasMaxLength(45);
            entity.Property(e => e.AdditionalContext).HasColumnType("jsonb");

            entity.HasOne(e => e.Order)
                .WithMany()
                .HasForeignKey(e => e.OrderId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
