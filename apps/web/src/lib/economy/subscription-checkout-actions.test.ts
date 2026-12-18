import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  createClient: vi.fn(),
  postCheckout: vi.fn(),
  postComplete: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock('@/auth', () => ({ auth: mocks.auth }));
vi.mock('./subscriptions', () => ({ createSubscriptionClient: mocks.createClient }));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('@game-guild/client', () => ({
  GeneratedApi: {
    CommerceSubscriptionsModule: class {
      postSubscriptionsCheckout = mocks.postCheckout;
    },
    CommercePaymentsModule: class {
      postPaymentsSubscriptionCheckoutsComplete = mocks.postComplete;
    },
  },
}));

import {
  completeSubscriptionCheckoutAction,
  startSubscriptionCheckoutAction,
} from './subscription-checkout-actions';

describe('subscription checkout actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.mockResolvedValue({ tenantId: 'tenant-1', user: { id: 'user-1' } });
    mocks.createClient.mockResolvedValue({});
  });

  it('starts a free-plan checkout and activates immediately', async () => {
    mocks.postCheckout.mockResolvedValue({
      ok: true,
      data: { subscriptionId: 'sub-free', requiresPaymentMethod: false, isTrial: false },
    });

    const result = await startSubscriptionCheckoutAction({
      planId: ' plan-free ',
      billingCycle: 'Monthly',
      promoCode: '  ',
    });

    expect(result).toEqual({
      success: true,
      outcome: 'activated',
      detail: null,
      tenantId: 'tenant-1',
      checkout: { subscriptionId: 'sub-free', requiresPaymentMethod: false, isTrial: false },
    });
    expect(mocks.postCheckout).toHaveBeenCalledWith({
      planId: 'plan-free',
      billingCycle: 'Monthly',
      promoCode: undefined,
      productId: undefined,
    });
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('starts a paid/trial checkout with promo code and productId and returns SetupIntent without revalidating yet', async () => {
    mocks.postCheckout.mockResolvedValue({
      ok: true,
      data: { subscriptionId: 'sub-paid', requiresPaymentMethod: true, isTrial: true, clientSecret: 'seti_secret' },
    });

    const result = await startSubscriptionCheckoutAction({
      planId: 'plan-pro',
      billingCycle: 'Annually',
      promoCode: ' LAUNCH20 ',
      productId: ' prod-1 ',
    });

    expect(result.success).toBe(true);
    expect(result.outcome).toBe('started');
    expect(mocks.postCheckout).toHaveBeenCalledWith({
      planId: 'plan-pro',
      billingCycle: 'Annually',
      promoCode: 'LAUNCH20',
      productId: 'prod-1',
    });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('handles blank planId, unauthenticated callers, refusal statuses, and thrown errors', async () => {
    await expect(startSubscriptionCheckoutAction({ planId: '   ', billingCycle: 'Monthly' }))
      .resolves.toMatchObject({ success: false, outcome: 'notFound' });

    mocks.auth.mockRejectedValueOnce(new Error('auth down'));
    await expect(startSubscriptionCheckoutAction({ planId: 'plan-1', billingCycle: 'Monthly' }))
      .resolves.toMatchObject({ success: false, outcome: 'signIn' });

    mocks.auth.mockResolvedValueOnce({ user: { id: 'u' } });
    await expect(startSubscriptionCheckoutAction({ planId: 'plan-1', billingCycle: 'Monthly' }))
      .resolves.toMatchObject({ success: false, outcome: 'signIn' });

    mocks.createClient.mockResolvedValueOnce(null);
    await expect(startSubscriptionCheckoutAction({ planId: 'plan-1', billingCycle: 'Monthly' }))
      .resolves.toMatchObject({ success: false, outcome: 'signIn' });

    const cases: Array<[number | undefined, string | undefined, string]> = [
      [401, undefined, 'signIn'],
      [403, undefined, 'signIn'],
      [404, 'gone', 'notFound'],
      [409, 'family conflict', 'familyConflict'],
      [422, 'Custom quote required', 'customQuote'],
      [422, 'Promo expired', 'promoRejected'],
      [500, 'server error', 'failed'],
    ];
    for (const [status, message, expectedOutcome] of cases) {
      mocks.postCheckout.mockResolvedValueOnce({ ok: false, error: { status, message } });
      await expect(startSubscriptionCheckoutAction({ planId: 'plan-1', billingCycle: 'Monthly' }))
        .resolves.toMatchObject({ success: false, outcome: expectedOutcome });
    }

    mocks.postCheckout.mockRejectedValueOnce(new Error('network boom'));
    await expect(startSubscriptionCheckoutAction({ planId: 'plan-1', billingCycle: 'Monthly' }))
      .resolves.toMatchObject({ success: false, outcome: 'failed', detail: 'network boom' });

    mocks.postCheckout.mockRejectedValueOnce('raw failure');
    await expect(startSubscriptionCheckoutAction({ planId: 'plan-1', billingCycle: 'Monthly' }))
      .resolves.toMatchObject({ success: false, outcome: 'failed', detail: null });
  });

  it('treats an unreadable session as signed out when completing checkout', async () => {
    mocks.auth.mockRejectedValueOnce(new Error('cookie decode failed'));

    await expect(completeSubscriptionCheckoutAction({
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    })).resolves.toMatchObject({ success: false, outcome: 'signIn' });
  });

  it('completes checkout after Stripe SetupIntent confirmation and handles refusals/errors', async () => {
    mocks.postComplete.mockResolvedValueOnce({ ok: true, data: { success: true } });
    await expect(completeSubscriptionCheckoutAction({
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    })).resolves.toEqual({
      success: true,
      outcome: 'completed',
      detail: null,
      subscriptionId: 'sub-1',
    });
    expect(mocks.postComplete).toHaveBeenCalledWith({
      tenantId: 'tenant-1',
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    });
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');

    mocks.auth.mockResolvedValueOnce(null);
    await expect(completeSubscriptionCheckoutAction({
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    })).resolves.toMatchObject({ success: false, outcome: 'signIn' });

    mocks.auth.mockResolvedValueOnce({ user: { id: 'u' } });
    await expect(completeSubscriptionCheckoutAction({
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    })).resolves.toMatchObject({ success: false, outcome: 'signIn' });

    mocks.createClient.mockResolvedValueOnce(null);
    await expect(completeSubscriptionCheckoutAction({
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    })).resolves.toMatchObject({ success: false, outcome: 'signIn' });

    mocks.postComplete.mockResolvedValueOnce({ ok: false, error: { status: 409, message: 'conflict' } });
    await expect(completeSubscriptionCheckoutAction({
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    })).resolves.toMatchObject({ success: false, outcome: 'familyConflict', detail: 'conflict' });

    mocks.postComplete.mockResolvedValueOnce({ ok: false, error: { status: 500 } });
    await expect(completeSubscriptionCheckoutAction({
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    })).resolves.toMatchObject({ success: false, outcome: 'failed', detail: null });

    mocks.postComplete.mockResolvedValueOnce({ ok: true, data: { success: false, failureReason: 'Card declined' } });
    await expect(completeSubscriptionCheckoutAction({
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    })).resolves.toMatchObject({ success: false, outcome: 'failed', detail: 'Card declined' });

    mocks.postComplete.mockResolvedValueOnce({ ok: true, data: { success: false } });
    await expect(completeSubscriptionCheckoutAction({
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    })).resolves.toMatchObject({ success: false, outcome: 'failed', detail: null });

    mocks.postComplete.mockRejectedValueOnce(new Error('timeout'));
    await expect(completeSubscriptionCheckoutAction({
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    })).resolves.toMatchObject({ success: false, outcome: 'failed', detail: 'timeout' });

    mocks.postComplete.mockRejectedValueOnce('unknown');
    await expect(completeSubscriptionCheckoutAction({
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    })).resolves.toMatchObject({ success: false, outcome: 'failed', detail: null });
  });
});
