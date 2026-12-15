/**
 * Versioned analytics event contract (issues #1210, #1221, #1222).
 *
 * Single source of truth for event names, payload types, ownership metadata,
 * PII/credential scrubbing, stale-parameter GTM dataLayer reset, and the
 * contract version stamped on every dispatched event (`event_version`).
 *
 * GA4 param names stay <=40 chars, alphanumeric + underscore. Firebase
 * Analytics limits: event name <=40 chars, <=25 params/event, values <=100 chars.
 *
 * Versioning policy: bump `ANALYTICS_EVENT_CONTRACT_VERSION` when adding,
 * renaming, or removing params; additive-only within a version. See
 * `docs/frontend/analytics-event-contract.md`.
 */

import type { ConsentState } from '@/lib/consent/state';
import type { PageLoadTimingPayload, WebVitalsPayload } from './web-vitals';

export const ANALYTICS_EVENT_CONTRACT_VERSION = 1;

/** GA4/Firebase param carrying the contract version on every event. */
export const EVENT_VERSION_PARAM = 'event_version';

/** Core Web Vitals event (LCP/INP/CLS/TTFB/FCP) — issue #1210. */
export const WEB_VITALS_EVENT = 'web_vitals';

/** Navigation Timing 2 page-load event — issue #1210. */
export const PAGE_LOAD_TIMING_EVENT = 'page_load_timing';

/**
 * SPA page view event — issue #1221. GA4 gtag.js owns the transport
 * (`send_page_view: false` disables its built-in page_view so this explicit
 * emission is the single source).
 */
export const PAGE_VIEW_EVENT = 'page_view';
export const HOME_JOURNEY_EVENT = 'home_journey';

/** Verified conversion events derived from authoritative backend state (#1222). */
export const SIGN_UP_EVENT = 'sign_up';
export const GENERATE_LEAD_EVENT = 'generate_lead';
export const COURSE_ENROLLMENT_EVENT = 'course_enrollment';
export const PURCHASE_EVENT = 'purchase';
export const SUBSCRIPTION_STARTED_EVENT = 'subscription_started';
export const SUBSCRIPTION_RENEWED_EVENT = 'subscription_renewed';

export type AnalyticsConsentPurpose = 'analytics' | 'marketing';

export interface EventContractDefinition {
  readonly eventName: string;
  readonly businessMeaning: string;
  readonly producer: string;
  readonly trigger: string;
  readonly consentPurpose: AnalyticsConsentPurpose;
  readonly deliveryOwner: string;
  readonly destinations: readonly string[];
  readonly schemaVersion: number;
}

/**
 * Declarative ownership registry (#1221): every event has one explicit delivery
 * owner per destination so application code, GTM, GA4, Firebase, and ad tags
 * never double-emit the same outcome.
 */
