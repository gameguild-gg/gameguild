import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  postAuthStepUpChallenges: vi.fn(),
  postAuthStepUpChallengesSendEmailCode: vi.fn(),
  postAuthStepUpChallengesVerify: vi.fn(),
  getRetryAfter: vi.fn(),
}));

vi.mock('@/auth', () => ({ getToken: vi.fn().mockResolvedValue('synthetic-bearer') }));
vi.mock('@game-guild/client', () => ({
  createServerClient: vi.fn(() => ({})),
  getRetryAfter: mocks.getRetryAfter,
  GeneratedApi: {
    AuthStepUpModule: class {
      postAuthStepUpChallenges = mocks.postAuthStepUpChallenges;
      postAuthStepUpChallengesSendEmailCode = mocks.postAuthStepUpChallengesSendEmailCode;
      postAuthStepUpChallengesVerify = mocks.postAuthStepUpChallengesVerify;
    },
  },
}));

const {
  createStepUpChallengeAction,
  sendStepUpEmailCodeAction,
  verifyStepUpChallengeAction,
} = await import('./step-up-actions');
const {
  parseStepUpMetadata,
  STEP_UP_EMAIL_CODE_RESEND_WINDOW_SECONDS,
} = await import('./step-up-binding');

describe('parseStepUpMetadata (#1380 §D.2)', () => {
  it('returns null for non-step-up errors', () => {
    expect(parseStepUpMetadata(null)).toBeNull();
    expect(parseStepUpMetadata({ status: 403 })).toBeNull();
    expect(parseStepUpMetadata({ metadata: { stepUp: { stepUpRequired: false } } })).toBeNull();
  });

  it('extracts interactive methods, reason, and expiresAt from a 423/403 step-up error', () => {
    const parsed = parseStepUpMetadata({
      status: 423,
      metadata: {
        stepUp: {
          stepUpRequired: true,
          availableMethods: ['Email', 'Totp', 'WebAuthn', 'BackupCode'],
          reason: '  Trusting a device requires fresh verification.  ',
          expiresAt: '2026-12-02T23:30:00Z',
        },
      },
    });

    expect(parsed).toEqual({
      availableMethods: ['Email', 'Totp', 'BackupCode'],
      reason: 'Trusting a device requires fresh verification.',
      expiresAt: '2026-12-02T23:30:00Z',
    });
  });
});

describe('step-up-actions (#1380 §D.2)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getRetryAfter.mockReturnValue(undefined);
  });

  it('creates an operation-bound challenge and trims binding fields', async () => {
    mocks.postAuthStepUpChallenges.mockResolvedValue({
      ok: true,
      data: { challengeId: 'chg-1', expiresAt: '2026-12-02T23:30:00Z' },
    });

    const result = await createStepUpChallengeAction({
      operationType: ' trust-device ',
      targetReference: ' current-session ',
      payloadHash: ' abc123 ',
    });

    expect(result).toEqual({
      success: true,
      challengeId: 'chg-1',
      expiresAt: '2026-12-02T23:30:00Z',
    });
    expect(mocks.postAuthStepUpChallenges).toHaveBeenCalledWith({
      operationType: 'trust-device',
      targetReference: 'current-session',
      payloadHash: 'abc123',
    });
  });

  it('rejects incomplete bindings without calling the API', async () => {
    const result = await createStepUpChallengeAction({
      operationType: 'trust-device',
      targetReference: '',
      payloadHash: 'abc123',
    });

    expect(result.success).toBe(false);
    expect(mocks.postAuthStepUpChallenges).not.toHaveBeenCalled();
  });

  it('sends a step-up email code and returns the server masked destination and resend window', async () => {
    mocks.postAuthStepUpChallengesSendEmailCode.mockResolvedValue({
      ok: true,
      data: { emailMasked: 'a***@example.com', expiresInSeconds: 600 },
    });

    const result = await sendStepUpEmailCodeAction(' chg-1 ');

    expect(result).toEqual({
      success: true,
      emailMasked: 'a***@example.com',
      expiresInSeconds: 600,
      retryAfterSeconds: STEP_UP_EMAIL_CODE_RESEND_WINDOW_SECONDS,
    });
    expect(mocks.postAuthStepUpChallengesSendEmailCode).toHaveBeenCalledWith('chg-1');
  });

  it('forwards Retry-After when the resend throttle rejects a step-up email code request', async () => {
    const rateLimitError = { status: 429, code: 'RATE_LIMITED', message: 'Please wait before requesting another code.' };
    mocks.postAuthStepUpChallengesSendEmailCode.mockResolvedValue({ ok: false, error: rateLimitError });
    mocks.getRetryAfter.mockReturnValue(42);

    const result = await sendStepUpEmailCodeAction('chg-1');

    expect(result).toEqual({
      success: false,
      message: 'Please wait before requesting another code.',
      retryAfterSeconds: 42,
    });
  });

  it('fails closed when the API sends no masked destination', async () => {
    mocks.postAuthStepUpChallengesSendEmailCode.mockResolvedValue({
      ok: true,
      data: { expiresInSeconds: 600 },
    });

    const result = await sendStepUpEmailCodeAction('chg-1');
    expect(result.success).toBe(false);
  });

  it('verifies a step-up challenge and returns the single-use receipt', async () => {
    mocks.postAuthStepUpChallengesVerify.mockResolvedValue({
      ok: true,
      data: { receipt: 'rcpt-xyz', expiresAt: '2026-12-02T23:35:00Z' },
    });

    const result = await verifyStepUpChallengeAction({
      challengeId: ' chg-1 ',
      method: 'Email',
      evidence: ' 654321 ',
    });

    expect(result).toEqual({
      success: true,
      receipt: 'rcpt-xyz',
      expiresAt: '2026-12-02T23:35:00Z',
    });
    expect(mocks.postAuthStepUpChallengesVerify).toHaveBeenCalledWith('chg-1', {
      method: 'Email',
      evidence: '654321',
    });
  });

  it('returns the API error message when verification fails', async () => {
    mocks.postAuthStepUpChallengesVerify.mockResolvedValue({
      ok: false,
      error: { status: 400, message: 'Invalid verification code' },
    });

    const result = await verifyStepUpChallengeAction({
      challengeId: 'chg-1',
      method: 'Totp',
      evidence: '000000',
    });

    expect(result).toEqual({
      success: false,
      message: 'Invalid verification code',
    });
  });
});
