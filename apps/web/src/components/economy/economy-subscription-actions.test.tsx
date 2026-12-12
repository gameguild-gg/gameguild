import type { CommerceSubscriptionsSubscription, CommerceSubscriptionsSubscriptionInvoiceDto } from '@game-guild/client';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  refresh: vi.fn(),
  cancel: vi.fn(),
  autoRenew: vi.fn(),
  pause: vi.fn(),
  resume: vi.fn(),
  retry: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
vi.mock('@/lib/economy/subscription-actions', () => ({
  cancelSubscriptionAction: mocks.cancel,
  pauseSubscriptionAction: mocks.pause,
  resumeSubscriptionAction: mocks.resume,
  retryInvoicePaymentAction: mocks.retry,
  setSubscriptionAutoRenewAction: mocks.autoRenew,
}));

import { EconomySubscriptionActions, subscriptionCapabilities } from './economy-subscription-actions';

function subscription(overrides: Partial<CommerceSubscriptionsSubscription> = {}): CommerceSubscriptionsSubscription {
  return { id: 'sub-1', planId: 'plan-1', status: 'Active', autoRenew: true, ...overrides };
}

function invoice(overrides: Partial<CommerceSubscriptionsSubscriptionInvoiceDto> = {}): CommerceSubscriptionsSubscriptionInvoiceDto {
  return { id: 'inv-1', invoiceNumber: 'INV-001', amount: 12, currency: 'USD', status: 'PastDue', ...overrides };
}

const success = (outcome: string) => ({ success: true, outcome, detail: null });
const refusal = (outcome: string, detail: string | null = null) => ({ success: false, outcome, detail });

const NOTHING = { canAutoRenew: false, canPause: false, canResume: false, canCancel: false, settleFirst: false, ended: null };

describe('subscriptionCapabilities', () => {
  it.each([
    ['PendingActivation', { ...NOTHING, canAutoRenew: true, canCancel: true }],
    ['Active', { ...NOTHING, canAutoRenew: true, canPause: true, canCancel: true }],
    ['Trialing', { ...NOTHING, canAutoRenew: true, canCancel: true }],
    ['PastDue', { ...NOTHING, canAutoRenew: true, canCancel: true }],
    ['Suspended', { ...NOTHING, canResume: true, canCancel: true }],
    ['Cancelled', { ...NOTHING, ended: 'cancelled' }],
    ['Expired', { ...NOTHING, ended: 'expired' }],
  ])('offers only what the %s state allows', (status, expected) => {
    expect(subscriptionCapabilities(subscription({ status: status as CommerceSubscriptionsSubscription['status'] }), [])).toEqual(expected);
  });

  it('treats a subscription without a status as pending', () => {
    expect(subscriptionCapabilities({ id: 'sub-1', planId: 'plan-1', createdAt: '', createdByUserId: '', updatedAt: '' }, [])).toEqual({
      ...NOTHING,
      canAutoRenew: true,
      canCancel: true,
    });
  });

  it('offers no way back from a suspension over a payment', () => {
    const suspended = subscription({ status: 'Suspended', metadata: '{"suspensionReason":"payment_retry_exhausted"}' });
    expect(subscriptionCapabilities(suspended, []).canResume).toBe(false);
    expect(
      subscriptionCapabilities(subscription({ status: 'Suspended', metadata: '{"suspensionReason":"payment_refund_issued"}' }), []).canResume,
    ).toBe(false);
  });

  it('offers resume for a suspension the buyer asked for, by any other reason', () => {
    const suspended = subscription({ status: 'Suspended', metadata: '{"suspensionReason":"buyer_paused"}' });

    expect(subscriptionCapabilities(suspended, []).canResume).toBe(true);
  });

  it('withholds resume while an invoice is owed, and says so', () => {
    const suspended = subscription({ status: 'Suspended' });

    expect(subscriptionCapabilities(suspended, [invoice({ status: 'Open' })])).toEqual({ ...NOTHING, canCancel: true, settleFirst: true });
    expect(subscriptionCapabilities(suspended, [invoice({ status: 'PastDue' })]).settleFirst).toBe(true);
    expect(subscriptionCapabilities(suspended, [invoice({ status: 'Paid' })]).canResume).toBe(true);
  });
});

