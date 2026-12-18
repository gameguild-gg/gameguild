using GameGuild.Commerce.Products;

namespace GameGuild.Commerce.Orders;

/// <summary>
///     Orders' side of a payment the provider confirmed as succeeded (issue #1426). The order
///     bound to that payment is marked paid, as a capture would have marked it, and then
///     fulfilled under the guard every completion goes through: Payments must report the payment
///     settled for exactly this order, tenant, amount and currency. No charge is made here. An
///     order already fulfilled is left alone, so a redelivered event, or a buyer's browser
///     completing the same order at the same moment, changes nothing. Infrastructure failures
///     propagate, so the webhook inbox redelivers instead of leaving the order paid without what
///     was bought.
/// </summary>
public sealed class ProviderSettledOrderHandler : IProviderSettledOrderHandler
{
    private readonly IOrderRepository orderRepository;
    private readonly IEntitlementService entitlementService;
    private readonly IApplicationDbContext dbContext;
    private readonly IOrderPaymentAuthority paymentAuthority;
    private readonly IProductInventoryService? inventoryService;

    public ProviderSettledOrderHandler(
        IOrderRepository orderRepository,
        IEntitlementService entitlementService,
        IApplicationDbContext dbContext,
        IOrderPaymentAuthority paymentAuthority)
        : this(orderRepository, entitlementService, dbContext, paymentAuthority, inventoryService: null)
    {
    }

    public ProviderSettledOrderHandler(
        IOrderRepository orderRepository,
        IEntitlementService entitlementService,
        IApplicationDbContext dbContext,
        IOrderPaymentAuthority paymentAuthority,
        IProductInventoryService? inventoryService)
    {
        this.orderRepository = orderRepository;
        this.entitlementService = entitlementService;
        this.dbContext = dbContext;
        this.paymentAuthority = paymentAuthority;
        this.inventoryService = inventoryService;
    }

    /// <inheritdoc />
    public async Task<ProviderSettledOrderOutcome> SettleAsync(
        ProviderSettledOrderPayment payment,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(payment);

        var order = await orderRepository.GetWithLineItemsAsync(payment.OrderId, cancellationToken).ConfigureAwait(false);
        if (order is null)
        {
            return ProviderSettledOrderOutcome.OrderNotFound;
        }

        if (order.TenantId != payment.TenantId)
        {
            return ProviderSettledOrderOutcome.TenantMismatch;
        }

        // Completed is the legacy spelling of fulfilled.
        if (order.Status is OrderStatus.Fulfilled or OrderStatus.Completed)
        {
            return ProviderSettledOrderOutcome.AlreadyFulfilled;
        }

        if (order.PaymentId.HasValue && order.PaymentId.Value != payment.PaymentId)
        {
            return ProviderSettledOrderOutcome.BoundToAnotherPayment;
        }

        if (order.Status != OrderStatus.Paid)
        {
            // The provider confirmed the intent, so nothing is charged here: the order is only
            // marked paid against the payment the confirmation belongs to.
            if (order.Status is not (OrderStatus.Pending or OrderStatus.Processing) ||
                PaidOrderFulfilment.ValidatePayableLines(order) is not null)
            {
                return ProviderSettledOrderOutcome.NotEligible;
            }

            order.MarkAsPaidPendingFulfillment(payment.PaymentId, payment.ExternalPaymentId);
            await orderRepository.UpdateAsync(order, cancellationToken).ConfigureAwait(false);
            await orderRepository.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }

        var dependencies = new PaidOrderFulfilmentDependencies(
            orderRepository, entitlementService, dbContext, paymentAuthority, inventoryService);
        var result = await PaidOrderFulfilment.FulfilAsync(order, dependencies, cancellationToken).ConfigureAwait(false);
        if (result.IsSuccess)
        {
            // A duplicate means someone else fulfilled it first: the buyer's browser, or an
            // earlier delivery of this same event.
            return result.Value.WasDuplicate
                ? ProviderSettledOrderOutcome.AlreadyFulfilled
                : ProviderSettledOrderOutcome.Fulfilled;
        }

        return result.Error.Code switch
        {
            "Orders.PaymentAuthorityRequired" => ProviderSettledOrderOutcome.PaymentNotSettled,
            "Orders.InvalidPayableOrder" or "Orders.SubscriptionAuthorityRequired" => ProviderSettledOrderOutcome.NotEligible,
            _ => ProviderSettledOrderOutcome.FulfilmentRefused,
        };
    }
}
