import '@testing-library/jest-dom/vitest';
import type { ReactNode } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  authConfig: { providers: [] as { id: string }[] },
}));

vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace: string) => (key: string) => `${namespace}.${key}`,
}));
vi.mock('@/auth', () => ({ auth: mocks.auth, authConfig: mocks.authConfig }));
vi.mock('@/lib/auth/cross-domain-auth', () => ({
  resolveAllowedAuthRedirect: (value: string | undefined) => value ?? '/',
}));
vi.mock('@/components/signup-form', () => ({
  SignupForm: ({ providers }: { providers?: ReactNode }) => <div data-testid="signup-form">{providers}</div>,
}));
vi.mock('@/components/auth/google-sign-in-option', () => ({
  GoogleSignInOption: ({ locale, signUpEmailDivider }: { locale: string; signUpEmailDivider: string }) => (
    <div data-testid="google-sign-up-option" lang={locale}>{signUpEmailDivider}</div>
  ),
}));
vi.mock('@/components/auth/auth-error-notice', () => ({
  AuthErrorNotice: ({ errorCode }: { errorCode?: string }) =>
    errorCode ? <div data-testid="auth-error-notice">{errorCode}</div> : null,
}));

import SignUpPage from './page';

async function renderPage(query: Record<string, string | undefined>) {
  const page = await SignUpPage({
    params: Promise.resolve({ locale: 'pt-BR' }),
    searchParams: Promise.resolve(query),
  } as never);
  return render(page);
}

describe('sign-up page inline auth errors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.mockResolvedValue(null);
    mocks.authConfig.providers = [{ id: 'credentials' }];
  });

  afterEach(cleanup);

  it('renders the inline error notice when ?error= is present', async () => {
    await renderPage({ error: 'state_mismatch' });

    expect(screen.getByTestId('auth-error-notice')).toHaveTextContent('state_mismatch');
    expect(screen.getByTestId('signup-form')).toBeInTheDocument();
  });

  it('passes configured Google into the registration form using the page locale', async () => {
    mocks.authConfig.providers.push({ id: 'google' });
    await renderPage({});
    expect(screen.getByTestId('google-sign-up-option')).toHaveAttribute('lang', 'pt-BR');
    expect(screen.getByTestId('google-sign-up-option')).toHaveTextContent('signIn.signUpWithEmail');
  });

  it('omits unconfigured Google and still renders email registration', async () => {
    await renderPage({});
    expect(screen.queryByTestId('google-sign-up-option')).not.toBeInTheDocument();
    expect(screen.getByTestId('signup-form')).toBeInTheDocument();
  });

  it('renders no notice without an error', async () => {
    await renderPage({});

    expect(screen.queryByTestId('auth-error-notice')).not.toBeInTheDocument();
    expect(screen.getByTestId('signup-form')).toBeInTheDocument();
  });
});
