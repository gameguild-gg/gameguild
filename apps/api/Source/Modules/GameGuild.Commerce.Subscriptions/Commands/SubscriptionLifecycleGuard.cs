namespace GameGuild.Commerce.Subscriptions;

/// <summary>
///     What the buyer-facing lifecycle actions accept, beyond what the state machine allows
///     (issue #1429). A suspension over a payment is lifted only by a successful recovery
///     payment (<see cref="GameGuild.Commerce.Payments.IPaymentDunningLifecycleService"/>), so
///     resume and reactivate refuse it. And an overdue subscription that could be suspended
///     would then resume as Active with nothing paid, so pause and suspend refuse it, and so
///     do resume and reactivate. The recovery path itself does not come through here.
/// </summary>
internal static class SubscriptionLifecycleGuard
{
    /// <summary>For pause and suspend: an overdue subscription recovers only by paying.</summary>
    internal static void EnsureNotOverdue(Subscription subscription)
    {
        if (subscription.Status == SubscriptionStatus.PastDue)
        {
            throw new SubscriptionPaymentOverdueException(subscription.Id);
        }
    }

    /// <summary>
    ///     For resume and reactivate: only a subscription that is suspended, and not one
    ///     suspended over a payment.
    /// </summary>
    internal static void EnsureResumable(Subscription subscription)
    {
        EnsureNotOverdue(subscription);
        if (subscription.Status == SubscriptionStatus.Suspended)
        {
            if (IsSuspendedForPayment(subscription))
            {
                throw new SubscriptionSuspendedForPaymentException(subscription.Id);
            }

            return;
        }

        // Every other state is refused here rather than left to Reactivate(): the state machine
        // would let a trialing or a pending subscription through, and neither was ever suspended.
        throw new InvalidStateTransitionException(nameof(Subscription), subscription.Status.ToString(), nameof(SubscriptionStatus.Active));
    }

    private static bool IsSuspendedForPayment(Subscription subscription) =>
        subscription.SuspensionReason is GameGuild.Commerce.Payments.PaymentDunningReasons.RetryExhausted
            or GameGuild.Commerce.Payments.PaymentDunningReasons.RefundIssued;
}
