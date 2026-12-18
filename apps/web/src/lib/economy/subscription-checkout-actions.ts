'use server';

import { auth } from '@/auth';
import {
  GeneratedApi,
  type CommerceSubscriptionsStartSubscriptionCheckoutResult,
} from '@game-guild/client';
import { revalidatePath } from 'next/cache';
import { createSubscriptionClient } from './subscriptions';

export type SubscriptionCheckoutOutcome =
  | 'started'
  | 'activated'
  | 'completed'
  | 'signIn'
  | 'familyConflict'
  | 'promoRejected'
  | 'customQuote'
  | 'notFound'
  | 'failed';

export interface StartSubscriptionCheckoutActionResult {
  success: boolean;
  outcome: SubscriptionCheckoutOutcome;
  detail: string | null;
  tenantId: string | null;
  checkout: CommerceSubscriptionsStartSubscriptionCheckoutResult | null;
}

export interface CompleteSubscriptionCheckoutActionResult {
  success: boolean;
  outcome: SubscriptionCheckoutOutcome;
  detail: string | null;
  subscriptionId: string | null;
}

function classifyStartFailure(status?: number, message?: string | null): SubscriptionCheckoutOutcome {
  if (status === 401 || status === 403) return 'signIn';
  if (status === 404) return 'notFound';
  if (status === 409) return 'familyConflict';
  if (status === 422) {
    return message && /custom quote/i.test(message) ? 'customQuote' : 'promoRejected';
  }
  return 'failed';
}

export async function startSubscriptionCheckoutAction(input: {
  planId: string;
  billingCycle: 'Monthly' | 'Quarterly' | 'SemiAnnually' | 'Annually';
  promoCode?: string;
  productId?: string;
}): Promise<StartSubscriptionCheckoutActionResult> {
  const planId = input.planId.trim();
  if (!planId) {
    return { success: false, outcome: 'notFound', detail: null, tenantId: null, checkout: null };
  }

  const session = await auth().catch(() => null);
  const client = await createSubscriptionClient();
  const tenantId = session && typeof session !== 'function' ? (session.tenantId ?? null) : null;
  if (!client || !tenantId) {
    return { success: false, outcome: 'signIn', detail: null, tenantId: null, checkout: null };
  }

  const promoCode = input.promoCode?.trim() || undefined;
  const productId = input.productId?.trim() || undefined;
  try {
    const subscriptionsApi = new GeneratedApi.CommerceSubscriptionsModule(client);
    const result = await subscriptionsApi.postSubscriptionsCheckout({
      planId,
      billingCycle: input.billingCycle,
      promoCode,
      productId,
    });
    if (!result.ok) {
      return {
        success: false,
        outcome: classifyStartFailure(result.error.status, result.error.message),
        detail: result.error.message ?? null,
        tenantId: null,
        checkout: null,
      };
    }

    if (!result.data.requiresPaymentMethod) {
      revalidatePath('/', 'layout');
    }

    return {
      success: true,
      outcome: result.data.requiresPaymentMethod ? 'started' : 'activated',
      detail: null,
      tenantId,
      checkout: result.data,
    };
  } catch (error) {
    return {
      success: false,
      outcome: 'failed',
      detail: error instanceof Error ? error.message : null,
      tenantId: null,
      checkout: null,
    };
  }
}

export async function completeSubscriptionCheckoutAction(input: {
  subscriptionId: string;
  paymentMethodId: string;
}): Promise<CompleteSubscriptionCheckoutActionResult> {
  // The tenant is the authenticated session's, never the client's word for it
  // (#1570): a client-supplied tenantId would let a caller complete checkout
  // against another tenant's subscription.
  const session = await auth().catch(() => null);
  const tenantId = session && typeof session !== 'function' ? (session.tenantId ?? null) : null;

  const client = await createSubscriptionClient();
  if (!client || !tenantId) {
    return { success: false, outcome: 'signIn', detail: null, subscriptionId: null };
  }

  try {
    const payments = new GeneratedApi.CommercePaymentsModule(client);
    const result = await payments.postPaymentsSubscriptionCheckoutsComplete({
      tenantId,
      subscriptionId: input.subscriptionId,
      paymentMethodId: input.paymentMethodId,
    });
    if (!result.ok) {
      return {
        success: false,
        outcome: classifyStartFailure(result.error.status, result.error.message),
        detail: result.error.message ?? null,
        subscriptionId: null,
      };
    }

    if (result.data.success === false) {
      return {
        success: false,
        outcome: 'failed',
        detail: result.data.failureReason ?? null,
        subscriptionId: null,
      };
    }

    revalidatePath('/', 'layout');
    return {
      success: true,
      outcome: 'completed',
      detail: null,
      subscriptionId: input.subscriptionId,
    };
  } catch (error) {
    return {
      success: false,
      outcome: 'failed',
      detail: error instanceof Error ? error.message : null,
      subscriptionId: null,
    };
  }
}
