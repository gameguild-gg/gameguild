/**
 * Verified conversion lifecycle & deterministic identity module (issue #1222).
 *
 * Ensures business conversion events are derived exclusively from confirmed
 * authoritative backend outcomes, distinguishes non-billable lifecycle states
 * from completed/recurring conversions, preserves stable event & transaction
 * identities across retries, keeps distinct recurring billing cycles distinct,
 * and respects consent without ever fabricating attribution identifiers.
 */

import type { ConsentState } from '@/lib/consent/state';
import type { AttributionSnapshot } from './attribution';
import {
  COURSE_ENROLLMENT_EVENT,
  GENERATE_LEAD_EVENT,
  PURCHASE_EVENT,
  SIGN_UP_EVENT,
  SUBSCRIPTION_RENEWED_EVENT,
  SUBSCRIPTION_STARTED_EVENT,
  withContractVersion,
} from './events';

export type ConversionMilestone =
  | 'registration'
  | 'application_submitted'
  | 'course_enrollment'
  | 'purchase'
  | 'subscription_started'
  | 'subscription_renewed';

export type ConversionLifecycleStatus =
  | 'initiated'
  | 'pending'
  | 'completed'
  | 'failed'
  | 'refunded'
  | 'recurring';

const MILESTONE_EVENT_NAMES: Record<ConversionMilestone, string> = {
  registration: SIGN_UP_EVENT,
  application_submitted: GENERATE_LEAD_EVENT,
  course_enrollment: COURSE_ENROLLMENT_EVENT,
  purchase: PURCHASE_EVENT,
  subscription_started: SUBSCRIPTION_STARTED_EVENT,
  subscription_renewed: SUBSCRIPTION_RENEWED_EVENT,
};

const ISO_CURRENCY_PATTERN = /^[A-Z]{3}$/;

export interface VerifiedConversionInput {
  readonly milestone: ConversionMilestone;
  readonly status: ConversionLifecycleStatus;
  /** Authoritative backend entity ID (userId, orderId, subscriptionId, applicationId, enrollmentId). */
  readonly authoritativeId: string;
  /** Required for recurring charges so distinct billing cycles produce distinct identities. */
  readonly billingCycleNumber?: number;
  /** Authoritative monetary amount (required for purchase / subscription milestones). */
  readonly value?: number;
  /** ISO-4217 uppercase currency code (e.g. `USD`, `BRL`). */
  readonly currency?: string;
  /** Optional sanitized attribution context (attached only when consent allows). */
  readonly attribution?: AttributionSnapshot | null;
  /** Effective user consent state (fail-closed when absent or denied). */
  readonly consent: ConsentState | null;
}

export interface VerifiedConversionRecord {
  readonly eventName: string;
  readonly eventId: string;
  readonly transactionId: string;
  readonly milestone: ConversionMilestone;
  readonly status: ConversionLifecycleStatus;
  readonly payload: Record<string, string | number>;
}

export type ConversionRecordResult =
  | { readonly accepted: true; readonly record: VerifiedConversionRecord }
  | {
      readonly accepted: false;
      readonly reason:
        | 'consent_denied'
        | 'non_completed_status'
        | 'invalid_identity'
        | 'invalid_cycle'
        | 'invalid_monetary_value'
        | 'duplicate';
    };

/**
 * Only `completed` and `recurring` states represent confirmed business outcomes.
 * `initiated`, `pending`, `failed`, and `refunded` must never increment conversion counts.
 */
export function isConfirmedConversionStatus(status: ConversionLifecycleStatus): boolean {
  return status === 'completed' || status === 'recurring';
}

export function eventNameForMilestone(milestone: ConversionMilestone): string {
  return MILESTONE_EVENT_NAMES[milestone];
}

/**
 * Deterministic event identity shared across retries and paired browser/server
 * emitters (#1222, #1223). Distinct recurring charges include their cycle number.
 */
export function buildConversionEventId(input: {
  milestone: ConversionMilestone;
  authoritativeId: string;
  billingCycleNumber?: number;
}): string {
  const id = input.authoritativeId.trim();
  if (input.milestone === 'subscription_renewed' && input.billingCycleNumber !== undefined) {
    return `conv:${input.milestone}:${id}:cycle_${input.billingCycleNumber}`;
  }
  return `conv:${input.milestone}:${id}`;
}

