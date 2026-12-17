import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getEconomySubscriptionDetailData: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('notFound');
  }),
}));

vi.mock('@/lib/economy/subscriptions', () => ({
  getEconomySubscriptionDetailData: mocks.getEconomySubscriptionDetailData,
}));
vi.mock('next/navigation', () => ({ notFound: mocks.notFound }));
vi.mock('@/components/economy/economy-subscription-detail-workspace', () => ({
  EconomySubscriptionDetailWorkspace: () => <div data-testid="subscription-detail" />,
}));
vi.mock('@/components/economy/economy-ui', () => ({
  EconomyWorkspace: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  EconomyIssue: ({ issue }: { issue: string | null }) => (issue ? <div role="alert">{issue}</div> : null),
}));

import Page from './page';

const props = { params: Promise.resolve({ subscriptionId: 'sub-1' }) } as never;

describe('EconomySubscriptionDetailPage', () => {
  it('notFound() only for a confirmed missing subscription (no issue)', async () => {
    mocks.getEconomySubscriptionDetailData.mockResolvedValueOnce({
      subscription: null, invoices: [], history: [], usage: null, issue: null,
    });

    await expect(Page(props)).rejects.toThrow('notFound');
  });

  it('renders an unavailable state instead of notFound() when the read failed', async () => {
    mocks.getEconomySubscriptionDetailData.mockResolvedValueOnce({
      subscription: null, invoices: [], history: [], usage: null,
      issue: 'Subscription: billing unavailable',
    });

    const container = await Page(props);

    expect(mocks.notFound).not.toHaveBeenCalled();
    expect(container).toMatchObject({});
    expect(container.props.children.props.issue).toBe('Subscription: billing unavailable');
  });

  it('renders the workspace for a healthy subscription', async () => {
    mocks.getEconomySubscriptionDetailData.mockResolvedValueOnce({
      subscription: { id: 'sub-1' }, invoices: [], history: [], usage: null, issue: null,
    });

    const element = await Page(props);

    expect(element.type.displayName ?? element.type).toBeDefined();
    expect(element.props.data.subscription).toEqual({ id: 'sub-1' });
  });
});
