import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { renderAccountForm } from '@/test/render-account-form';
import { screen, waitFor } from '@testing-library/react';
import {
  createMockUseAuth,
  type MockUseAuthReturn,
} from '@/test/auth-test-helpers';

/* ------------------------------------------------------------------ */
/*  Module mocks                                                       */
/* ------------------------------------------------------------------ */

let mockAuth: MockUseAuthReturn;

const turnstileHarness = vi.hoisted(() => ({
  captured: null as null | { onToken: (token: string | null) => void; action?: string },
}));

vi.mock('@/components/antibot/turnstile-widget', () => ({
  TurnstileWidget: (props: { onToken: (token: string | null) => void; action?: string }) => {
    turnstileHarness.captured = props;
    return null;
  },
}));

vi.mock('@game-guild/client/react', () => ({
  useAuth: () => mockAuth,
}));

const { SignupForm } = await import('@/components/signup-form');

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

describe('SignupForm', () => {
  beforeEach(() => {
    mockAuth = createMockUseAuth();
    turnstileHarness.captured = null;
  });

  /* ---------- Rendering ---------- */

  it('renders the signup form with all required elements', () => {
    renderAccountForm(<SignupForm />);

    expect(screen.getByText('Create your account')).toBeInTheDocument();
    expect(screen.getByLabelText('Full name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm password')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /create account$/i })
    ).toBeInTheDocument();
  });

  it('renders navigation links', () => {
    renderAccountForm(<SignupForm />);

    expect(screen.getByText('Sign in')).toHaveAttribute('href', '/sign-in?redirectTo=%2F');
    // Terms of Service / Privacy Policy moved to the shared (auth) layout footer.
  });

  it('keeps password visibility controls distinct and localizes the return path', async () => {
    const { user } = renderAccountForm(<SignupForm redirectTo="/pt-BR/feed" />, 'pt-BR');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Crie sua conta');
    expect(screen.getByText('Entrar')).toHaveAttribute('href', '/pt-BR/sign-in?redirectTo=%2Fpt-BR%2Ffeed');
    await user.click(screen.getByRole('button', { name: 'Mostrar confirmação da senha' }));
    expect(screen.getByLabelText('Confirmar senha')).toHaveAttribute('type', 'text');
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password');
  });

  it('focuses the first invalid field and associates the email error', async () => {
    const { user } = renderAccountForm(<SignupForm />);
    await user.type(screen.getByLabelText('Full name'), 'Alex');
    const email = screen.getByLabelText('Email');
    await user.type(email, 'alex@');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(email).toHaveFocus();
    expect(email).toHaveAccessibleDescription('Enter a valid email address.');
    expect(mockAuth.signUp).not.toHaveBeenCalled();
  });

  /* ---------- Client-side validation ---------- */

  it('shows error when name is empty on submit', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );

    expect(screen.getByText('Full name is required.')).toBeInTheDocument();
    expect(mockAuth.signUp).not.toHaveBeenCalled();
  });

  it('shows error when email is empty on submit', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    await user.type(screen.getByLabelText('Full name'), 'Jo');
    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );

    expect(screen.getByText('Email is required.')).toBeInTheDocument();
    expect(mockAuth.signUp).not.toHaveBeenCalled();
  });

  it('shows error when password is empty on submit', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    await user.type(screen.getByLabelText('Full name'), 'Jo');
    await user.type(screen.getByLabelText('Email'), 'j@e.co');
    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );

    expect(screen.getByText('Password is required.')).toBeInTheDocument();
  });

  it('shows error when password is less than 8 characters', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    await user.type(screen.getByLabelText('Full name'), 'Jo');
    await user.type(screen.getByLabelText('Email'), 'j@e.co');
    await user.type(screen.getByLabelText('Password'), 'short');
    await user.type(screen.getByLabelText('Confirm password'), 'short');
    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );

    expect(
      screen.getByText('Password must be at least 8 characters.')
    ).toBeInTheDocument();
  });

  it('shows error when confirm password is empty', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    await user.type(screen.getByLabelText('Full name'), 'Jo');
    await user.type(screen.getByLabelText('Email'), 'j@e.co');
    await user.type(screen.getByLabelText('Password'), '12345678');
    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );

    expect(
      screen.getByText('Please confirm your password.')
    ).toBeInTheDocument();
  });

  it('shows error when passwords do not match', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    await user.type(screen.getByLabelText('Full name'), 'Jo');
    await user.type(screen.getByLabelText('Email'), 'j@e.co');
    await user.type(screen.getByLabelText('Password'), '12345678');
    await user.type(screen.getByLabelText('Confirm password'), '12345679');
    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );

    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
  }, 10000);

  it('shows multiple field errors simultaneously', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    // Submit with all fields empty
    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );

    expect(screen.getByText('Full name is required.')).toBeInTheDocument();
    expect(screen.getByText('Email is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
  });

  it('clears individual field error when user starts typing', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    // Trigger errors
    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );
    expect(screen.getByText('Full name is required.')).toBeInTheDocument();

    // Typing in name clears only name error
    await user.type(screen.getByLabelText('Full name'), 'J');
    expect(
      screen.queryByText('Full name is required.')
    ).not.toBeInTheDocument();
    // Email error still present
    expect(screen.getByText('Email is required.')).toBeInTheDocument();
  });

  /* ---------- Successful submission ---------- */

  it('calls signUp with correct data on valid submission', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    await user.type(screen.getByLabelText('Full name'), 'Jo Do');
    await user.type(screen.getByLabelText('Email'), 'jo@e.co');
    await user.type(screen.getByLabelText('Password'), '12345678');
    await user.type(screen.getByLabelText('Confirm password'), '12345678');
    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );

    expect(mockAuth.clearError).toHaveBeenCalled();
    expect(mockAuth.signUp).toHaveBeenCalledWith({
      username: 'jo',
      email: 'jo@e.co',
      password: '12345678',
      firstName: 'Jo',
      lastName: 'Do',
      // #1298 J1: the new account lands on the verification page.
      redirectTo: '/verify?email=jo%40e.co&new=1&redirectTo=%2F',
      turnstileToken: null,
    });
  }, 10000);

  it('sends the new account to verify its email, remembering where the visitor was heading', async () => {
    const { user } = renderAccountForm(<SignupForm redirectTo="/workspace/learn?tab=courses" />);

    await user.type(screen.getByLabelText('Full name'), 'Jo Do');
    await user.type(screen.getByLabelText('Email'), 'jo@e.co');
    await user.type(screen.getByLabelText('Password'), '12345678');
    await user.type(screen.getByLabelText('Confirm password'), '12345678');
    await user.click(screen.getByRole('button', { name: /create account$/i }));

    expect(mockAuth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'jo@e.co',
        redirectTo:
          '/verify?email=jo%40e.co&new=1&redirectTo=%2Fworkspace%2Flearn%3Ftab%3Dcourses',
      }),
    );
    // The sign-in link keeps pointing at the original target.
    expect(screen.getByText('Sign in')).toHaveAttribute(
      'href',
      '/sign-in?redirectTo=%2Fworkspace%2Flearn%3Ftab%3Dcourses',
    );
  }, 10000);

  it('derives username from email prefix', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    await user.type(screen.getByLabelText('Full name'), 'Jan');
    await user.type(
      screen.getByLabelText('Email'),
      'j.s@e.co'
    );
    await user.type(screen.getByLabelText('Password'), '12345678');
    await user.type(screen.getByLabelText('Confirm password'), '12345678');
    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );

    expect(mockAuth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        username: 'j.s',
      })
    );
  }, 10000);

  it('handles single name (no last name)', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    await user.type(screen.getByLabelText('Full name'), 'Mdn');
    await user.type(screen.getByLabelText('Email'), 'm@t.co');
    await user.type(screen.getByLabelText('Password'), '12345678');
    await user.type(screen.getByLabelText('Confirm password'), '12345678');
    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );

    expect(mockAuth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        firstName: 'Mdn',
        lastName: undefined,
      })
    );
  }, 10000);

  /* ---------- Loading state ---------- */

  it('shows loading text and disables inputs while loading', () => {
    mockAuth = createMockUseAuth({ isLoading: true });
    renderAccountForm(<SignupForm />);

    expect(
      screen.getByRole('button', { name: /creating account/i })
    ).toBeDisabled();
    expect(screen.getByLabelText('Full name')).toBeDisabled();
    expect(screen.getByLabelText('Email')).toBeDisabled();
    expect(screen.getByLabelText('Password')).toBeDisabled();
    expect(screen.getByLabelText('Confirm password')).toBeDisabled();
  });

  /* ---------- Error display ---------- */

  it('displays API error from useAuth', () => {
    mockAuth = createMockUseAuth({
      error: new Error('Email already registered'),
    });
    renderAccountForm(<SignupForm />);

    expect(screen.getByText('This email is already registered. Sign in or reset your password.')).toBeInTheDocument();
  });

  /* ---------- Handles signUp rejection ---------- */

  it('handles signUp rejection gracefully', async () => {
    mockAuth = createMockUseAuth({
      signUp: vi.fn().mockRejectedValue(new Error('Server error')),
    });
    const { user } = renderAccountForm(<SignupForm />);

    await user.type(screen.getByLabelText('Full name'), 'Jo');
    await user.type(screen.getByLabelText('Email'), 'j@e.co');
    await user.type(screen.getByLabelText('Password'), '12345678');
    await user.type(screen.getByLabelText('Confirm password'), '12345678');

    // Should not throw
    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );
  }, 10000);

  /* ---------- Accessibility ---------- */

  it('sets aria-invalid on fields when validation fails', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    await user.click(
      screen.getByRole('button', { name: /create account$/i })
    );

    expect(screen.getByLabelText('Full name')).toHaveAttribute(
      'aria-invalid',
      'true'
    );
    expect(screen.getByLabelText('Email')).toHaveAttribute(
      'aria-invalid',
      'true'
    );
  });

  /* ---------- className forwarding ---------- */

  it('forwards className prop', () => {
    const { container } = renderAccountForm(
      <SignupForm className="custom-class" />
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });
});