export const EVENT_CONTRACT_REGISTRY: readonly EventContractDefinition[] = [
  {
    eventName: WEB_VITALS_EVENT,
    businessMeaning: 'Core Web Vitals RUM sample (LCP, INP, CLS, TTFB, FCP)',
    producer: 'web-vitals-reporter.tsx',
    trigger: 'web-vitals callback, once per metric per navigation',
    consentPurpose: 'analytics',
    deliveryOwner: 'gtag_explicit',
    destinations: ['GA4', 'Firebase'],
    schemaVersion: ANALYTICS_EVENT_CONTRACT_VERSION,
  },
  {
    eventName: PAGE_LOAD_TIMING_EVENT,
    businessMeaning: 'Document Navigation Timing 2 load latency snapshot',
    producer: 'web-vitals-reporter.tsx',
    trigger: 'Navigation Timing 2 entry, once per document load',
    consentPurpose: 'analytics',
    deliveryOwner: 'gtag_explicit',
    destinations: ['GA4', 'Firebase'],
    schemaVersion: ANALYTICS_EVENT_CONTRACT_VERSION,
  },
  {
    eventName: PAGE_VIEW_EVENT,
    businessMeaning: 'Initial document view and SPA route navigation view',
    producer: 'web-vitals-reporter.tsx',
    trigger: 'Initial mount + pathname change (hash changes ignored)',
    consentPurpose: 'analytics',
    deliveryOwner: 'gtag_explicit',
    destinations: ['GA4', 'Firebase'],
    schemaVersion: ANALYTICS_EVENT_CONTRACT_VERSION,
  },
  {
    eventName: HOME_JOURNEY_EVENT,
    businessMeaning: 'Consented guest homepage, reading or join click, sign-up start and confirmed membership',
    producer: 'home-journey.ts',
    trigger: 'Home visit, attributed navigation, sign-up form arrival or confirmed registration',
    consentPurpose: 'analytics',
    deliveryOwner: 'data_layer',
    destinations: ['GTM'],
    schemaVersion: ANALYTICS_EVENT_CONTRACT_VERSION,
  },
  {
    eventName: SIGN_UP_EVENT,
    businessMeaning: 'Confirmed user account registration',
    producer: 'conversions.ts',
    trigger: 'Authoritative backend registration confirmation',
    consentPurpose: 'analytics',
    deliveryOwner: 'server_authoritative',
    destinations: ['GA4', 'GoogleAds', 'MetaCAPI'],
    schemaVersion: ANALYTICS_EVENT_CONTRACT_VERSION,
  },
  {
    eventName: GENERATE_LEAD_EVENT,
    businessMeaning: 'Confirmed application submission (testing lab / creator / mentor)',
    producer: 'conversions.ts',
    trigger: 'Authoritative backend application confirmation',
    consentPurpose: 'analytics',
    deliveryOwner: 'server_authoritative',
    destinations: ['GA4', 'GoogleAds', 'MetaCAPI'],
    schemaVersion: ANALYTICS_EVENT_CONTRACT_VERSION,
  },
  {
    eventName: COURSE_ENROLLMENT_EVENT,
    businessMeaning: 'Confirmed learner course enrollment',
    producer: 'conversions.ts',
    trigger: 'Authoritative backend enrollment confirmation',
    consentPurpose: 'analytics',
    deliveryOwner: 'server_authoritative',
    destinations: ['GA4', 'MetaCAPI'],
    schemaVersion: ANALYTICS_EVENT_CONTRACT_VERSION,
  },
  {
    eventName: PURCHASE_EVENT,
    businessMeaning: 'Confirmed one-shot marketplace or course purchase',
    producer: 'conversions.ts',
    trigger: 'Authoritative order payment capture / settlement',
    consentPurpose: 'analytics',
    deliveryOwner: 'server_authoritative',
    destinations: ['GA4', 'GoogleAds', 'MetaCAPI'],
    schemaVersion: ANALYTICS_EVENT_CONTRACT_VERSION,
  },
  {
    eventName: SUBSCRIPTION_STARTED_EVENT,
    businessMeaning: 'Confirmed initial subscription activation or verified card-backed trial',
    producer: 'conversions.ts',
    trigger: 'Authoritative subscription activation / verified trial start',
    consentPurpose: 'analytics',
    deliveryOwner: 'server_authoritative',
    destinations: ['GA4', 'GoogleAds', 'MetaCAPI'],
    schemaVersion: ANALYTICS_EVENT_CONTRACT_VERSION,
  },
  {
    eventName: SUBSCRIPTION_RENEWED_EVENT,
    businessMeaning: 'Confirmed recurring subscription renewal charge',
    producer: 'conversions.ts',
    trigger: 'Authoritative recurring cycle payment confirmation',
    consentPurpose: 'analytics',
    deliveryOwner: 'server_authoritative',
    destinations: ['GA4', 'GoogleAds', 'MetaCAPI'],
    schemaVersion: ANALYTICS_EVENT_CONTRACT_VERSION,
  },
] as const;

/** `web_vitals` payload plus the contract version param. */
export type WebVitalsEventPayload = WebVitalsPayload & {
  readonly [EVENT_VERSION_PARAM]: number;
};

/** `page_load_timing` payload plus the contract version param. */
export type PageLoadTimingEventPayload = PageLoadTimingPayload & {
  readonly [EVENT_VERSION_PARAM]: number;
};

