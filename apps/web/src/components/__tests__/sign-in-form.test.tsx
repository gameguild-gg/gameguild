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

    expect(screen.getByText('Welcome back')).toBeInTheDocument();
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

    expect(screen.getByText('Sign up')).toHaveAttribute('href', '/sign-up?redirectTo=%2F');
    expect(screen.getByText('Forgot your password?')).toHaveAttribute(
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
    // The way out for someone who lost every second factor (#1298 J2).
    expect(screen.getByText('Lost your second factor?')).toHaveAttribute(
      'href',
      '/auth/mfa-recovery'
    );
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

  it('lets keyboard users toggle the password and reach both recovery options', async () => {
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
    expect(screen.getByRole('link', { name: 'Forgot your password?' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Lost your second factor?' })).toHaveFocus();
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

  it('displays API error from useAuth', () => {
    mockAuth = createMockUseAuth({
      error: new Error('Invalid credentials'),
    });
    renderWithUser(<SignInForm />);

    expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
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

  it('renders providers slot above Email when passed', () => {
    renderWithUser(
      <SignInForm providers={<div data-testid="slot-sentinel">PROVIDER</div>} />
    );

    const sentinel = screen.getByTestId('slot-sentinel');
    const email = screen.getByLabelText('Email');
    expect(
      sentinel.compareDocumentPosition(email) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('does not render divider when no providers passed', () => {
    renderWithUser(<SignInForm />);

    expect(screen.queryByText('or sign in with email')).not.toBeInTheDocument();
  });

  it('renders divider with providers passed', () => {
    renderWithUser(<SignInForm providers={<span>GOOGLE</span>} />);

    expect(screen.getByText('or sign in with email')).toBeInTheDocument();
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

  it('renders the Google button above Email inside the same Card, with one divider', async () => {
    renderWithUser(<SignInForm providers={<GoogleSignInButton />} />);

    // GIS surface must hydrate the branded button before layout assertions.
    await waitFor(() => {
      expect(renderButtonMock).toHaveBeenCalledTimes(1);
    });

    // (a) Ordering: Google button container precedes the Email label.
    const googleBtn = screen.getByTestId('google-sign-in-button');
    const emailInput = screen.getByLabelText('Email');
    expect(
      googleBtn.compareDocumentPosition(emailInput) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    // (b) Unification: both share the same nearest Card root.
    const cardRoot = googleBtn.closest('[data-slot="card"]');
    const emailCard = emailInput.closest('[data-slot="card"]');
    expect(cardRoot).not.toBeNull();
    expect(cardRoot).toBe(emailCard);

    // (c) "or sign in with email" divider present exactly once.
    expect(screen.getByText('or sign in with email')).toBeInTheDocument();
    expect(screen.getAllByText('or sign in with email')).toHaveLength(1);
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