/* ------------------------------------------------------------------ */
/*  Guest upgrade entry (issue #213)                                   */
/* ------------------------------------------------------------------ */

describe('SignupForm guest upgrade', () => {
  const guestSessionId = '11111111-2222-3333-4444-555555555555';

  beforeEach(() => {
    mockAuth = createMockUseAuth();
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  function seedGuestSession(overrides: Record<string, unknown> = {}) {
    window.localStorage.setItem(
      'gameguild.guest-session',
      JSON.stringify({
        guestSessionId,
        accessToken: 'guest-access-token',
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        permissions: ['guest:browse-catalog'],
        ...overrides,
      }),
    );
  }

  async function submitValidForm() {
    const { user } = renderAccountForm(
      <SignupForm guestSessionId={guestSessionId} />,
    );

    await user.type(screen.getByLabelText('Full name'), 'Jo Do');
    await user.type(screen.getByLabelText('Email'), 'jo@e.co');
    await user.type(screen.getByLabelText('Password'), '12345678');
    await user.type(screen.getByLabelText('Confirm password'), '12345678');
    await user.click(screen.getByRole('button', { name: /create account$/i }));
  }

  it('renders the guest upgrade notice when arriving from the guest banner', () => {
    renderAccountForm(
      <SignupForm
        guestSessionId={guestSessionId}
        guestUpgradeNotice="Your guest session will be linked to your new account."
      />,
    );

    expect(screen.getByTestId('guest-upgrade-notice')).toHaveTextContent(
      'Your guest session will be linked to your new account.',
    );
  });

  it('presents the matching guest bearer on sign-up and clears the guest slot after', async () => {
    seedGuestSession();
    await submitValidForm();

    expect(mockAuth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({ guestAccessToken: 'guest-access-token' }),
    );
    expect(window.localStorage.getItem('gameguild.guest-session')).toBeNull();
  }, 10000);

  it('never presents a guest bearer from a non-matching session id', async () => {
    seedGuestSession({
      guestSessionId: '99999999-9999-9999-9999-999999999999',
    });
    await submitValidForm();

    expect(mockAuth.signUp).toHaveBeenCalledWith(
      expect.not.objectContaining({ guestAccessToken: expect.anything() }),
    );
  }, 10000);

  it('signs up normally when the guest slot is empty', async () => {
    await submitValidForm();

    expect(mockAuth.signUp).toHaveBeenCalledWith({
      username: 'jo',
      email: 'jo@e.co',
      password: '12345678',
      firstName: 'Jo',
      lastName: 'Do',
      redirectTo: '/verify?email=jo%40e.co&new=1&redirectTo=%2F',
      turnstileToken: null,
    });
  }, 10000);

  it('keeps the guest slot when sign-up fails (retry keeps the upgrade path)', async () => {
    seedGuestSession();
    mockAuth = createMockUseAuth({
      signUp: vi.fn().mockRejectedValue(new Error('Email taken')),
    });

    const { user } = renderAccountForm(
      <SignupForm guestSessionId={guestSessionId} />,
    );

    await user.type(screen.getByLabelText('Full name'), 'Jo Do');
    await user.type(screen.getByLabelText('Email'), 'jo@e.co');
    await user.type(screen.getByLabelText('Password'), '12345678');
    await user.type(screen.getByLabelText('Confirm password'), '12345678');
    await user.click(screen.getByRole('button', { name: /create account$/i }));

    expect(
      window.localStorage.getItem('gameguild.guest-session'),
    ).not.toBeNull();
  }, 10000);
});

/* ------------------------------------------------------------------ */
/*  Turnstile antibot (single-use token contract)                      */
/* ------------------------------------------------------------------ */

describe('SignupForm Turnstile', () => {
  beforeEach(() => {
    mockAuth = createMockUseAuth();
    turnstileHarness.captured = null;
  });

  it('renders nothing when the site key is unset and still submits with a null token', async () => {
    const { user } = renderAccountForm(<SignupForm />);

    expect(screen.queryByRole('group', { name: /bot verification/i })).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Full name'), 'Jo Do');
    await user.type(screen.getByLabelText('Email'), 'jo@e.co');
    await user.type(screen.getByLabelText('Password'), '12345678');
    await user.type(screen.getByLabelText('Confirm password'), '12345678');
    await user.click(screen.getByRole('button', { name: /create account$/i }));

    expect(mockAuth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({ turnstileToken: null }),
    );
  }, 10000);

  it('passes the emitted token to signUp and resets it after a failed attempt (single-use)', async () => {
    mockAuth = createMockUseAuth({
      signUp: vi
        .fn()
        .mockRejectedValueOnce(new Error('Email already exists'))
        .mockResolvedValue(undefined),
    });
    const { user } = renderAccountForm(<SignupForm />);

    expect(turnstileHarness.captured).not.toBeNull();
    turnstileHarness.captured!.onToken('tok-signup');

    await user.type(screen.getByLabelText('Full name'), 'Jo Do');
    await user.type(screen.getByLabelText('Email'), 'jo@e.co');
    await user.type(screen.getByLabelText('Password'), '12345678');
    await user.type(screen.getByLabelText('Confirm password'), '12345678');
    await user.click(screen.getByRole('button', { name: /create account$/i }));

    await waitFor(() => {
      expect(mockAuth.signUp).toHaveBeenCalledTimes(1);
    });
    expect(mockAuth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({ turnstileToken: 'tok-signup' }),
    );

    // Second submission after failure must NOT reuse the token (single-use).
    await user.click(screen.getByRole('button', { name: /create account$/i }));
    await waitFor(() => {
      expect(mockAuth.signUp).toHaveBeenCalledTimes(2);
    });
    expect(mockAuth.signUp).toHaveBeenLastCalledWith(
      expect.objectContaining({ turnstileToken: null }),
    );
  }, 10000);
});
