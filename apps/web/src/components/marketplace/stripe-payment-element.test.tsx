import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  confirmPayment: vi.fn(),
  elementsEnabled: true,
  reconcile: vi.fn(),
  trackConversion: vi.fn(),
  loadStripe: vi.fn(() => Promise.resolve({})),
  stripeEnabled: true,
}));

vi.mock('@/lib/marketplace/actions', () => ({ reconcileMarketplaceStripeOrderAction: mocks.reconcile }));
vi.mock('@/lib/analytics/track-conversion', () => ({ trackVerifiedConversion: mocks.trackConversion }));
vi.mock('@stripe/stripe-js', () => ({ loadStripe: mocks.loadStripe }));
vi.mock('@stripe/react-stripe-js', () => ({
  Elements: ({ children }: { children: React.ReactNode }) => <div data-testid="elements">{children}</div>,
  PaymentElement: () => <div data-testid="payment-element" />,
  useElements: () => mocks.elementsEnabled ? {} : null,
  useStripe: () => mocks.stripeEnabled ? { confirmPayment: mocks.confirmPayment } : null,
}));
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => ({
    confirmStripe: 'Confirm Stripe payment', completed: 'Completed', notCompleted: 'Not completed',
    stripeConfirmationFailed: 'Stripe confirmation failed.',
    stripeReconciliationPending: 'Stripe reconciliation pending.',
  }[key] ?? key),
}));

import { StripePaymentElement } from './stripe-payment-element';

describe('StripePaymentElement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.elementsEnabled = true;
    mocks.stripeEnabled = true;
    mocks.reconcile.mockResolvedValue({ success: true, message: 'reconciled' });
  });

  it('confirms through Stripe Elements and sends only the provider payment-method ID to reconciliation', async () => {
    mocks.confirmPayment.mockResolvedValue({ paymentIntent: { payment_method: { id: 'pm_verified' } } });
    render(<StripePaymentElement clientSecret="pi_secret" locale="pt-BR" orderId="order-1" publishableKey="pk_test" />);

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Stripe payment' }));

    await waitFor(() => expect(mocks.reconcile).toHaveBeenCalledWith('order-1', 'pm_verified'));
    expect(mocks.confirmPayment).toHaveBeenCalledWith(expect.objectContaining({
      redirect: 'if_required',
      confirmParams: { return_url: expect.stringContaining('/pt-BR/workspace/economy/orders/order-1') },
    }));
    // Reconciliation without a confirmed capture emits no conversion.
    expect(mocks.trackConversion).not.toHaveBeenCalled();
  });

  it('emits the verified purchase conversion once with the authoritative order id after a confirmed capture', async () => {
    mocks.confirmPayment.mockResolvedValue({ paymentIntent: { payment_method: { id: 'pm_ok' } } });
    mocks.reconcile.mockResolvedValue({
      success: true,
      message: 'Stripe confirmed payment. Your order is complete.',
      data: { confirmed: true, total: 49.9, currency: 'USD' },
    });
    render(<StripePaymentElement clientSecret="pi_secret" locale="en-US" orderId="order-9" publishableKey="pk_test" />);

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Stripe payment' }));

    await screen.findByText('Stripe confirmed payment. Your order is complete.');
    expect(mocks.trackConversion).toHaveBeenCalledTimes(1);
    expect(mocks.trackConversion).toHaveBeenCalledWith({
      milestone: 'purchase',
      status: 'completed',
      authoritativeId: 'order-9',
      value: 49.9,
      currency: 'USD',
    });
  });

  it('normalizes a null capture currency but still tracks the order', async () => {
    mocks.confirmPayment.mockResolvedValue({ paymentIntent: { payment_method: 'pm_str' } });
    mocks.reconcile.mockResolvedValue({
      success: true,
      message: 'Stripe confirmed payment. Your order is complete.',
      data: { confirmed: true, total: 10, currency: null },
    });
    render(<StripePaymentElement clientSecret="pi_secret" locale="en-US" orderId="order-10" publishableKey="pk_test" />);

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Stripe payment' }));

    await screen.findByText('Stripe confirmed payment. Your order is complete.');
    expect(mocks.trackConversion).toHaveBeenCalledWith({
      milestone: 'purchase',
      status: 'completed',
      authoritativeId: 'order-10',
      value: 10,
      currency: undefined,
    });
  });

  it('renders a client-safe Stripe error without reconciling', async () => {
    mocks.confirmPayment.mockResolvedValue({ error: { message: 'Card declined.' } });
    render(<StripePaymentElement clientSecret="pi_secret" locale="en-US" orderId="order-2" publishableKey="pk_test" />);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Stripe payment' }));

    expect(await screen.findByText('Card declined.')).toBeInTheDocument();
    expect(mocks.reconcile).not.toHaveBeenCalled();
    expect(mocks.trackConversion).not.toHaveBeenCalled();
  });

  it('supports string payment methods and pending reconciliation', async () => {
    mocks.confirmPayment
      .mockResolvedValueOnce({ paymentIntent: { payment_method: 'pm_string' } })
      .mockResolvedValueOnce({ paymentIntent: {} });
    const first = render(<StripePaymentElement clientSecret="one" locale="en-US" orderId="order-3" publishableKey="pk" />);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Stripe payment' }));
    await waitFor(() => expect(mocks.reconcile).toHaveBeenCalledWith('order-3', 'pm_string'));
    first.unmount();

    render(<StripePaymentElement clientSecret="two" locale="en-US" orderId="order-4" publishableKey="pk" />);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Stripe payment' }));
    expect(await screen.findByText('Stripe reconciliation pending.')).toBeInTheDocument();
    expect(mocks.trackConversion).not.toHaveBeenCalled();
  });

  it('does not track a conversion when reconciliation reports failure', async () => {
    mocks.confirmPayment.mockResolvedValue({ paymentIntent: { payment_method: 'pm_fail' } });
    mocks.reconcile.mockResolvedValue({ success: false, message: 'Payment confirmation requires reconciliation.' });
    render(<StripePaymentElement clientSecret="pi_secret" locale="en-US" orderId="order-11" publishableKey="pk" />);

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Stripe payment' }));

    expect(await screen.findByText('Payment confirmation requires reconciliation.')).toBeInTheDocument();
    expect(mocks.trackConversion).not.toHaveBeenCalled();
  });

  it('uses the safe error fallback and waits for both Stripe hooks', async () => {
    mocks.confirmPayment.mockResolvedValueOnce({ error: { message: null } });
    const first = render(<StripePaymentElement clientSecret="one" locale="en-US" orderId="order-5" publishableKey="pk" />);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Stripe payment' }));
    expect(await screen.findByText('Stripe confirmation failed.')).toBeInTheDocument();
    first.unmount();

    mocks.stripeEnabled = false;
    const second = render(<StripePaymentElement clientSecret="two" locale="en-US" orderId="order-6" publishableKey="pk" />);
    expect(screen.getByRole('button', { name: 'Confirm Stripe payment' })).toBeDisabled();
    fireEvent.submit(screen.getByRole('button', { name: 'Confirm Stripe payment' }).closest('form')!);
    second.unmount();
    mocks.stripeEnabled = true;
    mocks.elementsEnabled = false;
    render(<StripePaymentElement clientSecret="three" locale="en-US" orderId="order-7" publishableKey="pk" />);
    expect(screen.getByRole('button', { name: 'Confirm Stripe payment' })).toBeDisabled();
    expect(mocks.trackConversion).not.toHaveBeenCalled();
  });
});
