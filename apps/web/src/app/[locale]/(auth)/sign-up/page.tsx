import React from 'react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { SignupForm } from "@/components/signup-form"
import { GoogleSignInOption } from '@/components/auth/google-sign-in-option';
import { resolveAllowedAuthRedirect } from '@/lib/auth/cross-domain-auth';
import { auth, authConfig } from '@/auth';
import { AuthErrorNotice } from '@/components/auth/auth-error-notice';

export const metadata: Metadata = { robots: { index: false } };

const GUEST_SESSION_ID_PATTERN =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export default async function Page({
  params,
  searchParams,
}: PageProps<'/[locale]/sign-up'>): Promise<React.JSX.Element> {
  const [{ locale }, query, t, session] = await Promise.all([params, searchParams, getTranslations('signIn'), auth()]);
  const googleEnabled = authConfig.providers.some(({ id }) => id === 'google');
  const redirectTo = resolveAllowedAuthRedirect(query?.redirectTo, { fallback: locale === 'pt-BR' ? '/pt-BR/feed' : '/feed' });
  const errorCode = typeof query?.error === 'string' ? query.error : undefined;
  // Guest upgrade entry (issue #213): the guest banner's CTA routes here with
  // the guest-session id; the form presents the matching guest bearer so the
  // backend upgrade links the new account to that session
  // (UpgradedFromGuestSessionId). Anything that is not a GUID is ignored.
  const guestSessionId =
    typeof query?.guestSessionId === 'string' &&
    GUEST_SESSION_ID_PATTERN.test(query.guestSessionId)
      ? query.guestSessionId
      : undefined;

  return (
    <>
      <AuthErrorNotice errorCode={errorCode} />
      <SignupForm
        providers={googleEnabled ? (
          <GoogleSignInOption
            authenticated={Boolean(session)}
            locale={locale}
            redirectTo={redirectTo}
            signUpEmailDivider={t('signUpWithEmail')}
            messages={{
              pending: t('googleSignUpExchange.pending'),
              rejected: t('googleSignUpExchange.rejected'),
              unavailable: t('googleSignUpExchange.unavailable'),
              rateLimited: t('googleSignUpExchange.rateLimited'),
            }}
          />
        ) : undefined}
        redirectTo={redirectTo}
        guestSessionId={guestSessionId}
        guestUpgradeNotice={
          guestSessionId ? t('guest.signUpNotice') : undefined
        }
      />
    </>
  );
}
