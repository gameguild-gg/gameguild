'use client';

import { type CurrencyContextValue, useOptionalCurrency } from '@/components/currency/currency-provider';
import { FALLBACK_CURRENCY_OPTIONS } from '@/lib/currency/currency-preference';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@game-guild/ui/components/select';
import { useTranslations } from 'next-intl';
import * as React from 'react';

/**
 * Display-currency selector for the surfaces that render prices (issue #412
 * spec E). Shows the active display currency and switches it without a page
 * reload — every price display re-renders through the provider. Deliberately
 * not mounted in the navigation: currency is a pricing concern, not chrome.
 *
 * Renders outside the app provider tree (isolated layout renders/tests) fall
 * back to an inert switcher over the static currency list so a display-only
 * concern never crashes the tree.
 */
export function CurrencySwitcher({ className }: { className?: string }) {
  const context = useOptionalCurrency();
  if (!context) {
    return (
      <div className={`flex items-center ${className ?? ''}`} data-testid="currency-switcher">
        <span className="sr-only">Currency</span>
        <Select value="USD" onValueChange={() => {}}>
          <SelectTrigger aria-label="Display currency" data-testid="currency-switcher-trigger" disabled>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FALLBACK_CURRENCY_OPTIONS.map((option) => (
              <SelectItem key={option.code} value={option.code}>
                {option.code}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }
  return <CurrencySwitcherConnected className={className} currencyState={context} />;
}

function CurrencySwitcherConnected({
  className,
  currencyState,
}: {
  className?: string;
  currencyState: CurrencyContextValue;
}) {
  const { currency, currencies, selectCurrency } = currencyState;
  const t = useTranslations('currency');
  const selectable = currencies.some((option) => option.code === currency);

  return (
    <div className={`flex items-center ${className ?? ''}`} data-testid="currency-switcher">
      <span className="sr-only">{t('switchLabel')}</span>
      <Select value={currency} onValueChange={(value) => selectCurrency(value ?? currency)}>
        <SelectTrigger
          aria-label={t('label')}
          data-testid="currency-switcher-trigger"
          className="h-8 w-auto gap-1 px-2 text-xs font-medium"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {!selectable && <SelectItem value={currency}>{currency}</SelectItem>}
          {currencies.map((option) => (
            <SelectItem key={option.code} value={option.code}>
              {option.symbol ? `${option.symbol} ${option.code}` : option.code}
              {option.name ? <span className="text-muted-foreground"> — {option.name}</span> : null}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
