import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderAccountForm } from '@/test/render-account-form';

/* ------------------------------------------------------------------ */
/*  Module mocks                                                       */
/* ------------------------------------------------------------------ */

const turnstileHarness = vi.hoisted(() => ({
  captured: null as null | { onToken: (token: string | null) => void; action?: string },
}));

vi.mock('@/components/antibot/turnstile-widget', () => ({
  TurnstileWidget: (props: { onToken: (token: string | null) => void; action?: string }) => {
    turnstileHarness.captured = props;
    return null;
  },
}));

const { ForgotPasswordForm } = await import(
  '@/components/forgot-password-form'
);

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

describe('ForgotPasswordForm', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  /* ---------- Rendering ---------- */

  it('renders the forgot password form', () => {
    renderAccountForm(<ForgotPasswordForm />);

    expect(screen.getByText('Reset your password')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /send reset link/i })
    ).toBeInTheDocument();
  });

  it('renders sign in link', () => {
    renderAccountForm(<ForgotPasswordForm />);

    expect(screen.getByText('Back to sign in')).toHaveAttribute('href', '/sign-in');
  });

  it('keeps the return path when going back to password sign-in', () => {
    renderAccountForm(<ForgotPasswordForm redirectTo="/workspace?tab=files" />);

    expect(screen.getByText('Back to sign in')).toHaveAttribute('href', '/sign-in?method=password&redirectTo=%2Fworkspace%3Ftab%3Dfiles');
  });

  /* ---------- Validation ---------- */

  it('shows error when email is empty', async () => {
    const onRequestReset = vi.fn();
    const { user } = renderAccountForm(<ForgotPasswordForm />);

    await user.click(
      screen.getByRole('button', { name: /send reset link/i })
    );

    expect(screen.getByText('Email is required.')).toBeInTheDocument();
    expect(onRequestReset).not.toHaveBeenCalled();
  });

  it('clears error when user types', async () => {
    const { user } = renderAccountForm(<ForgotPasswordForm />);

    await user.click(
      screen.getByRole('button', { name: /send reset link/i })
    );
    expect(screen.getByText('Email is required.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), 'a');
    expect(
      screen.queryByText('Email is required.')
    ).not.toBeInTheDocument();
  });

  it('keeps focus on a malformed email and skips the reset request', async () => {
    const request = vi.fn();
    const { user } = renderAccountForm(<ForgotPasswordForm onRequestReset={request} initialEmail="alex@" />);
    await user.click(screen.getByRole('button', { name: 'Send reset link' }));
    const email = screen.getByLabelText('Email');
    expect(email).toHaveFocus();
    expect(email).toHaveAccessibleDescription('Enter a valid email address.');
    expect(request).not.toHaveBeenCalled();
  });

  it('retains the address and return path on a Portuguese retry and clears a used token', async () => {
    const request = vi.fn().mockResolvedValue({ success: true });
    const { user } = renderAccountForm(
      <ForgotPasswordForm onRequestReset={request} initialEmail="ana@example.com" redirectTo="/pt-BR/feed" />,
      'pt-BR',
    );
    turnstileHarness.captured!.onToken('single-use');
    await user.click(screen.getByRole('button', { name: 'Enviar link' }));
    expect(await screen.findByRole('heading', { name: 'Confira seu e-mail' })).toHaveFocus();
    expect(screen.getByText('ana@example.com')).toBeInTheDocument();
    expect(screen.getByText('Voltar ao login')).toHaveAttribute('href', '/pt-BR/sign-in?method=password&redirectTo=%2Fpt-BR%2Ffeed');
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(screen.getByLabelText('E-mail')).toHaveFocus();
    expect(screen.getByLabelText('E-mail')).toHaveValue('ana@example.com');
    await user.click(screen.getByRole('button', { name: 'Enviar link' }));
    expect(request).toHaveBeenNthCalledWith(1, 'ana@example.com', 'single-use');
    expect(request).toHaveBeenNthCalledWith(2, 'ana@example.com', null);
  });

  /* ---------- Successful submission ---------- */

  it('shows success message after successful submission', async () => {
    const onRequestReset = vi.fn().mockResolvedValue({ success: true, data: undefined });
    const { user } = renderAccountForm(
      <ForgotPasswordForm onRequestReset={onRequestReset} />
    );

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.click(
      screen.getByRole('button', { name: /send reset link/i })
    );

    await waitFor(() => {
      expect(screen.getByText('Check your email')).toBeInTheDocument();
    });
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText('Back to sign in')).toHaveAttribute(
      'href',
      '/sign-in'
    );
    expect(onRequestReset).toHaveBeenCalledWith('test@example.com', null);
  });

  it('allows retrying after success', async () => {
    const onRequestReset = vi.fn().mockResolvedValue({ success: true, data: undefined });
    const { user } = renderAccountForm(
      <ForgotPasswordForm onRequestReset={onRequestReset} />
    );

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.click(
      screen.getByRole('button', { name: /send reset link/i })
    );

    await waitFor(() => {
      expect(screen.getByText('Check your email')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Try again'));
    expect(screen.getByText('Reset your password')).toBeInTheDocument();
  });

  /* ---------- API error handling ---------- */

  it('displays API error message', async () => {
    const onRequestReset = vi.fn().mockResolvedValue({
      success: false,
      error: 'Rate limit exceeded',
    });
    const { user } = renderAccountForm(
      <ForgotPasswordForm onRequestReset={onRequestReset} />
    );

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.click(
      screen.getByRole('button', { name: /send reset link/i })
    );

    await waitFor(() => {
      expect(screen.getByText('Too many attempts. Wait a moment and try again.')).toBeInTheDocument();
    });
  });

  /* ---------- Loading state ---------- */

  it('shows loading text while submitting', async () => {
    let resolveRequest: ((value: { success: true; data: void }) => void) | undefined;
    const onRequestReset = vi.fn(
      () =>
        new Promise<{ success: true; data: void }>((resolve) => {
          resolveRequest = resolve;
        })
    );

    const { user } = renderAccountForm(
      <ForgotPasswordForm onRequestReset={onRequestReset} />
    );

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.click(
      screen.getByRole('button', { name: /send reset link/i })
    );

    expect(screen.getByText('Sending…')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeDisabled();

    // Clean up
    resolveRequest?.({ success: true, data: undefined });

    await waitFor(() => {
      expect(onRequestReset).toHaveBeenCalledWith('test@example.com', null);
    });
  });
});

describe('ForgotPasswordForm Turnstile', () => {
  beforeEach(() => {
    turnstileHarness.captured = null;
  });

  it('passes the emitted token to onRequestReset and resets it after a failed attempt (single-use)', async () => {
    const onRequestReset = vi
      .fn()
      .mockResolvedValueOnce({ success: false, error: 'Bot check failed. Please refresh and try again.' })
      .mockResolvedValue({ success: true, data: undefined });
    const { user } = renderAccountForm(<ForgotPasswordForm onRequestReset={onRequestReset} />);

    expect(turnstileHarness.captured).not.toBeNull();
    turnstileHarness.captured!.onToken('tok-forgot');

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.click(screen.getByRole('button', { name: /send reset link/i }));

    await waitFor(() => {
      expect(onRequestReset).toHaveBeenCalledWith('test@example.com', 'tok-forgot');
    });
    expect(screen.getByText('Complete the security check and try again.')).toBeInTheDocument();

    // Second submission after failure must NOT reuse the token (single-use).
    await user.click(screen.getByRole('button', { name: /send reset link/i }));
    await waitFor(() => {
      expect(onRequestReset).toHaveBeenLastCalledWith('test@example.com', null);
    });
    await waitFor(() => {
      expect(screen.getByText('Check your email')).toBeInTheDocument();
    });
  });
});
