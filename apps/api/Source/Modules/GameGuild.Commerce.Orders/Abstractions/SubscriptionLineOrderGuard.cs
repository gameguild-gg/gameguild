using GameGuild.CQRS;

namespace GameGuild.Commerce.Orders;

/// <summary>
///     The one answer to an order line of a subscription product. No rail may take money for
///     such a line until the authoritative subscription checkout exists: capture, completion
///     and the provider's settlement already refuse it, and the two entry points refuse it
///     as well, before anything is prepared or moved. Otherwise a buyer could pay for it and
///     receive nothing (issue #1435).
/// </summary>
internal static class SubscriptionLineOrderGuard
{
    public const string ErrorCode = "Orders.SubscriptionAuthorityRequired";

    public const string Description = "Subscription products require the authoritative subscription checkout.";

    public static bool HoldsSubscriptionLine(Order order) => order.LineItems.Any(lineItem => lineItem.IsSubscription);

    public static Error Refusal() => Error.Forbidden(ErrorCode, Description);
}
