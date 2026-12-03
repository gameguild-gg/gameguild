/**
 * Campaign attribution capture, sanitization, and lifecycle policy (issue #1222).
 *
 * Preserves legitimate first-touch and session acquisition context across the
 * GameGuild journey while:
 * - refusing to store or fabricate identifiers when analytics consent is absent or denied;
 * - stripping personal information and auth/session tokens from URLs;
 * - protecting existing attribution from internal links, locale switches
 *   (`/en-US/...` <-> `/pt-BR/...`), and authentication redirects.
 */

import type { ConsentState } from '@/lib/consent/state';

export const FIRST_TOUCH_STORAGE_KEY = 'gg:attribution:first';
export const SESSION_ATTRIBUTION_STORAGE_KEY = 'gg:attribution:session';

/** 90-day first-touch retention ceiling (#1222 policy). */
export const FIRST_TOUCH_RETENTION_MS = 90 * 24 * 60 * 60 * 1000;
/** 30-minute inactivity ceiling for session attribution. */
export const SESSION_ATTRIBUTION_TTL_MS = 30 * 60 * 1000;

export const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
] as const;

export const CLICK_ID_KEYS = [
  'gclid',
  'gbraid',
  'wbraid',
  'fbclid',
  'msclkid',
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
export type ClickIdKey = (typeof CLICK_ID_KEYS)[number];

export interface CampaignParameters {
  readonly utm_source?: string;
  readonly utm_medium?: string;
  readonly utm_campaign?: string;
  readonly utm_term?: string;
  readonly utm_content?: string;
  readonly utm_id?: string;
  readonly gclid?: string;
  readonly gbraid?: string;
  readonly wbraid?: string;
  readonly fbclid?: string;
  readonly msclkid?: string;
}

export interface AttributionTouch {
  readonly capturedAt: string;
  readonly landingPath: string;
  readonly referrerHost?: string;
  readonly params: CampaignParameters;
}

export interface AttributionSnapshot {
  readonly firstTouch: AttributionTouch | null;
  readonly session: AttributionTouch | null;
}

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const JWT_PATTERN = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/;
const MAX_PARAM_LENGTH = 100;

const SENSITIVE_QUERY_PARAM_PATTERN =
  /^(?:email|mail|phone|password|passwd|token|access_token|refresh_token|id_token|code|confirm|state|nonce|secret|session|session_id|jwt|auth|sig|signature|key|api_key|redirect_?to|callback_?url|user_?id)$/i;

const AUTH_OR_CALLBACK_PATH_PATTERN =
  /^\/(?:(?:en-US|pt-BR)\/)?(?:sign-in|sign-up|verify|verify-email|magic-link|forgot-password|reset-password|auth\/|api\/auth\/)/i;

function sanitizeParamValue(raw: string, lowercase: boolean): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_PARAM_LENGTH) {
    return null;
  }
  if (EMAIL_PATTERN.test(trimmed) || JWT_PATTERN.test(trimmed)) {
    return null;
  }
  return lowercase ? trimmed.toLowerCase() : trimmed;
}

/**
 * Strips personal information, auth tokens, and verification codes from a URL
 * before passing it to analytics or storing a landing path (#1222).
 */
export function sanitizeAnalyticsUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl, 'https://gameguild.gg');
    const kept = new URLSearchParams();
    for (const [key, value] of parsed.searchParams.entries()) {
      if (SENSITIVE_QUERY_PARAM_PATTERN.test(key)) {
        continue;
      }
      const lower = key.toLowerCase();
      if ((UTM_KEYS as readonly string[]).includes(lower)) {
        const clean = sanitizeParamValue(value, true);
        if (clean) kept.set(lower, clean);
      } else if ((CLICK_ID_KEYS as readonly string[]).includes(lower)) {
        const clean = sanitizeParamValue(value, false);
        if (clean) kept.set(lower, clean);
      }
    }
    const query = kept.toString();
    return query ? `${parsed.pathname}?${query}` : parsed.pathname;
  } catch {
    return '/';
  }
}

/**
 * Extracts validated campaign parameters and genuine click identifiers from a URL.
 * Rejects PII/tokens and never fabricates missing parameters.
 */
export function extractCampaignParameters(rawUrl: string): CampaignParameters {
  const params: Record<string, string> = {};
  try {
    const parsed = new URL(rawUrl, 'https://gameguild.gg');
    for (const key of UTM_KEYS) {
      const raw = parsed.searchParams.get(key);
      if (raw !== null) {
        const clean = sanitizeParamValue(raw, true);
        if (clean) {
          params[key] = clean;
        }
      }
    }
    for (const key of CLICK_ID_KEYS) {
      const raw = parsed.searchParams.get(key);
      if (raw !== null) {
        const clean = sanitizeParamValue(raw, false);
        if (clean) {
          params[key] = clean;
        }
      }
    }
  } catch {
    return {};
  }
  return params;
}

export function hasCampaignSignals(params: CampaignParameters): boolean {
  return Object.keys(params).length > 0;
}

function extractHost(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return undefined;
  }
}