/** `page_view` payload — issue #1221 SPA navigation tracking. */
export interface PageViewEventPayload {
  readonly page_path: string;
  readonly [EVENT_VERSION_PARAM]: number;
}

/** Stamps the contract version onto a payload copy. */
export function withContractVersion<T extends object>(payload: T): T & { readonly [EVENT_VERSION_PARAM]: number } {
  return { ...payload, [EVENT_VERSION_PARAM]: ANALYTICS_EVENT_CONTRACT_VERSION };
}

const SENSITIVE_KEY_PATTERN =
  /(?:^|_)(?:emails?|phones?|mobiles?|passwords?|passwds?|secrets?|tokens?|jwts?|bearers?|auth|authorization|cookies?|sessions?|api_?keys?|cards?|cvv|cvc|ssn|cpf|cnpj|address(?:es)?|ip_?address|full_?name|first_?name|last_?name|username)[0-9]*(?:$|_)/i;

function isSensitiveKey(key: string): boolean {
  const normalized = key.replace(/([a-z0-9])([A-Z])/g, '$1_$2');
  return SENSITIVE_KEY_PATTERN.test(normalized);
}

const EMAIL_VALUE_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const JWT_VALUE_PATTERN = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/;

export type AnalyticsPrimitive = string | number | boolean;

/**
 * Strips personal data, credentials, and nested objects from generic analytics
 * payloads so PII/secrets can never reach `dataLayer`, GA4, or debug fixtures (#1221).
 */
export function sanitizeAnalyticsPayload(
  payload: Record<string, unknown>,
): Record<string, AnalyticsPrimitive> {
  const sanitized: Record<string, AnalyticsPrimitive> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (isSensitiveKey(key)) {
      continue;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed || EMAIL_VALUE_PATTERN.test(trimmed) || JWT_VALUE_PATTERN.test(trimmed)) {
        continue;
      }
      sanitized[key] = trimmed.length > 100 ? trimmed.slice(0, 100) : trimmed;
    } else if (typeof value === 'number' && Number.isFinite(value)) {
      sanitized[key] = value;
    } else if (typeof value === 'boolean') {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

export interface DataLayerEmitter {
  /**
   * Pushes a contract-versioned, sanitized event onto `dataLayer`.
   *
   * Before emitting an event, any event-scoped keys from the previous push
   * that are absent from the new payload are explicitly reset to `null` in a
   * preceding clear frame so GTM's merged data model never leaks stale
   * parameters into subsequent events (#1221).
   */
  push(
    dataLayer: Record<string, unknown>[],
    eventName: string,
    payload: Record<string, unknown>,
    purpose?: AnalyticsConsentPurpose,
  ): boolean;
  /** Clears internal previous-key tracking (for example on consent revocation). */
  reset(): void;
}

/**
 * Creates a consent-gated, stale-parameter-safe `dataLayer` emitter (#1221).
 */
export function createDataLayerEmitter(
  getConsent: () => ConsentState | null,
): DataLayerEmitter {
  let previousKeys: string[] = [];

  return {
    push(dataLayer, eventName, payload, purpose = 'analytics') {
      const consent = getConsent();
      const allowed = purpose === 'marketing' ? consent?.marketing === true : consent?.analytics === true;
      if (!allowed) {
        return false;
      }

      const sanitized = sanitizeAnalyticsPayload(payload);
      const stamped: Record<string, unknown> = {
        ...withContractVersion(sanitized),
        event: eventName,
      };
      const nextKeys = Object.keys(sanitized);

      const staleKeys = previousKeys.filter((key) => !(key in sanitized));
      if (staleKeys.length > 0) {
        const resetFrame: Record<string, unknown> = {};
        for (const key of staleKeys) {
          resetFrame[key] = null;
        }
        dataLayer.push(resetFrame);
      }

      dataLayer.push(stamped);
      previousKeys = nextKeys;
      return true;
    },
    reset() {
      previousKeys = [];
    },
  };
}
