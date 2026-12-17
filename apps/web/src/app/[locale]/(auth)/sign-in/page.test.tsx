import '@testing-library/jest-dom/vitest';
import type { ReactNode } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  authConfig: { providers: [] as { id: string }[] },
  redirect: vi.fn(() => {
    throw new Error('redirect');
  }),
}));

vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace: string) => (key: string) => `${namespace}.${key}`,
}));

vi.mock('@/auth', () => ({ auth: mocks.auth, authConfig: mocks.authConfig }));
vi.mock('@/i18n/navigation', () => ({ redirect: mocks.redirect }));
vi.mock('@/lib/auth/cross-domain-auth', () => ({
  resolveAllowedAuthRedirect: (value: string | undefined) => value ?? '/',
}));
vi.mock('@/components/sign-in-form', () => ({
  // Renders the providers slot so the composition assertions below can see
  // the provider buttons the page passes into the form.
  SignInForm: ({ providers }: { providers?: ReactNode }) => (
    <div data-testid="sign-in-form">{providers}</div>
  ),
}));
vi.mock('@/components/google-one-tap', () => ({
  GoogleOneTap: () => <div data-testid="google-one-tap" />,
}));
vi.mock('@/components/google-sign-in-button', () => ({
  GoogleSignInButton: () => <div data-testid="google-sign-in-button" />,
}));
vi.mock('@/components/wallet-sign-in-buttons', () => ({
  WalletSignInButtons: () => <div data-testid="wallet-sign-in-buttons" />,
}));
vi.mock('@/components/auth/auth-error-notice', () => ({
  AuthErrorNotice: ({ errorCode }: { errorCode?: string }) =>
    errorCode ? <div data-testid="auth-error-notice">{errorCode}</div> : null,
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
    mocks.authConfig.providers = [{ id: 'credentials' }];
  });

  afterEach(cleanup);

  it('renders the inline error notice when ?error= is present', async () => {
    await renderPage({ error: 'access_denied' });

    expect(screen.getByTestId('auth-error-notice')).toHaveTextContent('access_denied');
    expect(screen.getByTestId('sign-in-form')).toBeInTheDocument();
  });

  it('renders no notice without an error', async () => {
    await renderPage({});

    expect(screen.queryByTestId('auth-error-notice')).not.toBeInTheDocument();
    expect(screen.getByTestId('sign-in-form')).toBeInTheDocument();
  });

  it('returns a cancelled provider attempt to the localized card with its destination intact', async () => {
    await expect(renderPage({
      error: 'access_denied',
      locale: 'pt-BR',
      redirectTo: '/pt-BR/courses?tab=saved',
    })).rejects.toThrow('redirect');

    expect(mocks.redirect).toHaveBeenCalledWith({
      locale: 'pt-BR',
      href: {
        pathname: '/sign-in',
        query: { error: 'access_denied', redirectTo: '/courses?tab=saved' },
      },
    });
  });

  it('mounts the SIWE wallet sign-in buttons alongside the other providers', async () => {
    mocks.authConfig.providers.push({ id: 'google' }, { id: 'discord' });
    await renderPage({});

    expect(screen.getByTestId('wallet-sign-in-buttons')).toBeInTheDocument();
    expect(screen.getByTestId('google-sign-in-button')).toBeInTheDocument();
    expect(screen.getByTestId('discord-sign-in-button')).toBeInTheDocument();
  });

  it('omits unconfigured OAuth providers and still checks for available wallets', async () => {
    await renderPage({});

    expect(screen.queryByTestId('discord-sign-in-button')).not.toBeInTheDocument();
    expect(screen.queryByTestId('google-sign-in-button')).not.toBeInTheDocument();
    expect(screen.getByTestId('wallet-sign-in-buttons')).toBeInTheDocument();
  });
});