/**
 * Returns `true` when the navigation is an internal hop, locale switch, or
 * authentication redirect that must not replace existing acquisition context.
 */
export function isProtectedInternalTransition(input: {
  pathname: string;
  referrer?: string | null;
  currentHost: string;
}): boolean {
  if (AUTH_OR_CALLBACK_PATH_PATTERN.test(input.pathname)) {
    return true;
  }
  const refHost = extractHost(input.referrer);
  if (!refHost) {
    return false;
  }
  return refHost === input.currentHost.toLowerCase();
}

function isExpired(iso: string, nowMs: number, ttlMs: number): boolean {
  const captured = Date.parse(iso);
  if (Number.isNaN(captured)) return true;
  return nowMs - captured > ttlMs;
}

/**
 * Pure attribution resolver (#1222).
 *
 * Rules:
 * 1. Without analytics consent, returns empty attribution (never persists or fabricates).
 * 2. Expired touches are discarded according to retention policy.
 * 3. Internal navigation, locale changes, and auth redirects never replace
 *    existing first-touch or session attribution — even if an internal link
 *    accidentally carries `utm_*` params.
 * 4. External arrivals with genuine campaign parameters or an external referrer
 *    populate first-touch (if absent/expired) and refresh session attribution.
 */
export function resolveAttribution(input: {
  url: string;
  referrer?: string | null;
  currentHost: string;
  consent: ConsentState | null;
  existing: AttributionSnapshot;
  nowMs?: number;
}): AttributionSnapshot {
  if (input.consent?.analytics !== true) {
    return { firstTouch: null, session: null };
  }

  const nowMs = input.nowMs ?? Date.now();
  const validFirst =
    input.existing.firstTouch && !isExpired(input.existing.firstTouch.capturedAt, nowMs, FIRST_TOUCH_RETENTION_MS)
      ? input.existing.firstTouch
      : null;
  const validSession =
    input.existing.session && !isExpired(input.existing.session.capturedAt, nowMs, SESSION_ATTRIBUTION_TTL_MS)
      ? input.existing.session
      : null;

  let pathname = '/';
  try {
    pathname = new URL(input.url, `https://${input.currentHost}`).pathname;
  } catch {
    pathname = '/';
  }

  const isInternal = isProtectedInternalTransition({
    pathname,
    referrer: input.referrer,
    currentHost: input.currentHost,
  });

  if (isInternal) {
    return { firstTouch: validFirst, session: validSession };
  }

  const params = extractCampaignParameters(input.url);
  const referrerHost = extractHost(input.referrer);
  const hasExternalReferrer = Boolean(referrerHost && referrerHost !== input.currentHost.toLowerCase());

  if (!hasCampaignSignals(params) && !hasExternalReferrer) {
    // Direct visit with no campaign parameters: preserve any still-valid prior touch.
    return { firstTouch: validFirst, session: validSession };
  }

  const touch: AttributionTouch = {
    capturedAt: new Date(nowMs).toISOString(),
    landingPath: pathname,
    ...(hasExternalReferrer && referrerHost ? { referrerHost } : {}),
    params,
  };

  return {
    firstTouch: validFirst ?? touch,
    session: touch,
  };
}

function parseTouch(raw: string | null): AttributionTouch | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AttributionTouch>;
    if (typeof parsed.capturedAt !== 'string' || typeof parsed.landingPath !== 'string' || !parsed.params) {
      return null;
    }
    return parsed as AttributionTouch;
  } catch {
    return null;
  }
}

export function readStoredAttribution(): AttributionSnapshot {
  if (typeof window === 'undefined') {
    return { firstTouch: null, session: null };
  }
  try {
    return {
      firstTouch: parseTouch(window.localStorage.getItem(FIRST_TOUCH_STORAGE_KEY)),
      session: parseTouch(window.sessionStorage.getItem(SESSION_ATTRIBUTION_STORAGE_KEY)),
    };
  } catch {
    return { firstTouch: null, session: null };
  }
}

export function persistAttribution(snapshot: AttributionSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    if (snapshot.firstTouch) {
      window.localStorage.setItem(FIRST_TOUCH_STORAGE_KEY, JSON.stringify(snapshot.firstTouch));
    } else {
      window.localStorage.removeItem(FIRST_TOUCH_STORAGE_KEY);
    }
    if (snapshot.session) {
      window.sessionStorage.setItem(SESSION_ATTRIBUTION_STORAGE_KEY, JSON.stringify(snapshot.session));
    } else {
      window.sessionStorage.removeItem(SESSION_ATTRIBUTION_STORAGE_KEY);
    }
  } catch {
    // Storage unavailable — fail closed without throwing.
  }
}

/** Purges stored attribution context (called on consent revocation). */
export function clearStoredAttribution(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(FIRST_TOUCH_STORAGE_KEY);
  } catch {
    // Ignore storage restriction.
  }
  try {
    window.sessionStorage.removeItem(SESSION_ATTRIBUTION_STORAGE_KEY);
  } catch {
    // Ignore storage restriction.
  }
}
