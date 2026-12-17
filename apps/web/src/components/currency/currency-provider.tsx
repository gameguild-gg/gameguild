'use client';

import { createBrowserApiClient } from '@/lib/api/browser-client';
import {
  FALLBACK_CURRENCY_OPTIONS,
  type CurrencyOption,
  normalizeCurrencyCode,
  readStoredCurrency,
  storeCurrency,
  subscribeCurrencyPreference,
} from '@/lib/currency/currency-preference';
import { useLocale } from 'next-intl';
import * as React from 'react';

/**
 * Currency display state for the whole app (issue #412 spec E): the selected
 * display currency and the tenant's enabled currency list. Switching updates
 * every consumer on the spot — no page reload — and an explicit choice is
 * remembered across sessions via local storage.
 *
 * Resolution order (first match wins):
 *   1. explicit choice in this browser (local storage)
 *   2. saved account preference (server-rendered prop)
 *   3. currency detected from the visitor's country (Cloudflare `CF-IPCountry`,
 *      resolved through the tenant-aware suggestion endpoint)
 *   4. `USD`, only when every tier above is unavailable
 *
 * The detected currency is deliberately never persisted: it re-resolves per
 * visitor and must never be mistaken for a choice the user made.
 */
export interface CurrencyContextValue {
  /** Currently selected display currency (ISO 4217). */
  currency: string;
  /** Enabled currencies for the tenant; falls back to a static common set. */
  currencies: readonly CurrencyOption[];
  /** Selects a display currency and persists it as the explicit choice. */
  selectCurrency: (code: string) => void;
  /** Formats an amount in the selected display currency. */
  format: (amount: number, code?: string) => string;
}

/**
 * Context default is absent on purpose: components that must also render in
 * isolation (navigation header, price displays) check for the provider and
 * degrade to an inert static fallback instead of crashing the render tree.
 */
const CurrencyContext = React.createContext<CurrencyContextValue | null>(null);

interface CurrencyApiResponse {
  currencies?: Array<{ currencyCode?: string; displaySymbol?: string; englishName?: string; isEnabled?: boolean }>;
  suggestion?: { suggestedCurrency?: string; privacyNotice?: string } | null;
}

function toOptions(payload: CurrencyApiResponse): readonly CurrencyOption[] {
  const rows = Array.isArray(payload?.currencies) ? payload.currencies : [];
  return rows
    .filter((row) => row.isEnabled !== false)
    .map((row) => ({
      code: normalizeCurrencyCode(row.currencyCode) ?? '',
      symbol: typeof row.displaySymbol === 'string' ? row.displaySymbol : '',
      name: typeof row.englishName === 'string' ? row.englishName : '',
    }))
    .filter((option) => option.code.length === 3);
}

/**
 * Mounts the currency display state. One provider per app shell; the tenant's
 * enabled list and the country-detected currency load lazily from the
 * authenticated proxy so anonymous visitors still get the (GDPR-minimized)
 * country detection, and the signed-in visitor's saved currency arrives from
 * the server so it is right on the first render.
 */
export function CurrencyProvider({
  children,
  initialCurrency,
}: {
  children: React.ReactNode;
  /** Saved account preference supplied by the server; null when unset. */
  initialCurrency?: string | null;
}) {
  const locale = useLocale();
  // The explicit choice lives in local storage as external state: the server
  // render sees no preference (hydration-safe), the client picks the stored one
  // up after mount, and every write — same tab or cross-tab — re-renders all
  // consumers without a page reload.
  const storedCurrency = React.useSyncExternalStore(
    subscribeCurrencyPreference,
    readStoredCurrency,
    () => null,
  );
  const accountCurrency = normalizeCurrencyCode(initialCurrency);
  const [detectedCurrency, setDetectedCurrency] = React.useState<string | null>(null);
  const currency = storedCurrency ?? accountCurrency ?? detectedCurrency ?? 'USD';
  const [currencies, setCurrencies] = React.useState<readonly CurrencyOption[]>(FALLBACK_CURRENCY_OPTIONS);

  // Enrich with the tenant list and the country-detected currency (single fetch
  // through the proxy). Anonymous or offline callers keep the static fallback,
  // which leaves the selector usable.
  React.useEffect(() => {
    let cancelled = false;
    createBrowserApiClient()
      .request<CurrencyApiResponse>({ method: 'GET', path: '/api/currencies' })
      .then((result) => {
        if (cancelled || !result.ok) return;
        const payload = result.data;
        const options = toOptions(payload);
        if (options.length > 0) {
          setCurrencies(options);
        }
        setDetectedCurrency(normalizeCurrencyCode(payload.suggestion?.suggestedCurrency));
      })
      .catch(() => {
        // Anonymous or offline: the static fallback keeps the selector usable.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = React.useMemo<CurrencyContextValue>(() => {
    const format = (amount: number, code?: string) => {
      const target = code ?? currency;
      try {
        return new Intl.NumberFormat(locale, { style: 'currency', currency: target }).format(amount);
      } catch {
        return `${amount.toFixed(2)} ${target}`;
      }
    };
    return {
      currency,
      currencies,
      selectCurrency: (code: string) => {
        const normalized = normalizeCurrencyCode(code);
        if (!normalized) return;
        storeCurrency(normalized);
      },
      format,
    };
  }, [currencies, currency, locale]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

/**
 * Accesses the currency display state when a provider is mounted, null for
 * isolated renders (layout tests render header trees without the app
 * provider). Display components use this to degrade instead of crashing.
 */
export function useOptionalCurrency(): CurrencyContextValue | null {
  return React.useContext(CurrencyContext);
}

/** Accesses the currency display state; must be used inside {@link CurrencyProvider}. */
export function useCurrency(): CurrencyContextValue {
  const context = React.useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider.');
  }
  return context;
}
