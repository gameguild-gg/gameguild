import { describe, expect, it } from 'vitest';
import {
  extractCampaignParameters,
  FIRST_TOUCH_RETENTION_MS,
  isProtectedInternalTransition,
  resolveAttribution,
  sanitizeAnalyticsUrl,
  SESSION_ATTRIBUTION_TTL_MS,
  type AttributionSnapshot,
} from './attribution';

const GRANTED = { version: 1, analytics: true, marketing: false, updatedAt: '2026-12-03T00:00:00Z' };
const DENIED = { version: 1, analytics: false, marketing: false, updatedAt: '2026-12-03T00:00:00Z' };
const EMPTY: AttributionSnapshot = { firstTouch: null, session: null };

describe('campaign attribution policy (issue #1222)', () => {
  it('extracts normalized UTM params and case-preserved click IDs while dropping PII and tokens', () => {
    const params = extractCampaignParameters(
      'https://gameguild.gg/courses?utm_source=Google&utm_medium=CPC&utm_campaign=Launch_2026&gclid=AbCdEf123&fbclid=IwAR_XyZ&utm_content=alice@example.com&token=secret',
    );

    expect(params).toEqual({
      utm_source: 'google',
      utm_medium: 'cpc',
      utm_campaign: 'launch_2026',
      gclid: 'AbCdEf123',
      fbclid: 'IwAR_XyZ',
    });
  });

  it('strips sensitive auth/PII query parameters from analytics URLs while retaining safe campaign params', () => {
    const clean = sanitizeAnalyticsUrl(
      'https://gameguild.gg/verify?token=abc123&email=user@example.com&code=654321&utm_source=Newsletter&redirectTo=/workspace',
    );
    expect(clean).toBe('/verify?utm_source=newsletter');
  });

  it('refuses to store or fabricate attribution when analytics consent is denied or absent', () => {
    const denied = resolveAttribution({
      url: 'https://gameguild.gg/courses?utm_source=google&utm_medium=cpc&gclid=G1',
      referrer: 'https://www.google.com/',
      currentHost: 'gameguild.gg',
      consent: DENIED,
      existing: EMPTY,
      nowMs: 1_000_000,
    });
    expect(denied).toEqual(EMPTY);

    const absent = resolveAttribution({
      url: 'https://gameguild.gg/courses?utm_source=google',
      referrer: 'https://www.google.com/',
      currentHost: 'gameguild.gg',
      consent: null,
      existing: EMPTY,
      nowMs: 1_000_000,
    });
    expect(absent).toEqual(EMPTY);
  });

  it('preserves first-touch and session attribution across internal links, locale changes, and auth redirects', () => {
    const t0 = Date.UTC(2026, 11, 1, 10, 0, 0);
    const landed = resolveAttribution({
      url: 'https://gameguild.gg/courses?utm_source=youtube&utm_medium=video&utm_campaign=devlog_1',
      referrer: 'https://www.youtube.com/watch?v=1',
      currentHost: 'gameguild.gg',
      consent: GRANTED,
      existing: EMPTY,
      nowMs: t0,
    });

    expect(landed.firstTouch?.params).toEqual({
      utm_source: 'youtube',
      utm_medium: 'video',
      utm_campaign: 'devlog_1',
    });
    expect(landed.firstTouch?.referrerHost).toBe('www.youtube.com');

    // Internal link carrying accidental utm_source must NOT clobber acquisition context.
    const afterInternal = resolveAttribution({
      url: 'https://gameguild.gg/pt-BR/marketplace?utm_source=internal_banner',
      referrer: 'https://gameguild.gg/courses',
      currentHost: 'gameguild.gg',
      consent: GRANTED,
      existing: landed,
      nowMs: t0 + 60_000,
    });
    expect(afterInternal).toEqual(landed);

    // Auth redirect / callback must NOT clobber acquisition context even with an OAuth referrer.
    expect(
      isProtectedInternalTransition({
        pathname: '/en-US/sign-in',
        referrer: 'https://accounts.google.com/',
        currentHost: 'gameguild.gg',
      }),
    ).toBe(true);
    const afterAuth = resolveAttribution({
      url: 'https://gameguild.gg/api/auth/callback/google?code=secret&state=xyz',
      referrer: 'https://accounts.google.com/',
      currentHost: 'gameguild.gg',
      consent: GRANTED,
      existing: landed,
      nowMs: t0 + 120_000,
    });
    expect(afterAuth).toEqual(landed);
  });

  it('keeps first-touch immutable while refreshing session touch on a new external campaign arrival, and enforces retention TTLs', () => {
    const t0 = Date.UTC(2026, 10, 1, 10, 0, 0);
    const first = resolveAttribution({
      url: 'https://gameguild.gg/?utm_source=discord&utm_medium=community',
      referrer: 'https://discord.com/',
      currentHost: 'gameguild.gg',
      consent: GRANTED,
      existing: EMPTY,
      nowMs: t0,
    });

    const second = resolveAttribution({
      url: 'https://gameguild.gg/marketplace?utm_source=google&utm_medium=cpc&gclid=Click99',
      referrer: 'https://www.google.com/',
      currentHost: 'gameguild.gg',
      consent: GRANTED,
      existing: first,
      nowMs: t0 + 2 * 60 * 60 * 1000,
    });

    expect(second.firstTouch).toEqual(first.firstTouch);
    expect(second.session?.params).toEqual({
      utm_source: 'google',
      utm_medium: 'cpc',
      gclid: 'Click99',
    });

    // After session TTL expires on direct return, session clears while first-touch stays valid.
    const afterSessionExpiry = resolveAttribution({
      url: 'https://gameguild.gg/courses',
      referrer: '',
      currentHost: 'gameguild.gg',
      consent: GRANTED,
      existing: second,
      nowMs: t0 + 2 * 60 * 60 * 1000 + SESSION_ATTRIBUTION_TTL_MS + 1000,
    });
    expect(afterSessionExpiry.firstTouch).toEqual(first.firstTouch);
    expect(afterSessionExpiry.session).toBeNull();

    // After 90-day first-touch retention expires, both expire cleanly.
    const afterFirstTouchExpiry = resolveAttribution({
      url: 'https://gameguild.gg/courses',
      referrer: '',
      currentHost: 'gameguild.gg',
      consent: GRANTED,
      existing: second,
      nowMs: t0 + FIRST_TOUCH_RETENTION_MS + 1000,
    });
    expect(afterFirstTouchExpiry).toEqual(EMPTY);
  });
});
