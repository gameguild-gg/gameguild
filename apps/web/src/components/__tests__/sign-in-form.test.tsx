import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import {
  createMockUseAuth,
  renderWithUser,
  type MockUseAuthReturn,
} from '@/test/auth-test-helpers';

/* ------------------------------------------------------------------ */
/*  Module mocks                                                       */
/* ------------------------------------------------------------------ */

let mockAuth: MockUseAuthReturn;

const mockRouter = { replace: vi.fn(), push: vi.fn() };

// Turnstile harness: captures the widget props so tests can drive onToken.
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

vi.mock('@/i18n/navigation', () => ({
  Link: ({
    children,
    href,
    locale,
    ...rest
  }: {
    children: React.ReactNode;
    href: string;
    locale?: string;
  }) => (
    <a href={locale ? `/${locale}${href}` : href} data-locale={locale} {...rest}>
      {children}
    </a>
  ),
  useRouter: () => mockRouter,
}));

// Must import AFTER mocks
const { SignInForm } = await import('@/components/sign-in-form');
const { GoogleSignInButton } = await import('@/components/google-sign-in-button');
const { __resetGisForTest } = await import('@/components/use-google-identity-service');

/* ------------------------------------------------------------------ */
/*  Tests                                                              */
/* ------------------------------------------------------------------ */

