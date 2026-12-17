import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ConsentWindow } from '@/lib/consent/consent-mode';
import {
  createGoogleAdsDispatcher,
  DEFAULT_GOOGLE_ADS_MAPPINGS,
  validateGoogleAdsMappings,
  type GoogleAdsConversionMapping,
} from './google-ads';

const MARKETING_GRANTED = { version: 1, analytics: true, marketing: true, updatedAt: '2026-12-03T00:00:00Z' };
const MARKETING_DENIED = { version: 1, analytics: true, marketing: false, updatedAt: '2026-12-03T00:00:00Z' };

describe('Google Ads conversion mapping & duplicate prevention (issue #1224)', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });
  it('validates the default single-owner mapping with Enhanced Conversions disabled by default', () => {
    const validation = validateGoogleAdsMappings(DEFAULT_GOOGLE_ADS_MAPPINGS);
    expect(validation).toEqual({ valid: true, errors: [] });
    for (const mapping of DEFAULT_GOOGLE_ADS_MAPPINGS) {
      expect(mapping.enhancedConversionsEnabled).toBe(false);
    }
  });

  it('rejects overlapping native_gtag and ga4_import mappings for the same outcome', () => {
    const overlapping: GoogleAdsConversionMapping[] = [
      {
        milestone: 'purchase',
        deliveryMode: 'ga4_import',
        classification: 'primary',
        countingRule: 'every',
        enhancedConversionsEnabled: false,
      },
      {
        milestone: 'purchase',
        deliveryMode: 'native_gtag',
        classification: 'primary',
        countingRule: 'every',
        sendTo: 'AW-123456789/AbCdEf',
        enhancedConversionsEnabled: false,
      },
    ];

    const validation = validateGoogleAdsMappings(overlapping);
    expect(validation.valid).toBe(false);
    expect(validation.errors[0]).toContain('double-count');
    expect(() =>
      createGoogleAdsDispatcher({
        adsId: 'AW-123456789',
        mappings: overlapping,
        getConsent: () => MARKETING_GRANTED,
      }),
    ).toThrow(/Invalid Google Ads conversion mapping/);
  });

  it('prevents native gtag emission for GA4-imported outcomes and deduplicates native transactions', () => {
    const gtag = vi.fn();
    const w = { gtag } as unknown as ConsentWindow;

    const mappings: GoogleAdsConversionMapping[] = [
      {
        milestone: 'registration',
        deliveryMode: 'ga4_import',
        classification: 'secondary',
        countingRule: 'one',
        enhancedConversionsEnabled: false,
      },
      {
        milestone: 'purchase',
        deliveryMode: 'native_gtag',
        classification: 'primary',
        countingRule: 'every',
        sendTo: 'AW-123456789/BuyLabel',
        enhancedConversionsEnabled: false,
      },
    ];

    const dispatcher = createGoogleAdsDispatcher({
      adsId: 'AW-123456789',
      mappings,
      getConsent: () => MARKETING_GRANTED,
    });

    // GA4-imported milestone never double-fires via native gtag.
    expect(
      dispatcher.dispatch(w, {
        milestone: 'registration',
        status: 'completed',
        authoritativeId: 'usr_1',
      }),
    ).toEqual({ dispatched: false, reason: 'owned_by_ga4_import' });

    // Non-completed outcome is ignored.
    expect(
      dispatcher.dispatch(w, {
        milestone: 'purchase',
        status: 'pending',
        authoritativeId: 'ord_50',
        value: 20,
        currency: 'USD',
      }),
    ).toEqual({ dispatched: false, reason: 'non_completed_status' });

    // First confirmed purchase dispatches once.
    expect(
      dispatcher.dispatch(w, {
        milestone: 'purchase',
        status: 'completed',
        authoritativeId: 'ord_50',
        value: 20,
        currency: 'usd',
      }),
    ).toEqual({
      dispatched: true,
      sendTo: 'AW-123456789/BuyLabel',
      transactionId: 'ord_50',
    });
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', {
      send_to: 'AW-123456789/BuyLabel',
      transaction_id: 'ord_50',
      value: 20,
      currency: 'USD',
    });

    // Reload / new dispatcher instance with persisted sessionStorage stays deduplicated.
    const afterReload = createGoogleAdsDispatcher({
      adsId: 'AW-123456789',
      mappings,
      getConsent: () => MARKETING_GRANTED,
    });
    expect(
      afterReload.dispatch(w, {
        milestone: 'purchase',
        status: 'completed',
        authoritativeId: 'ord_50',
        value: 20,
        currency: 'USD',
      }),
    ).toEqual({ dispatched: false, reason: 'duplicate_transaction' });
    expect(gtag).toHaveBeenCalledTimes(1);
  });

  it('blocks dispatch when marketing consent is denied or adsId is unset', () => {
    const gtag = vi.fn();
    const w = { gtag } as unknown as ConsentWindow;
    const nativeOnly: GoogleAdsConversionMapping[] = [
      {
        milestone: 'purchase',
        deliveryMode: 'native_gtag',
        classification: 'primary',
        countingRule: 'every',
        sendTo: 'AW-123456789/BuyLabel',
        enhancedConversionsEnabled: false,
      },
    ];

    const denied = createGoogleAdsDispatcher({
      adsId: 'AW-123456789',
      mappings: nativeOnly,
      getConsent: () => MARKETING_DENIED,
    });
    expect(
      denied.dispatch(w, { milestone: 'purchase', status: 'completed', authoritativeId: 'ord_1', value: 10, currency: 'USD' }),
    ).toEqual({ dispatched: false, reason: 'consent_denied' });

    const disabled = createGoogleAdsDispatcher({
      adsId: undefined,
      mappings: nativeOnly,
      getConsent: () => MARKETING_GRANTED,
    });
    expect(
      disabled.dispatch(w, { milestone: 'purchase', status: 'completed', authoritativeId: 'ord_1', value: 10, currency: 'USD' }),
    ).toEqual({ dispatched: false, reason: 'disabled' });
    expect(gtag).not.toHaveBeenCalled();
  });

  it('enforces countingRule=one per milestone so a second lead/registration is not double-counted', () => {
    const gtag = vi.fn();
    const w = { gtag } as unknown as ConsentWindow;
    const leadMapping: GoogleAdsConversionMapping[] = [
      {
        milestone: 'application_submitted',
        deliveryMode: 'native_gtag',
        classification: 'primary',
        countingRule: 'one',
        sendTo: 'AW-123456789/LeadLabel',
        enhancedConversionsEnabled: false,
      },
    ];

    const dispatcher = createGoogleAdsDispatcher({
      adsId: 'AW-123456789',
      mappings: leadMapping,
      getConsent: () => MARKETING_GRANTED,
    });

    expect(
      dispatcher.dispatch(w, { milestone: 'application_submitted', status: 'completed', authoritativeId: 'app_1' }),
    ).toEqual({ dispatched: true, sendTo: 'AW-123456789/LeadLabel', transactionId: 'app_1' });
    expect(
      dispatcher.dispatch(w, { milestone: 'application_submitted', status: 'completed', authoritativeId: 'app_2' }),
    ).toEqual({ dispatched: false, reason: 'duplicate_transaction' });
    expect(gtag).toHaveBeenCalledTimes(1);
  });
});
