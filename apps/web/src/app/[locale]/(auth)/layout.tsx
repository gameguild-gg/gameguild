import { auth } from '@/auth';
import { GameGuildLogo } from '@/components/brand/game-guild-logo';
import { resolveAllowedAuthRedirect } from '@/lib/auth/cross-domain-auth';
import { stripLocalePrefix } from '@/lib/auth/protected-routes';
import { headers } from 'next/headers';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import React from 'react';

export default async function Layout({ children, params }: LayoutProps<'/[locale]'>): Promise<React.JSX.Element> {
  const { locale } = await params;
  const pt = locale === 'pt-BR';
  const prefix = pt ? '/pt-BR' : '';

  // Hard guard: redirect authenticated users away from auth pages, honoring
  // an allowlisted callbackUrl (issue #864) so a transient post-2FA bounce
  // through /sign-in returns the user to their original target. The proxy
  // forwards the browser-visible path+query; the bounce target is the
  // callbackUrl/redirectTo QUERY the dashboard guard attached to /sign-in —
  // parse it from the forwarded query, never from the path (the path here is
  // the auth page itself, and redirecting to it would loop).
  // 2FA exception: completing a sign-in-bound enrollment finalizes the session
  // cookie while the one-time recovery codes are still on screen. The user must
  // acknowledge them before the authenticated bounce fires, so this route stays
  // reachable with a live session (the form's Continue button performs the exit).
  const forwarded = (await headers()).get('x-gameguild-path') ?? '';
  const onMfaCompletion = forwarded.startsWith('/sign-in/2fa');
  // Email-verification exception (#1298 J1): sign-up finalizes the session
  // and then sends the new account to /verify, so an unverified user must be
  // able to stay on that page with a live session. Scoped to the forwarded
  // path itself, exactly like the 2FA exemption above.
  const onEmailVerification = forwarded === '/verify' || forwarded.startsWith('/verify?');
  // Lost-second-factor exception (#1298 J2): an owner who is still signed in on a
  // surviving device must be able to reach the recovery page and cancel a recovery
  // someone started on their account.
  const onMfaRecovery = forwarded === '/auth/mfa-recovery' || forwarded.startsWith('/auth/mfa-recovery?');

  const session = await auth();
  if (session && !onMfaCompletion && !onEmailVerification && !onMfaRecovery) {
    const queryStart = forwarded.indexOf('?');
    const params = new URLSearchParams(queryStart >= 0 ? forwarded.slice(queryStart) : '');
    let callbackUrl = resolveAllowedAuthRedirect(
      params.get('redirectTo') ?? params.get('callbackUrl') ?? undefined,
    );

    // A localized Join link already carries its destination locale.
    callbackUrl = stripLocalePrefix(callbackUrl);

    // Self-target guard: bouncing to another auth page would loop.
    if (callbackUrl.startsWith('/sign-in') || callbackUrl.startsWith('/sign-up')) {
      callbackUrl = resolveAllowedAuthRedirect(undefined);
    }

    redirect(`/${locale}${callbackUrl}`);
  }

  const t = await getTranslations({ locale, namespace: 'authFooter' });
  const policyLinkClass = 'whitespace-nowrap text-sky-200 underline-offset-4 hover:underline';
  const policyLinks = {
    terms: (children: React.ReactNode) => (
      <Link href={`${prefix}/legal/terms-of-service`} className={policyLinkClass}>{children}</Link>
    ),
    privacy: (children: React.ReactNode) => (
      <Link href={`${prefix}/legal/privacy`} className={policyLinkClass}>{children}</Link>
    ),
  };

  return (
    <div className="group/auth-shell relative flex min-h-svh flex-col bg-slate-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(56,189,248,0.18),transparent_32%),radial-gradient(circle_at_84%_18%,rgba(168,85,247,0.14),transparent_34%),linear-gradient(180deg,#020617,#0f172a)]" />
      <main className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 place-items-center px-4 py-6 has-[[data-auth-screen=sign-in]]:grid-rows-[minmax(0,3fr)_var(--sign-in-brand-space)_auto_minmax(0,1fr)] has-[[data-auth-screen=sign-in]]:py-0 [--sign-in-brand-gap:2rem] [--sign-in-brand-space:4.75rem] sm:px-6 sm:py-10 sm:[--sign-in-brand-gap:4rem] sm:[--sign-in-brand-space:6.75rem] sm:has-[[data-auth-screen=sign-in]]:grid-rows-[minmax(0,1fr)_var(--sign-in-brand-space)_auto_minmax(0,1fr)] lg:px-8 [@media(max-width:639px)_and_(max-height:640px)]:[--sign-in-brand-gap:0.5rem] [@media(max-width:639px)_and_(max-height:640px)]:[--sign-in-brand-space:3rem]">
        <div className="flex w-full flex-col items-center gap-6 has-[[data-auth-screen=sign-in]]:contents">
          <GameGuildLogo locale={locale} className="group-has-[[data-auth-screen=sign-in]]/auth-shell:row-span-2 group-has-[[data-auth-screen=sign-in]]/auth-shell:row-start-1 group-has-[[data-auth-screen=sign-in]]/auth-shell:mb-(--sign-in-brand-gap) group-has-[[data-auth-screen=sign-in]]/auth-shell:self-end" />
          <section className="w-full max-w-md has-[[data-auth-screen=sign-in]]:row-start-3 has-[[data-auth-screen=sign-in]]:max-w-[22.5rem] [@media(max-width:639px)_and_(max-height:640px)]:has-[[data-auth-screen=sign-in]]:max-w-[20.25rem]">
            {children}
          </section>
        </div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-6 text-center max-sm:group-has-[[data-auth-screen=sign-in]]/auth-shell:pb-2">
        <p className="mx-auto w-fit text-center text-xs leading-relaxed text-balance text-slate-400 sm:text-sm">
          <span className="hidden group-has-[[data-auth-screen=sign-in]]/auth-shell:inline">
            {t.rich('signIn', policyLinks)}
          </span>
          <span className="group-has-[[data-auth-screen=sign-in]]/auth-shell:hidden">
            {t.rich('continue', policyLinks)}
          </span>
        </p>
      </footer>
    </div>
  );
}
