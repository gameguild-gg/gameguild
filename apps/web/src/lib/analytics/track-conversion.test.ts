import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createGoogleAdsDispatcher } from './google-ads';
import { createConversionLedger } from './conversions';
import { createConversionTracker, type ConversionTrackingInput } from './track-conversion';
import type { AttributionSnapshot } from './attribution';
import type { ConsentState } from '@/lib/consent/state';
import type { MetaPixelWindow } from '@/components/app/meta-pixel';

type TrackingWindow = MetaPixelWindow & { gtag?: (...args: unknown[]) => void };

function consent(analytics: boolean, marketing = false): ConsentState {
  return { version: 1, analytics, marketing, updatedAt: '2026-01-01T00:00:00.000Z' };
}

const CAMPAIGN_ATTRIBUTION: AttributionSnapshot = {
  firstTouch: {
    capturedAt: '2026-01-01T00:00:00.000Z',
    landingPath: '/?utm_source=youtube',
    referrerHost: 'youtube.com',
    params: {
      utm_source: 'youtube',
      utm_medium: 'video',
      utm_campaign: 'launch_2026',
      utm_term: 'shaders',
      gclid: 'Cj0KCQ',
    },
  },
  session: {
    capturedAt: '2026-01-01T00:05:00.000Z',
    landingPath: '/?utm_source=youtube',
    referrerHost: 'youtube.com',
    params: {
      utm_source: 'youtube',
      utm_medium: 'video',
      utm_campaign: 'launch_2026',
    },
  },
};

interface HarnessOptions {
  readonly consentState: ConsentState | null;
  readonly attribution?: AttributionSnapshot | null;
  readonly dataLayer?: Record<string, unknown>[] | null;
  readonly trackingWindow?: TrackingWindow | null;
  readonly adsId?: string;
}

function makeTracker(options: HarnessOptions) {
  return createConversionTracker({
    getConsent: () => options.consentState,
    getAttribution: () => options.attribution ?? null,
    getDataLayer: () => options.dataLayer ?? null,
    getTrackingWindow: () => options.trackingWindow ?? null,
    ledger: createConversionLedger(),
    adsDispatcher: createGoogleAdsDispatcher({ adsId: options.adsId, getConsent: () => options.consentState }),
  });
}

function enrollment(overrides: Partial<ConversionTrackingInput> = {}): ConversionTrackingInput {
  return { milestone: 'course_enrollment', status: 'completed', authoritativeId: 'enr-1', ...overrides };
}

function eventFrames(dataLayer: Record<string, unknown>[]): Array<Record<string, unknown>> {
  return dataLayer.filter((entry) => typeof entry === 'object' && entry !== null && 'event' in entry);
}

