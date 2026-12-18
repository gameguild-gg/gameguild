import React from 'react';
import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { SignInForm } from '@/components/sign-in-form';
import { GoogleSignInOption } from '@/components/auth/google-sign-in-option';
import { WalletSignInButtons } from '@/components/wallet-sign-in-buttons';
import { resolveAllowedAuthRedirect } from '@/lib/auth/cross-domain-auth';
import { stripLocalePrefix } from '@/lib/auth/protected-routes';
import { redirect } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { auth, authConfig } from '@/auth';
import { AuthErrorNotice } from '@/components/auth/auth-error-notice';
import { signInProviderTile } from '@/components/auth/sign-in-control-styles';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { robots: { index: false } };

export default async function Page({
  params,
  searchParams,
}: PageProps<'/[locale]/sign-in'>): Promise<React.JSX.Element> {
  const [{ locale }, query, t, code] = await Promise.all([
    params,
    searchParams,
    getTranslations('signIn'),
    getTranslations('emailCode'),
  ]);
  const errorCode = typeof query?.error === 'string' ? query.error : undefined;
  const callbackLocale = query?.locale;
  let redirectTo = resolveAllowedAuthRedirect(query?.redirectTo ?? query?.callbackUrl, { fallback: locale === 'pt-BR' ? '/pt-BR/feed' : '/feed' });
  if (errorCode && hasLocale(routing.locales, callbackLocale)) {
    const destination = new URL(redirectTo, 'https://auth-redirect.invalid');
    redirectTo = resolveAllowedAuthRedirect(stripLocalePrefix(destination.pathname) + destination.search + destination.hash);
    if (callbackLocale !== locale) {
      redirect({ href: { pathname: '/sign-in', query: { error: errorCode, redirectTo } }, locale: callbackLocale });
    }
  }
  const session = await auth();
  const googlePreview =
    process.env.NODE_ENV === 'development' && process.env.GAMEGUILD_AUTH_UI_PREVIEW === '1';
  const googleEnabled = !googlePreview && authConfig.providers.some(({ id }) => id === 'google');
  const discordEnabled = authConfig.providers.some(({ id }) => id === 'discord');
  // authenticated suppresses the One Tap prompt; signed-in users landing
  // on /sign-in don't get pestered, and GIS forbids prompt() in that case.
  // Plain server-rendered anchor into the client-lib redirect flow
  // (GET /api/auth/signin/discord) when Discord is configured.
  const discordHref =
    '/api/auth/signin/discord?redirectTo=' +
    encodeURIComponent(redirectTo) +
    `&locale=${locale}`;

  return (
    <>
      <AuthErrorNotice errorCode={errorCode} />
      <SignInForm
        locale={locale}
        messages={{
          heading: t('passwordForm.heading'),
          email: t('passwordForm.email'),
          password: t('passwordForm.password'),
          showPassword: t('passwordForm.showPassword'),
          hidePassword: t('passwordForm.hidePassword'),
          forgotPassword: t('passwordForm.forgotPassword'),
          remember: t('passwordForm.remember'),
          rememberLabel: t('passwordForm.rememberLabel'),
          rememberHelp: t('passwordForm.rememberHelp'),
          requireEmail: t('passwordForm.requireEmail'),
          invalidEmail: t('passwordForm.invalidEmail'),
          requirePassword: t('passwordForm.requirePassword'),
          submit: t('passwordForm.submit'),
          submitting: t('passwordForm.submitting'),
          verification: t('passwordForm.verification'),
          verificationFailure: t('passwordForm.verificationFailure'),
          incorrectCredentials: t('passwordForm.incorrectCredentials'),
          serviceFailure: t('passwordForm.serviceFailure'),
          rateLimited: t('passwordForm.rateLimited'),
          signInFailure: t('passwordForm.signInFailure'),
        }}
        emailDividerLabel={t('signInWithEmail')}
        verificationLabel={t('verificationProtection')}
        signUpCopy={{ prompt: t('newAccountPrompt'), label: t('signUpLink') }}
        initialMethod={query.method === 'password' ? 'password' : 'code'}
        emailCode={{
          apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
          usePassword: t('usePassword'),
          useCode: t('useEmailCode'),
          messages: {
            emailLabel: code('request.emailLabel'),
            emailPlaceholder: code('request.emailPlaceholder'),
            emailHelp: t('emailCodeHelp'),
            invalidEmail: t('passwordForm.invalidEmail'),
            send: t('submitEmail'),
            sending: code('request.pending'),
            requestError: code('request.error'),
            sent: code('request.successDescriptionWithEmail', { email: '{email}' }),
            codeLabel: code('consume.codeLabel'),
            verify: code('consume.submit'),
            verifyError: code('consume.error'),
            unavailable: t('passwordForm.serviceFailure'),
            expired: code('consume.expired'),
            resend: code('consume.resend'),
            resendWait: code('consume.resendWait', { seconds: '{seconds}' }),
            changeEmail: code('consume.useDifferentEmail'),
          },
        }}
        providers={
            <div role="group" aria-label={t('socialSignIn')} className="flex flex-wrap items-center justify-center gap-3">
              {googleEnabled && (
                <GoogleSignInOption
                  authenticated={Boolean(session)}
                  locale={locale}
                  redirectTo={redirectTo}
                  messages={{
                    pending: t('googleExchange.pending'),
                    rejected: t('googleExchange.rejected'),
                    unavailable: t('googleExchange.unavailable'),
                    rateLimited: t('googleExchange.rateLimited'),
                  }}
                />
              )}
              {discordEnabled && <a
                href={discordHref}
                aria-label={t('continueWithDiscord')}
                title={t('continueWithDiscord')}
                data-testid="discord-sign-in-button"
                data-sign-in-provider
                className={cn(signInProviderTile, "inline-flex items-center justify-center bg-[#5865F2] text-white hover:bg-[#6873F2] active:bg-[#4752C4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-guild-accent")}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5.5">
                <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.028C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.291.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.293a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
                </svg>
              </a>}
              <WalletSignInButtons
                redirectTo={redirectTo}
                labels={{
                  continueWithWallet: `${t('continueWithWallet')} {wallet}`,
                  connecting: t('walletConnecting'),
                  signing: t('walletSigning'),
                  connected: `${t('walletConnected')} {address}`,
                  disconnect: t('walletDisconnect'),
                  verification: {
                    language: locale.toLowerCase(),
                    accessibleLabel: t('passwordForm.verification'),
                    instruction: t('walletErrors.verificationInstruction'),
                  },
                  errors: {
                    user_rejected: t('walletErrors.rejected'),
                    wallet_not_found: t('walletErrors.notFound'),
                    challenge_failed: t('walletErrors.challenge'),
                    'bot-check-failed': t('walletErrors.botCheck'),
                    verification_failed: t('walletErrors.verification'),
                    unauthorized: t('walletErrors.unauthorized'),
                    disconnected: t('walletErrors.disconnected'),
                    generic: t('walletErrors.generic'),
                  },
                }}
              />
            </div>
        }
        redirectTo={redirectTo}
      />
    </>
  );
}
