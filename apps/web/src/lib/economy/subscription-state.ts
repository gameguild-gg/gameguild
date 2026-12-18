// Pure reads of a subscription's state, with no server import: the client components that
// decide which actions to offer import this file, and so do the server queries.

// The reasons the payments module writes into a subscription's metadata when it suspends
// one (IPaymentDunningLifecycleService): the payment's retries ran out, or it was refunded.
export const PAYMENT_RETRY_EXHAUSTED = 'payment_retry_exhausted';
export const PAYMENT_REFUND_ISSUED = 'payment_refund_issued';
const PAYMENT_SUSPENSIONS = new Set([PAYMENT_RETRY_EXHAUSTED, PAYMENT_REFUND_ISSUED]);

/** The reason recorded when a subscription was suspended, or null when none was. */
export function subscriptionSuspensionReason(metadata?: string | null): string | null {
  if (!metadata) return null;
  try {
    const parsed: unknown = JSON.parse(metadata);
    if (parsed != null && typeof parsed === 'object' && 'suspensionReason' in parsed) {
      const reason = (parsed as { suspensionReason?: unknown }).suspensionReason;
      return typeof reason === 'string' ? reason : null;
    }
  } catch {
    // Metadata that is not JSON carries no reason.
  }
  return null;
}

/** True when the subscription was suspended over a failed or refunded payment, not by its buyer. */
export function isPaymentSuspension(reason: string | null): boolean {
  return reason !== null && PAYMENT_SUSPENSIONS.has(reason);
}