describe('createConversionTracker (issues #1222, #1223, #1224)', () => {
  let dataLayer: Record<string, unknown>[];
  let fbq: ReturnType<typeof vi.fn>;
  let gtag: ReturnType<typeof vi.fn>;
  let trackingWindow: TrackingWindow;

  beforeEach(() => {
    dataLayer = [];
    fbq = vi.fn();
    gtag = vi.fn();
    trackingWindow = { fbq: fbq as unknown as MetaPixelWindow['fbq'], gtag } as unknown as TrackingWindow;
  });

  it('records and delivers nothing without consent', () => {
    const tracker = makeTracker({ consentState: null, attribution: CAMPAIGN_ATTRIBUTION, dataLayer, trackingWindow });

    expect(tracker.track(enrollment())).toEqual({ delivered: false, reason: 'consent_denied' });
    expect(tracker.track(enrollment())).toEqual({ delivered: false, reason: 'consent_denied' });
    expect(dataLayer).toHaveLength(0);
    expect(fbq).not.toHaveBeenCalled();
    expect(gtag).not.toHaveBeenCalled();
  });

  it('pushes one contract-versioned dataLayer event with analytics-only consent and never calls the pixel', () => {
    const tracker = makeTracker({ consentState: consent(true), attribution: CAMPAIGN_ATTRIBUTION, dataLayer, trackingWindow });

    expect(tracker.track(enrollment())).toEqual({ delivered: true, eventId: 'conv:course_enrollment:enr-1' });

    expect(eventFrames(dataLayer)).toHaveLength(1);
    expect(eventFrames(dataLayer)[0]).toEqual({
      event: 'course_enrollment',
      event_id: 'conv:course_enrollment:enr-1',
      transaction_id: 'enr-1',
      conversion_milestone: 'course_enrollment',
      conversion_status: 'completed',
      utm_source: 'youtube',
      utm_medium: 'video',
      utm_campaign: 'launch_2026',
      event_version: 1,
    });
    expect(fbq).not.toHaveBeenCalled();
    expect(gtag).not.toHaveBeenCalled();
  });

  it('pairs the Meta Pixel event with the same event id only under marketing consent', () => {
    const tracker = makeTracker({
      consentState: consent(true, true),
      attribution: CAMPAIGN_ATTRIBUTION,
      dataLayer,
      trackingWindow,
    });

    expect(tracker.track(enrollment())).toEqual({ delivered: true, eventId: 'conv:course_enrollment:enr-1' });

    expect(fbq).toHaveBeenCalledTimes(1);
    expect(fbq).toHaveBeenCalledWith(
      'track',
      'StartTrial',
      {},
      { eventID: 'conv:course_enrollment:enr-1' },
    );
    expect(eventFrames(dataLayer)).toHaveLength(1);
  });

  it('deduplicates a second call for the same authoritative id', () => {
    const tracker = makeTracker({ consentState: consent(true, true), attribution: CAMPAIGN_ATTRIBUTION, dataLayer, trackingWindow });

    expect(tracker.track(enrollment())).toEqual({ delivered: true, eventId: 'conv:course_enrollment:enr-1' });
    expect(tracker.track(enrollment())).toEqual({ delivered: false, reason: 'duplicate' });

    expect(eventFrames(dataLayer)).toHaveLength(1);
    expect(fbq).toHaveBeenCalledTimes(1);
  });

  it('keeps distinct recurring billing cycles distinct', () => {
    const tracker = makeTracker({
      consentState: consent(true),
      attribution: CAMPAIGN_ATTRIBUTION,
      dataLayer,
      trackingWindow,
    });

    const first = tracker.track({
      milestone: 'subscription_renewed',
      status: 'recurring',
      authoritativeId: 'sub-1',
      billingCycleNumber: 1,
      value: 19.9,
      currency: 'USD',
    });
    const second = tracker.track({
      milestone: 'subscription_renewed',
      status: 'recurring',
      authoritativeId: 'sub-1',
      billingCycleNumber: 2,
      value: 19.9,
      currency: 'USD',
    });

    expect(first.delivered && first.eventId).toBe('conv:subscription_renewed:sub-1:cycle_1');
    expect(second.delivered && second.eventId).toBe('conv:subscription_renewed:sub-1:cycle_2');
    expect(eventFrames(dataLayer)).toHaveLength(2);
  });

  it('never emits or records initiated and pending statuses', () => {
    const tracker = makeTracker({ consentState: consent(true, true), attribution: CAMPAIGN_ATTRIBUTION, dataLayer, trackingWindow });

    expect(tracker.track(enrollment({ status: 'initiated' }))).toEqual({ delivered: false, reason: 'non_completed_status' });
    expect(tracker.track(enrollment({ status: 'pending' }))).toEqual({ delivered: false, reason: 'non_completed_status' });
    expect(tracker.track(enrollment({ status: 'failed' }))).toEqual({ delivered: false, reason: 'non_completed_status' });

    // Rejections consume nothing: the same id still delivers once confirmed.
    expect(tracker.track(enrollment())).toEqual({ delivered: true, eventId: 'conv:course_enrollment:enr-1' });
    expect(eventFrames(dataLayer)).toHaveLength(1);
    expect(fbq).toHaveBeenCalledTimes(1);
  });

  it('attaches only genuine stored attribution fields and invents nothing', () => {
    const tracker = makeTracker({ consentState: consent(true), attribution: CAMPAIGN_ATTRIBUTION, dataLayer, trackingWindow });

    tracker.track(enrollment());

    const frame = eventFrames(dataLayer)[0];
    expect(frame.utm_source).toBe('youtube');
    expect(frame.utm_medium).toBe('video');
    expect(frame.utm_campaign).toBe('launch_2026');
    // utm_term and gclid exist in storage but the verified payload copies only
    // the three documented fields — nothing else may be invented.
    expect(frame).not.toHaveProperty('utm_term');
    expect(frame).not.toHaveProperty('gclid');
    expect(frame).not.toHaveProperty('referrer_host');
    expect(frame).not.toHaveProperty('landing_path');
  });

  it('stamps event_version and carries no sensitive keys or non-primitive values', () => {
    const tracker = makeTracker({ consentState: consent(true), attribution: CAMPAIGN_ATTRIBUTION, dataLayer, trackingWindow });

    tracker.track(enrollment());

    const frame = eventFrames(dataLayer)[0];
    expect(frame.event_version).toBe(1);
    for (const [key, value] of Object.entries(frame)) {
      expect(['event', 'event_id', 'transaction_id', 'conversion_milestone', 'conversion_status', 'utm_source', 'utm_medium', 'utm_campaign', 'event_version']).toContain(key);
      expect(['string', 'number', 'boolean']).toContain(typeof value);
      expect(String(key).toLowerCase()).not.toMatch(/email|phone|password|token|secret|session|cookie/);
    }
  });

  it('follows the ledger monetary validation for purchase', () => {
    const tracker = makeTracker({ consentState: consent(true, true), attribution: CAMPAIGN_ATTRIBUTION, dataLayer, trackingWindow });

    // Missing amount.
    expect(
      tracker.track({ milestone: 'purchase', status: 'completed', authoritativeId: 'order-1' }),
    ).toEqual({ delivered: false, reason: 'invalid_monetary_value' });
    // Bad currency.
    expect(
      tracker.track({ milestone: 'purchase', status: 'completed', authoritativeId: 'order-1', value: 49.9, currency: 'DOLLAR' }),
    ).toEqual({ delivered: false, reason: 'invalid_monetary_value' });
    // Lowercase ISO codes are normalized by the ledger.
    expect(
      tracker.track({ milestone: 'purchase', status: 'completed', authoritativeId: 'order-1', value: 49.9, currency: 'usd' }),
    ).toEqual({ delivered: true, eventId: 'conv:purchase:order-1' });

    const frame = eventFrames(dataLayer)[0];
    expect(frame.value).toBe(49.9);
    expect(frame.currency).toBe('USD');
    expect(fbq).toHaveBeenCalledWith('track', 'Purchase', { value: 49.9, currency: 'USD' }, { eventID: 'conv:purchase:order-1' });
  });

  it('swallows throwing dependencies and reports the delivery failure', () => {
    const throwingDataLayer: Record<string, unknown>[] = [];
    throwingDataLayer.push = () => {
      throw new Error('dataLayer unavailable');
    };
    const tracker = makeTracker({ consentState: consent(true), dataLayer: throwingDataLayer, trackingWindow });

    expect(tracker.track(enrollment())).toEqual({ delivered: false, reason: 'delivery_failed' });
    expect(fbq).not.toHaveBeenCalled();
  });

  it('reports a delivery failure when no dataLayer exists', () => {
    const tracker = makeTracker({ consentState: consent(true), dataLayer: null, trackingWindow });

    expect(tracker.track(enrollment())).toEqual({ delivered: false, reason: 'delivery_failed' });
    expect(fbq).not.toHaveBeenCalled();
  });

  it('never invokes native Google Ads while every mapping stays ga4_import-owned', () => {
    const configured = makeTracker({
      consentState: consent(true, true),
      attribution: CAMPAIGN_ATTRIBUTION,
      dataLayer,
      trackingWindow,
      adsId: 'AW-123456',
    });

    expect(configured.track({ milestone: 'purchase', status: 'completed', authoritativeId: 'order-1', value: 10, currency: 'USD' }).delivered).toBe(true);
    expect(gtag).not.toHaveBeenCalled();

    const unset = makeTracker({ consentState: consent(true, true), dataLayer: [], trackingWindow, adsId: undefined });
    expect(unset.track(enrollment({ authoritativeId: 'enr-2' })).delivered).toBe(true);
    expect(gtag).not.toHaveBeenCalled();
  });

  it('rejects an empty authoritative identity without recording anything', () => {
    const tracker = makeTracker({ consentState: consent(true), dataLayer, trackingWindow });

    expect(tracker.track(enrollment({ authoritativeId: '   ' }))).toEqual({ delivered: false, reason: 'invalid_identity' });
    expect(dataLayer).toHaveLength(0);
  });
});
