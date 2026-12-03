import { describe, expect, it } from 'vitest';
import {
  buildConversionEventId,
  buildConversionTransactionId,
  createConversionLedger,
  isConfirmedConversionStatus,
} from './conversions';

const GRANTED = { version: 1, analytics: true, marketing: false, updatedAt: '2026-12-03T00:00:00Z' };
const DENIED = { version: 1, analytics: false, marketing: false, updatedAt: '2026-12-03T00:00:00Z' };

describe('verified conversion lifecycle (issue #1222)', () => {
  it('treats only completed and recurring outcomes as confirmed conversions', () => {
    expect(isConfirmedConversionStatus('completed')).toBe(true);
    expect(isConfirmedConversionStatus('recurring')).toBe(true);
    expect(isConfirmedConversionStatus('initiated')).toBe(false);
    expect(isConfirmedConversionStatus('pending')).toBe(false);
    expect(isConfirmedConversionStatus('failed')).toBe(false);
    expect(isConfirmedConversionStatus('refunded')).toBe(false);
  });

  it('rejects non-completed outcomes and denied consent without recording conversions', () => {
    const ledger = createConversionLedger();

    expect(
      ledger.record({
        milestone: 'purchase',
        status: 'pending',
        authoritativeId: 'ord_1',
        value: 49.9,
        currency: 'USD',
        consent: GRANTED,
      }),
    ).toEqual({ accepted: false, reason: 'non_completed_status' });

    expect(
      ledger.record({
        milestone: 'purchase',
        status: 'refunded',
        authoritativeId: 'ord_1',
        value: 49.9,
        currency: 'USD',
        consent: GRANTED,
      }),
    ).toEqual({ accepted: false, reason: 'non_completed_status' });

    expect(
      ledger.record({
        milestone: 'registration',
        status: 'completed',
        authoritativeId: 'usr_1',
        consent: DENIED,
      }),
    ).toEqual({ accepted: false, reason: 'consent_denied' });
  });

  it('deduplicates repeated callbacks for the same authoritative order while preserving values and currencies', () => {
    const ledger = createConversionLedger();
    const first = ledger.record({
      milestone: 'purchase',
      status: 'completed',
      authoritativeId: 'ord_100',
      value: 99.95,
      currency: 'brl',
      attribution: {
        firstTouch: null,
        session: {
          capturedAt: '2026-12-03T00:00:00Z',
          landingPath: '/marketplace',
          params: { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'q4_sale' },
        },
      },
      consent: GRANTED,
    });

    expect(first.accepted).toBe(true);
    if (first.accepted) {
      expect(first.record.eventName).toBe('purchase');
      expect(first.record.eventId).toBe('conv:purchase:ord_100');
      expect(first.record.transactionId).toBe('ord_100');
      expect(first.record.payload).toEqual({
        event_id: 'conv:purchase:ord_100',
        transaction_id: 'ord_100',
        conversion_milestone: 'purchase',
        conversion_status: 'completed',
        value: 99.95,
        currency: 'BRL',
        utm_source: 'google',
        utm_medium: 'cpc',
        utm_campaign: 'q4_sale',
        event_version: 1,
      });
    }

    // Replayed callback with same order ID must not double-count.
    const replay = ledger.record({
      milestone: 'purchase',
      status: 'completed',
      authoritativeId: 'ord_100',
      value: 99.95,
      currency: 'BRL',
      consent: GRANTED,
    });
    expect(replay).toEqual({ accepted: false, reason: 'duplicate' });
  });

  it('assigns distinct event and transaction IDs to distinct recurring subscription billing cycles', () => {
    const ledger = createConversionLedger();

    // Missing cycle number on subscription_renewed fails closed.
    expect(
      ledger.record({
        milestone: 'subscription_renewed',
        status: 'recurring',
        authoritativeId: 'sub_7',
        value: 19,
        currency: 'USD',
        consent: GRANTED,
      }),
    ).toEqual({ accepted: false, reason: 'invalid_cycle' });

    const cycle1 = ledger.record({
      milestone: 'subscription_renewed',
      status: 'recurring',
      authoritativeId: 'sub_7',
      billingCycleNumber: 1,
      value: 19,
      currency: 'USD',
      consent: GRANTED,
    });
    const cycle2 = ledger.record({
      milestone: 'subscription_renewed',
      status: 'recurring',
      authoritativeId: 'sub_7',
      billingCycleNumber: 2,
      value: 19,
      currency: 'USD',
      consent: GRANTED,
    });

    expect(cycle1.accepted).toBe(true);
    expect(cycle2.accepted).toBe(true);
    expect(buildConversionEventId({ milestone: 'subscription_renewed', authoritativeId: 'sub_7', billingCycleNumber: 1 })).toBe(
      'conv:subscription_renewed:sub_7:cycle_1',
    );
    expect(buildConversionTransactionId({ milestone: 'subscription_renewed', authoritativeId: 'sub_7', billingCycleNumber: 2 })).toBe(
      'sub_7:cycle_2',
    );
  });

  it('omits attribution fields cleanly when attribution is absent (never fabricates identifiers)', () => {
    const ledger = createConversionLedger();
    const res = ledger.record({
      milestone: 'course_enrollment',
      status: 'completed',
      authoritativeId: 'enr_42',
      attribution: null,
      consent: GRANTED,
    });

    expect(res.accepted).toBe(true);
    if (res.accepted) {
      expect(res.record.payload).not.toHaveProperty('utm_source');
      expect(res.record.payload).not.toHaveProperty('utm_medium');
      expect(res.record.payload).not.toHaveProperty('utm_campaign');
    }
  });

  it('rejects invalid monetary values or non-ISO currencies on monetary milestones', () => {
    const ledger = createConversionLedger();
    expect(
      ledger.record({
        milestone: 'subscription_started',
        status: 'completed',
        authoritativeId: 'sub_1',
        value: -10,
        currency: 'USD',
        consent: GRANTED,
      }),
    ).toEqual({ accepted: false, reason: 'invalid_monetary_value' });

    expect(
      ledger.record({
        milestone: 'purchase',
        status: 'completed',
        authoritativeId: 'ord_2',
        value: 10,
        currency: 'US',
        consent: GRANTED,
      }),
    ).toEqual({ accepted: false, reason: 'invalid_monetary_value' });
  });
});
