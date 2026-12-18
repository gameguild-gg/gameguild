'use client';

import { CONSENT_REOPEN_EVENT, isDoNotTrackEnabled, readConsent, saveConsent } from '@/lib/consent/store';
import { saveConsentWithAudit } from '@/lib/consent/sync';
import type { ConsentState } from '@/lib/consent/state';
import { Cookie } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface ConsentBannerProps {
  /** Server-side privacy preference for signed-in users (analyticsCookies). */
  readonly serverAnalyticsConsent?: boolean;
}

type ConsentChoice = { analytics: boolean; marketing: boolean };

/**
 * Consent coordinator (issue #1206).
 *
 * - Signed-in users: an explicitly recorded server privacy preference
 *   (`privacyPreferences.AnalyticsCookies`) stays authoritative — it is
 *   synced into the client store on load (server sync is read-only; the
 *   settings page remains the mutation surface, via
 *   `updatePrivacyPreferenceAction`).
 * - Anonymous visitors with no persisted choice get the granular banner.
 *   Do Not Track suppresses the banner (tracking stays denied).
 * - `reopenConsentBanner()` (e.g. from a footer "Cookie settings" control)
 *   re-shows the granular choices so withdrawal is always accessible.
 */
export function ConsentBanner({ serverAnalyticsConsent }: ConsentBannerProps) {
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [choice, setChoice] = useState<ConsentChoice>({ analytics: false, marketing: false });

  const [customize, setCustomize] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const serverPreference = typeof serverAnalyticsConsent === 'boolean';

  useEffect(() => {
    const existing = readConsent();
    if (serverPreference) {
      // The server preference is authoritative for signed-in users. Apply it
      // whenever the local record is absent OR disagrees — an anonymous grant
      // must not survive into an account with analytics disabled.
      const serverState = { analytics: serverAnalyticsConsent, marketing: false };
      const matchesServer = existing !== null && existing.analytics === serverState.analytics && existing.marketing === serverState.marketing;
      if (!matchesServer) {
        saveConsent(serverState);
      }
      return;
    }
    queueMicrotask(() => setMounted(!existing && !isDoNotTrackEnabled()));
  }, [serverAnalyticsConsent, serverPreference]);

  useEffect(() => {
    // Any surface may reopen the granular choices (withdrawal accessibility).
    const onReopen = () => {
      const existing = readConsent();
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setChoice({ analytics: existing?.analytics ?? false, marketing: existing?.marketing ?? false });
      setCustomize(true);
      setDismissed(false);
      setMounted(true);
    };
    window.addEventListener(CONSENT_REOPEN_EVENT, onReopen);
    return () => window.removeEventListener(CONSENT_REOPEN_EVENT, onReopen);
  }, []);

  const visible = mounted && !dismissed;
  useEffect(() => {
    if (visible && customize) panel.current?.querySelector('input')?.focus();
  }, [visible, customize]);
  if (!visible) return null;
  const pt = document.documentElement.lang === 'pt-BR';
  const button =
    'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-white/25 px-4 text-sm font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-guild-accent';

  function confirm(next: ConsentChoice) {
    saveConsentWithAudit(next.analytics, next.marketing, 'banner');
    setDismissed(true);
    opener.current?.focus();
    opener.current = null;
  }

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={pt ? 'Consentimento de cookies' : 'Cookie consent'}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-h-[80svh] max-w-6xl flex-wrap items-center gap-x-8 gap-y-4 overflow-auto rounded-2xl border border-white/15 bg-guild-panel p-5 text-white shadow-2xl sm:inset-x-6 sm:bottom-6 sm:p-6"
    >
      <div className="min-w-0 flex-1 basis-96">
        <p className="flex items-center gap-2 font-semibold">
          <Cookie className="size-5 text-guild-accent" aria-hidden="true" />
          {pt ? 'Preferências de cookies' : 'Cookie preferences'}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          {pt
            ? 'Com sua permissão, usamos cookies opcionais para entender o uso do site e medir campanhas. Você pode mudar sua escolha no rodapé.'
            : 'With your permission, we use optional cookies to understand site usage and measure campaigns. You can change your choice in the footer.'}{' '}
          <a href={pt ? '/pt-BR/policies#cookies' : '/policies#cookies'} className="underline underline-offset-2 hover:text-white">
            {pt ? 'Políticas' : 'Policies'}
          </a>
        </p>
        {customize && (
          <div className="mt-2 flex flex-wrap gap-x-5 text-sm">
            <label className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-guild-accent"
                checked={choice.analytics}
                onChange={(e) => setChoice({ ...choice, analytics: e.target.checked })}
              />
              {pt ? 'Análise' : 'Analytics'}
            </label>
            <label className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-guild-accent"
                checked={choice.marketing}
                onChange={(e) => setChoice({ ...choice, marketing: e.target.checked })}
              />
              Marketing
            </label>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {customize ? (
          <button className={button + ' text-guild-accent'} type="button" onClick={() => confirm(choice)}>
            {pt ? 'Salvar preferências' : 'Save choices'}
          </button>
        ) : (
          <button className={button} type="button" onClick={() => setCustomize(true)}>
            {pt ? 'Personalizar' : 'Customize'}
          </button>
        )}
        <button className={button} type="button" onClick={() => confirm({ analytics: false, marketing: false })}>
          {pt ? 'Recusar todos' : 'Reject all'}
        </button>
        <button className={button} type="button" onClick={() => confirm({ analytics: true, marketing: true })}>
          {pt ? 'Aceitar todos' : 'Accept all'}
        </button>
      </div>
    </div>
  );
}

export type { ConsentState };
