/**
 * Google Ads conversion mapping & duplicate-count prevention (issue #1224,
 * Epic #1212).
 *
 * Enforces single-owner delivery per business outcome (`ga4_import` vs
 * `native_gtag`) so the same outcome can never be double-counted through
 * overlapping native tags and imported GA4 conversions. Engagement and
 * performance telemetry (`web_vitals`, `page_load_timing`, `page_view`) are
 * structurally excluded from Google Ads conversion actions.
 *
 * Disabled by default until `NEXT_PUBLIC_GOOGLE_ADS_ID` (`AW-...`) is
 * configured; Enhanced Conversions are opt-in and disabled by default.
 */

import type { ConsentWindow } from '@/lib/consent/consent-mode';
import type { ConsentState } from '@/lib/consent/state';
import {
  buildConversionTransactionId,
  isConfirmedConversionStatus,
  type ConversionLifecycleStatus,
  type ConversionMilestone,
} from './conversions';

export type GoogleAdsDeliveryMode = 'ga4_import' | 'native_gtag';
export type GoogleAdsActionClassification = 'primary' | 'secondary';
export type GoogleAdsCountingRule = 'one' | 'every';

export interface GoogleAdsConversionMapping {
  readonly milestone: ConversionMilestone;
  readonly deliveryMode: GoogleAdsDeliveryMode;
  readonly classification: GoogleAdsActionClassification;
  readonly countingRule: GoogleAdsCountingRule;
  /** Required only when `deliveryMode === 'native_gtag'` (format: `AW-123456789/AbCdEf`). */
  readonly sendTo?: string;
  /** Separate explicit decision per action; defaults to false (#1224). */
  readonly enhancedConversionsEnabled: boolean;
}

const GOOGLE_ADS_ID_PATTERN = /^AW-[0-9]{6,}$/;
const GOOGLE_ADS_SEND_TO_PATTERN = /^AW-[0-9]{6,}\/[A-Za-z0-9_-]+$/;
const ISO_CURRENCY_PATTERN = /^[A-Z]{3}$/;

/**
 * Default GameGuild Google Ads conversion ownership map (#1224):
 * - Completed business outcomes default to `ga4_import` (single owner through
 *   the GA4 link) until a specific outcome is explicitly moved to `native_gtag`.
 * - Lead / registration milestones use `one` counting; monetary purchase and
 *   subscription milestones use `every` counting with transaction-id dedupe.
 * - Enhanced Conversions stay OFF by default until separately approved.
 */
export const DEFAULT_GOOGLE_ADS_MAPPINGS: readonly GoogleAdsConversionMapping[] = [
  {
    milestone: 'registration',
    deliveryMode: 'ga4_import',
    classification: 'secondary',
    countingRule: 'one',
    enhancedConversionsEnabled: false,
  },
  {
    milestone: 'application_submitted',
    deliveryMode: 'ga4_import',
    classification: 'primary',
    countingRule: 'one',
    enhancedConversionsEnabled: false,
  },
  {
    milestone: 'course_enrollment',
    deliveryMode: 'ga4_import',
    classification: 'secondary',
    countingRule: 'one',
    enhancedConversionsEnabled: false,
  },
  {
    milestone: 'purchase',
    deliveryMode: 'ga4_import',
    classification: 'primary',
    countingRule: 'every',
    enhancedConversionsEnabled: false,
  },
  {
    milestone: 'subscription_started',
    deliveryMode: 'ga4_import',
    classification: 'primary',
    countingRule: 'every',
    enhancedConversionsEnabled: false,
  },
  {
    milestone: 'subscription_renewed',
    deliveryMode: 'ga4_import',
    classification: 'secondary',
    countingRule: 'every',
    enhancedConversionsEnabled: false,
  },
] as const;

export interface GoogleAdsValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

/**
 * Validates that no business outcome is mapped twice (for example both
 * `native_gtag` and `ga4_import`) and that every `native_gtag` mapping carries
 * a valid `AW-<id>/<label>` target.
 */
