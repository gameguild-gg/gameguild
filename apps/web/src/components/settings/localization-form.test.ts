import { describe, expect, it } from 'vitest';

import { toEnabledCurrencyCodes } from './localization-form';

describe('toEnabledCurrencyCodes', () => {
  it('keeps only enabled, well-formed ISO codes in catalog order', () => {
    expect(
      toEnabledCurrencyCodes([
        { currencyCode: 'usd', isEnabled: true },
        { currencyCode: 'EUR', isEnabled: false },
        { currencyCode: 'BR', isEnabled: true },
        { currencyCode: 'GBP' },
      ]),
    ).toEqual(['USD', 'GBP']);
  });

  it('returns an empty list when the catalog disables every currency', () => {
    expect(toEnabledCurrencyCodes([{ currencyCode: 'USD', isEnabled: false }])).toEqual([]);
  });

  it('returns null when the catalog is unreadable so the caller keeps its fallback', () => {
    expect(toEnabledCurrencyCodes(null)).toBeNull();
    expect(toEnabledCurrencyCodes(undefined)).toBeNull();
    expect(toEnabledCurrencyCodes({ currencies: [] })).toBeNull();
  });
});
