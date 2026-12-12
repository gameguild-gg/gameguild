import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  FIRST_TOUCH_STORAGE_KEY,
  SESSION_ATTRIBUTION_STORAGE_KEY,
  SESSION_ATTRIBUTION_TTL_MS,
  readStoredAttribution,
} from './attribution';
import { decideAttributionCapture, runAttributionCapture } from './attribution-capture';
import { CONSENT_STATE_VERSION, CONSENT_STORAGE_KEY } from '@/lib/consent/state';

function grant(analytics: boolean): string {
  return JSON.stringify({ version: CONSENT_STATE_VERSION, analytics, marketing: false, updatedAt: '2026-01-01T00:00:00.000Z' });
}

const LANDING_URL = 'https://gameguild.gg/courses?utm_source=youtube&utm_medium=video&utm_campaign=launch_2026';
const HOST = 'gameguild.gg';

describe('decideAttributionCapture (issue #1222)', () => {
  it('persists the first touch for a campaign landing when analytics consent is granted', () => {
    const decision = decideAttributionCapture({
      url: LANDING_URL,
      referrer: 'https://www.google.com/',
      currentHost: HOST,
      consent: { version: CONSENT_STATE_VERSION, analytics: true, marketing: false, updatedAt: '2026-01-01T00:00:00.000Z' },
      existing: { firstTouch: null, session: null },
    });

    expect(decision.action).toBe('persist');
    if (decision.action !== 'persist') return;
    expect(decision.snapshot.firstTouch?.params.utm_source).toBe('youtube');
    expect(decision.snapshot.firstTouch?.params.utm_medium).toBe('video');
    expect(decision.snapshot.firstTouch?.landingPath).toBe('/courses');
    expect(decision.snapshot.session?.params.utm_campaign).toBe('launch_2026');
  });

  it('does nothing without analytics consent — the module refuses to persist or fabricate', () => {
    for (const consentState of [null, { version: CONSENT_STATE_VERSION, analytics: false, marketing: true, updatedAt: 'x' } as const]) {
      const decision = decideAttributionCapture({
        url: LANDING_URL,
        referrer: null,
        currentHost: HOST,
        consent: consentState,
        existing: { firstTouch: null, session: null },
      });
      expect(decision).toEqual({ action: 'skip', reason: 'consent-denied' });
    }
    // Prove the underlying resolver refuses the same way.
    expect(decideAttributionCapture({
      url: LANDING_URL,
      referrer: null,
      currentHost: HOST,
      consent: null,
      existing: { firstTouch: null, session: null },
    })).toEqual({ action: 'skip', reason: 'consent-denied' });
  });

  it('never overwrites stored attribution across internal auth/callback transitions', () => {
    const existing = {
      firstTouch: {
        capturedAt: '2026-01-01T00:00:00.000Z',
        landingPath: '/?utm_source=youtube',
        params: { utm_source: 'youtube' },
      },
      session: null,
    };

    const decision = decideAttributionCapture({
      url: 'https://gameguild.gg/sign-in?utm_source=internal-link',
      referrer: 'https://accounts.google.com/oauth',
      currentHost: HOST,
      consent: { version: CONSENT_STATE_VERSION, analytics: true, marketing: false, updatedAt: '2026-01-01T00:00:00.000Z' },
      existing,
    });

    expect(decision).toEqual({ action: 'skip', reason: 'protected-transition' });
  });

  it('does not rewrite first touch on repeated captures; the session touch follows its TTL', () => {
    const now = Date.parse('2026-01-01T12:00:00.000Z');
    const firstLanding = decideAttributionCapture({
      url: LANDING_URL,
      referrer: 'https://www.google.com/',
      currentHost: HOST,
      consent: { version: CONSENT_STATE_VERSION, analytics: true, marketing: false, updatedAt: '2026-01-01T00:00:00.000Z' },
      existing: { firstTouch: null, session: null },
      nowMs: now,
    });
    if (firstLanding.action !== 'persist') throw new Error('expected persist');
    const stored = firstLanding.snapshot;

    // Second arrival (still external referrer, different path): session may
    // refresh, first touch must be the exact same capture.
    const secondLanding = decideAttributionCapture({
      url: 'https://gameguild.gg/marketplace',
      referrer: 'https://www.google.com/',
      currentHost: HOST,
      consent: { version: CONSENT_STATE_VERSION, analytics: true, marketing: false, updatedAt: '2026-01-01T00:00:00.000Z' },
      existing: stored,
      nowMs: now + 1000,
    });
    expect(secondLanding.action).toBe('persist');
    if (secondLanding.action !== 'persist') return;
    expect(secondLanding.snapshot.firstTouch).toEqual(stored.firstTouch);
    expect(secondLanding.snapshot.session?.capturedAt).not.toBe(stored.session?.capturedAt);

    // Direct navigation with no external referrer: nothing changes.
    const direct = decideAttributionCapture({
      url: 'https://gameguild.gg/courses',
      referrer: null,
      currentHost: HOST,
      consent: { version: CONSENT_STATE_VERSION, analytics: true, marketing: false, updatedAt: '2026-01-01T00:00:00.000Z' },
      existing: secondLanding.snapshot,
      nowMs: now + 2000,
    });
    expect(direct).toEqual({ action: 'skip', reason: 'unchanged' });

    // Beyond the session TTL the session touch expires and is dropped cleanly.
    const afterTtl = decideAttributionCapture({
      url: 'https://gameguild.gg/courses',
      referrer: null,
      currentHost: HOST,
      consent: { version: CONSENT_STATE_VERSION, analytics: true, marketing: false, updatedAt: '2026-01-01T00:00:00.000Z' },
      existing: secondLanding.snapshot,
      nowMs: now + 2000 + SESSION_ATTRIBUTION_TTL_MS + 1,
    });
    expect(afterTtl.action).toBe('persist');
    if (afterTtl.action !== 'persist') return;
    expect(afterTtl.snapshot.session).toBeNull();
    expect(afterTtl.snapshot.firstTouch).toEqual(stored.firstTouch);
  });
});

