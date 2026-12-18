import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { EconomySubscriptionDetailData } from '@/lib/economy/subscriptions';

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
// The actions have their own tests; here only their place on the page is checked.
vi.mock('@/lib/economy/subscription-actions', () => ({
  cancelSubscriptionAction: vi.fn(),
  pauseSubscriptionAction: vi.fn(),
  resumeSubscriptionAction: vi.fn(),
  retryInvoicePaymentAction: vi.fn(),
  setSubscriptionAutoRenewAction: vi.fn(),
}));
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
    ['{"suspensionReason":42}', 'subscriptions.dunning.suspended'],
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

  it('renders nothing when the subscription was not found; the page says so instead', () => {
    const { container } = render(<EconomySubscriptionDetailWorkspace data={data({ subscription: null })} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('treats a subscription without a status as pending, and shows its billing cycle next to the price', () => {
    render(
      <EconomySubscriptionDetailWorkspace
        data={data({ subscription: { id: 'sub-1', planId: 'plan-1', billingCycle: 'Monthly', amount: { amount: 12, currency: 'USD' } } })}
      />,
    );

    expect(screen.getByText('subscriptions.statuses.PendingActivation')).toBeInTheDocument();
    expect(screen.getByText(/12[.,]00 · Monthly/)).toBeInTheDocument();
  });

  it('lists an invoice by its number or by its id, with its due date, even without a status', () => {
    render(
      <EconomySubscriptionDetailWorkspace
        data={data({
          invoices: [
            { invoiceNumber: 'INV-001', amount: 12, currency: 'USD', dueDate: '2026-12-15T00:00:00Z', status: null },
            { id: 'inv-2', amount: 12, currency: 'USD', status: 'Open' },
          ],
          history: [{ billingDate: '2026-11-01T00:00:00Z', description: 'Monthly plan', amount: 12, currency: 'USD' }],
        })}
      />,
    );

    expect(screen.getByText('INV-001')).toBeInTheDocument();
    expect(screen.getByText('inv-2')).toBeInTheDocument();
    expect(screen.getByText('Monthly plan')).toBeInTheDocument();
  });

  it('tells a buyer who went over the plan limit', () => {
    render(
      <EconomySubscriptionDetailWorkspace
        data={data({ usage: { subscriptionId: 'sub-1', usersCount: 6, maxUsers: 5, apiCallsThisMonth: 120, storageUsedMb: 30, isOverLimit: true } })}
      />,
    );

    expect(screen.getByText('subscriptions.overLimit')).toBeInTheDocument();
  });

  it('puts the subscription\'s actions on the page, and a retry next to what is owed', () => {
    const { unmount } = render(<EconomySubscriptionDetailWorkspace data={data({})} />);
    expect(screen.getByRole('button', { name: 'subscriptions.actions.cancel' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'subscriptions.actions.retry' })).not.toBeInTheDocument();
    unmount();

    render(<EconomySubscriptionDetailWorkspace data={data({ invoices: [{ id: 'inv-1', status: 'PastDue', amount: 12 }] })} />);
    expect(screen.getByRole('button', { name: 'subscriptions.actions.retry' })).toBeInTheDocument();
  });
});
