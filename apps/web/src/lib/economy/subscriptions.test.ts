import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  createServerClient: vi.fn((config: unknown) => config),
  getToken: vi.fn(async () => 'access-token'),
  billingSubscriptions: vi.fn(),
  billingSubscription: vi.fn(),
  invoices: vi.fn(),
  history: vi.fn(),
  usage: vi.fn(),
}));

vi.mock('@/auth', () => ({ auth: mocks.auth, getToken: mocks.getToken }));
vi.mock('react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react')>()),
  cache: <T extends (...args: never[]) => unknown>(fn: T) => fn,
}));
vi.mock('@game-guild/client', () => ({
  createServerClient: mocks.createServerClient,
  GeneratedApi: {
    CommerceSubscriptionsBillingSubscriptionsModule: class {
      getBillingSubscriptions = mocks.billingSubscriptions;
      getBillingSubscriptionById = mocks.billingSubscription;
    },
    CommerceSubscriptionsModule: class {
      getSubscriptionsInvoices = mocks.invoices;
      getSubscriptionsBillingHistory = mocks.history;
      getSubscriptionsUsage = mocks.usage;
    },
  },
}));

import { getEconomySubscriptionDetailData, getEconomySubscriptionsData, SIGN_IN_REQUIRED } from './subscriptions';

const ok = (data: unknown) => ({ ok: true, data });
const fail = (message?: string | null) => ({ ok: false, error: { message } });

const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