describe('EconomySubscriptionActions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('offers an active subscription the switch, pause and cancel, and takes no step unasked', () => {
    render(<EconomySubscriptionActions invoices={[]} subscription={subscription()} />);

    expect(screen.getByRole('switch', { name: 'subscriptions.actions.autoRenew' })).toBeChecked();
    expect(screen.getByRole('button', { name: 'subscriptions.actions.pause' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'subscriptions.actions.cancel' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'subscriptions.actions.resume' })).not.toBeInTheDocument();
    expect(screen.queryByText('subscriptions.actions.retryTitle')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(mocks.cancel).not.toHaveBeenCalled();
    expect(mocks.pause).not.toHaveBeenCalled();
  });

  it.each([
    [true, false],
    [false, true],
  ])('sends the switch from %s', async (before, after) => {
    mocks.autoRenew.mockResolvedValue(success('autoRenewChanged'));
    render(<EconomySubscriptionActions invoices={[]} subscription={subscription({ autoRenew: before })} />);

    fireEvent.click(screen.getByRole('switch', { name: 'subscriptions.actions.autoRenew' }));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('subscriptions.actions.outcomes.autoRenewChanged'));
    expect(mocks.autoRenew).toHaveBeenCalledWith('sub-1', after);
    expect(mocks.refresh).toHaveBeenCalledOnce();
  });

  it('sends the switch for a subscription that carries no id or renewal flag', async () => {
    mocks.autoRenew.mockResolvedValue(success('autoRenewChanged'));
    render(<EconomySubscriptionActions invoices={[]} subscription={{ planId: 'plan-1', status: 'Active', createdAt: '', createdByUserId: '', updatedAt: '' }} />);

    expect(screen.getByRole('switch', { name: 'subscriptions.actions.autoRenew' })).not.toBeChecked();
    fireEvent.click(screen.getByRole('switch', { name: 'subscriptions.actions.autoRenew' }));

    await waitFor(() => expect(mocks.autoRenew).toHaveBeenCalledWith('', true));
  });

  it('cancelling asks first, says what it does, and does nothing when the buyer keeps it', async () => {
    mocks.cancel.mockResolvedValue(success('cancelled'));
    render(<EconomySubscriptionActions invoices={[]} subscription={subscription()} />);

    fireEvent.click(screen.getByRole('button', { name: 'subscriptions.actions.cancel' }));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent('subscriptions.actions.cancelTitle');
    expect(dialog).toHaveTextContent('subscriptions.actions.cancelBody');
    expect(mocks.cancel).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'subscriptions.actions.keep' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(mocks.cancel).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'subscriptions.actions.cancel' }));
    fireEvent.click(await screen.findByRole('button', { name: 'subscriptions.actions.cancelConfirm' }));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('subscriptions.actions.outcomes.cancelled'));
    expect(mocks.cancel).toHaveBeenCalledWith('sub-1');
    expect(mocks.refresh).toHaveBeenCalledOnce();
  });

  it('pausing asks first, and a refusal is reported in the page\'s own words', async () => {
    mocks.pause.mockResolvedValue(refusal('stateChanged'));
    render(<EconomySubscriptionActions invoices={[]} subscription={subscription()} />);

    fireEvent.click(screen.getByRole('button', { name: 'subscriptions.actions.pause' }));
    expect(await screen.findByRole('alertdialog')).toHaveTextContent('subscriptions.actions.pauseBody');
    fireEvent.click(screen.getByRole('button', { name: 'subscriptions.actions.pauseConfirm' }));

    const notice = await screen.findByRole('alert');
    expect(notice).toHaveTextContent('subscriptions.actions.notDone');
    expect(notice).toHaveTextContent('subscriptions.actions.outcomes.stateChanged');
    expect(mocks.pause).toHaveBeenCalledWith('sub-1');
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it('resumes a subscription the buyer paused', async () => {
    mocks.resume.mockResolvedValue(success('resumed'));
    render(<EconomySubscriptionActions invoices={[]} subscription={subscription({ status: 'Suspended', autoRenew: false })} />);

    fireEvent.click(screen.getByRole('button', { name: 'subscriptions.actions.resume' }));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('subscriptions.actions.outcomes.resumed'));
    expect(mocks.resume).toHaveBeenCalledWith('sub-1');
    expect(mocks.refresh).toHaveBeenCalledOnce();
  });

  it('offers a suspension over a payment no way back but paying what is owed', async () => {
    mocks.retry.mockResolvedValue(success('paymentRetried'));
    render(
      <EconomySubscriptionActions
        invoices={[invoice({ status: 'Open' }), invoice({ id: 'inv-2', invoiceNumber: 'INV-002', status: 'Paid' }), invoice({ status: 'PastDue' })]}
        subscription={subscription({ status: 'Suspended', metadata: '{"suspensionReason":"payment_retry_exhausted"}' })}
      />,
    );

    expect(screen.queryByRole('button', { name: 'subscriptions.actions.resume' })).not.toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    expect(screen.getByText('subscriptions.actions.retryHint')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'subscriptions.actions.retry' })).toHaveLength(2);

    fireEvent.click(screen.getAllByRole('button', { name: 'subscriptions.actions.retry' })[0]);

    await waitFor(() => expect(mocks.retry).toHaveBeenCalledWith('inv-1'));
    expect(screen.getByRole('alert')).toHaveTextContent('subscriptions.actions.outcomes.paymentRetried');
  });

  it('tells a suspended buyer to settle the outstanding invoice before resuming', () => {
    render(<EconomySubscriptionActions invoices={[invoice({ status: 'Open', invoiceNumber: undefined })]} subscription={subscription({ status: 'Suspended' })} />);

    expect(screen.queryByRole('button', { name: 'subscriptions.actions.resume' })).not.toBeInTheDocument();
    expect(screen.getByText('subscriptions.actions.settleFirst')).toBeInTheDocument();
    expect(screen.getByText(/inv-1 · /)).toBeInTheDocument();
  });

  it('reports the server\'s reason when a payment retry is refused', async () => {
    mocks.retry.mockResolvedValue(refusal('paymentFailed', 'Maximum retry attempts (4) reached'));
    render(<EconomySubscriptionActions invoices={[invoice()]} subscription={subscription({ status: 'PastDue' })} />);

    fireEvent.click(screen.getByRole('button', { name: 'subscriptions.actions.retry' }));

    const notice = await screen.findByRole('alert');
    expect(notice).toHaveTextContent('subscriptions.actions.outcomes.paymentFailed');
    expect(notice).toHaveTextContent('Maximum retry attempts (4) reached');
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it('gives no retry to an invoice that is settled, without an id, or without a status', () => {
    render(
      <EconomySubscriptionActions
        invoices={[invoice({ status: 'Paid' }), invoice({ id: undefined }), invoice({ status: undefined })]}
        subscription={subscription({ status: 'PastDue' })}
      />,
    );

    expect(screen.queryByRole('button', { name: 'subscriptions.actions.retry' })).not.toBeInTheDocument();
    expect(screen.queryByText('subscriptions.actions.retryTitle')).not.toBeInTheDocument();
  });

  it.each([
    ['Cancelled', 'subscriptions.actions.ended.cancelled'],
    ['Expired', 'subscriptions.actions.ended.expired'],
  ])('offers a %s subscription nothing but the way back to the store', (status, message) => {
    render(<EconomySubscriptionActions invoices={[]} subscription={subscription({ status: status as CommerceSubscriptionsSubscription['status'] })} />);

    expect(screen.getByText(message)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });

  it('still lets a cancelled subscription pay what it owes', async () => {
    mocks.retry.mockResolvedValue(success('paymentRetried'));
    render(<EconomySubscriptionActions invoices={[invoice()]} subscription={subscription({ status: 'Cancelled' })} />);

    expect(screen.getByText('subscriptions.actions.ended.cancelled')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'subscriptions.actions.retry' }));

    await waitFor(() => expect(mocks.retry).toHaveBeenCalledWith('inv-1'));
    expect(screen.getByRole('alert')).toHaveTextContent('subscriptions.actions.outcomes.paymentRetried');
  });

  it('waits while an action is in flight, and gives the controls back when it settles', async () => {
    // The promise is settled at the end: one left pending for ever keeps every later transition
    // in this worker pending, which the tests after this one rely on not happening.
    let finish: (result: { success: boolean; outcome: string; detail: null }) => void = () => undefined;
    mocks.pause.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    render(<EconomySubscriptionActions invoices={[]} subscription={subscription()} />);

    fireEvent.click(screen.getByRole('button', { name: 'subscriptions.actions.pause' }));
    fireEvent.click(await screen.findByRole('button', { name: 'subscriptions.actions.pauseConfirm' }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'subscriptions.actions.cancel' })).toBeDisabled());
    // The switch is not a native button: it tells assistive technology it is off, and leaves the tab order.
    const renew = screen.getByRole('switch', { name: 'subscriptions.actions.autoRenew' });
    expect(renew).toHaveAttribute('aria-disabled', 'true');
    expect(renew).toHaveAttribute('tabindex', '-1');

    finish(success('paused'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'subscriptions.actions.cancel' })).toBeEnabled(), { timeout: 4000 });
  });

  it('clears the previous notice when another action starts, and shows the new one', async () => {
    mocks.autoRenew.mockResolvedValue(success('autoRenewChanged'));
    let finishPause: (result: { success: boolean; outcome: string; detail: null }) => void = () => undefined;
    mocks.pause.mockReturnValue(
      new Promise((resolve) => {
        finishPause = resolve;
      }),
    );
    render(<EconomySubscriptionActions invoices={[]} subscription={subscription()} />);

    fireEvent.click(screen.getByRole('switch', { name: 'subscriptions.actions.autoRenew' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('subscriptions.actions.outcomes.autoRenewChanged'));

    const pause = screen.getByRole('button', { name: 'subscriptions.actions.pause' });
    await waitFor(() => expect(pause).toBeEnabled(), { timeout: 4000 });
    fireEvent.click(pause);
    fireEvent.click(await screen.findByRole('button', { name: 'subscriptions.actions.pauseConfirm' }));

    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    finishPause(success('paused'));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('subscriptions.actions.outcomes.paused'));
  });

  it.each([
    ['resume', 'Suspended'],
    ['switch', 'Active'],
  ])('gives the controls back once the %s action has completed', async (control, status) => {
    mocks.resume.mockResolvedValue(success('resumed'));
    mocks.autoRenew.mockResolvedValue(success('autoRenewChanged'));
    render(<EconomySubscriptionActions invoices={[]} subscription={subscription({ status: status as CommerceSubscriptionsSubscription['status'] })} />);

    fireEvent.click(
      control === 'switch'
        ? screen.getByRole('switch', { name: 'subscriptions.actions.autoRenew' })
        : screen.getByRole('button', { name: 'subscriptions.actions.resume' }),
    );
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('subscriptions.actions.done'));

    // Under a loaded runner the commit that hands the controls back trails the notice by a moment.
    await waitFor(() => expect(screen.getByRole('button', { name: 'subscriptions.actions.cancel' })).toBeEnabled(), { timeout: 4000 });
  });

  it('reports a call that never reached the action', async () => {
    mocks.resume.mockRejectedValue(new Error('network'));
    render(<EconomySubscriptionActions invoices={[]} subscription={subscription({ status: 'Suspended' })} />);

    fireEvent.click(screen.getByRole('button', { name: 'subscriptions.actions.resume' }));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('subscriptions.actions.outcomes.failed'));
    expect(mocks.refresh).not.toHaveBeenCalled();
  });
});
