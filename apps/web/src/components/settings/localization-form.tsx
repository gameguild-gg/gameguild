'use client';

import { createBrowserApiClient } from '@/lib/api/browser-client';
import { setPreferredLocaleCookie } from '@/i18n/locale-detection';
import { storeCurrency } from '@/lib/currency/currency-preference';
import { updateLocalizationPreferenceAction } from '@/lib/user-settings/actions';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { LocalizationPreferenceData } from '@/lib/user-settings/preferences-mappers';
import { Button } from '@game-guild/ui/components/button';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@game-guild/ui/components/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@game-guild/ui/components/select';
import { Save } from 'lucide-react';
import { useTranslations } from 'next-intl';
import * as React from 'react';
import { toast } from 'sonner';

const LANGUAGE_OPTIONS = [
  { value: 'en-US', label: 'English (United States)' },
  { value: 'pt-BR', label: 'Português (Brasil)' },
] as const;

const DATE_FORMAT_OPTIONS = ['MM/dd/yyyy', 'dd/MM/yyyy', 'yyyy-MM-dd'] as const;

const TIME_FORMAT_OPTIONS = [
  { value: '12h', label: '12-hour' },
  { value: '24h', label: '24-hour' },
] as const;

/** Static fallback used until the tenant's enabled currency list loads. */
const CURRENCY_OPTIONS = ['USD', 'EUR', 'BRL', 'GBP', 'CAD', 'JPY'] as const;

/**
 * Enabled ISO 4217 codes from a currency-proxy catalog answer. Returns null when
 * the catalog is unreadable so the caller keeps its fallback; an empty array is
 * a real answer (the tenant enables no currencies).
 */
export function toEnabledCurrencyCodes(currencies: unknown): string[] | null {
  if (!Array.isArray(currencies)) return null;
  return currencies
    .filter((row): row is { currencyCode?: unknown; isEnabled?: unknown } => typeof row === 'object' && row !== null)
    .filter((row) => row.isEnabled !== false)
    .map((row) => (typeof row.currencyCode === 'string' ? row.currencyCode : '').trim().toUpperCase())
    .filter((code) => /^[A-Z]{3}$/.test(code));
}const FALLBACK_TIMEZONES = [
  'UTC',
  'America/Sao_Paulo',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Lisbon',
  'Asia/Tokyo',
] as const;

function getTimezoneOptions(): readonly string[] {
  try {
    const supported = Intl.supportedValuesOf('timeZone');
    return supported.length > 0 ? supported : FALLBACK_TIMEZONES;
  } catch {
    return FALLBACK_TIMEZONES;
  }
}

interface LocalizationFormProps {
  defaultValues: LocalizationPreferenceData;
}

export function LocalizationForm({ defaultValues }: LocalizationFormProps) {
  const t = useTranslations('settings.localization');
  const pathname = usePathname();
  const router = useRouter();
  const [values, setValues] = React.useState<LocalizationPreferenceData>(defaultValues);
  const [isPending, startTransition] = React.useTransition();

  // The timezone list is environment-dependent; regenerate on mount so the
  // user's current value is always selectable even if it isn't in the
  // fallback list.
  const timezoneOptions = React.useMemo(getTimezoneOptions, []);
  const timezoneSelectable =
    values.timezone === 'UTC' || timezoneOptions.includes(values.timezone);

  // The tenant's enabled currencies come from the same proxy the price
  // displays use; the static list keeps the form usable while it loads.
  const [currencyOptions, setCurrencyOptions] =
    React.useState<readonly string[]>(CURRENCY_OPTIONS);

  React.useEffect(() => {
    let cancelled = false;
    createBrowserApiClient()
      .request<{ currencies?: unknown } | null>({ method: 'GET', path: '/api/currencies' })
      .then((result) => {
        if (cancelled || !result.ok) return;
        const payload = result.data;
        // A catalog answer replaces the fallback even when every currency is
        // disabled for the tenant; only an unreadable catalog keeps the fallback.
        const codes = toEnabledCurrencyCodes(payload?.currencies);
        if (codes) setCurrencyOptions(codes);
      })
      .catch(() => {
        // Anonymous or offline: the static fallback list stays in the select.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const currencySelectable = currencyOptions.includes(values.currency);

  function update<K extends keyof LocalizationPreferenceData>(
    key: K,
    value: LocalizationPreferenceData[K],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await updateLocalizationPreferenceAction(values);
      if (result.success) {
        // The account preference is the source for signed-in visitors, but the
        // browser remembers the explicit choice so every price surface — and
        // anonymous navigation — re-renders without a reload.
        storeCurrency(values.currency);
        toast.success(t('saved'));
        if (values.language === 'en-US' || values.language === 'pt-BR') {
          // Persist the explicit choice before navigating (issues #92/#99):
          // the proxy's automatic locale detection reads this cookie and
          // must not bounce the visitor back to their browser locale once
          // they deliberately picked a language. Without it, switching to
          // the unprefixed default locale loses the choice on reload.
          setPreferredLocaleCookie(values.language);
          router.replace(pathname, { locale: values.language });
        }
      } else {
        toast.error(t('saveFailed'), { description: result.error });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="localization-language">{t('language')}</FieldLabel>
          <Select
            value={values.language}
            onValueChange={(value) => update('language', value ?? '')}
            disabled={isPending}
          >
            <SelectTrigger id="localization-language" className="w-full sm:max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel htmlFor="localization-timezone">{t('timezone')}</FieldLabel>
          <Select
            value={values.timezone}
            onValueChange={(value) => update('timezone', value ?? '')}
            disabled={isPending}
          >
            <SelectTrigger id="localization-timezone" className="w-full sm:max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {!timezoneSelectable && (
                <SelectItem value={values.timezone}>{values.timezone}</SelectItem>
              )}
              {timezoneOptions.map((zone) => (
                <SelectItem key={zone} value={zone}>
                  {zone}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="localization-date-format">{t('dateFormat')}</FieldLabel>
            <Select
              value={values.dateFormat}
              onValueChange={(value) => update('dateFormat', value ?? '')}
              disabled={isPending}
            >
              <SelectTrigger id="localization-date-format" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DATE_FORMAT_OPTIONS.map((format) => (
                  <SelectItem key={format} value={format}>
                    {format}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="localization-time-format">{t('timeFormat')}</FieldLabel>
            <Select
              value={values.timeFormat}
              onValueChange={(value) => update('timeFormat', value ?? '')}
              disabled={isPending}
            >
              <SelectTrigger id="localization-time-format" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIME_FORMAT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="localization-currency">{t('currency')}</FieldLabel>
          <Select
            value={values.currency}
            onValueChange={(value) => update('currency', value ?? '')}
            disabled={isPending}
          >
            <SelectTrigger id="localization-currency" className="w-full sm:max-w-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {!currencySelectable && (
                <SelectItem value={values.currency}>{values.currency}</SelectItem>
              )}
              {currencyOptions.map((code) => (
                <SelectItem key={code} value={code}>
                  {code}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>{t('currencyDescription')}</FieldDescription>
        </Field>

        <Field>
          <Button type="submit" disabled={isPending}>
            <Save className="size-4" />
            {isPending ? t('saving') : t('save')}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
