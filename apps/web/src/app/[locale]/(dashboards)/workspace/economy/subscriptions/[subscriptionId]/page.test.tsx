import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getData: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

vi.mock('@/lib/economy/subscriptions', () => ({ getEconomySubscriptionDetailData: mocks.getData }));
vi.mock('next/navigation', () => ({ notFound: mocks.notFound }));
vi.mock('@/components/economy/economy-subscription-detail-workspace', () => ({
  EconomySubscriptionDetailWorkspace: () => createElement('div', { 'data-testid': 'subscription-workspace' }),
}));

import EconomySubscriptionDetailPage from './page';

const params = Promise.resolve({ subscriptionId: 'sub-1' });

describe('economy subscription detail page', () => {
  it('renders the workspace when the subscription loads', async () => {
    mocks.getData.mockResolvedValue({ subscription: { id: 'sub-1' }, invoices: [], history: [], usage: null, issue: null });

    const element = await EconomySubscriptionDetailPage({ params });

    expect(mocks.notFound).not.toHaveBeenCalled();
    expect(element).toBeTruthy();
  });

  it('answers 404 only for a confirmed-absent subscription', async () => {
    mocks.getData.mockResolvedValue({ subscription: null, invoices: [], history: [], usage: null, issue: null });

    await expect(EconomySubscriptionDetailPage({ params })).rejects.toThrow('NEXT_NOT_FOUND');
    expect(mocks.notFound).toHaveBeenCalledTimes(1);
  });

  it('shows an unavailable state instead of a 404 when the read failed', async () => {
    mocks.getData.mockResolvedValue({
      subscription: null,
      invoices: [],
      history: [],
      usage: null,
      issue: 'Subscription: request failed (503)',
    });

    const element = await EconomySubscriptionDetailPage({ params });

    expect(mocks.notFound).not.toHaveBeenCalled();
    expect(JSON.stringify(element)).toContain('503');
  });
});
