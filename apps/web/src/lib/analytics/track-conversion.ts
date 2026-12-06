/**
 * Verified conversion tracking entry point (issues #1222, #1223, #1224).
 *
 * Single browser-side entry point for verified conversions derived from
 * confirmed backend outcomes. Re-reads consent at call time, builds the
 * verified input from stored attribution (#1222), deduplicates through the
 * conversion ledger, and delivers to the consent-gated destinations:
 *
 * - `window.dataLayer` through the contract-versioned emitter (#1221) —
 *   gated on analytics consent;
 * - Meta Pixel browser event sharing the exact `(event_name, event_id)`
 *   tuple with server CAPI (#1223) — gated on marketing consent;
 * - native Google Ads dispatch (#1224) — single-owner mappings default to
 *   `ga4_import`, and everything is a no-op until
 *   `NEXT_PUBLIC_GOOGLE_ADS_ID` is configured.
 *
 * Only confirmed statuses (`completed` / `recurring`) ever emit. This module
 * never throws into product flows and never imports `meta-capi.ts` (server
 * only). Client-only: call from client components in response to successful
 * server actions.
 */

import type { ConsentState } from '@/lib/consent/state';
import type { ConsentWindow } from '@/lib/consent/consent-mode';
import { readConsent } from '@/lib/consent/store';
import { trackMetaPixelEvent, type MetaPixelWindow } from '@/components/app/meta-pixel';
import { readStoredAttribution, type AttributionSnapshot } from './attribution';
import {
  createConversionLedger,
  type ConversionLifecycleStatus,
  type ConversionMilestone,
} from './conversions';
import { createDataLayerEmitter, type DataLayerEmitter } from './events';
import { createGoogleAdsDispatcher, type GoogleAdsConversionInput } from './google-ads';

type ConversionLedger = ReturnType<typeof createConversionLedger>;
type GoogleAdsDispatcher = ReturnType<typeof createGoogleAdsDispatcher>;

/** Analytics window carrying both the gtag shim shape and the Meta Pixel shape. */
type TrackingWindow = ConsentWindow & MetaPixelWindow;

export interface ConversionTrackingInput {
  readonly milestone: ConversionMilestone;
  /** Only `completed` / `recurring` represent confirmed outcomes; everything else records nothing. */
  readonly status: ConversionLifecycleStatus;
  /** Authoritative backend entity id — required, non-empty (orderId, enrollmentId, applicationId…). */
  readonly authoritativeId: string;
  /** Required for `subscription_renewed` so distinct cycles stay distinct. */
  readonly billingCycleNumber?: number;
  /** Authoritative amount; required by the ledger for monetary milestones. */
  readonly value?: number;
  /** ISO-4217 currency code; required by the ledger for monetary milestones. */
  readonly currency?: string;
}

export type ConversionTrackingRejection =
  | 'consent_denied'
  | 'non_completed_status'
  | 'invalid_identity'
  | 'invalid_cycle'
  | 'invalid_monetary_value'
  | 'duplicate'
  | 'delivery_failed';

export type ConversionTrackingResult =
  | { readonly delivered: true; readonly eventId: string }
  | { readonly delivered: false; readonly reason: ConversionTrackingRejection };

/**
 * Meta standard event names per milestone. Must stay identical to
 * `metaEventNameForMilestone` in `meta-capi.ts` so the paired browser Pixel
 * event and the server CAPI event dedupe on the same `(event_name, event_id)`
 * tuple (#1223). Duplicated here because `meta-capi.ts` is server-only
 * (`node:crypto`) and must never enter a client bundle.
 */
const META_PIXEL_EVENT_NAMES: Record<ConversionMilestone, string> = {
  registration: 'CompleteRegistration',
  application_submitted: 'SubmitApplication',
  course_enrollment: 'StartTrial',
  purchase: 'Purchase',
  subscription_started: 'Subscribe',
  subscription_renewed: 'Subscribe',
};

export interface ConversionTrackerDependencies {
  /** Effective consent, re-read at every `track` call (fail closed when absent). */
  readonly getConsent: () => ConsentState | null;
  /** Stored attribution snapshot attached to the ledger input (#1222). */
  readonly getAttribution: () => AttributionSnapshot | null;
  /** GTM/GA4 dataLayer queue. */
  readonly getDataLayer: () => Record<string, unknown>[] | null;
  /** Window carrying `gtag` / `fbq`. Null outside the browser. */
  readonly getTrackingWindow: () => TrackingWindow | null;
  /** Shared idempotency ledger — created once, never per call. */
  readonly ledger: ConversionLedger;
  /** Contract-versioned, stale-parameter-safe dataLayer emitter (#1221). */
  readonly emitter: DataLayerEmitter;
  /** Native Google Ads dispatcher (#1224); null keeps native dispatch disabled. */
  readonly adsDispatcher: GoogleAdsDispatcher | null;
}

