import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  begin: vi.fn(),
  execute: vi.fn(),
  verify: vi.fn(),
  sendEmail: vi.fn(),
  refresh: vi.fn(),
  hasTranslation: true,
}));

vi.mock('@/lib/economy/console-actions', () => ({
  beginEconomyConsoleStepUpAction: mocks.begin,
  executeEconomyConsoleAction: mocks.execute,
  sendEconomyConsoleStepUpEmailCodeAction: mocks.sendEmail,
  verifyEconomyConsoleStepUpAction: mocks.verify,
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock('next-intl', () => ({
  useTranslations: () => {
    const translate = (key: string) => key;
    translate.has = () => mocks.hasTranslation;
    return translate;
  },
}));

import { EconomyConsoleActions, minutesLive, secondsUntil } from './economy-console-actions';

describe('EconomyConsoleActions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.hasTranslation = true;
    mocks.begin.mockResolvedValue({ success: true, message: 'challenge', challengeId: 'challenge-1' });
    mocks.verify.mockResolvedValue({ success: true, message: 'verified', receipt: 'receipt-1' });
    mocks.execute.mockResolvedValue({ success: true, message: 'recorded' });
    mocks.sendEmail.mockResolvedValue({
      success: true, message: 'Email code sent.', emailMasked: 'a***@example.test', expiresInSeconds: 600, retryAfterSeconds: 60,
    });
  });

  // The step-up box is built by an async transition, and under a loaded machine the
  // default one-second waits lose races they should not be in. Every step that follows
  // a transition waits for what it needs instead of assuming the next render has landed.
  const settled = { timeout: 5000 };

  async function clickWhenEnabled(name: string) {
    const button = await screen.findByRole('button', { name }, settled);
    await waitFor(() => expect(button).toBeEnabled(), settled);
    fireEvent.click(button);
    return button;
  }

  async function beginChallenge() {
    render(<EconomyConsoleActions surface="policies" />);
    fireEvent.change(screen.getByLabelText('selectAction'), { target: { value: 'policy.approve' } });
    await clickWhenEnabled('beginMfa');
    await screen.findByText('mfaTitle', {}, settled);
  }

  async function expectVerifiedWith(code: string, method: 'Totp' | 'Email') {
    fireEvent.change(screen.getByPlaceholderText(method === 'Email' ? 'emailCode' : 'mfaCode'), { target: { value: code } });
    await clickWhenEnabled('verifyAndExecute');
    await waitFor(() => expect(mocks.verify).toHaveBeenCalledWith('challenge-1', code, method), settled);
  }

  it('executes an ordinary operational command and refreshes its records', async () => {
    render(<EconomyConsoleActions surface="ledger" />);
    fireEvent.click(screen.getByRole('button', { name: 'execute' }));
    await waitFor(() => expect(mocks.execute).toHaveBeenCalledWith('ledger.verify', {}));
    expect(await screen.findByText('recorded')).toBeInTheDocument();
    expect(mocks.refresh).toHaveBeenCalled();
  });

  it('binds a critical command to MFA and consumes the opaque receipt immediately', async () => {
    render(<EconomyConsoleActions surface="policies" />);
    fireEvent.change(screen.getByLabelText('selectAction'), { target: { value: 'policy.approve' } });
    fireEvent.change(screen.getByLabelText('policyId'), { target: { value: '11111111-2222-3333-4444-555555555555' } });
    fireEvent.click(screen.getByRole('button', { name: 'beginMfa' }));
    await screen.findByText('mfaTitle');
    fireEvent.change(screen.getByPlaceholderText('mfaCode'), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'verifyAndExecute' }));
    await waitFor(() => expect(mocks.verify).toHaveBeenCalledWith('challenge-1', '123456', 'Totp'));
    expect(mocks.execute).toHaveBeenCalledWith(
      'policy.approve',
      expect.objectContaining({ policyId: '11111111-2222-3333-4444-555555555555' }),
      'receipt-1',
    );
  });

  it('emails a code for the challenge and verifies with it (#1380)', async () => {
    await beginChallenge();
    await clickWhenEnabled('emailSend');
    await waitFor(() => expect(mocks.sendEmail).toHaveBeenCalledWith('challenge-1'), settled);
    expect(await screen.findByTestId('economy-step-up-email-sent', {}, settled)).toHaveTextContent('emailSent');
    expect(screen.getByPlaceholderText('emailCode')).toBeInTheDocument();
    // A resend waits for the API's own number of seconds; the countdown lands one commit later.
    expect(await screen.findByRole('button', { name: 'emailResendIn' }, settled)).toBeDisabled();
    await expectVerifiedWith('654321', 'Email');
    expect(mocks.execute).toHaveBeenCalledWith(
      'policy.approve',
      expect.objectContaining({ policyId: '' }),
      'receipt-1',
    );
  });

  it('keeps the authenticator path and says so when the email code was not sent', async () => {
    mocks.sendEmail.mockResolvedValueOnce({ success: false, message: 'Email MFA is not enrolled for this account.' });
    await beginChallenge();
    await clickWhenEnabled('emailSend');
    expect(await screen.findByText('Email MFA is not enrolled for this account.', {}, settled)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('mfaCode')).toBeInTheDocument();
    await expectVerifiedWith('123456', 'Totp');
  });

  it('lets the user fall back to the authenticator after asking for an email code', async () => {
    await beginChallenge();
    await clickWhenEnabled('emailSend');
    await screen.findByTestId('economy-step-up-email-sent', {}, settled);
    await clickWhenEnabled('emailUseAuthenticator');
    await waitFor(() => expect(screen.queryByTestId('economy-step-up-email-sent')).not.toBeInTheDocument(), settled);
    await expectVerifiedWith('123456', 'Totp');
  });

  it('cancelling a challenge forgets the emailed code with it', async () => {
    await beginChallenge();
    await clickWhenEnabled('emailSend');
    await screen.findByTestId('economy-step-up-email-sent', {}, settled);
    await clickWhenEnabled('cancel');
    await waitFor(() => expect(screen.queryByText('mfaTitle')).not.toBeInTheDocument(), settled);
    await clickWhenEnabled('beginMfa');
    await screen.findByText('mfaTitle', {}, settled);
    expect(screen.queryByTestId('economy-step-up-email-sent')).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText('mfaCode')).toBeInTheDocument();
  });

  it('leaves no stale countdown on the challenge that follows a finished one (#1380)', async () => {
    await beginChallenge();
    await clickWhenEnabled('emailSend');
    await screen.findByTestId('economy-step-up-email-sent', {}, settled);
    // Verified inside the resend window, which is the ordinary pace.
    await expectVerifiedWith('654321', 'Email');
    await waitFor(() => expect(screen.queryByText('mfaTitle')).not.toBeInTheDocument(), settled);

    await clickWhenEnabled('beginMfa');
    await screen.findByText('mfaTitle', {}, settled);

    // A countdown that outlived its challenge would disable this button for good.
    expect(await screen.findByRole('button', { name: 'emailSend' }, settled)).toBeEnabled();
  });

  it('forgets the typed code when the factor changes (#1380)', async () => {
    await beginChallenge();
    fireEvent.change(screen.getByPlaceholderText('mfaCode'), { target: { value: '123456' } });
    await clickWhenEnabled('emailSend');
    await screen.findByTestId('economy-step-up-email-sent', {}, settled);
    // An authenticator code is no evidence for the email factor, and the reverse.
    expect(screen.getByPlaceholderText('emailCode')).toHaveValue('');

    fireEvent.change(screen.getByPlaceholderText('emailCode'), { target: { value: '654321' } });
    await clickWhenEnabled('emailUseAuthenticator');
    await waitFor(() => expect(screen.getByPlaceholderText('mfaCode')).toHaveValue(''), settled);
  });

  it('measures the resend wait against a deadline and rounds the code life for a sentence', () => {
    expect(secondsUntil(61_000, 0)).toBe(61);
    expect(secondsUntil(1_000, 999)).toBe(1);
    expect(secondsUntil(1_000, 1_000)).toBe(0);
    expect(secondsUntil(1_000, 90_000)).toBe(0);
    expect(minutesLive(600)).toBe(10);
    expect(minutesLive(undefined)).toBe(0);
    expect(minutesLive(0)).toBe(0);
  });

  it('renders structured/select/checkbox fields and reports a rejected action', async () => {
    mocks.execute.mockResolvedValueOnce({ success: false, message: 'policy invalid' });
    render(<EconomyConsoleActions surface="policies" />);
    expect(screen.getByLabelText('payload')).toHaveValue('{}');
    fireEvent.change(screen.getByLabelText('payload'), { target: { value: '{"enabled":true}' } });
    fireEvent.change(screen.getByLabelText('capability'), { target: { value: 'PayoutExecution' } });
    fireEvent.click(screen.getByLabelText('providerReady'));
    fireEvent.click(screen.getByRole('button', { name: 'execute' }));
    expect(await screen.findByText('policy invalid')).toBeInTheDocument();
    expect(screen.getByText('rejected')).toBeInTheDocument();
  });

  it('does not render an action panel for a deliberately read-only surface', () => {
    const { container } = render(<EconomyConsoleActions surface="bounties" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('allows cancelling an unconsumed MFA challenge', async () => {
    render(<EconomyConsoleActions surface="policies" />);
    fireEvent.change(screen.getByLabelText('selectAction'), { target: { value: 'policy.approve' } });
    fireEvent.click(screen.getByRole('button', { name: 'beginMfa' }));
    await screen.findByText('mfaTitle');
    await waitFor(() => expect(screen.getByRole('button', { name: 'cancel' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'cancel' }));
    await waitFor(() => expect(screen.queryByText('mfaTitle')).not.toBeInTheDocument());
  });

  it('keeps a successful challenge response without an identifier fail-closed', async () => {
    mocks.begin.mockResolvedValueOnce({ success: true, message: 'challenge unavailable' });
    render(<EconomyConsoleActions surface="policies" />);
    fireEvent.change(screen.getByLabelText('selectAction'), { target: { value: 'policy.approve' } });
    fireEvent.click(screen.getByRole('button', { name: 'beginMfa' }));
    expect(await screen.findByText('challenge unavailable')).toBeInTheDocument();
    expect(screen.queryByText('mfaTitle')).not.toBeInTheDocument();
  });

  it('shows failed MFA verification without executing the protected action', async () => {
    mocks.verify.mockResolvedValueOnce({ success: false, message: 'MFA rejected' });
    render(<EconomyConsoleActions surface="policies" />);
    fireEvent.change(screen.getByLabelText('selectAction'), { target: { value: 'policy.approve' } });
    fireEvent.click(screen.getByRole('button', { name: 'beginMfa' }));
    await screen.findByText('mfaTitle');
    fireEvent.change(screen.getByPlaceholderText('mfaCode'), { target: { value: '000000' } });
    fireEvent.click(screen.getByRole('button', { name: 'verifyAndExecute' }));
    expect(await screen.findByText('MFA rejected')).toBeInTheDocument();
    expect(mocks.execute).not.toHaveBeenCalled();
  });

  it('initializes reserve JSON fields and renders untranslated textarea labels safely', () => {
    const first = render(<EconomyConsoleActions surface="reserves" />);
    fireEvent.change(screen.getByLabelText('selectAction'), { target: { value: 'reserve.propose' } });
    expect(screen.getByLabelText('buffers')).toHaveValue('{}');
    expect(screen.getByLabelText('services')).toHaveValue('[]');
    expect(screen.getByLabelText('custodyObservationIds')).toHaveValue('[]');
    first.unmount();

    mocks.hasTranslation = false;
    render(<EconomyConsoleActions surface="risk-reviews" />);
    expect(screen.getByLabelText('resolution')).toBeInTheDocument();
  });
});