describe('SignInForm', () => {
  beforeEach(() => {
    mockAuth = createMockUseAuth();
  });

  /* ---------- Rendering ---------- */

  it('renders the login form with all required elements', () => {
    renderWithUser(<SignInForm />);

    expect(screen.getByRole('heading', { name: 'Welcome back' }).closest('[data-slot="card"]')).not.toBeNull();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in$/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /login with apple/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /login with google/i })).not.toBeInTheDocument();
  });

  it('renders navigation links', () => {
    renderWithUser(
      <SignInForm passwordlessLabel="Sign in without a password" />,
    );

    const signUp = screen.getByRole('link', { name: 'Sign up' });
    expect(signUp).toHaveAttribute('href', '/sign-up?redirectTo=%2F');
    expect(signUp.closest('[data-slot="card"]')).toBeNull();
    expect(screen.getByText('Forgot password?')).toHaveAttribute(
      'href',
      '/forgot-password'
    );
    // Single passwordless entry (#1236): email-code is not a sign-in method —
    // a typed code and a magic link both require mailbox access.
    expect(screen.getByText('Sign in without a password')).toHaveAttribute(
      'href',
      '/magic-link?redirectTo=%2F'
    );
    expect(screen.queryByText('Sign in with an email code')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /lost your second factor/i })).not.toBeInTheDocument();
    // Terms of Service / Privacy Policy moved to the shared (auth) layout footer.
  });

  it('preserves the redirect destination in the passwordless link', () => {
    renderWithUser(
      <SignInForm
        passwordlessLabel="Sign in without a password"
        redirectTo="/workspace?tab=files"
      />
    );

    expect(screen.getByText('Sign in without a password')).toHaveAttribute(
      'href',
      '/magic-link?redirectTo=%2Fworkspace%3Ftab%3Dfiles'
    );
  });

  it('keeps the current email code through method switches and lets users retry a service failure', async () => {
    const request = vi.fn(async () => Response.json({ expiresInMinutes: 10 }));
    vi.stubGlobal('fetch', request);
    try {
      const { user } = renderWithUser(<SignInForm emailCode={{
        apiUrl: 'http://localhost:8080',
        usePassword: 'Use a password',
        useCode: 'Use an email code',
        messages: {
          emailLabel: 'Email address',
          emailPlaceholder: 'name@example.com',
          emailHelp: 'We’ll email you a one-time code.',
          invalidEmail: 'Enter a valid email address.',
          send: 'Sign in with email',
          sending: 'Sending…',
          requestError: 'We could not send the code.',
          sent: 'If an account matches {email}, a code is on its way.',
          codeLabel: 'Sign-in code',
          verify: 'Sign in',
          verifyError: 'Check the code and try again.',
          unavailable: 'Sign-in is temporarily unavailable.',
          expired: 'This code has expired.',
          resend: 'Send a new code',
          resendWait: 'Resend in {seconds}s',
          changeEmail: 'Use a different email',
        },
      }} />);

      await user.type(screen.getByLabelText('Email address'), 'player@example.test');
      await user.click(screen.getByRole('button', { name: 'Sign in with email' }));
      await user.type(await screen.findByLabelText('Sign-in code'), '123');
      await user.click(screen.getByRole('link', { name: 'Use a password' }));
      expect(screen.getByLabelText('Password')).toHaveFocus();
      expect(screen.queryByLabelText('Sign-in code')).not.toBeInTheDocument();
      await user.click(screen.getByRole('link', { name: 'Use an email code' }));

      expect(screen.getByLabelText('Sign-in code')).toHaveValue('123');
      expect(screen.getByLabelText('Sign-in code')).toHaveFocus();
      expect(screen.getByRole('status')).toHaveTextContent('player@example.test');
      expect(screen.getByRole('button', { name: /Resend in \d+s/ })).toBeDisabled();
      expect(request).toHaveBeenCalledTimes(1);

      const code = screen.getByLabelText('Sign-in code');
      await user.type(code, '456');
      const submit = screen.getByRole('button', { name: 'Sign in', exact: true });
      mockAuth.signIn.mockRejectedValueOnce(Object.assign(new Error('Service unavailable'), { status: 503 }));
      await user.click(submit);
      expect(screen.getByRole('alert')).toHaveTextContent('Sign-in is temporarily unavailable.');
      expect(code).toHaveValue('123456');

      mockAuth.signIn.mockRejectedValueOnce(Object.assign(new Error('Wrong code'), { status: 401 }));
      await user.click(submit);
      expect(screen.getByRole('alert')).toHaveTextContent('Check the code and try again.');
      expect(request).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('lets keyboard users toggle the password and reach password recovery', async () => {
    const { user } = renderWithUser(<SignInForm />);
    const password = screen.getByLabelText('Password', { exact: true });

    await user.tab();
    await user.tab();
    expect(password).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Show password' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(password).toHaveAttribute('type', 'text');
    await user.keyboard(' ');
    expect(password).toHaveAttribute('type', 'password');

    await user.tab();
    expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('checkbox', { name: 'Remember me on this device' })).toHaveFocus();
    expect(mockAuth.signIn).not.toHaveBeenCalled();
  });

  /* ---------- Client-side validation ---------- */

  it('shows error when email is empty on submit', async () => {
    const { user } = renderWithUser(<SignInForm />);

    await user.click(screen.getByRole('button', { name: /sign in$/i }));

    expect(screen.getByText('Email is required.')).toBeInTheDocument();
    expect(mockAuth.signIn).not.toHaveBeenCalled();
  });

  it('shows error when password is empty on submit', async () => {
    const { user } = renderWithUser(<SignInForm />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.click(screen.getByRole('button', { name: /sign in$/i }));

    expect(screen.getByText('Password is required.')).toBeInTheDocument();
    expect(mockAuth.signIn).not.toHaveBeenCalled();
  });

  it('clears field error when user starts typing', async () => {
    const { user } = renderWithUser(<SignInForm />);

    // Trigger email error
    await user.click(screen.getByRole('button', { name: /sign in$/i }));
    expect(screen.getByText('Email is required.')).toBeInTheDocument();

    // Start typing clears error
    await user.type(screen.getByLabelText('Email'), 'a');
    expect(screen.queryByText('Email is required.')).not.toBeInTheDocument();
  });

  /* ---------- Successful submission ---------- */

  it('calls signIn with credentials on valid submission', async () => {
    const { user } = renderWithUser(<SignInForm />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in$/i }));

    expect(mockAuth.clearError).toHaveBeenCalled();
    expect(mockAuth.signIn).toHaveBeenCalledWith('credentials', {
      email: 'test@example.com',
      password: 'password123',
      rememberMe: true,
      redirectTo: '/',
      turnstileToken: null,
    });
  });

  it('defaults the remember-me checkbox to checked', () => {
    renderWithUser(<SignInForm />);

    expect(screen.getByLabelText('Remember me on this device')).toBeChecked();
  });

  it('submits rememberMe false when the user opts out of the default', async () => {
    const { user } = renderWithUser(<SignInForm />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByLabelText('Remember me on this device'));
    await user.click(screen.getByRole('button', { name: /sign in$/i }));

    expect(mockAuth.signIn).toHaveBeenCalledWith('credentials', {
      email: 'test@example.com',
      password: 'password123',
      rememberMe: false,
      redirectTo: '/',
      turnstileToken: null,
    });
  });

  it('forwards remember-me opt-in to signIn', async () => {
    const { user } = renderWithUser(<SignInForm />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in$/i }));

    expect(mockAuth.signIn).toHaveBeenCalledWith('credentials', {
      email: 'test@example.com',
      password: 'password123',
      rememberMe: true,
      redirectTo: '/',
      turnstileToken: null,
    });
  });

  /* ---------- Loading state ---------- */

  it('shows loading text and disables inputs while loading', () => {
    mockAuth = createMockUseAuth({ isLoading: true });
    renderWithUser(<SignInForm />);

    expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled();
    expect(screen.getByLabelText('Email')).toBeDisabled();
    expect(screen.getByLabelText('Password')).toBeDisabled();
  });

  /* ---------- Error display ---------- */

  it('announces actionable feedback for rejected credentials', () => {
    mockAuth = createMockUseAuth({
      error: Object.assign(new Error('Unauthorized'), { type: 'CredentialsSignin', status: 401 }),
    });
    renderWithUser(<SignInForm />);

    expect(screen.getByRole('alert')).toHaveTextContent('Email or password is incorrect. Try again or reset your password.');
    expect(screen.queryByText('Unauthorized')).not.toBeInTheDocument();
  });

  it.each([
    [Object.assign(new Error('captcha_required'), { type: 'BotVerificationRequired', status: 401 }), 'Complete the security check and try signing in again.'],
    [Object.assign(new Error('Upstream unavailable'), { type: 'AuthServiceUnavailable', status: 503 }), 'Sign-in is temporarily unavailable. Try again in a moment.'],
    [new TypeError('Failed to fetch'), 'Sign-in is temporarily unavailable. Try again in a moment.'],
  ])('renders distinct verification and service feedback for %s', (error, message) => {
    mockAuth = createMockUseAuth({ error });
    renderWithUser(<SignInForm />);

    expect(screen.getByRole('alert')).toHaveTextContent(message);
  });

  it('clears error on new submission', async () => {
    const { user } = renderWithUser(<SignInForm />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'pass');
    await user.click(screen.getByRole('button', { name: /sign in$/i }));

    expect(mockAuth.clearError).toHaveBeenCalled();
  });

  /* ---------- Accessibility ---------- */

  it('sets aria-invalid on email field when validation fails', async () => {
    const { user } = renderWithUser(<SignInForm />);

    await user.click(screen.getByRole('button', { name: /sign in$/i }));

    expect(screen.getByLabelText('Email')).toHaveAttribute(
      'aria-invalid',
      'true'
    );
  });

  it('sets aria-invalid on password field when validation fails', async () => {
    const { user } = renderWithUser(<SignInForm />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.click(screen.getByRole('button', { name: /sign in$/i }));

    expect(screen.getByLabelText('Password')).toHaveAttribute(
      'aria-invalid',
      'true'
    );
  });

  /* ---------- Handles signIn rejection ---------- */

  it('handles signIn rejection gracefully', async () => {
    mockAuth = createMockUseAuth({
      signIn: vi.fn().mockRejectedValue(new Error('Network error')),
    });
    const { user } = renderWithUser(<SignInForm />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');

    // Should not throw
    await user.click(screen.getByRole('button', { name: /sign in$/i }));
  });

  /* ---------- className forwarding ---------- */

  it('forwards className prop', () => {
    const { container } = renderWithUser(
      <SignInForm className="custom-class" />
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });

  /* ---------- Providers slot ---------- */

  it('offers providers after the credential form', () => {
    renderWithUser(
      <SignInForm providers={<div data-testid="slot-sentinel">PROVIDER</div>} />
    );

    const sentinel = screen.getByTestId('slot-sentinel');
    const email = screen.getByLabelText('Email');
    expect(
      email.compareDocumentPosition(sentinel) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(sentinel.closest('form')).toBeNull();
  });

  it('does not render divider when no providers passed', () => {
    renderWithUser(<SignInForm />);

    expect(screen.queryByText('Or continue with')).not.toBeInTheDocument();
  });

  it('renders divider with providers passed', () => {
    renderWithUser(<SignInForm providers={<span>GOOGLE</span>} />);

    expect(screen.getByText('Or continue with')).toBeInTheDocument();
  });

  it('existing rendering assertions still pass with providers slot', () => {
    renderWithUser(<SignInForm providers={<span>GOOGLE</span>} />);

    expect(screen.getByText('Welcome back')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in$/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /login with google/i })).not.toBeInTheDocument();
  });
});

