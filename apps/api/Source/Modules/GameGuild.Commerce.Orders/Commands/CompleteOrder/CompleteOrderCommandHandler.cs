using GameGuild.Commerce.Products;
using GameGuild.CQRS;
using GameGuild.Identity.Context.Actors;

namespace GameGuild.Commerce.Orders;

/// <summary>
/// Handler for completing an order with payment and entitlement granting
/// </summary>
public sealed class CompleteOrderCommandHandler(
    IOrderRepository orderRepository,
    IEntitlementService entitlementService,
    IApplicationDbContext dbContext,
    IOrderPaymentAuthority paymentAuthority,
    IActorContextAccessor actorContextAccessor,
    IOrderMarketplaceSettlementAuthority? marketplaceSettlementAuthority = null,
    IProductInventoryService? inventoryService = null)
    : ICommandHandler<CompleteOrderCommand, Result<OrderOperationResult>>
{
    public async Task<Result<OrderOperationResult>> Handle(
        CompleteOrderCommand request,
        CancellationToken cancellationToken)
    {
        var order = await orderRepository.GetWithLineItemsAsync(request.OrderId, cancellationToken).ConfigureAwait(false);
        if (order is null)
        {
            return Result.Failure<OrderOperationResult>(Error.NotFound("Orders.NotFound", $"Order {request.OrderId} not found"));
        }

        var authorizationError = OrderActorContext.Authorize(order, actorContextAccessor);
        if (authorizationError is not null)
            return Result.Failure<OrderOperationResult>(authorizationError);

        if (order.Status == OrderStatus.Fulfilled)
        {
            return Result.Success(OrderOperationResult.FromOrder(order, wasDuplicate: true));
        }

        if (request.MarketplaceSettlement is not null)
        {
            if (request.PaymentId.HasValue ||
                !string.IsNullOrWhiteSpace(request.PaymentProviderReference) ||
                !string.IsNullOrWhiteSpace(request.PaymentMethod))
                return Result.Failure<OrderOperationResult>(
                    Error.Validation(
                        "Orders.MixedSettlementAuthority",
                        "Fiat payment references cannot be combined with Economy Marketplace settlement."));
            if (order.Status is not (OrderStatus.Pending or OrderStatus.Processing) ||
                !order.TenantId.HasValue)
                return Result.Failure<OrderOperationResult>(
                    Error.Forbidden(
                        "Orders.EconomyMarketplaceIneligible",
                        "The order is not eligible for Economy Marketplace settlement."));
            // An Economy settlement grants a one-time purchase; refused here, before Economy is
            // asked, so the buyer gets the same answer as on the card rail (issue #1435).
            if (SubscriptionLineOrderGuard.HoldsSubscriptionLine(order))
            {
                return Result.Failure<OrderOperationResult>(SubscriptionLineOrderGuard.Refusal());
            }

            var settlement = request.MarketplaceSettlement;
            var authority = marketplaceSettlementAuthority ?? new DenyOrderMarketplaceSettlementAuthority();
            var decision = await authority.SettleAsync(
                new OrderMarketplaceSettlementRequest(
                    order.Id,
                    settlement.CurrencyChoice,
                    settlement.IdempotencyKey),
                cancellationToken).ConfigureAwait(false);
            if (!decision.IsAccepted || !decision.SettlementId.HasValue)
                return Result.Failure<OrderOperationResult>(
                    Error.Forbidden(
                        decision.ErrorCode ?? "Orders.EconomyMarketplaceRejected",
                        decision.ErrorDescription ?? "Economy Marketplace rejected the settlement."));

            return Result.Success(OrderOperationResult.FromMarketplaceSettlement(
                order,
                decision.SettlementId.Value,
                decision.IsDuplicate));
        }

        if (request.PaymentId.HasValue ||
            !string.IsNullOrWhiteSpace(request.PaymentProviderReference) ||
            !string.IsNullOrWhiteSpace(request.PaymentMethod) ||
            order.Status != OrderStatus.Paid ||
            !order.PaymentId.HasValue)
        {
            return Result.Failure<OrderOperationResult>(
                Error.Forbidden(
                    "Orders.PaymentAuthorityRequired",
                    "Only an order already bound and marked paid by Payments can be completed."));
        }

        return await PaidOrderFulfilment.FulfilAsync(
            order,
            new PaidOrderFulfilmentDependencies(
                orderRepository, entitlementService, dbContext, paymentAuthority, inventoryService),
            cancellationToken).ConfigureAwait(false);
    }
}
