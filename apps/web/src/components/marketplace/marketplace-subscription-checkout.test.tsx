// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  startCheckout: vi.fn(),
}));

vi.mock('next-intl', () => ({
  useTranslations: (ns: string) => (key: string, values?: Record<string, string>) =>
    values ? `${ns}.${key}:${JSON.stringify(values)}` : `${ns}.${key}`,
}));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
vi.mock('@/components/currency/currency-price-display', () => ({
  CurrencyPriceDisplay: () => null,
}));
vi.mock('@/lib/economy/subscription-checkout-actions', () => ({
  startSubscriptionCheckoutAction: mocks.startCheckout,
}));
vi.mock('@/components/economy/stripe-subscription-setup-element', () => ({
  StripeSubscriptionSetupElement: ({
    clientSecret,
    isTrial,
    onCompleted,
    subscriptionId,
  }: {
    clientSecret: string;
    isTrial: boolean;
    onCompleted: (id: string) => void;
    subscriptionId: string;
  }) => (
    <div data-testid="stripe-setup" data-secret={clientSecret} data-trial={String(isTrial)}>
      <button type="button" onClick={() => onCompleted(subscriptionId)}>
        finish-card-setup
      </button>
    </div>
  ),
}));

import {
  MarketplaceSubscriptionCheckout,
  type MarketplaceSubscriptionTierOption,
} from './marketplace-subscription-checkout';

const tiers: MarketplaceSubscriptionTierOption[] = [
  {
    id: 'tier-free',
    subscriptionPlanId: 'plan-free',
    name: 'Community Free',
    description: 'Open access',
    price: 0,
    currency: 'USD',
    billingInterval: 'Monthly',
    trialPeriodDays: 0,
    isDefault: false,
    planFamily: 'product:prod1',
  },
  {
    id: 'tier-vip',
    subscriptionPlanId: 'plan-vip',
    name: 'VIP Monthly',
    description: 'Full coaching access',
    price: 19.99,
    currency: 'USD',
    billingInterval: 'Monthly',
    trialPeriodDays: 7,
    isDefault: true,
    planFamily: 'product:prod1',
  },
];

