import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { EconomySubscriptionRow } from '@/lib/economy/subscriptions';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string, values?: Record<string, string>) => (values?.date ? `${key}:${values.date}` : key),
}));

import { EconomySubscriptionsWorkspace } from './economy-subscriptions-workspace';

function row(overrides: Partial<EconomySubscriptionRow>): EconomySubscriptionRow {
  return {
    id: 'sub-1', planName: 'Studio Monthly', status: 'Active', amount: 12, currency: 'USD', billingCycle: 'Monthly',
    nextBillingDate: '2026-12-01T00:00:00Z', endDate: null, autoRenew: true, isExpiring: false, ...overrides,
  };
}

describe('EconomySubscriptionsWorkspace', () => {
  it('lists each subscription with its plan, status, price and next billing date', () => {
    render(<EconomySubscriptionsWorkspace data={{ issue: null, subscriptions: [row({}), row({ id: 'sub-2', planName: 'Team' })] }} />);

    expect(screen.getByRole('link', { name: /Studio Monthly/ })).toHaveAttribute('href', '/workspace/economy/subscriptions/sub-1');
    expect(screen.getByRole('link', { name: /Team/ })).toHaveAttribute('href', '/workspace/economy/subscriptions/sub-2');
    expect(screen.getAllByText('subscriptions.statuses.Active')).toHaveLength(2);
    // Money and dates follow the reader's locale; the shape of the line is what holds.
    expect(screen.getAllByText(/12[.,]00 · Monthly/)).toHaveLength(2);
    expect(screen.getAllByText(/^subscriptions\.nextBilling/)).toHaveLength(2);
  });

  it('names the plan by its id when it has no name, and says when the subscription ends', () => {
    render(<EconomySubscriptionsWorkspace data={{ issue: null, subscriptions: [row({ planName: '', nextBillingDate: null, endDate: '2026-12-15T00:00:00Z' })] }} />);

    expect(screen.getByText('subscriptions.unnamedPlan')).toBeInTheDocument();
    expect(screen.getByText(/^subscriptions\.endsOn/)).toBeInTheDocument();
    expect(screen.queryByText(/^subscriptions\.nextBilling/)).not.toBeInTheDocument();
  });

  it('renders the browse-plans link that leads to the composite checkout page', () => {
    render(<EconomySubscriptionsWorkspace data={{ issue: null, subscriptions: [row({})] }} />);

    expect(screen.getByRole('link', { name: 'subscriptions.checkout.browsePlans' }))
      .toHaveAttribute('href', '/workspace/economy/subscriptions/plans');
  });

  it('keeps only the subscriptions that end soon once the filter is on', async () => {
    const user = userEvent.setup();
    render(
      <EconomySubscriptionsWorkspace
        data={{ issue: null, subscriptions: [row({ id: 'ending', planName: 'Ending', isExpiring: true }), row({ id: 'steady', planName: 'Steady' })] }}
      />,
    );
    expect(screen.getByRole('link', { name: /Ending/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Steady/ })).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'subscriptions.expiringOnly' }));

    expect(screen.getByRole('link', { name: /Ending/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Steady/ })).not.toBeInTheDocument();
  });

  it('says there are none, and why when the list could not be read', () => {
    render(<EconomySubscriptionsWorkspace data={{ subscriptions: [], issue: 'Subscriptions: billing unavailable' }} />);

    expect(screen.getByText('subscriptions.empty')).toBeInTheDocument();
    expect(screen.getByText('Subscriptions: billing unavailable')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('shows the price alone when the subscription has no billing cycle', () => {
    render(<EconomySubscriptionsWorkspace data={{ issue: null, subscriptions: [row({ billingCycle: '' })] }} />);

    expect(screen.getByText(/12[.,]00/)).toBeInTheDocument();
    expect(screen.queryByText(/·/)).not.toBeInTheDocument();
  });

  it('says a subscription renews itself, and says nothing when it does not and has no dates', () => {
    render(
      <EconomySubscriptionsWorkspace
        data={{
          issue: null,
          subscriptions: [
            row({ id: 'renewing', planName: 'Renewing', nextBillingDate: null, endDate: null, autoRenew: true }),
            row({ id: 'manual', planName: 'Manual', nextBillingDate: null, endDate: null, autoRenew: false }),
          ],
        }}
      />,
    );

    expect(screen.getByText('subscriptions.autoRenews')).toBeInTheDocument();
    expect(screen.getAllByText(/^subscriptions\.(nextBilling|endsOn|autoRenews)/)).toHaveLength(1);
  });
});