/* ------------------------------------------------------------------ */
/*  Providers slot composition (real GoogleSignInButton)               */
/* ------------------------------------------------------------------ */

describe("SignInForm MFA", () => {
  beforeEach(() => {
    mockAuth = createMockUseAuth();
    mockRouter.replace.mockClear();
  });

  it("navigates to /sign-in/2fa when MFA is required and keeps the credential form mounted", async () => {
    mockAuth = createMockUseAuth({
      signIn: vi.fn().mockImplementation(() => {
        const err = new Error("Multi-factor authentication required") as Error & {
          type?: string;
        };
        err.type = "MfaRequired";
        throw err;
      }),
    });
    const { user } = renderWithUser(<SignInForm redirectTo="/dashboard" />);

    await user.type(screen.getByLabelText("Email"), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: /sign in$/i }));

    expect(mockRouter.replace).toHaveBeenCalledWith({
      pathname: "/sign-in/2fa",
      query: { redirectTo: "/dashboard" },
    });
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.queryByLabelText("Authentication code")).not.toBeInTheDocument();
  });

  it("does not navigate on ordinary sign-in failures", async () => {
    mockAuth = createMockUseAuth({
      signIn: vi.fn().mockRejectedValue(new Error("Invalid credentials")),
    });
    const { user } = renderWithUser(<SignInForm />);

    await user.type(screen.getByLabelText("Email"), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong");
    await user.click(screen.getByRole("button", { name: /sign in$/i }));

    expect(mockRouter.replace).not.toHaveBeenCalled();
  });
});