/**
 * Deterministic transaction identity matching backend order or billing-cycle records.
 */
export function buildConversionTransactionId(input: {
  milestone: ConversionMilestone;
  authoritativeId: string;
  billingCycleNumber?: number;
}): string {
  const id = input.authoritativeId.trim();
  if (input.milestone === 'subscription_renewed' && input.billingCycleNumber !== undefined) {
    return `${id}:cycle_${input.billingCycleNumber}`;
  }
  return id;
}

function requiresMonetaryFields(milestone: ConversionMilestone): boolean {
  return milestone === 'purchase' || milestone === 'subscription_started' || milestone === 'subscription_renewed';
}

/**
 * Application-side idempotent conversion ledger (#1222).
 *
 * Deduplicates retried callbacks by deterministic `eventId`, validates
 * authoritative amounts/currencies, enforces consent fail-closed, and attaches
 * genuine attribution context only when present and permitted.
 */
export function createConversionLedger() {
  const emittedEventIds = new Set<string>();

  return {
    record(input: VerifiedConversionInput): ConversionRecordResult {
      if (input.consent?.analytics !== true) {
        return { accepted: false, reason: 'consent_denied' };
      }

      if (!isConfirmedConversionStatus(input.status)) {
        return { accepted: false, reason: 'non_completed_status' };
      }

      const id = input.authoritativeId.trim();
      if (!id) {
        return { accepted: false, reason: 'invalid_identity' };
      }

      if (input.milestone === 'subscription_renewed') {
        if (
          typeof input.billingCycleNumber !== 'number' ||
          !Number.isInteger(input.billingCycleNumber) ||
          input.billingCycleNumber < 1
        ) {
          return { accepted: false, reason: 'invalid_cycle' };
        }
      }

      if (requiresMonetaryFields(input.milestone)) {
        if (typeof input.value !== 'number' || !Number.isFinite(input.value) || input.value < 0) {
          return { accepted: false, reason: 'invalid_monetary_value' };
        }
        const normalizedCurrency = input.currency?.trim().toUpperCase();
        if (!normalizedCurrency || !ISO_CURRENCY_PATTERN.test(normalizedCurrency)) {
          return { accepted: false, reason: 'invalid_monetary_value' };
        }
      }

      const eventId = buildConversionEventId({
        milestone: input.milestone,
        authoritativeId: id,
        billingCycleNumber: input.billingCycleNumber,
      });

      if (emittedEventIds.has(eventId)) {
        return { accepted: false, reason: 'duplicate' };
      }

      const transactionId = buildConversionTransactionId({
        milestone: input.milestone,
        authoritativeId: id,
        billingCycleNumber: input.billingCycleNumber,
      });

      const basePayload: Record<string, string | number> = {
        event_id: eventId,
        transaction_id: transactionId,
        conversion_milestone: input.milestone,
        conversion_status: input.status,
      };

      if (typeof input.value === 'number' && Number.isFinite(input.value) && input.value >= 0) {
        basePayload.value = Number(input.value.toFixed(2));
      }
      if (input.currency?.trim()) {
        basePayload.currency = input.currency.trim().toUpperCase();
      }
      if (typeof input.billingCycleNumber === 'number') {
        basePayload.billing_cycle = input.billingCycleNumber;
      }

      // Attach only genuine observed attribution fields — never fabricate missing identifiers.
      const touch = input.attribution?.session ?? input.attribution?.firstTouch ?? null;
      if (touch) {
        if (touch.params.utm_source) basePayload.utm_source = touch.params.utm_source;
        if (touch.params.utm_medium) basePayload.utm_medium = touch.params.utm_medium;
        if (touch.params.utm_campaign) basePayload.utm_campaign = touch.params.utm_campaign;
      }

      emittedEventIds.add(eventId);
      const eventName = eventNameForMilestone(input.milestone);

      return {
        accepted: true,
        record: {
          eventName,
          eventId,
          transactionId,
          milestone: input.milestone,
          status: input.status,
          payload: withContractVersion(basePayload),
        },
      };
    },
    hasRecorded(eventId: string): boolean {
      return emittedEventIds.has(eventId);
    },
    clear(): void {
      emittedEventIds.clear();
    },
  };
}
