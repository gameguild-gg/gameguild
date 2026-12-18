import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  confirmSetup: vi.fn(),
  completeAction: vi.fn(),
  stripeReady: true,
}));

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));
vi.mock('@stripe/stripe-js', () => ({
  loadStripe: vi.fn(() => Promise.resolve({})),
}));
vi.mock('@stripe/react-stripe-js', () => ({
  Elements: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PaymentElement: () => <div data-testid="stripe-payment-element" />,
  useStripe: () => (mocks.stripeReady ? { confirmSetup: mocks.confirmSetup } : null),
  useElements: () => (mocks.stripeReady ? {} : null),
}));
vi.mock('@/lib/economy/subscription-checkout-actions', () => ({
  completeSubscriptionCheckoutAction: mocks.completeAction,
}));

import { StripeSubscriptionSetupElement } from './stripe-subscription-setup-element';

describe('StripeSubscriptionSetupElement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.stripeReady = true;
  });

  it('confirms Stripe SetupIntent and completes paid checkout with payment method string', async () => {
    const user = userEvent.setup();
    const onCompleted = vi.fn();
    mocks.confirmSetup.mockResolvedValue({ setupIntent: { payment_method: 'pm_card_visa' } });
    mocks.completeAction.mockResolvedValue({ success: true, outcome: 'completed', detail: null, subscriptionId: 'sub-1' });

    render(
      <StripeSubscriptionSetupElement
        clientSecret="seti_secret"
        isTrial={false}
        locale="en"
        onCompleted={onCompleted}
        publishableKey="pk_test"
        subscriptionId="sub-1"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'subscriptions.checkout.confirmCard' }));

    await waitFor(() => expect(onCompleted).toHaveBeenCalledWith('sub-1'));
    expect(mocks.completeAction).toHaveBeenCalledWith({
      subscriptionId: 'sub-1',
      paymentMethodId: 'pm_card_visa',
    });
  });

  it('supports trial label, object payment_method, Stripe errors, missing pm, server failures, and unready Stripe', async () => {
    const user = userEvent.setup();
    const onCompleted = vi.fn();

    mocks.confirmSetup
      .mockResolvedValueOnce({ error: { message: 'Card declined' } })
      .mockResolvedValueOnce({ error: {} })
      .mockResolvedValueOnce({ setupIntent: {} })
      .mockResolvedValueOnce({ setupIntent: { payment_method: { id: 'pm_obj_1' } } })
      .mockResolvedValueOnce({ setupIntent: { payment_method: { id: 'pm_obj_2' } } });
    mocks.completeAction
      .mockResolvedValueOnce({ success: false, outcome: 'familyConflict', detail: 'Conflict detail', subscriptionId: null })
      .mockResolvedValueOnce({ success: false, outcome: 'failed', detail: null, subscriptionId: null });

    const { rerender } = render(
      <StripeSubscriptionSetupElement
        clientSecret="seti_secret"
        isTrial
        locale="en"
        onCompleted={onCompleted}
        publishableKey="pk_test"
        subscriptionId="sub-trial"
      />,
    );

    const button = screen.getByRole('button', { name: 'subscriptions.checkout.confirmTrial' });
    await user.click(button);
    expect(await screen.findByRole('alert')).toHaveTextContent('Card declined');

    await user.click(button);
    expect(await screen.findByRole('alert')).toHaveTextContent('subscriptions.checkout.cardConfirmationFailed');

    await user.click(button);
    expect(await screen.findByRole('alert')).toHaveTextContent('subscriptions.checkout.cardConfirmationFailed');

    await user.click(button);
    expect(await screen.findByRole('alert')).toHaveTextContent('Conflict detail');

    await user.click(button);
    expect(await screen.findByRole('alert')).toHaveTextContent('subscriptions.checkout.outcomes.failed');

    mocks.stripeReady = false;
    rerender(
      <StripeSubscriptionSetupElement
        clientSecret="seti_secret"
        isTrial
        locale="en"
        onCompleted={onCompleted}
        publishableKey="pk_test"
        subscriptionId="sub-trial"
      />,
    );
    expect(screen.getByRole('button')).toBeDisabled();
    fireEvent.submit(screen.getByRole('button').closest('form')!);
    expect(mocks.confirmSetup).toHaveBeenCalledTimes(5);
  });

  it('resets the pending state and surfaces an error when confirmSetup rejects (#1570)', async () => {
    const user = userEvent.setup();
    const onCompleted = vi.fn();
    mocks.confirmSetup.mockRejectedValue(new Error('stripe blew up'));

    render(
      <StripeSubscriptionSetupElement
        clientSecret="seti_secret"
        isTrial={false}
        locale="en"
        onCompleted={onCompleted}
        publishableKey="pk_test"
        subscriptionId="sub-1"
      />,
    );

    const button = screen.getByRole('button', { name: 'subscriptions.checkout.confirmCard' });
    await user.click(button);

    expect(await screen.findByRole('alert')).toHaveTextContent('subscriptions.checkout.cardConfirmationFailed');
    await waitFor(() => expect(button).toBeEnabled());
    expect(onCompleted).not.toHaveBeenCalled();
  });
});
