import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SubscriptionPlanOption } from '@/lib/economy/subscription-plans';

const mocks = vi.hoisted(() => ({
  startCheckout: vi.fn(),
}));

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string, values?: Record<string, string>) =>
    values ? `${key}:${Object.values(values).join(',')}` : key,
}));
vi.mock('@/lib/economy/subscription-checkout-actions', () => ({
  startSubscriptionCheckoutAction: mocks.startCheckout,
}));
vi.mock('./stripe-subscription-setup-element', () => ({
  StripeSubscriptionSetupElement: ({ onCompleted, subscriptionId }: { onCompleted: (id: string) => void; subscriptionId: string }) => (
    <button type="button" onClick={() => onCompleted(subscriptionId)}>mock-complete-card</button>
  ),
}));

import { EconomySubscriptionPlansWorkspace } from './economy-subscription-plans-workspace';

function plan(overrides: Partial<SubscriptionPlanOption>): SubscriptionPlanOption {
  return {
    id: 'plan-pro',
    name: 'Pro',
    description: 'Full access',
    currency: 'USD',
    monthlyPrice: 29,
    annualPrice: 290,
    trialPeriodDays: 0,
    planFamily: 'core',
    effectiveFamilyKey: 'core',
    isFree: false,
    isCustomQuote: false,
    blockedByActiveFamily: false,
    ...overrides,
  };
}

describe('EconomySubscriptionPlansWorkspace', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('activates a free plan immediately and links to the created subscription', async () => {
    const user = userEvent.setup();
    mocks.startCheckout
      .mockResolvedValueOnce({
        success: true,
        outcome: 'activated',
        detail: null,
        tenantId: 'tenant-1',
        checkout: { subscriptionId: 'sub-free', requiresPaymentMethod: false, isTrial: false },
      })
      .mockResolvedValueOnce({
        success: true,
        outcome: 'activated',
        detail: null,
        tenantId: 'tenant-1',
        checkout: {},
      });

    render(
      <EconomySubscriptionPlansWorkspace
        locale="en"
        data={{
          issue: null,
          stripePublishableKey: 'pk_test',
          plans: [plan({ id: 'plan-free', name: 'Free', description: null, monthlyPrice: 0, annualPrice: null, planFamily: null, isFree: true })],
        }}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'subscriptions.checkout.activateFree' }));
    expect(await screen.findByRole('status')).toHaveTextContent('subscriptions.checkout.activeDone');
    expect(screen.getByRole('link', { name: 'subscriptions.checkout.viewSubscription' }))
      .toHaveAttribute('href', '/workspace/economy/subscriptions/sub-free');

    await user.click(screen.getByRole('button', { name: 'subscriptions.checkout.activateFree' }));
    expect(await screen.findByRole('status')).toHaveTextContent('subscriptions.checkout.activeDone');
  });

  it('toggles billing cycle, submits promo code, renders Stripe SetupIntent, and completes trial', async () => {
    const user = userEvent.setup();
    mocks.startCheckout.mockResolvedValue({
      success: true,
      outcome: 'started',
      detail: null,
      tenantId: 'tenant-1',
      checkout: { subscriptionId: 'sub-trial', requiresPaymentMethod: true, isTrial: true, clientSecret: 'seti_secret' },
    });

    render(
      <EconomySubscriptionPlansWorkspace
        locale="en"
        data={{
          issue: null,
          stripePublishableKey: 'pk_test',
          plans: [plan({ id: 'plan-trial', name: 'Pro Trial', trialPeriodDays: 14 })],
        }}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'subscriptions.checkout.annually' }));
    await user.click(screen.getByRole('button', { name: 'subscriptions.checkout.monthly' }));
    await user.click(screen.getByRole('button', { name: 'subscriptions.checkout.annually' }));
    await user.type(screen.getByPlaceholderText('subscriptions.checkout.promoPlaceholder'), 'SAVE20');
    await user.click(screen.getByRole('button', { name: 'subscriptions.checkout.startTrial' }));

    expect(mocks.startCheckout).toHaveBeenCalledWith({
      planId: 'plan-trial',
      billingCycle: 'Annually',
      promoCode: 'SAVE20',
    });

    await user.click(await screen.findByRole('button', { name: 'mock-complete-card' }));
    expect(await screen.findByRole('status')).toHaveTextContent('subscriptions.checkout.trialDone');
  });

  it('shows blocked family, custom quote, empty list, stripe-unavailable, and checkout refusal errors', async () => {
    const user = userEvent.setup();
    mocks.startCheckout
      .mockResolvedValueOnce({ success: false, outcome: 'familyConflict', detail: null, tenantId: null, checkout: null })
      .mockResolvedValueOnce({ success: false, outcome: 'promoRejected', detail: 'Bad promo', tenantId: null, checkout: null })
      .mockResolvedValueOnce({
        success: true,
        outcome: 'started',
        detail: null,
        tenantId: 'tenant-1',
        checkout: { subscriptionId: 'sub-paid', requiresPaymentMethod: true, isTrial: false, clientSecret: 'seti_secret' },
      });

    const { rerender } = render(
      <EconomySubscriptionPlansWorkspace
        locale="en"
        data={{
          issue: null,
          stripePublishableKey: null,
          plans: [
            plan({ id: 'p-open', name: 'Open Paid' }),
            plan({ id: 'p-blocked', name: 'Blocked', blockedByActiveFamily: true }),
            plan({ id: 'p-custom', name: 'Enterprise', isCustomQuote: true }),
          ],
        }}
      />,
    );

    expect(screen.getByText('subscriptions.checkout.alreadyActiveInFamily')).toBeInTheDocument();
    expect(screen.getByText('subscriptions.checkout.outcomes.customQuote')).toBeInTheDocument();

    const subscribeButtons = screen.getAllByRole('button', { name: 'subscriptions.checkout.subscribe' });
    expect(subscribeButtons[1]).toBeDisabled();
    expect(subscribeButtons[2]).toBeDisabled();

    await user.click(subscribeButtons[0]!);
    expect(await screen.findByRole('alert')).toHaveTextContent('subscriptions.checkout.outcomes.familyConflict');

    await user.click(subscribeButtons[0]!);
    expect(await screen.findByRole('alert')).toHaveTextContent('Bad promo');

    await user.click(subscribeButtons[0]!);
    expect(await screen.findByRole('alert')).toHaveTextContent('subscriptions.checkout.stripeUnavailable');

    rerender(
      <EconomySubscriptionPlansWorkspace
        locale="en"
        data={{ issue: null, stripePublishableKey: null, plans: [] }}
      />,
    );
    expect(screen.getByText('subscriptions.checkout.empty')).toBeInTheDocument();
  });
});
