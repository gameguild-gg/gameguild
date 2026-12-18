import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  getSubscriptions: vi.fn(),
  getPlans: vi.fn(),
}));

vi.mock('./subscriptions', () => ({
  createSubscriptionClient: mocks.createClient,
  getEconomySubscriptionsData: mocks.getSubscriptions,
  SIGN_IN_REQUIRED: 'Sign in to see your subscriptions.',
}));
vi.mock('@game-guild/client', () => ({
  GeneratedApi: {
    CommerceSubscriptionsPlansModule: class {
      getSubscriptionPlansForGetSubscriptionPlans = mocks.getPlans;
    },
  },
}));

import { getSubscriptionPlansCheckoutData } from './subscription-plans';

describe('getSubscriptionPlansCheckoutData', () => {
  const originalKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = 'pk_test_123';
    mocks.createClient.mockResolvedValue({});
    mocks.getSubscriptions.mockResolvedValue({ issue: null, subscriptions: [] });
  });

  afterEach(() => {
    if (originalKey === undefined) delete process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    else process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = originalKey;
  });

  it('returns sign-in required when unauthenticated', async () => {
    delete process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    mocks.createClient.mockResolvedValueOnce(null);

    await expect(getSubscriptionPlansCheckoutData()).resolves.toEqual({
      issue: 'Sign in to see your subscriptions.',
      plans: [],
      stripePublishableKey: null,
    });
  });

  it('marks plans in an active subscription family as blocked and normalizes pricing/types', async () => {
    mocks.getSubscriptions.mockResolvedValueOnce({
      issue: null,
      subscriptions: [
        { id: 'sub-1', planId: 'plan-basic', status: 'Active' },
        { id: 'sub-2', planId: 'plan-orphan', status: 'Trialing' },
        { id: 'sub-3', planId: 'plan-old', status: 'Cancelled' },
      ],
    });
    mocks.getPlans.mockResolvedValueOnce({
      ok: true,
      data: [
        { id: 'plan-basic', name: 'Basic', description: 'Starter', currency: 'USD', monthlyPriceInCents: 1000, annualPriceInCents: 10000, trialPeriodDays: 7, planFamily: 'Core', type: 'Paid', isActive: true },
        { id: 'plan-pro', name: 'Pro', monthlyPriceInCents: 2900, annualPriceInCents: null, planFamily: ' core ', type: 1, isActive: true },
        { id: 'plan-free', monthlyPriceInCents: 0, type: 'Free', isActive: true },
        { id: 'plan-ent', name: 'Enterprise', monthlyPriceInCents: -1, type: 'Enterprise', isActive: true },
        { id: 'plan-ent-priced', name: 'Enterprise Priced', monthlyPriceInCents: 50000, type: 'Enterprise', isActive: true },
        { id: 'plan-off', name: 'Inactive', monthlyPriceInCents: 500, isActive: false },
      ],
    });

    const data = await getSubscriptionPlansCheckoutData();

    expect(data.stripePublishableKey).toBe('pk_test_123');
    expect(data.plans).toHaveLength(5);
    expect(data.plans.find((p) => p.id === 'plan-basic')).toMatchObject({
      monthlyPrice: 10,
      annualPrice: 100,
      trialPeriodDays: 7,
      planFamily: 'Core',
      blockedByActiveFamily: true,
    });
    expect(data.plans.find((p) => p.id === 'plan-pro')).toMatchObject({
      monthlyPrice: 29,
      annualPrice: 348,
      blockedByActiveFamily: true,
    });
    expect(data.plans.find((p) => p.id === 'plan-free')).toMatchObject({
      name: 'plan-free',
      currency: 'USD',
      isFree: true,
      blockedByActiveFamily: false,
    });
    expect(data.plans.find((p) => p.id === 'plan-ent')).toMatchObject({
      isCustomQuote: true,
      isFree: false,
      monthlyPrice: 0,
      annualPrice: null,
    });
    expect(data.plans.find((p) => p.id === 'plan-ent-priced')).toMatchObject({
      isCustomQuote: false,
      isFree: false,
      monthlyPrice: 500,
      annualPrice: 6000,
    });
  });

  it('supports paged items wrapper, empty non-object payloads, and read failures', async () => {
    mocks.getPlans.mockResolvedValueOnce({
      ok: true,
      data: { items: [{ id: 'plan-a', name: 'A', monthlyPriceInCents: 500 }, { id: 'plan-b' }] },
    });
    expect((await getSubscriptionPlansCheckoutData()).plans).toHaveLength(2);

    mocks.getPlans.mockResolvedValueOnce({ ok: true, data: null });
    expect((await getSubscriptionPlansCheckoutData()).plans).toEqual([]);

    mocks.getPlans.mockResolvedValueOnce({ ok: false, error: { message: 'db down' } });
    expect((await getSubscriptionPlansCheckoutData()).issue).toBe('Plans: db down');

    mocks.getPlans.mockResolvedValueOnce({ ok: false, error: {} });
    expect((await getSubscriptionPlansCheckoutData()).issue).toBe('Plans: unavailable');

    mocks.getPlans.mockRejectedValueOnce(new Error('network fail'));
    expect((await getSubscriptionPlansCheckoutData()).issue).toBe('Plans: network fail');

    mocks.getPlans.mockRejectedValueOnce('unknown');
    expect((await getSubscriptionPlansCheckoutData()).issue).toBe('Plans: unavailable');
  });
});