describe('runAttributionCapture (issue #1222)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stores the campaign landing only after analytics consent is granted', () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.parse('2026-01-01T12:00:00.000Z'));

    // Absent consent: nothing stored.
    expect(runAttributionCapture({ url: LANDING_URL, referrer: 'https://www.google.com/', currentHost: HOST })).toEqual({
      action: 'skip',
      reason: 'consent-denied',
    });
    expect(readStoredAttribution()).toEqual({ firstTouch: null, session: null });

    window.localStorage.setItem(CONSENT_STORAGE_KEY, grant(true));
    expect(runAttributionCapture({ url: LANDING_URL, referrer: 'https://www.google.com/', currentHost: HOST }).action).toBe('persist');
    const stored = readStoredAttribution();
    expect(stored.firstTouch?.params.utm_source).toBe('youtube');
    expect(stored.session?.landingPath).toBe('/courses');
    expect(window.localStorage.getItem(FIRST_TOUCH_STORAGE_KEY)).toContain('youtube');
    expect(window.sessionStorage.getItem(SESSION_ATTRIBUTION_STORAGE_KEY)).toContain('launch_2026');
  });

  it('clears an expired session touch on the next capture while first touch survives', () => {
    vi.useFakeTimers();
    const start = Date.parse('2026-01-01T12:00:00.000Z');
    vi.setSystemTime(start);
    window.localStorage.setItem(CONSENT_STORAGE_KEY, grant(true));
    runAttributionCapture({ url: LANDING_URL, referrer: 'https://www.google.com/', currentHost: HOST });

    // 40 minutes later (past the 30-minute session TTL), direct navigation.
    vi.setSystemTime(start + 40 * 60 * 1000);
    expect(runAttributionCapture({ url: 'https://gameguild.gg/courses', referrer: null, currentHost: HOST }).action).toBe('persist');

    const stored = readStoredAttribution();
    expect(stored.session).toBeNull();
    expect(stored.firstTouch?.params.utm_source).toBe('youtube');
  });

  it('does not touch storage on protected internal transitions', () => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, grant(true));
    window.localStorage.setItem(
      FIRST_TOUCH_STORAGE_KEY,
      JSON.stringify({ capturedAt: '2026-01-01T00:00:00.000Z', landingPath: '/', params: { utm_source: 'youtube' } }),
    );

    const decision = runAttributionCapture({
      url: 'https://gameguild.gg/auth/callback?code=x&utm_source=noise',
      referrer: 'https://gameguild.gg/sign-in',
      currentHost: HOST,
    });

    expect(decision).toEqual({ action: 'skip', reason: 'protected-transition' });
    expect(window.localStorage.getItem(FIRST_TOUCH_STORAGE_KEY)).toContain('youtube');
    expect(window.sessionStorage.getItem(SESSION_ATTRIBUTION_STORAGE_KEY)).toBeNull();
  });
});
