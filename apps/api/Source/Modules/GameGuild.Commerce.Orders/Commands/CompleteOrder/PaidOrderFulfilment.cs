using GameGuild.Commerce.Products;
using GameGuild.CQRS;

namespace GameGuild.Commerce.Orders;

/// <summary>
/// What the fulfilment of a paid order needs.
/// </summary>
internal sealed record PaidOrderFulfilmentDependencies(
    IOrderRepository OrderRepository,
    IEntitlementService EntitlementService,
    IApplicationDbContext DbContext,
    IOrderPaymentAuthority PaymentAuthority,
    IProductInventoryService? InventoryService);

/// <summary>
/// The fulfilment of a paid order: the lines are checked, Payments confirms the bound payment
/// settled, inventory is committed and an entitlement is granted per line, all in one
/// transaction. Shared by the buyer-facing completion and by the provider's own confirmation
/// (issue #1426); who may ask for it is each caller's business.
/// </summary>
internal static class PaidOrderFulfilment
{
    /// <summary>
    /// Why an order cannot be paid or fulfilled: it has no authoritative payable line-item
    /// snapshots, or one of its lines is a subscription, which needs its own authority.
    /// </summary>
    internal static Error? ValidatePayableLines(Order order)
    {
        if (order.Total <= 0 ||
            order.LineItems.Count == 0 ||
            order.LineItems.Any(lineItem =>
                lineItem.ProductPricingId == Guid.Empty ||
                lineItem.ProductPricingVersionId == Guid.Empty ||
                lineItem.PriceVersionSnapshot < 1 ||
                lineItem.UnitPriceSnapshot <= 0 ||
                lineItem.LineTotal <= 0 ||
                lineItem.CurrencySnapshot != order.Currency))
        {
            return Error.Validation(
                "Orders.InvalidPayableOrder",
                "The paid order does not contain authoritative payable line-item snapshots.");
        }

        if (order.LineItems.Any(lineItem => lineItem.IsSubscription))
        {
            return Error.Forbidden(
                "Orders.SubscriptionAuthorityRequired",
                "Subscription fulfillment requires an authoritative Subscriptions binding.");
        }

        return null;
    }

    /// <summary>
    /// Fulfils an order that is paid and bound to a payment. The order's status is read again
    /// under its lock, because the buyer's completion and the provider's confirmation can
    /// arrive together (issue #1426); Payments has the last word on whether it is settled.
    /// </summary>
    internal static async Task<Result<OrderOperationResult>> FulfilAsync(
        Order order,
        PaidOrderFulfilmentDependencies dependencies,
        CancellationToken cancellationToken)
    {
        var linesError = ValidatePayableLines(order);
        if (linesError is not null)
        {
            return Result.Failure<OrderOperationResult>(linesError);
        }

        var binding = new OrderPaymentBinding(
            order.Id,
            order.PaymentId!.Value,
            order.TenantId!.Value,
            order.Total,
            order.Currency);
        if (!await dependencies.PaymentAuthority.IsSettledAsync(binding, cancellationToken).ConfigureAwait(false))
        {
            return Result.Failure<OrderOperationResult>(
                Error.Forbidden(
                    "Orders.PaymentAuthorityRequired",
                    "Payments did not confirm an authoritative settlement binding for this order."));
        }

        await using var transaction = await dependencies.DbContext.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);

        try
        {
            // Whoever gets the order's lock second reloads the row and finds the order as the
            // first left it, so nothing is granted or committed twice.
            await OrderFulfilmentLock.AcquireAsync(dependencies.DbContext, order.Id, cancellationToken).ConfigureAwait(false);
            await OrderFulfilmentLock.ReloadAsync(dependencies.DbContext, order, cancellationToken).ConfigureAwait(false);

            if (order.Status is OrderStatus.Fulfilled or OrderStatus.Completed)
            {
                await transaction.RollbackAsync(cancellationToken).ConfigureAwait(false);
                return Result.Success(OrderOperationResult.FromOrder(order, wasDuplicate: true));
            }

            // The payment checked as settled must still be the one on the order.
            if (order.Status != OrderStatus.Paid || order.PaymentId.GetValueOrDefault() != binding.PaymentId)
            {
                await transaction.RollbackAsync(cancellationToken).ConfigureAwait(false);
                return Result.Failure<OrderOperationResult>(
                    Error.Forbidden(
                        "Orders.PaymentAuthorityRequired",
                        "Only an order already bound and marked paid by Payments can be completed."));
            }

            // Inventory decrement (issue #401): convert reservations into definitive stock
            // decrements inside the same transaction as entitlement fulfillment. Untracked
            // products (the digital-goods default) are skipped by the service.
            if (dependencies.InventoryService is not null)
            {
                var inventoryLines = order.LineItems
                    .Select(lineItem => (lineItem.ProductId, lineItem.Quantity))
                    .ToList();
                if (!await dependencies.InventoryService.TryCommitSaleAsync(inventoryLines, cancellationToken).ConfigureAwait(false))
                {
                    await transaction.RollbackAsync(cancellationToken).ConfigureAwait(false);
                    return Result.Failure<OrderOperationResult>(
                        Error.Conflict(
                            "Orders.OutOfStockAtFulfillment",
                            "Tracked inventory can no longer satisfy one or more order lines."));
                }
            }

            foreach (var lineItem in order.LineItems)
            {
                var acquisitionType = lineItem.IsSubscription
                    ? ProductAcquisitionType.Subscription
                    : ProductAcquisitionType.Purchase;

                var entitlementResult = await dependencies.EntitlementService.GrantEntitlementAsync(
                    order.UserId,
                    lineItem.ProductId,
                    acquisitionType,
                    lineItem.LineTotal,
                    lineItem.CurrencySnapshot,
                    expiresAt: null,
                    orderId: order.Id,
                    cancellationToken).ConfigureAwait(false);

                if (!entitlementResult.Success)
                {
                    await transaction.RollbackAsync(cancellationToken).ConfigureAwait(false);
                    return Result.Failure<OrderOperationResult>(
                        Error.Failure(
                            "Orders.FulfillmentFailed",
                            entitlementResult.ErrorMessage ?? "Entitlement fulfillment failed."));
                }

                if (entitlementResult.UserProduct != null)
                {
                    lineItem.AttachEntitlement(entitlementResult.UserProduct.Id);
                }
            }

            order.MarkAsFulfilled();

            await dependencies.OrderRepository.UpdateAsync(order, cancellationToken).ConfigureAwait(false);
            await dependencies.OrderRepository.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            await transaction.CommitAsync(cancellationToken).ConfigureAwait(false);

            return Result.Success(OrderOperationResult.FromOrder(order));
        }
        catch (Exception)
        {
            await transaction.RollbackAsync(cancellationToken).ConfigureAwait(false);
            throw;
        }
    }
}
