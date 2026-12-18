import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import enMessages from '@/i18n/messages/en-US.json';
import type { StepUpChallengeRequirement } from '@/lib/auth/step-up-binding';

const mocks = vi.hoisted(() => ({
  createStepUpChallengeAction: vi.fn(),
  sendStepUpEmailCodeAction: vi.fn(),
  verifyStepUpChallengeAction: vi.fn(),
}));

vi.mock('@/lib/auth/step-up-actions', () => ({
  createStepUpChallengeAction: mocks.createStepUpChallengeAction,
  sendStepUpEmailCodeAction: mocks.sendStepUpEmailCodeAction,
  verifyStepUpChallengeAction: mocks.verifyStepUpChallengeAction,
}));

const { StepUpGate } = await import('./step-up-gate');

const BINDING = {
  operationType: 'trust-device',
  targetReference: 'current-session',
  payloadHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
};

function renderGate(props: {
  open?: boolean;
  requirement: StepUpChallengeRequirement | null;
  onVerified?: (receipt: string) => void;
  onOpenChange?: (open: boolean) => void;
}) {
  return render(
    <NextIntlClientProvider locale="en-US" messages={enMessages}>
      <StepUpGate
        open={props.open ?? true}
        onOpenChange={props.onOpenChange ?? vi.fn()}
        requirement={props.requirement}
        onVerified={props.onVerified ?? vi.fn()}
      />
    </NextIntlClientProvider>,
  );
}

describe('StepUpGate (#1380 §D.2)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createStepUpChallengeAction.mockResolvedValue({
      success: true,
      challengeId: 'chg-1',
      expiresAt: '2026-12-02T23:30:00Z',
    });
    mocks.sendStepUpEmailCodeAction.mockResolvedValue({
      success: true,
      emailMasked: 'a***@example.com',
      expiresInSeconds: 600,
      retryAfterSeconds: 60,
    });
    mocks.verifyStepUpChallengeAction.mockResolvedValue({
      success: true,
      receipt: 'stepup-receipt-1',
      expiresAt: '2026-12-02T23:35:00Z',
    });
  });

  it('completes the email step-up flow through the shared EmailCodeVerifyPanel', async () => {
    const onVerified = vi.fn();
    renderGate({
      requirement: {
        binding: BINDING,
        availableMethods: ['Email', 'Totp'],
        reason: 'Trusting a device requires fresh verification.',
      },
      onVerified,
    });

    await waitFor(() => expect(mocks.createStepUpChallengeAction).toHaveBeenCalledWith(BINDING));
    const sendButton = await screen.findByRole('button', { name: 'Send a code' });
    fireEvent.click(sendButton);

    await waitFor(() => expect(mocks.sendStepUpEmailCodeAction).toHaveBeenCalledWith('chg-1'));
    expect(await screen.findByTestId('step-up-email-sent')).toHaveTextContent(
      'We sent a code to a***@example.com. It expires in 10 minutes.',
    );
    expect(screen.getByRole('button', { name: /Resend in \d+s/ })).toBeDisabled();

    fireEvent.change(screen.getByLabelText('Email verification code'), { target: { value: '654321' } });
    fireEvent.click(screen.getByRole('button', { name: 'Verify and continue' }));

    await waitFor(() =>
      expect(mocks.verifyStepUpChallengeAction).toHaveBeenCalledWith({
        challengeId: 'chg-1',
        method: 'Email',
        evidence: '654321',
      }),
    );
    await waitFor(() => expect(onVerified).toHaveBeenCalledWith('stepup-receipt-1'));
  });

  it('allows switching from Email to Authenticator app or Recovery code and verifies with the chosen factor', async () => {
    const onVerified = vi.fn();
    renderGate({
      requirement: {
        binding: BINDING,
        availableMethods: ['Email', 'Totp', 'BackupCode'],
      },
      onVerified,
    });

    const totpRadio = await screen.findByRole('radio', { name: 'Authenticator app' });
    fireEvent.click(totpRadio);

    fireEvent.change(screen.getByLabelText('Authenticator code'), { target: { value: '112233' } });
    fireEvent.click(screen.getByRole('button', { name: 'Verify and continue' }));

    await waitFor(() =>
      expect(mocks.verifyStepUpChallengeAction).toHaveBeenCalledWith({
        challengeId: 'chg-1',
        method: 'Totp',
        evidence: '112233',
      }),
    );
    await waitFor(() => expect(onVerified).toHaveBeenCalledWith('stepup-receipt-1'));
  });

  it('shows enrollment guidance and skips challenge creation when no interactive factors are enrolled', () => {
    renderGate({
      requirement: {
        binding: BINDING,
        availableMethods: [],
      },
    });

    expect(screen.getByRole('alert')).toHaveTextContent(/Multi-factor authentication/);
    expect(mocks.createStepUpChallengeAction).not.toHaveBeenCalled();
  });

  it('surfaces challenge creation failure with a Retry button that creates the challenge on retry', async () => {
    mocks.createStepUpChallengeAction
      .mockResolvedValueOnce({ success: false, message: 'Service temporarily unavailable.' })
      .mockResolvedValueOnce({ success: true, challengeId: 'chg-2' });

    renderGate({
      requirement: {
        binding: BINDING,
        availableMethods: ['Totp'],
      },
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('Service temporarily unavailable.');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    await waitFor(() => expect(mocks.createStepUpChallengeAction).toHaveBeenCalledTimes(2));
    expect(await screen.findByLabelText('Authenticator code')).toBeInTheDocument();
  });

  it('surfaces a rejected challenge action as the challengeFailed error with retry (#1570)', async () => {
    mocks.createStepUpChallengeAction
      .mockRejectedValueOnce(new Error('action threw'))
      .mockResolvedValueOnce({ success: true, challengeId: 'chg-2' });

    renderGate({
      requirement: {
        binding: BINDING,
        availableMethods: ['Totp'],
      },
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not start verification. Please try again.');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    await waitFor(() => expect(mocks.createStepUpChallengeAction).toHaveBeenCalledTimes(2));
    expect(await screen.findByLabelText('Authenticator code')).toBeInTheDocument();
  });

  it('honors Retry-After cooldown and displays the API error when sending an email code is throttled', async () => {
    mocks.sendStepUpEmailCodeAction.mockResolvedValue({
      success: false,
      message: 'Please wait before requesting another code.',
      retryAfterSeconds: 35,
    });

    renderGate({
      requirement: {
        binding: BINDING,
        availableMethods: ['Email'],
      },
    });

    const sendButton = await screen.findByRole('button', { name: 'Send a code' });
    fireEvent.click(sendButton);

    expect(await screen.findByRole('alert')).toHaveTextContent('Please wait before requesting another code.');
    expect(screen.getByRole('button', { name: /Resend in \d+s/ })).toBeDisabled();
  });
});
