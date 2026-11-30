import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { EconomySubscriptionDetailData } from '@/lib/economy/subscriptions';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));
vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));

import { EconomySubscriptionDetailWorkspace } from './economy-subscription-detail-workspace';

function data(overrides: Partial<EconomySubscriptionDetailData>): EconomySubscriptionDetailData {
  return {
    subscription: { id: 'sub-1', planId: 'plan-1', plan: { name: 'Studio Monthly' }, status: 'Active', autoRenew: true },
    invoices: [], history: [], usage: null, issue: null, ...overrides,
  };
}

describe('EconomySubscriptionDetailWorkspace', () => {
  it('shows a healthy subscription with its status and the way back to the list', () => {
    render(<EconomySubscriptionDetailWorkspace data={data({})} />);

    expect(screen.getByRole('heading', { name: 'subscriptions.detail' })).toBeInTheDocument();
    expect(screen.getByText('subscriptions.statuses.Active')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'subscriptions.title' })).toHaveAttribute('href', '/workspace/economy/subscriptions');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('tells a buyer whose payment is overdue what restores the subscription', () => {
    render(<EconomySubscriptionDetailWorkspace data={data({ subscription: { id: 'sub-1', planId: 'plan-1', status: 'PastDue' } })} />);

    const notice = screen.getByRole('alert');
    expect(notice).toHaveTextContent('subscriptions.dunning.title');
    expect(notice).toHaveTextContent('subscriptions.dunning.pastDue');
  });

  it.each([
    ['{"suspensionReason":"payment_retry_exhausted"}', 'subscriptions.dunning.retryExhausted'],
    ['{"suspensionReason":"payment_refund_issued"}', 'subscriptions.dunning.refundIssued'],
    ['{"other":"value"}', 'subscriptions.dunning.suspended'],
    ['not json', 'subscriptions.dunning.suspended'],
    [null, 'subscriptions.dunning.suspended'],
  ])('explains a suspended subscription from its metadata (%s)', (metadata, expected) => {
    render(
      <EconomySubscriptionDetailWorkspace data={data({ subscription: { id: 'sub-1', planId: 'plan-1', status: 'Suspended', metadata } })} />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(expected);
  });

  it('lists the invoices, marks the open one, and names a read that failed', () => {
    render(
      <EconomySubscriptionDetailWorkspace
        data={data({
          issue: 'Invoices: down',
          invoices: [
            { id: 'inv-1', invoiceNumber: 'INV-001', amount: 12, currency: 'USD', status: 'Paid', invoiceDate: '2026-11-01T00:00:00Z', paidDate: '2026-11-02T00:00:00Z' },
            { id: 'inv-2', invoiceNumber: 'INV-002', amount: 12, currency: 'USD', status: 'PastDue', invoiceDate: '2026-12-01T00:00:00Z' },
          ],
          history: [{ id: 'entry-1', billingDate: '2026-11-01T00:00:00Z', description: 'Monthly plan', amount: 12, currency: 'USD', status: 'Paid' }],
          usage: { subscriptionId: 'sub-1', usersCount: 2, maxUsers: 5, apiCallsThisMonth: 120, storageUsedMb: 30, isOverLimit: false },
        })}
      />,
    );

    expect(screen.getByText('INV-001')).toBeInTheDocument();
    expect(screen.getByText('INV-002')).toBeInTheDocument();
    expect(screen.getByText('Monthly plan')).toBeInTheDocument();
    expect(screen.getByText('Invoices: down')).toBeInTheDocument();
    expect(screen.getByText('2 / 5')).toBeInTheDocument();
    expect(screen.queryByText('subscriptions.noInvoices')).not.toBeInTheDocument();
  });

  it('says when there is nothing to show yet', () => {
    render(<EconomySubscriptionDetailWorkspace data={data({})} />);

    expect(screen.getByText('subscriptions.noInvoices')).toBeInTheDocument();
    expect(screen.getByText('subscriptions.noHistory')).toBeInTheDocument();
    expect(screen.queryByText('subscriptions.usage')).not.toBeInTheDocument();
  });
});
