namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     What the buyer-facing lifecycle actions accept, beyond what the state machine allows
///     (issue #1429). A suspension over a payment is lifted only by a successful recovery
///     payment (<see cref="GameGuild.Commerce.Payments.IPaymentDunningLifecycleService"/>), so
///     resume and reactivate refuse it; and an overdue subscription that could be suspended
///     would then resume as Active with nothing paid, so pause and suspend refuse it, and so
///     do resume and reactivate. The recovery path itself does not come through here.
/// </summary>
internal static class SubscriptionLifecycleGuard
{
    /// <summary>
    ///     For pause and suspend. An overdue subscription recovers only by paying. And the
    ///     payment recovery's reasons are its own: a buyer who recorded one would be read
    ///     back as suspended over a payment, and refused a resume.
    /// </summary>
    internal static void EnsureCanBeSuspended(Subscription subscription, string? reason)
    {
        if (subscription.Status == SubscriptionStatus.PastDue)
        {
            throw new SubscriptionPaymentOverdueException(subscription.Id);
        }

        if (reason is GameGuild.Commerce.Payments.PaymentDunningReasons.RetryExhausted
            or GameGuild.Commerce.Payments.PaymentDunningReasons.RefundIssued)
        {
            throw new ArgumentException("The reason is reserved for the payment recovery lifecycle.", nameof(reason));
        }
    }

    /// <summary>
    ///     For resume and reactivate: only a subscription that is suspended, and not one
    ///     suspended over a payment.
    /// </summary>
    internal static void EnsureResumable(Subscription subscription)
    {
        if (subscription.Status == SubscriptionStatus.PastDue)
        {
            throw new SubscriptionPaymentOverdueException(subscription.Id);
        }

        if (subscription.Status == SubscriptionStatus.Suspended)
        {
            if (IsSuspendedForPayment(subscription))
            {
                throw new SubscriptionSuspendedForPaymentException(subscription.Id);
            }

            return;
        }

        if (subscription.Status == SubscriptionStatus.Cancelled)
        {
            throw new SubscriptionCancelledException(subscription.Id);
        }

        // Anything else is refused here rather than left to Reactivate(): the state machine
        // would let a trialing or a pending subscription through, and neither was ever suspended.
        throw new InvalidStateTransitionException(nameof(Subscription), subscription.Status.ToString(), nameof(SubscriptionStatus.Active));
    }

    private static bool IsSuspendedForPayment(Subscription subscription) =>
        subscription.SuspensionReason is GameGuild.Commerce.Payments.PaymentDunningReasons.RetryExhausted
            or GameGuild.Commerce.Payments.PaymentDunningReasons.RefundIssued;
}
