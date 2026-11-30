import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  createServerClient: vi.fn((config: unknown) => config),
  getToken: vi.fn(async () => 'access-token'),
  revalidatePath: vi.fn(),
  cancel: vi.fn(),
  autoRenew: vi.fn(),
  pause: vi.fn(),
  resume: vi.fn(),
  retry: vi.fn(),
}));

vi.mock('@/auth', () => ({ auth: mocks.auth, getToken: mocks.getToken }));
vi.mock('react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react')>()),
  cache: <T extends (...args: never[]) => unknown>(fn: T) => fn,
}));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('@game-guild/client', () => ({
  createServerClient: mocks.createServerClient,
  GeneratedApi: {
    CommerceSubscriptionsModule: class {
      postSubscriptionsCancel = mocks.cancel;
      postSubscriptionsAutoRenew = mocks.autoRenew;
      postSubscriptionsPause = mocks.pause;
      postSubscriptionsResume = mocks.resume;
    },
    CommerceBillingInvoicesModule: class {
      postBillingInvoicesRetry = mocks.retry;
    },
  },
}));

import {
  cancelSubscriptionAction,
  pauseSubscriptionAction,
  resumeSubscriptionAction,
  retryInvoicePaymentAction,
  setSubscriptionAutoRenewAction,
} from './subscription-actions';

const done = () => ({ ok: true, data: undefined });
const refused = (status: number, message = 'refused') => ({
  ok: false,
  error: { name: 'ApiError', message, status, code: 'REFUSED' },
});

describe('subscription lifecycle actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.mockResolvedValue({ user: { id: 'actor' }, tenantId: 'tenant' });
    mocks.getToken.mockResolvedValue('access-token');
  });

  it("cancels at the buyer's request, with no end date, and refreshes the pages", async () => {
    mocks.cancel.mockResolvedValue(done());

    const result = await cancelSubscriptionAction(' sub-1 ');

    expect(result).toEqual({ success: true, outcome: 'cancelled', detail: null });
    expect(mocks.cancel).toHaveBeenCalledWith('sub-1', { reason: 'UserRequested' });
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it.each([[true], [false]])('sets automatic renewal to %s', async (autoRenew) => {
    mocks.autoRenew.mockResolvedValue(done());

    const result = await setSubscriptionAutoRenewAction('sub-1', autoRenew);

    expect(result.outcome).toBe('autoRenewChanged');
    expect(mocks.autoRenew).toHaveBeenCalledWith('sub-1', { autoRenew });
  });

  it('pauses with neither an end date nor a reason', async () => {
    mocks.pause.mockResolvedValue(done());

    const result = await pauseSubscriptionAction('sub-1');

    expect(result.outcome).toBe('paused');
    expect(mocks.pause).toHaveBeenCalledWith('sub-1', {});
  });

  it('resumes', async () => {
    mocks.resume.mockResolvedValue(done());

    const result = await resumeSubscriptionAction('sub-1');

    expect(result.outcome).toBe('resumed');
    expect(mocks.resume).toHaveBeenCalledWith('sub-1');
  });

  it('retries an invoice payment and refreshes the pages', async () => {
    mocks.retry.mockResolvedValue(done());

    const result = await retryInvoicePaymentAction(' inv-1 ');

    expect(result).toEqual({ success: true, outcome: 'paymentRetried', detail: null });
    expect(mocks.retry).toHaveBeenCalledWith('inv-1');
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/', 'layout');
  });

  it('asks for sign-in and calls nothing when there is no session', async () => {
    mocks.auth.mockResolvedValue(null);
    const expected = { success: false, outcome: 'signIn', detail: null };

    expect(await cancelSubscriptionAction('sub-1')).toEqual(expected);
    expect(await setSubscriptionAutoRenewAction('sub-1', true)).toEqual(expected);
    expect(await pauseSubscriptionAction('sub-1')).toEqual(expected);
    expect(await resumeSubscriptionAction('sub-1')).toEqual(expected);
    expect(await retryInvoicePaymentAction('inv-1')).toEqual(expected);
    expect(mocks.createServerClient).not.toHaveBeenCalled();
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('refuses a blank identifier without building a client', async () => {
    const expected = { success: false, outcome: 'notFound', detail: null };

    expect(await cancelSubscriptionAction('   ')).toEqual(expected);
    expect(await setSubscriptionAutoRenewAction('', true)).toEqual(expected);
    expect(await pauseSubscriptionAction(' ')).toEqual(expected);
    expect(await resumeSubscriptionAction('')).toEqual(expected);
    expect(await retryInvoicePaymentAction('  ')).toEqual(expected);
    expect(mocks.createServerClient).not.toHaveBeenCalled();
  });

  it.each([
    [401, 'signIn'],
    [403, 'notBuyer'],
    [404, 'notFound'],
    [422, 'stateChanged'],
    [429, 'rateLimited'],
    [500, 'failed'],
    [400, 'failed'],
  ])('reads a refused change by its status %i', async (status, outcome) => {
    mocks.cancel.mockResolvedValue(refused(status));

    const result = await cancelSubscriptionAction('sub-1');

    expect(result).toEqual({ success: false, outcome, detail: null });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it.each([
    [403, 'notBuyer'],
    [404, 'notFound'],
    [429, 'rateLimited'],
  ])('reads a refused payment retry by its status %i, keeping no detail', async (status, outcome) => {
    mocks.retry.mockResolvedValue(refused(status));

    expect(await retryInvoicePaymentAction('inv-1')).toEqual({ success: false, outcome, detail: null });
  });

  it.each([[400], [409], [500]])('keeps the server\'s reason when a payment retry fails with %i', async (status) => {
    mocks.retry.mockResolvedValue(refused(status, 'The invoice has no bound payment to retry.'));

    expect(await retryInvoicePaymentAction('inv-1')).toEqual({
      success: false,
      outcome: 'paymentFailed',
      detail: 'The invoice has no bound payment to retry.',
    });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it('keeps no detail when the failure comes without a message', async () => {
    mocks.retry.mockResolvedValue({ ok: false, error: { status: 400 } });

    expect(await retryInvoicePaymentAction('inv-1')).toEqual({ success: false, outcome: 'paymentFailed', detail: null });
  });

  it('turns a response the client throws on into a refusal', async () => {
    mocks.cancel.mockRejectedValue(new Error('Invalid response'));
    expect(await cancelSubscriptionAction('sub-1')).toEqual({ success: false, outcome: 'failed', detail: null });

    mocks.retry.mockRejectedValue(new Error('fetch failed'));
    expect(await retryInvoicePaymentAction('inv-1')).toEqual({ success: false, outcome: 'paymentFailed', detail: 'fetch failed' });

    // A validation failure is thrown as a bare object, not an Error.
    mocks.retry.mockRejectedValue({ name: 'ApiError', message: 'Request validation failed', status: 400 });
    expect(await retryInvoicePaymentAction('inv-1')).toEqual({ success: false, outcome: 'paymentFailed', detail: null });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});