function defaultDataLayer(): Record<string, unknown>[] | null {
  if (typeof window === 'undefined') return null;
  const w = window as TrackingWindow;
  w.dataLayer ??= [];
  return w.dataLayer;
}

function defaultTrackingWindow(): TrackingWindow | null {
  // TrackingWindow's extra members are all optional, so plain `window` fits.
  return typeof window === 'undefined' ? null : window;
}

function createDefaultAdsDispatcher(getConsent: () => ConsentState | null): GoogleAdsDispatcher | null {
  // Unset/blank id → the dispatcher reports `disabled` for every event.
  return createGoogleAdsDispatcher({
    adsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() || undefined,
    getConsent,
  });
}

/**
 * DI-seamed tracker factory matching the other analytics modules. Every
 * dependency is injectable so tests can drive consent, storage, and queues
 * without touching browser globals.
 */
export function createConversionTracker(
  overrides: Partial<ConversionTrackerDependencies> = {},
): { track(input: ConversionTrackingInput): ConversionTrackingResult } {
  // One consent source for the ledger, the emitter, and the Ads dispatcher, so
  // injected or not, every gate of a `track` call reads the same consent.
  const getConsent = overrides.getConsent ?? readConsent;
  const deps: ConversionTrackerDependencies = {
    getConsent,
    getAttribution: overrides.getAttribution ?? readStoredAttribution,
    getDataLayer: overrides.getDataLayer ?? defaultDataLayer,
    getTrackingWindow: overrides.getTrackingWindow ?? defaultTrackingWindow,
    ledger: overrides.ledger ?? createConversionLedger(),
    emitter: overrides.emitter ?? createDataLayerEmitter(getConsent),
    adsDispatcher: overrides.adsDispatcher ?? createDefaultAdsDispatcher(getConsent),
  };

  return {
    track(input: ConversionTrackingInput): ConversionTrackingResult {
      try {
        const consent = deps.getConsent();
        const ledgerResult = deps.ledger.record({
          milestone: input.milestone,
          status: input.status,
          authoritativeId: input.authoritativeId,
          billingCycleNumber: input.billingCycleNumber,
          value: input.value,
          currency: input.currency,
          attribution: deps.getAttribution(),
          consent,
        });

        if (!ledgerResult.accepted) {
          return { delivered: false, reason: ledgerResult.reason };
        }

        const record = ledgerResult.record;

        // The ledger payload already carries `event_version` (withContractVersion);
        // the emitter sanitizes and re-stamps it before the push (#1221).
        const dataLayer = deps.getDataLayer();
        if (!dataLayer) {
          return { delivered: false, reason: 'delivery_failed' };
        }
        const pushed = deps.emitter.push(dataLayer, record.eventName, record.payload, 'analytics');
        if (!pushed) {
          return { delivered: false, reason: 'delivery_failed' };
        }

        // Browser/server Meta dedupe contract (#1223): same Meta standard event
        // name and the same event id as the server CAPI dispatch. Marketing-only.
        if (consent?.marketing === true) {
          const w = deps.getTrackingWindow();
          if (w) {
            trackMetaPixelEvent({
              w,
              consent,
              eventName: META_PIXEL_EVENT_NAMES[input.milestone],
              eventId: record.eventId,
              value: input.value,
              currency: input.currency,
            });
          }
        }

        // Native Google Ads stays a no-op unless NEXT_PUBLIC_GOOGLE_ADS_ID is set
        // AND marketing consent is granted AND the milestone is native-owned
        // (every default mapping is `ga4_import` → `owned_by_ga4_import`) (#1224).
        const adsWindow = deps.getTrackingWindow();
        if (deps.adsDispatcher && adsWindow) {
          const adsInput: GoogleAdsConversionInput = {
            milestone: input.milestone,
            status: input.status,
            authoritativeId: input.authoritativeId,
            billingCycleNumber: input.billingCycleNumber,
            value: input.value,
            currency: input.currency,
          };
          deps.adsDispatcher.dispatch(adsWindow, adsInput);
        }

        return { delivered: true, eventId: record.eventId };
      } catch {
        // Never throw into the product flow — measurement must not break checkout.
        return { delivered: false, reason: 'delivery_failed' };
      }
    },
  };
}

const defaultTracker = createConversionTracker();

/**
 * Application entry point used by call sites after a confirmed backend
 * outcome lands in the browser. Never throws; returns a plain result.
 */
export function trackVerifiedConversion(input: ConversionTrackingInput): ConversionTrackingResult {
  return defaultTracker.track(input);
}