describe('MarketplaceSubscriptionCheckout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders an unavailable notice when no subscription tiers exist', () => {
    render(
      <MarketplaceSubscriptionCheckout
        locale="en-US"
        plans={[]}
        productId="prod-1"
        stripePublishableKey="pk_test_123"
      />,
    );

    expect(screen.getByText('marketplace.subscriptionPlansUnavailable')).toBeTruthy();
  });

  it('starts card-backed trial checkout with productId and promoCode and completes via Stripe SetupIntent', async () => {
    mocks.startCheckout.mockResolvedValue({
      success: true,
      outcome: 'started',
      detail: null,
      tenantId: 'tenant-1',
      checkout: {
        subscriptionId: 'sub-vip-1',
        requiresPaymentMethod: true,
        isTrial: true,
        clientSecret: 'seti_secret_vip',
      },
    });

    render(
      <MarketplaceSubscriptionCheckout
        locale="en-US"
        plans={tiers}
        productId="prod-1"
        stripePublishableKey="pk_test_123"
      />,
    );

    fireEvent.change(screen.getByPlaceholderText('economy.subscriptions.checkout.promoPlaceholder'), {
      target: { value: 'RAID20' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'economy.subscriptions.checkout.startTrial' }));

    await waitFor(() => expect(screen.getByTestId('stripe-setup')).toBeTruthy());
    expect(mocks.startCheckout).toHaveBeenCalledWith({
      planId: 'plan-vip',
      billingCycle: 'Monthly',
      promoCode: 'RAID20',
      productId: 'prod-1',
    });

    fireEvent.click(screen.getByRole('button', { name: 'finish-card-setup' }));
    await waitFor(() => expect(screen.getByRole('status')).toBeTruthy());
    expect(screen.getByText('economy.subscriptions.checkout.trialDone')).toBeTruthy();
  });

  it('activates a free non-trial tier immediately without mounting Stripe', async () => {
    mocks.startCheckout.mockResolvedValue({
      success: true,
      outcome: 'activated',
      detail: null,
      tenantId: 'tenant-1',
      checkout: {
        subscriptionId: 'sub-free-1',
        requiresPaymentMethod: false,
        isTrial: false,
      },
    });

    render(
      <MarketplaceSubscriptionCheckout
        locale="en-US"
        plans={tiers}
        productId="prod-1"
        stripePublishableKey="pk_test_123"
      />,
    );

    fireEvent.click(screen.getByRole('radio', { name: /Community Free/i }));
    fireEvent.click(screen.getByRole('button', { name: 'economy.subscriptions.checkout.activateFree' }));

    await waitFor(() => expect(screen.getByRole('status')).toBeTruthy());
    expect(screen.getByText('economy.subscriptions.checkout.activeDone')).toBeTruthy();
    expect(screen.queryByTestId('stripe-setup')).toBeNull();
  });

  it('surfaces family conflict refusal returned by composite :checkout', async () => {
    mocks.startCheckout.mockResolvedValue({
      success: false,
      outcome: 'familyConflict',
      detail: 'Tenant already holds an active subscription in this product family.',
      tenantId: null,
      checkout: null,
    });

    render(
      <MarketplaceSubscriptionCheckout
        locale="en-US"
        plans={tiers}
        productId="prod-1"
        stripePublishableKey="pk_test_123"
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'economy.subscriptions.checkout.startTrial' }));
    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
    expect(screen.getByRole('alert').textContent).toContain('product family');
  });

  it('covers paid non-trial tiers, default-less tier lists, fallback error labels, missing Stripe key, and unlinked tiers', async () => {
    const paidNoTrial: MarketplaceSubscriptionTierOption = {
      id: 'tier-paid',
      subscriptionPlanId: 'plan-paid',
      name: 'Standard Paid',
      description: null,
      price: 15,
      currency: 'USD',
      billingInterval: 'Quarterly',
      trialPeriodDays: 0,
      isDefault: false,
      planFamily: null,
    };

    mocks.startCheckout.mockResolvedValueOnce({
      success: false,
      outcome: 'promoRejected',
      detail: null,
      tenantId: null,
      checkout: null,
    });

    const { rerender } = render(
      <MarketplaceSubscriptionCheckout
        locale="en-US"
        plans={[paidNoTrial]}
        productId="prod-1"
        stripePublishableKey={null}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'economy.subscriptions.checkout.subscribe' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('economy.subscriptions.checkout.outcomes.promoRejected'));

    mocks.startCheckout.mockResolvedValueOnce({
      success: true,
      outcome: 'started',
      detail: null,
      tenantId: 'tenant-1',
      checkout: {
        subscriptionId: undefined,
        requiresPaymentMethod: true,
        isTrial: undefined,
        clientSecret: 'seti_secret',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: 'economy.subscriptions.checkout.subscribe' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('economy.subscriptions.checkout.stripeUnavailable'));

    mocks.startCheckout.mockResolvedValueOnce({
      success: true,
      outcome: 'activated',
      detail: null,
      tenantId: 'tenant-1',
      checkout: {},
    });
    fireEvent.click(screen.getByRole('button', { name: 'economy.subscriptions.checkout.subscribe' }));
    await waitFor(() => expect(screen.getByRole('status')).toBeTruthy());

    // Rerender with a different list where previous selectedTierId no longer exists and subscriptionPlanId is null.
    const unlinkedTier: MarketplaceSubscriptionTierOption = {
      ...paidNoTrial,
      id: 'tier-unlinked',
      subscriptionPlanId: null,
    };
    rerender(
      <MarketplaceSubscriptionCheckout
        locale="en-US"
        plans={[unlinkedTier]}
        productId="prod-1"
        stripePublishableKey="pk_test_123"
      />,
    );
    expect(screen.getByRole('button', { name: 'economy.subscriptions.checkout.subscribe' })).toBeDisabled();
  });
});
