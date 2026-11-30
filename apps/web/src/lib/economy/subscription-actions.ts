'use server';

import { type ApiError, GeneratedApi, type Result } from '@game-guild/client';
import { revalidatePath } from 'next/cache';
import { createSubscriptionClient } from './subscriptions';

// What became of an action, in a word the page translates. The server's own messages are
// English and generic (a refused transition arrives as "Domain Rule Violation"), so the page
// names the case from the status, and keeps the server's text only where it says something
// the page cannot know: why a payment retry was refused.
export type SubscriptionActionOutcome =
  | 'cancelled'
  | 'autoRenewChanged'
  | 'paused'
  | 'resumed'
  | 'paymentRetried'
  | 'signIn'
  | 'notFound'
  | 'notBuyer'
  | 'stateChanged'
  | 'rateLimited'
  | 'failed'
  | 'paymentFailed';

export interface SubscriptionActionResult {
  success: boolean;
  outcome: SubscriptionActionOutcome;
  detail: string | null;
}

type Change = 'cancelled' | 'autoRenewChanged' | 'paused' | 'resumed';

const SIGN_IN: SubscriptionActionResult = { success: false, outcome: 'signIn', detail: null };
const NOT_FOUND: SubscriptionActionResult = { success: false, outcome: 'notFound', detail: null };

// The buyer's own reason for cancelling; every other reason belongs to the system.
const BUYER_REQUESTED = 'UserRequested';

// A refusal read by its HTTP status: 401 signs in again, 403 is not the buyer, 404 is gone,
// 422 is a transition the subscription's state no longer allows, 429 waits. The rest failed.
function refusal(error: { status?: number; message?: string } | null, payment: boolean): SubscriptionActionResult {
  const status = error?.status;
  const outcome: SubscriptionActionOutcome =
    status === 401 ? 'signIn'
      : status === 403 ? 'notBuyer'
        : status === 404 ? 'notFound'
          : status === 422 ? 'stateChanged'
            : status === 429 ? 'rateLimited'
              : payment ? 'paymentFailed' : 'failed';
  return { success: false, outcome, detail: outcome === 'paymentFailed' ? error?.message ?? null : null };
}

// One call. The generated client answers an HTTP failure as a failed read but throws when a
// response does not match its schema; both come back as a refusal and neither escapes.
async function attempt<T>(send: () => Promise<Result<T, ApiError>>, payment: boolean): Promise<SubscriptionActionResult | null> {
  try {
    const result = await send();
    return result.ok ? null : refusal(result.error, payment);
  } catch (error) {
    return refusal(error instanceof Error ? error : null, payment);
  }
}

function refreshSubscriptions() {
  revalidatePath('/', 'layout');
}

async function change(
  done: Change,
  subscriptionId: string,
  send: (subscriptions: GeneratedApi.CommerceSubscriptionsModule) => Promise<Result<unknown, ApiError>>,
): Promise<SubscriptionActionResult> {
  if (!subscriptionId.trim()) return NOT_FOUND;
  const client = await createSubscriptionClient();
  if (!client) return SIGN_IN;
  const refused = await attempt(() => send(new GeneratedApi.CommerceSubscriptionsModule(client)), false);
  if (refused) return refused;
  refreshSubscriptions();
  return { success: true, outcome: done, detail: null };
}

// Cancelling ends the subscription at once: the status turns to Cancelled now, and the
// plan's features stop with it. The request sends no end date because a later one would
// only be stamped on the record, not honoured.
export async function cancelSubscriptionAction(subscriptionId: string): Promise<SubscriptionActionResult> {
  return change('cancelled', subscriptionId, (subscriptions) =>
    subscriptions.postSubscriptionsCancel(subscriptionId.trim(), { reason: BUYER_REQUESTED }));
}

export async function setSubscriptionAutoRenewAction(
  subscriptionId: string,
  autoRenew: boolean,
): Promise<SubscriptionActionResult> {
  return change('autoRenewChanged', subscriptionId, (subscriptions) =>
    subscriptions.postSubscriptionsAutoRenew(subscriptionId.trim(), { autoRenew }));
}

// Pausing suspends the subscription and turns automatic renewal off; nothing else moves.
export async function pauseSubscriptionAction(subscriptionId: string): Promise<SubscriptionActionResult> {
  return change('paused', subscriptionId, (subscriptions) => subscriptions.postSubscriptionsPause(subscriptionId.trim(), {}));
}

export async function resumeSubscriptionAction(subscriptionId: string): Promise<SubscriptionActionResult> {
  return change('resumed', subscriptionId, (subscriptions) => subscriptions.postSubscriptionsResume(subscriptionId.trim()));
}

// A retry charges the saved payment method again, there and then. The invoice says which
// ones can be retried; the server says why one cannot.
export async function retryInvoicePaymentAction(invoiceId: string): Promise<SubscriptionActionResult> {
  if (!invoiceId.trim()) return NOT_FOUND;
  const client = await createSubscriptionClient();
  if (!client) return SIGN_IN;
  const refused = await attempt(
    () => new GeneratedApi.CommerceBillingInvoicesModule(client).postBillingInvoicesRetry(invoiceId.trim()),
    true,
  );
  if (refused) return refused;
  refreshSubscriptions();
  return { success: true, outcome: 'paymentRetried', detail: null };
}
