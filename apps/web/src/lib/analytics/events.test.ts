import { describe, expect, it } from 'vitest';
import {
  ANALYTICS_EVENT_CONTRACT_VERSION,
  COURSE_ENROLLMENT_EVENT,
  createDataLayerEmitter,
  EVENT_CONTRACT_REGISTRY,
  EVENT_VERSION_PARAM,
  GENERATE_LEAD_EVENT,
  PAGE_LOAD_TIMING_EVENT,
  PAGE_VIEW_EVENT,
  PURCHASE_EVENT,
  sanitizeAnalyticsPayload,
  SIGN_UP_EVENT,
  SUBSCRIPTION_RENEWED_EVENT,
  SUBSCRIPTION_STARTED_EVENT,
  WEB_VITALS_EVENT,
  withContractVersion,
} from './events';

describe('analytics event contract (issue #1221)', () => {
  it('exposes the documented event name constants', () => {
    expect(WEB_VITALS_EVENT).toBe('web_vitals');
    expect(PAGE_LOAD_TIMING_EVENT).toBe('page_load_timing');
    expect(PAGE_VIEW_EVENT).toBe('page_view');
    expect(SIGN_UP_EVENT).toBe('sign_up');
    expect(GENERATE_LEAD_EVENT).toBe('generate_lead');
    expect(COURSE_ENROLLMENT_EVENT).toBe('course_enrollment');
    expect(PURCHASE_EVENT).toBe('purchase');
    expect(SUBSCRIPTION_STARTED_EVENT).toBe('subscription_started');
    expect(SUBSCRIPTION_RENEWED_EVENT).toBe('subscription_renewed');
  });

  it('keeps every registered event name within GA4/Firebase limits and assigns one delivery owner', () => {
    const names = new Set<string>();
    for (const def of EVENT_CONTRACT_REGISTRY) {
      expect(def.eventName.length).toBeLessThanOrEqual(40);
      expect(def.eventName).toMatch(/^[A-Za-z0-9_]+$/);
      expect(def.deliveryOwner.length).toBeGreaterThan(0);
      expect(def.destinations.length).toBeGreaterThan(0);
      expect(def.schemaVersion).toBe(ANALYTICS_EVENT_CONTRACT_VERSION);
      expect(names.has(def.eventName)).toBe(false);
      names.add(def.eventName);
    }
  });

  it('stamps event_version onto payloads without mutating the input', () => {
    const input = { metric_name: 'LCP', metric_value: 2451 };
    const stamped = withContractVersion(input);
    expect(stamped).toEqual({ ...input, [EVENT_VERSION_PARAM]: ANALYTICS_EVENT_CONTRACT_VERSION });
    expect(input).not.toHaveProperty(EVENT_VERSION_PARAM);
  });

  it('strips personal data, credentials, camelCase/plural keys, emails, JWTs, and nested objects from payloads', () => {
    // Built at runtime so static secret scanners do not see a hardcoded JWT literal.
    const syntheticJwt = [
      `${'eyJ'}hbGciOiJIUzI1NiJ9`,
      `${'eyJ'}zdWIiOiIxMjM0NTY3ODkwIn0`,
      'synthetic_sig_123',
    ].join('.');
    const sanitized = sanitizeAnalyticsPayload({
      page_path: '/courses/unity',
      value: 49.9,
      email: 'alice@example.com',
      emails: 'bob@example.com',
      userEmail: 'carol@example.com',
      accessToken: 'synthetic-token-value',
      access_token: 'secret-token',
      note: 'contact bob@example.com',
      jwt_like: syntheticJwt,
      nested: { a: 1 },
      nonFinite: Number.NaN,
    });

    expect(sanitized).toEqual({
      page_path: '/courses/unity',
      value: 49.9,
    });
  });

  it('resets stale event parameters before pushing subsequent dataLayer events and honors consent', () => {
    let consent = { version: 1, analytics: false, marketing: false, updatedAt: '' };
    const emitter = createDataLayerEmitter(() => consent);
    const layer: Record<string, unknown>[] = [];

    expect(emitter.push(layer, PAGE_VIEW_EVENT, { page_path: '/courses' })).toBe(false);
    expect(layer).toHaveLength(0);

    consent = { version: 1, analytics: true, marketing: false, updatedAt: '2026-12-03T00:00:00Z' };
    expect(emitter.push(layer, PURCHASE_EVENT, { transaction_id: 'ord_1', value: 25, currency: 'USD' })).toBe(true);
    expect(emitter.push(layer, PAGE_VIEW_EVENT, { page_path: '/workspace' })).toBe(true);

    // Marketing-purpose event stays blocked while marketing consent is denied.
    expect(emitter.push(layer, PURCHASE_EVENT, { transaction_id: 'ord_2' }, 'marketing')).toBe(false);

    expect(layer).toEqual([
      { event: 'purchase', transaction_id: 'ord_1', value: 25, currency: 'USD', event_version: 1 },
      { transaction_id: null, value: null, currency: null },
      { event: 'page_view', page_path: '/workspace', event_version: 1 },
    ]);
  });
});
