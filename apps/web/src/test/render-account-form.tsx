import '@testing-library/jest-dom/vitest';
import type { ReactElement } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import en from '@/i18n/messages/en-US.json';
import pt from '@/i18n/messages/pt-BR.json';
import { renderWithUser } from './auth-test-helpers';

export function renderAccountForm(form: ReactElement, locale: 'en-US' | 'pt-BR' = 'en-US') {
  return renderWithUser(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt-BR' ? pt : en}>
      {form}
    </NextIntlClientProvider>,
  );
}