describe('Subscription server queries', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.mockResolvedValue({ user: { id: 'actor' }, tenantId: 'tenant' });
    mocks.getToken.mockResolvedValue('access-token');
  });

  it("lists the caller's subscriptions with the plan name and the expiring flag", async () => {
    mocks.billingSubscriptions.mockResolvedValue(
      ok({
        items: [
          {
            id: 'sub-1', planId: 'plan-1', plan: { name: 'Studio Monthly' }, status: 'Active',
            amount: { amount: 12, currency: 'USD' }, billingCycle: 'Monthly',
            nextBillingDate: '2026-12-01T00:00:00Z', autoRenew: true, endDate: daysFromNow(10),
          },
          { id: 'sub-2', planId: 'plan-2', status: 'Active', endDate: null },
          { planId: 'no-id' },
        ],
      }),
    );

    const data = await getEconomySubscriptionsData();

    expect(data.issue).toBeNull();
    expect(data.subscriptions).toHaveLength(2);
    expect(data.subscriptions[0]).toMatchObject({
      id: 'sub-1', planName: 'Studio Monthly', status: 'Active', amount: 12, currency: 'USD',
      billingCycle: 'Monthly', autoRenew: true, isExpiring: true,
    });
    expect(data.subscriptions[1]).toMatchObject({ id: 'sub-2', planName: 'plan-2', isExpiring: false });
    expect(mocks.billingSubscriptions).toHaveBeenCalledWith({ page: 1, pageSize: 50 });
  });

  it('does not call a subscription expiring when its end date has passed or lies far ahead', async () => {
    mocks.billingSubscriptions.mockResolvedValue(
      ok({
        items: [
          { id: 'ended', planId: 'p', status: 'Active', endDate: daysFromNow(-1) },
          { id: 'far', planId: 'p', status: 'Active', endDate: daysFromNow(200) },
          { id: 'cancelled', planId: 'p', status: 'Cancelled', endDate: daysFromNow(5) },
        ],
      }),
    );

    const data = await getEconomySubscriptionsData();

    expect(data.subscriptions.map((row) => row.isExpiring)).toEqual([false, false, false]);
  });

  it('binds the client to the access token, the tenant and the API URL', async () => {
    mocks.billingSubscriptions.mockResolvedValue(ok({ items: [] }));
    process.env.API_URL = 'https://api.example.test';

    await getEconomySubscriptionsData();

    const config = mocks.createServerClient.mock.calls[0][0] as {
      baseUrl: string; auth: { getAccessToken: () => Promise<string> }; tenant: { getTenantId: () => Promise<string | null> };
    };
    expect(config.baseUrl).toBe('https://api.example.test');
    await expect(config.auth.getAccessToken()).resolves.toBe('access-token');
    await expect(config.tenant.getTenantId()).resolves.toBe('tenant');
    delete process.env.API_URL;
  });

  it('reports a failed list instead of showing it as empty', async () => {
    mocks.billingSubscriptions.mockResolvedValue(fail('billing unavailable'));

    const data = await getEconomySubscriptionsData();

    expect(data).toEqual({ subscriptions: [], issue: 'Subscriptions: billing unavailable' });
  });

  it('turns a response the client rejects into an issue', async () => {
    mocks.billingSubscriptions.mockRejectedValue(new Error('Invalid response'));

    const data = await getEconomySubscriptionsData();

    expect(data.issue).toBe('Subscriptions: Invalid response');
  });

  it('reads nothing else when the by-id read does not answer for the caller', async () => {
    mocks.billingSubscription.mockResolvedValue(fail('Not found'));

    const data = await getEconomySubscriptionDetailData('sub-1');

    expect(data.subscription).toBeNull();
    expect(mocks.invoices).not.toHaveBeenCalled();
    expect(mocks.history).not.toHaveBeenCalled();
    expect(mocks.usage).not.toHaveBeenCalled();
  });

  it('loads the invoices, the billing history and the usage around the subscription, naming what failed', async () => {
    const subscription = { id: 'sub-1', planId: 'plan-1', status: 'PastDue' };
    mocks.billingSubscription.mockResolvedValue(ok(subscription));
    mocks.invoices.mockResolvedValue(fail('invoices down'));
    mocks.history.mockResolvedValue(ok([{ id: 'entry-1', amount: 12 }]));
    mocks.usage.mockResolvedValue(ok({ subscriptionId: 'sub-1', usersCount: 2 }));

    const data = await getEconomySubscriptionDetailData(' sub-1 ');

    expect(data.subscription).toBe(subscription);
    expect(data.invoices).toEqual([]);
    expect(data.history).toEqual([{ id: 'entry-1', amount: 12 }]);
    expect(data.usage).toEqual({ subscriptionId: 'sub-1', usersCount: 2 });
    expect(data.issue).toBe('Invoices: invoices down');
    expect(mocks.invoices).toHaveBeenCalledWith('sub-1', { page: 1, pageSize: 50 });
    expect(mocks.history).toHaveBeenCalledWith('sub-1');
    expect(mocks.usage).toHaveBeenCalledWith('sub-1');
  });

  it('skips every read for a blank identifier', async () => {
    const data = await getEconomySubscriptionDetailData('   ');

    expect(data).toEqual({ subscription: null, invoices: [], history: [], usage: null, issue: null });
    expect(mocks.billingSubscription).not.toHaveBeenCalled();
  });

  it('follows the pages until the list ends', async () => {
    mocks.billingSubscriptions.mockImplementation(async (query: { page: number }) =>
      ok({ items: [{ id: `sub-${query.page}`, planId: 'plan' }], hasNextPage: query.page === 1 }));

    const data = await getEconomySubscriptionsData();

    expect(data.issue).toBeNull();
    expect(data.subscriptions.map((row) => row.id)).toEqual(['sub-1', 'sub-2']);
    expect(mocks.billingSubscriptions).toHaveBeenCalledTimes(2);
    expect(mocks.billingSubscriptions).toHaveBeenLastCalledWith({ page: 2, pageSize: 50 });
  });

  it('says when the page ceiling cuts the list', async () => {
    mocks.billingSubscriptions.mockImplementation(async (query: { page: number }) =>
      ok({ items: [{ id: `sub-${query.page}`, planId: 'plan' }], hasNextPage: true }));

    const data = await getEconomySubscriptionsData();

    expect(mocks.billingSubscriptions).toHaveBeenCalledTimes(10);
    expect(data.subscriptions).toHaveLength(10);
    expect(data.issue).toBe('Subscriptions: showing the first 10');
  });

  it('keeps what was read when a later page fails, and names the failure', async () => {
    mocks.billingSubscription.mockResolvedValue(ok({ id: 'sub-1', planId: 'plan-1' }));
    mocks.history.mockResolvedValue(ok([]));
    mocks.usage.mockResolvedValue(ok({}));
    mocks.invoices.mockImplementation(async (_id: string, query: { page: number }) =>
      query.page === 1 ? ok({ items: [{ id: 'inv-1' }], hasNextPage: true }) : fail('page two down'));

    const data = await getEconomySubscriptionDetailData('sub-1');

    expect(data.invoices).toEqual([{ id: 'inv-1' }]);
    expect(data.issue).toBe('Invoices: page two down');
  });

  it('asks for sign-in instead of calling the API when there is no session', async () => {
    mocks.auth.mockResolvedValue(null);

    const list = await getEconomySubscriptionsData();
    const detail = await getEconomySubscriptionDetailData('sub-1');

    expect(list).toEqual({ subscriptions: [], issue: SIGN_IN_REQUIRED });
    expect(detail).toEqual({ subscription: null, invoices: [], history: [], usage: null, issue: SIGN_IN_REQUIRED });
    expect(mocks.createServerClient).not.toHaveBeenCalled();
  });

  it('asks for sign-in when the session has no user', async () => {
    mocks.auth.mockResolvedValue({ tenantId: 'tenant' });

    const data = await getEconomySubscriptionsData();

    expect(data.issue).toBe(SIGN_IN_REQUIRED);
    expect(mocks.billingSubscriptions).not.toHaveBeenCalled();
  });

  it('asks for sign-in when the session itself cannot be read', async () => {
    mocks.auth.mockRejectedValue(new Error('session store down'));

    const data = await getEconomySubscriptionsData();

    expect(data).toEqual({ subscriptions: [], issue: SIGN_IN_REQUIRED });
    expect(mocks.createServerClient).not.toHaveBeenCalled();
  });

  it('binds the client to no tenant when the session has none', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'actor' } });
    mocks.billingSubscriptions.mockResolvedValue(ok({ items: [] }));

    await getEconomySubscriptionsData();

    const config = mocks.createServerClient.mock.calls[0][0] as { tenant: { getTenantId: () => Promise<string | null> } };
    await expect(config.tenant.getTenantId()).resolves.toBeNull();
  });

  it('names a failure that comes neither as an Error nor with a message', async () => {
    mocks.billingSubscriptions.mockRejectedValue('not an error');
    expect((await getEconomySubscriptionsData()).issue).toBe('Subscriptions: unavailable');

    mocks.billingSubscriptions.mockResolvedValue(fail());
    expect((await getEconomySubscriptionsData()).issue).toBe('Subscriptions: unavailable');
  });

  it('treats a page that answers without items as empty', async () => {
    mocks.billingSubscriptions.mockResolvedValue(ok({ hasNextPage: false }));

    const data = await getEconomySubscriptionsData();

    expect(data).toEqual({ subscriptions: [], issue: null });
  });

  it('names a plan by nothing when it has neither a name nor an id', async () => {
    mocks.billingSubscriptions.mockResolvedValue(ok({ items: [{ id: 'sub-1', planId: '' }] }));

    const data = await getEconomySubscriptionsData();

    expect(data.subscriptions[0].planName).toBe('');
  });

  it('reads everything around the subscription and reports no issue', async () => {
    mocks.billingSubscription.mockResolvedValue(ok({ id: 'sub-1', planId: 'plan-1' }));
    mocks.invoices.mockResolvedValue(ok({ items: [{ id: 'inv-1' }] }));
    mocks.history.mockResolvedValue(ok([{ id: 'entry-1' }]));
    mocks.usage.mockResolvedValue(ok({ subscriptionId: 'sub-1' }));

    const data = await getEconomySubscriptionDetailData('sub-1');

    expect(data).toEqual({
      subscription: { id: 'sub-1', planId: 'plan-1' },
      invoices: [{ id: 'inv-1' }],
      history: [{ id: 'entry-1' }],
      usage: { subscriptionId: 'sub-1' },
      issue: null,
    });
  });

  it('keeps the page when the billing history and the usage cannot be read, naming both', async () => {
    mocks.billingSubscription.mockResolvedValue(ok({ id: 'sub-1', planId: 'plan-1' }));
    mocks.invoices.mockResolvedValue(ok({ items: [] }));
    mocks.history.mockRejectedValue(new Error('history down'));
    mocks.usage.mockResolvedValue(fail('usage down'));

    const data = await getEconomySubscriptionDetailData('sub-1');

    expect(data.history).toEqual([]);
    expect(data.usage).toBeNull();
    expect(data.issue).toBe('Billing history: history down · Usage: usage down');
  });
});
