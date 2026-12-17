import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { renderWithUser } from '@/test/auth-test-helpers';
import enMessages from '@/i18n/messages/en-US.json';

const mocks = vi.hoisted(() => ({
  requestEmailChangeAction: vi.fn(),
  confirmEmailChangeAction: vi.fn(),
  update: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('@/lib/auth/email-change-action', () => ({
  requestEmailChangeAction: mocks.requestEmailChangeAction,
  confirmEmailChangeAction: mocks.confirmEmailChangeAction,
}));

const session = { user: { email: 'alice@example.com', name: 'Alice' } };

vi.mock('@game-guild/client/react', () => ({
  useSession: () => ({ data: session, status: 'authenticated', update: mocks.update }),
}));

vi.mock('sonner', () => ({
  toast: { success: mocks.toastSuccess, error: mocks.toastError },
}));

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const { EmailCard, minutesLive, secondsUntil } = await import('@/components/email-card');

const sent = { success: true, status: 'sent', emailMasked: 'n***@example.com', expiresInSeconds: 600, retryAfterSeconds: 60 };

function renderCard() {
  return renderWithUser(
    <NextIntlClientProvider locale="en-US" messages={enMessages}>
      <EmailCard />
    </NextIntlClientProvider>,
  );
}

// The card's steps land through async state updates, and under a loaded machine a
// default one-second wait loses races it should not be in. Each step waits for what
// it needs instead of assuming the next render has arrived.
const settled = { timeout: 5000 };

async function askForACode() {
  renderCard();
  fireEvent.change(screen.getByLabelText('New email address'), { target: { value: 'new@example.com' } });
  fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'secret' } });
  const send = await screen.findByRole('button', { name: 'Send a code' }, settled);
  await waitFor(() => expect(send).toBeEnabled(), settled);
  fireEvent.click(send);
  await screen.findByTestId('email-card-sent', {}, settled);
}