describe("SignInForm email verification (#1298 J1)", () => {
  beforeEach(() => {
    mockAuth = createMockUseAuth();
    mockRouter.replace.mockClear();
  });

  function interrupt(email?: string) {
    const err = new Error("Email verification required") as Error & {
      type?: string;
      email?: string;
    };
    err.type = "EmailVerificationRequired";
    if (email) err.email = email;
    return err;
  }

  it("sends the visitor to verify the address the API named, keeping where they were heading", async () => {
    mockAuth = createMockUseAuth({ signIn: vi.fn().mockRejectedValue(interrupt("member@example.com")) });
    const { user } = renderWithUser(<SignInForm redirectTo="/dashboard" />);

    await user.type(screen.getByLabelText("Email"), "member@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: /sign in$/i }));

    expect(mockRouter.replace).toHaveBeenCalledWith({
      pathname: "/verify",
      query: { email: "member@example.com", signIn: "1", redirectTo: "/dashboard" },
    });
  });

  it("falls back to the typed address when the interrupt carries none", async () => {
    mockAuth = createMockUseAuth({ signIn: vi.fn().mockRejectedValue(interrupt()) });
    const { user } = renderWithUser(<SignInForm />);

    await user.type(screen.getByLabelText("Email"), "typed@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: /sign in$/i }));

    expect(mockRouter.replace).toHaveBeenCalledWith({
      pathname: "/verify",
      query: { email: "typed@example.com", signIn: "1", redirectTo: "/" },
    });
  });

  it("never shows the interrupt as a credential error", async () => {
    // The hook keeps the typed error in its error state; the form must not print it.
    mockAuth = createMockUseAuth({ error: interrupt("member@example.com") });

    renderWithUser(<SignInForm />);

    expect(screen.queryByText("Email verification required")).not.toBeInTheDocument();
  });
});

describe('SignInForm providers slot composition', () => {
  let initializeMock: ReturnType<typeof vi.fn>;
  let renderButtonMock: ReturnType<typeof vi.fn>;
  let promptMock: ReturnType<typeof vi.fn>;
  let disableAutoSelectMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockAuth = createMockUseAuth();
    initializeMock = vi.fn();
    renderButtonMock = vi.fn();
    promptMock = vi.fn();
    disableAutoSelectMock = vi.fn();

    // Reset the module-level singleton guards so the GIS hook gets a clean
    // initialize call, then pre-seed window.google so the hook's
    // "script already loaded" branch short-circuits (no real <script>).
    __resetGisForTest();
    (globalThis as unknown as { google: unknown }).google = {
      accounts: {
        id: {
          initialize: initializeMock,
          renderButton: renderButtonMock,
          prompt: promptMock,
          disableAutoSelect: disableAutoSelectMock,
        },
      },
    };
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID = 'test-google-client-id';
  });

  afterEach(() => {
    delete (globalThis as unknown as { google?: unknown }).google;
  });

  it('renders Email and then the Google button inside the same Card, with one divider', async () => {
    renderWithUser(<SignInForm providers={<GoogleSignInButton />} />);

    // GIS surface must hydrate the branded button before layout assertions.
    await waitFor(() => {
      expect(renderButtonMock).toHaveBeenCalledTimes(1);
    });

    const googleBtn = screen.getByTestId('google-sign-in-button');
    const emailInput = screen.getByLabelText('Email');
    expect(
      emailInput.compareDocumentPosition(googleBtn) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    // (b) Unification: both share the same nearest Card root.
    const cardRoot = googleBtn.closest('[data-slot="card"]');
    const emailCard = emailInput.closest('[data-slot="card"]');
    expect(cardRoot).not.toBeNull();
    expect(cardRoot).toBe(emailCard);

    expect(screen.getAllByText('Or continue with')).toHaveLength(1);
  });
});

describe('SignInForm Turnstile', () => {
  beforeEach(() => {
    mockAuth = createMockUseAuth();
    turnstileHarness.captured = null;
  });

  it('renders nothing when the site key is unset and still submits with a null token', async () => {
    const { user } = renderWithUser(<SignInForm />);

    expect(screen.queryByRole('group', { name: /bot verification/i })).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in$/i }));

    expect(mockAuth.signIn).toHaveBeenCalledWith(
      'credentials',
      expect.objectContaining({ turnstileToken: null }),
    );
  });

  it('passes the emitted token to signIn and resets it after a failed attempt (single-use)', async () => {
    mockAuth = createMockUseAuth({
      signIn: vi
        .fn()
        .mockRejectedValueOnce(new Error('Invalid credentials'))
        .mockResolvedValue(undefined),
    });
    const { user } = renderWithUser(<SignInForm />);

    expect(turnstileHarness.captured).not.toBeNull();
    turnstileHarness.captured!.onToken('tok-123');

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in$/i }));

    await waitFor(() => {
      expect(mockAuth.signIn).toHaveBeenCalledTimes(1);
    });
    expect(mockAuth.signIn).toHaveBeenCalledWith(
      'credentials',
      expect.objectContaining({ turnstileToken: 'tok-123' }),
    );

    // Second submission after failure must NOT reuse the token (single-use).
    await user.click(screen.getByRole('button', { name: /sign in$/i }));
    await waitFor(() => {
      expect(mockAuth.signIn).toHaveBeenCalledTimes(2);
    });
    expect(mockAuth.signIn).toHaveBeenLastCalledWith(
      'credentials',
      expect.objectContaining({ turnstileToken: null }),
    );
  });
});
