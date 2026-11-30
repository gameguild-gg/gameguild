# Order fulfilment from the Stripe webhook (issue #1426)

How a marketplace order paid with a card is fulfilled even when the buyer's browser never comes back, and what to do about orders that were left behind before this existed.

## What happens

1. `POST …v1/orders/{id}:payment-intent` creates the Stripe PaymentIntent and a local payment bound to it, carrying the order's identifier on both.
2. The buyer confirms the payment in the Payment Element. When the card needs a redirect for authentication, the buyer leaves for Stripe and comes back to the orders page, where nothing calls the capture or the completion.
3. Stripe sends `payment_intent.succeeded`. `StripePaymentLifecycleEventConsumer` (Commerce.Billing) marks the local payment `Succeeded`, then hands the order to `ProviderSettledOrderHandler` (Commerce.Orders) through `IProviderSettledOrderHandler`, a contract of the shared `GameGuild.Commerce` project.
4. That handler marks the order paid against the payment and fulfils it through `PaidOrderFulfilment`, the same core the buyer-facing completion uses: Payments must report the payment settled for exactly this order, tenant, amount and currency; inventory is committed and an entitlement is granted per line, in one transaction.
5. An order already fulfilled is left alone, so a redelivered event, or the buyer's browser completing the same order at the same moment, changes nothing. A storage failure propagates to the webhook inbox, which redelivers.

The handler runs whether the payment was just settled or already was. That is what makes the replay below possible.

## Why nothing is charged from the webhook

The provider's event is the confirmation that the money moved. The handler only records that fact on the order and grants what was bought. It never calls the payment processor.

## Orders left behind before this existed

An order could be left paid without fulfilment when the buyer's browser captured the payment and never asked for the completion.

To list them:

```sql
SELECT "Id", "TenantId", "UserId", "PaymentId"
FROM orders
WHERE "Status" = 8;
```

`8` is `OrderStatus.Paid`; a fulfilled order is `9`.

To replay one, resend its event: in the Stripe dashboard, find the delivery of the `payment_intent.succeeded` event for the order's PaymentIntent and resend it. It goes through the same signature verification and inbox as any other delivery, and the consumer completes the order. Stripe keeps events for a limited time (thirty days when this was written), so an older order cannot be replayed this way.

An order whose event can no longer be resent needs an in-process call to `IProviderSettledOrderHandler.SettleAsync` with the order and its payment identifiers. There is no staff endpoint for it on purpose: completion through the API is limited to the order's own buyer, and that boundary stays as it is.