export function validateGoogleAdsMappings(
  mappings: readonly GoogleAdsConversionMapping[],
): GoogleAdsValidationResult {
  const errors: string[] = [];
  const seen = new Map<ConversionMilestone, GoogleAdsDeliveryMode>();

  for (const mapping of mappings) {
    const existing = seen.get(mapping.milestone);
    if (existing !== undefined) {
      errors.push(
        `Duplicate Google Ads mapping for "${mapping.milestone}" (${existing} and ${mapping.deliveryMode}) would double-count conversions.`,
      );
      continue;
    }
    seen.set(mapping.milestone, mapping.deliveryMode);

    if (mapping.deliveryMode === 'native_gtag') {
      if (!mapping.sendTo || !GOOGLE_ADS_SEND_TO_PATTERN.test(mapping.sendTo.trim())) {
        errors.push(`Native Google Ads mapping for "${mapping.milestone}" requires a valid AW-<id>/<label> sendTo target.`);
      }
    } else if (mapping.sendTo) {
      errors.push(`GA4-imported mapping for "${mapping.milestone}" must not also specify a native sendTo target.`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export interface GoogleAdsConversionInput {
  readonly milestone: ConversionMilestone;
  readonly status: ConversionLifecycleStatus;
  readonly authoritativeId: string;
  readonly billingCycleNumber?: number;
  readonly value?: number;
  readonly currency?: string;
}

export type GoogleAdsDispatchResult =
  | { readonly dispatched: true; readonly sendTo: string; readonly transactionId: string }
  | {
      readonly dispatched: false;
      readonly reason:
        | 'disabled'
        | 'consent_denied'
        | 'non_completed_status'
        | 'unmapped_milestone'
        | 'owned_by_ga4_import'
        | 'duplicate_transaction'
        | 'invalid_parameters'
        | 'missing_gtag';
    };

export const GOOGLE_ADS_DISPATCHED_STORAGE_KEY = 'gg:gads:dispatched';
const MAX_PERSISTED_DEDUPE_KEYS = 200;

function readPersistedKeys(storage: Pick<Storage, 'getItem'> | null): Set<string> {
  if (!storage) return new Set();
  try {
    const raw = storage.getItem(GOOGLE_ADS_DISPATCHED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === 'string'));
  } catch {
    return new Set();
  }
}

function writePersistedKeys(storage: Pick<Storage, 'setItem'> | null, keys: Set<string>): void {
  if (!storage) return;
  try {
    const trimmed = [...keys].slice(-MAX_PERSISTED_DEDUPE_KEYS);
    storage.setItem(GOOGLE_ADS_DISPATCHED_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Storage unavailable — in-memory deduplication still applies.
  }
}

/**
 * Creates a consent-gated, single-owner Google Ads conversion dispatcher (#1224).
 * Persists dispatched transaction keys in `sessionStorage` so page reloads never
 * inflate conversion counts; throws immediately if the mapping violates single-owner rules.
 */
export function createGoogleAdsDispatcher(options: {
  readonly adsId?: string;
  readonly mappings?: readonly GoogleAdsConversionMapping[];
  readonly getConsent: () => ConsentState | null;
  readonly storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
}) {
  const mappings = options.mappings ?? DEFAULT_GOOGLE_ADS_MAPPINGS;
  const validation = validateGoogleAdsMappings(mappings);
  if (!validation.valid) {
    throw new Error(`Invalid Google Ads conversion mapping: ${validation.errors.join(' ')}`);
  }

  const adsId = options.adsId?.trim();
  const enabled = Boolean(adsId && GOOGLE_ADS_ID_PATTERN.test(adsId));
  const byMilestone = new Map(mappings.map((item) => [item.milestone, item]));
  const storage =
    options.storage !== undefined
      ? options.storage
      : typeof window !== 'undefined'
        ? window.sessionStorage
        : null;
  const sentTransactions = readPersistedKeys(storage);

  return {
    dispatch(w: ConsentWindow, input: GoogleAdsConversionInput): GoogleAdsDispatchResult {
      if (!enabled) {
        return { dispatched: false, reason: 'disabled' };
      }

      if (options.getConsent()?.marketing !== true) {
        return { dispatched: false, reason: 'consent_denied' };
      }

      if (!isConfirmedConversionStatus(input.status)) {
        return { dispatched: false, reason: 'non_completed_status' };
      }

      const mapping = byMilestone.get(input.milestone);
      if (!mapping) {
        return { dispatched: false, reason: 'unmapped_milestone' };
      }

      // Single delivery owner invariant: GA4-imported outcomes never emit a native gtag conversion.
      if (mapping.deliveryMode === 'ga4_import') {
        return { dispatched: false, reason: 'owned_by_ga4_import' };
      }

      const id = input.authoritativeId.trim();
      if (!id) {
        return { dispatched: false, reason: 'invalid_parameters' };
      }

      const transactionId = buildConversionTransactionId({
        milestone: input.milestone,
        authoritativeId: id,
        billingCycleNumber: input.billingCycleNumber,
      });

      const dedupeKey =
        mapping.countingRule === 'one'
          ? mapping.milestone
          : `${mapping.milestone}:${transactionId}`;
      if (sentTransactions.has(dedupeKey)) {
        return { dispatched: false, reason: 'duplicate_transaction' };
      }

      const payload: Record<string, string | number> = {
        send_to: mapping.sendTo!.trim(),
        transaction_id: transactionId,
      };

      if (input.value !== undefined) {
        if (!Number.isFinite(input.value) || input.value < 0) {
          return { dispatched: false, reason: 'invalid_parameters' };
        }
        payload.value = Number(input.value.toFixed(2));
      }

      if (input.currency !== undefined) {
        const normalized = input.currency.trim().toUpperCase();
        if (!ISO_CURRENCY_PATTERN.test(normalized)) {
          return { dispatched: false, reason: 'invalid_parameters' };
        }
        payload.currency = normalized;
      }

      if (typeof w.gtag !== 'function') {
        return { dispatched: false, reason: 'missing_gtag' };
      }

      w.gtag('event', 'conversion', payload);
      sentTransactions.add(dedupeKey);
      writePersistedKeys(storage, sentTransactions);

      return {
        dispatched: true,
        sendTo: mapping.sendTo!.trim(),
        transactionId,
      };
    },
    hasDispatched(milestone: ConversionMilestone, transactionId: string): boolean {
      return sentTransactions.has(`${milestone}:${transactionId}`);
    },
  };
}