describe('EmailCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.update.mockResolvedValue(undefined);
    mocks.requestEmailChangeAction.mockResolvedValue(sent);
    mocks.confirmEmailChangeAction.mockResolvedValue({ success: true, status: 'confirmed', emailMasked: 'n***@example.com' });
  });

  it('shows the address the account signs in with, and the way to change it', () => {
    renderCard();

    expect(screen.getByTestId('email-card-current')).toHaveTextContent('You sign in with alice@example.com.');
    expect(screen.getByLabelText('New email address')).toBeInTheDocument();
    expect(screen.getByLabelText('Current password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send a code' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Code')).not.toBeInTheDocument();
  });

  it('asks for a code with the new address and the password, then takes the code', async () => {
    await askForACode();

    expect(mocks.requestEmailChangeAction).toHaveBeenCalledWith({ newEmail: 'new@example.com', currentPassword: 'secret' });
    expect(screen.getByTestId('email-card-sent')).toHaveTextContent('We sent a code to n***@example.com. It expires in 10 minutes.');
    expect(screen.getByLabelText('New email address')).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Code'), { target: { value: '123456' } });

    const confirm = await screen.findByRole('button', { name: 'Confirm new email' }, settled);
    await waitFor(() => expect(confirm).toBeEnabled(), settled);
    fireEvent.click(confirm);

    await waitFor(() => expect(mocks.confirmEmailChangeAction).toHaveBeenCalledWith('123456'), settled);
    await waitFor(() => expect(mocks.toastSuccess).toHaveBeenCalledWith('Your sign-in email is now n***@example.com.'), settled);
    // The page reads the address from the session, so the card refreshes it with the
    // address it asked for: a confirmed change counts as verified.
    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith({
      user: { ...session.user, email: 'new@example.com', emailVerified: true },
    }), settled);
    await waitFor(() => expect(screen.queryByLabelText('Code')).not.toBeInTheDocument(), settled);
  });

  it('shows the API own reason when the password is wrong, and asks for nothing else', async () => {
    mocks.requestEmailChangeAction.mockResolvedValue({ success: false, status: 'refused', message: 'Your current password is incorrect.' });
    renderCard();
    fireEvent.change(screen.getByLabelText('New email address'), { target: { value: 'new@example.com' } });
    fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'wrong' } });

    const send = await screen.findByRole('button', { name: 'Send a code' }, settled);
    await waitFor(() => expect(send).toBeEnabled(), settled);
    fireEvent.click(send);

    await waitFor(() => expect(mocks.toastError).toHaveBeenCalledWith('Your current password is incorrect.'), settled);
    expect(screen.queryByTestId('email-card-sent')).not.toBeInTheDocument();
  });

  it('keeps the code step when the code is wrong, so it can be typed again', async () => {
    await askForACode();
    mocks.confirmEmailChangeAction.mockResolvedValue({ success: false, status: 'refused', message: 'The code is wrong or has expired' });
    fireEvent.change(screen.getByLabelText('Code'), { target: { value: '000000' } });
    const confirm = await screen.findByRole('button', { name: 'Confirm new email' }, settled);
    await waitFor(() => expect(confirm).toBeEnabled(), settled);
    fireEvent.click(confirm);

    await waitFor(() => expect(mocks.toastError).toHaveBeenCalledWith('The code is wrong or has expired'), settled);
    expect(screen.getByLabelText('Code')).toBeInTheDocument();
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it('drops the code step when the address was taken meanwhile, and says so in so many words', async () => {
    await askForACode();
    mocks.confirmEmailChangeAction.mockResolvedValue({ success: false, status: 'inUse' });
    fireEvent.change(screen.getByLabelText('Code'), { target: { value: '123456' } });
    const confirm = await screen.findByRole('button', { name: 'Confirm new email' }, settled);
    await waitFor(() => expect(confirm).toBeEnabled(), settled);
    fireEvent.click(confirm);

    await waitFor(() => expect(mocks.toastError).toHaveBeenCalledWith('That email address is already in use.'), settled);
    await waitFor(() => expect(screen.queryByLabelText('Code')).not.toBeInTheDocument(), settled);
  });

  it('makes a resend wait for the window the API named, then asks again with the same address', async () => {
    mocks.requestEmailChangeAction.mockResolvedValueOnce({ ...sent, retryAfterSeconds: 1 });
    await askForACode();
    // The countdown lands one commit after the effect that starts it.
    expect(await screen.findByRole('button', { name: 'Resend in 1s' }, settled)).toBeDisabled();
    mocks.requestEmailChangeAction.mockResolvedValueOnce(sent);

    const resend = await screen.findByRole('button', { name: 'Resend the code' }, settled);
    await waitFor(() => expect(resend).toBeEnabled(), settled);
    fireEvent.click(resend);

    await waitFor(() => expect(mocks.requestEmailChangeAction).toHaveBeenCalledTimes(2), settled);
    expect(mocks.requestEmailChangeAction).toHaveBeenLastCalledWith({ newEmail: 'new@example.com', currentPassword: 'secret' });
  });

  it('re-enables the code step with a fresh life after a resend (#1570)', async () => {
    // First code expires in a second; the resend brings a full-life code back.
    mocks.requestEmailChangeAction
      .mockResolvedValueOnce({ ...sent, expiresInSeconds: 1 })
      .mockResolvedValueOnce(sent);
    await askForACode();

    expect(await screen.findByText('The code expired. Ask for a new one, sent to n***@example.com.', {}, settled)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm new email' })).toBeDisabled();
    const resend = await screen.findByRole('button', { name: 'Resend the code' }, settled);
    await waitFor(() => expect(resend).toBeEnabled(), settled);
    fireEvent.click(resend);

    await waitFor(() => expect(mocks.requestEmailChangeAction).toHaveBeenCalledTimes(2), settled);
    await waitFor(() => expect(screen.queryByText('The code expired. Ask for a new one, sent to n***@example.com.')).not.toBeInTheDocument(), settled);
    expect(screen.getByTestId('email-card-sent')).toHaveTextContent('We sent a code to n***@example.com. It expires in 10 minutes.');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Confirm new email' })).toBeEnabled(), settled);
    expect(screen.getByLabelText('Code')).toBeEnabled();
  });

  it('waits before offering a first request again when the API says a code was sent recently', async () => {
    mocks.requestEmailChangeAction.mockResolvedValueOnce({ success: false, status: 'throttled', retryAfterSeconds: 1 });
    renderCard();
    fireEvent.change(screen.getByLabelText('New email address'), { target: { value: 'new@example.com' } });
    fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'secret' } });
    const send = await screen.findByRole('button', { name: 'Send a code' }, settled);
    await waitFor(() => expect(send).toBeEnabled(), settled);
    fireEvent.click(send);

    expect(await screen.findByRole('button', { name: 'Resend in 1s' }, settled)).toBeDisabled();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Send a code' })).toBeEnabled(), settled);
  });

  it('forgets the code step when cancelled', async () => {
    await askForACode();
    const cancel = await screen.findByRole('button', { name: 'Cancel' }, settled);
    await waitFor(() => expect(cancel).toBeEnabled(), settled);
    fireEvent.click(cancel);

    await waitFor(() => expect(screen.queryByLabelText('Code')).not.toBeInTheDocument(), settled);
    expect(screen.getByRole('button', { name: 'Send a code' })).toBeInTheDocument();
  });

  it('stops offering a confirmation once the code has expired, and says so', async () => {
    mocks.requestEmailChangeAction.mockResolvedValueOnce({ ...sent, expiresInSeconds: 1 });
    await askForACode();

    expect(await screen.findByText('The code expired. Ask for a new one, sent to n***@example.com.', {}, settled)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm new email' })).toBeDisabled();
    expect(screen.getByLabelText('Code')).toBeDisabled();
    // The resend window is long over by then, so asking again is the way forward.
    const resend = await screen.findByRole('button', { name: 'Resend the code' }, settled);
    await waitFor(() => expect(resend).toBeEnabled(), settled);
    expect(mocks.confirmEmailChangeAction).not.toHaveBeenCalled();
  });

  it('measures a resend wait against a deadline and rounds a code life for a sentence', () => {
    expect(secondsUntil(61_000, 0)).toBe(61);
    expect(secondsUntil(1_000, 999)).toBe(1);
    expect(secondsUntil(1_000, 5_000)).toBe(0);
    expect(minutesLive(600)).toBe(10);
    expect(minutesLive(undefined)).toBe(0);
  });
});
