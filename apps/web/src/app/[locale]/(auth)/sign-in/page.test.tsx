import '@testing-library/jest-dom/vitest';
import type { ReactNode } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  authConfig: { providers: [{ id: 'google' }] },
  redirect: vi.fn((href: string) => {
    throw new Error(`redirect:${href}`);
  }),
}));

vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace: string) => (key: string) => `${namespace}.${key}`,
}));

vi.mock('@/auth', () => ({ auth: mocks.auth, authConfig: mocks.authConfig }));
vi.mock('@/lib/auth/cross-domain-auth', () => ({
  resolveAllowedAuthRedirect: (value: string | undefined) => value ?? '/',
}));
vi.mock('@/components/sign-in-form', () => ({
  // Renders the providers slot so the composition assertions below can see
  // the provider buttons the page passes into the form.
  SignInForm: ({ providers, guestEntry }: { providers?: ReactNode; guestEntry?: ReactNode }) => (
    <div data-testid="sign-in-form">{providers}{guestEntry}</div>
  ),
}));
vi.mock('@/components/auth/google-sign-in-option', () => ({
  GoogleSignInOption: () => <div data-testid="google-sign-in-button" />,
}));
vi.mock('@/components/wallet-sign-in-buttons', () => ({
  WalletSignInButtons: () => <div data-testid="wallet-sign-in-buttons" />,
}));
vi.mock('@/components/auth/auth-error-notice', () => ({
  AuthErrorNotice: ({ errorCode }: { errorCode?: string }) =>
    errorCode ? <div data-testid="auth-error-notice">{errorCode}</div> : null,
}));
vi.mock('@/components/guest-access-entry', () => ({
  GuestAccessEntry: () => <div data-testid="guest-access-entry" />,
}));

import SignInPage from './page';

async function renderPage(query: Record<string, string | undefined>) {
  const page = await SignInPage({
    params: Promise.resolve({ locale: 'en-US' }),
    searchParams: Promise.resolve(query),
  } as never);
  return render(page);
}

describe('sign-in page inline auth errors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.mockResolvedValue(null);
  });

  afterEach(cleanup);

  it('renders the inline error notice when ?error= is present', async () => {
    await renderPage({ error: 'access_denied' });

    expect(screen.getByTestId('auth-error-notice')).toHaveTextContent('access_denied');
    expect(screen.getByTestId('sign-in-form')).toBeInTheDocument();
  });

  it('keeps other sign-in options when Google is unconfigured', async () => {
    const configuredProviders = mocks.authConfig.providers;
    mocks.authConfig.providers = [];
    try {
      await renderPage({});
      expect(screen.queryByTestId('google-sign-in-button')).not.toBeInTheDocument();
      expect(screen.getByTestId('discord-sign-in-button')).toBeInTheDocument();
      expect(screen.getByTestId('sign-in-form')).toBeInTheDocument();
    } finally {
      mocks.authConfig.providers = configuredProviders;
    }
  });

  it('renders no notice without an error', async () => {
    await renderPage({});

    expect(screen.queryByTestId('auth-error-notice')).not.toBeInTheDocument();
    expect(screen.getByTestId('sign-in-form')).toBeInTheDocument();
  });

  it('mounts the SIWE wallet sign-in buttons alongside the other providers', async () => {
    await renderPage({});

    expect(screen.getByTestId('wallet-sign-in-buttons')).toBeInTheDocument();
    expect(screen.getByTestId('google-sign-in-button')).toBeInTheDocument();
    expect(screen.getByTestId('discord-sign-in-button')).toBeInTheDocument();
  });
});

describe('sign-in page guest entry capability gate (issue #213)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.mockResolvedValue(null);
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
  });

  it('renders the continue-as-guest affordance when guest access is enabled (default)', async () => {
    await renderPage({});

    expect(screen.getByTestId('guest-access-entry')).toBeInTheDocument();
  });

  it('omits the affordance when GUEST_ACCESS_ENABLED=false', async () => {
    vi.stubEnv('GUEST_ACCESS_ENABLED', 'false');
    await renderPage({});

    expect(screen.queryByTestId('guest-access-entry')).not.toBeInTheDocument();
  });
});
