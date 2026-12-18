import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  postAuthEmailChange: vi.fn(),
  postAuthEmailChangeConfirm: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock('@/auth', () => ({ getToken: vi.fn().mockResolvedValue('token') }));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('@game-guild/client', () => ({
  createServerClient: vi.fn(() => ({})),
  // The client's own guard: only a rate-limit error carries a wait.
  getRetryAfter: (error: { status?: number; retryAfter?: number }) =>
    error.status === 429 ? error.retryAfter : undefined,
  GeneratedApi: {
    AuthModule: class {
      postAuthEmailChange = mocks.postAuthEmailChange;
      postAuthEmailChangeConfirm = mocks.postAuthEmailChangeConfirm;
    },
  },
}));

const { confirmEmailChangeAction, requestEmailChangeAction } = await import('./email-change-action');

const SETTINGS_ACCOUNT_PATH = '/workspace/settings/account';

function apiError(status: number, message: string, detail?: string, retryAfter?: number) {
  return {
    ok: false as const,
    error: { name: 'ApiError' as const, status, code: 'RATE_LIMITED' as const, message, detail, retryAfter },
  };
}

describe('email-change actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('requestEmailChangeAction', () => {
    it('sends the new address and the current password, and brings back where the code went', async () => {
      mocks.postAuthEmailChange.mockResolvedValue({
        ok: true, data: { emailMasked: 'n***@example.com', expiresInSeconds: 600, retryAfterSeconds: 60 },
      });

      await expect(requestEmailChangeAction({ newEmail: 'new@example.com', currentPassword: 'secret' })).resolves.toEqual({
        success: true, status: 'sent', emailMasked: 'n***@example.com', expiresInSeconds: 600, retryAfterSeconds: 60,
      });
      expect(mocks.postAuthEmailChange).toHaveBeenCalledWith({ newEmail: 'new@example.com', currentPassword: 'secret' });
    });

    it('fails closed when no destination comes back', async () => {
      mocks.postAuthEmailChange.mockResolvedValue({ ok: true, data: {} });

      await expect(requestEmailChangeAction({ newEmail: 'new@example.com', currentPassword: 'secret' })).resolves.toEqual({
        success: false, status: 'error',
      });
    });

    it('brings the API reason for a refusal', async () => {
      mocks.postAuthEmailChange.mockResolvedValue(apiError(400, 'Bad Request', 'Your current password is incorrect.'));

      await expect(requestEmailChangeAction({ newEmail: 'new@example.com', currentPassword: 'wrong' })).resolves.toEqual({
        success: false, status: 'refused', message: 'Your current password is incorrect.',
      });
    });

    it('tells an address in use apart from a refusal', async () => {
      mocks.postAuthEmailChange.mockResolvedValue(apiError(409, 'Conflict', 'That email address is already in use.'));

      const result = await requestEmailChangeAction({ newEmail: 'taken@example.com', currentPassword: 'secret' });

      expect(result).toMatchObject({ success: false, status: 'inUse', message: 'That email address is already in use.' });
    });

    it('brings back how long to wait when the API throttles the request', async () => {
      mocks.postAuthEmailChange.mockResolvedValue(apiError(429, 'Too Many Requests', 'A confirmation code was sent recently.', 37));

      await expect(requestEmailChangeAction({ newEmail: 'new@example.com', currentPassword: 'secret' })).resolves.toEqual({
        success: false, status: 'throttled', retryAfterSeconds: 37, message: 'A confirmation code was sent recently.',
      });
    });

    it.each([
      [401, 'unauthorized'],
      [500, 'error'],
    ])('classifies a %i as %s without inventing a reason', async (status, expected) => {
      mocks.postAuthEmailChange.mockResolvedValue(apiError(status, 'failure'));

      await expect(requestEmailChangeAction({ newEmail: 'new@example.com', currentPassword: 'secret' })).resolves.toEqual({
        success: false, status: expected,
      });
    });
  });

  describe('confirmEmailChangeAction', () => {
    it('sends the trimmed code and brings back the confirmed address', async () => {
      mocks.postAuthEmailChangeConfirm.mockResolvedValue({ ok: true, data: { emailMasked: 'n***@example.com' } });

      await expect(confirmEmailChangeAction(' 123456 ')).resolves.toEqual({
        success: true, status: 'confirmed', emailMasked: 'n***@example.com',
      });
      expect(mocks.postAuthEmailChangeConfirm).toHaveBeenCalledWith({ code: '123456' });
      expect(mocks.revalidatePath).toHaveBeenCalledWith(SETTINGS_ACCOUNT_PATH);
    });

    it('does not refresh the page when the code was refused', async () => {
      mocks.postAuthEmailChangeConfirm.mockResolvedValue(apiError(400, 'Bad Request', 'The code is wrong or has expired'));

      await expect(confirmEmailChangeAction('000000')).resolves.toEqual({
        success: false, status: 'refused', message: 'The code is wrong or has expired',
      });
      expect(mocks.revalidatePath).not.toHaveBeenCalled();
    });

    it('tells an address taken meanwhile apart from a wrong code', async () => {
      mocks.postAuthEmailChangeConfirm.mockResolvedValue(apiError(409, 'Conflict'));

      await expect(confirmEmailChangeAction('123456')).resolves.toEqual({ success: false, status: 'inUse' });
    });

    it('fails closed when no confirmed destination comes back', async () => {
      mocks.postAuthEmailChangeConfirm.mockResolvedValue({ ok: true, data: {} });

      await expect(confirmEmailChangeAction('123456')).resolves.toEqual({ success: false, status: 'error' });
      expect(mocks.revalidatePath).not.toHaveBeenCalled();
    });
  });
});
