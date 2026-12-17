/**
 * Browser-side attribution capture runner (issue #1222).
 *
 * Pure decision + thin storage runner used by `AttributionCapture`. Delegates
 * every policy rule (consent gating, protected internal/auth transitions,
 * first-touch immutability, TTL expiry) to `resolveAttribution` /
 * `isProtectedInternalTransition`; this module only decides whether the
 * resolved snapshot differs from what is already stored, so `persistAttribution`
 * runs exactly once per real change and never wipes consent-protected state.
 */

import { readConsent } from '@/lib/consent/store';
import type { ConsentState } from '@/lib/consent/state';
import {
  isProtectedInternalTransition,
  persistAttribution,
  readStoredAttribution,
  resolveAttribution,
  type AttributionSnapshot,
} from './attribution';

export interface AttributionCaptureInput {
  readonly url: string;
  readonly referrer?: string | null;
  readonly currentHost: string;
  readonly consent: ConsentState | null;
  readonly existing: AttributionSnapshot;
  readonly nowMs?: number;
}

export type AttributionCaptureDecision =
  | { readonly action: 'persist'; readonly snapshot: AttributionSnapshot }
  | {
      readonly action: 'skip';
      readonly reason: 'consent-denied' | 'protected-transition' | 'unchanged';
    };

/** Stable JSON so key-order differences between stored and constructed touches never count as a change. */
function stableStringify(value: unknown): string {
  return JSON.stringify(value, (_key: string, val: unknown) => {
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      const entries = Object.entries(val as Record<string, unknown>);
      entries.sort(([a], [b]) => a.localeCompare(b));
      return Object.fromEntries(entries);
    }
    return val;
  });
}

function sameSnapshot(a: AttributionSnapshot, b: AttributionSnapshot): boolean {
  return stableStringify(a) === stableStringify(b);
}

function safePathname(url: string, currentHost: string): string {
  try {
    return new URL(url, `https://${currentHost}`).pathname;
  } catch {
    return '/';
  }
}

/**
 * Decides whether this navigation must update stored attribution (#1222):
 * - no analytics consent → nothing is read, resolved, or persisted;
 * - internal/locale/auth hops → never overwrite existing acquisition context;
 * - otherwise persist only when `resolveAttribution` produced a different
 *   snapshot (first landing with campaign params, session refresh, TTL expiry).
 */
export function decideAttributionCapture(input: AttributionCaptureInput): AttributionCaptureDecision {
  if (input.consent?.analytics !== true) {
    return { action: 'skip', reason: 'consent-denied' };
  }

  if (
    isProtectedInternalTransition({
      pathname: safePathname(input.url, input.currentHost),
      referrer: input.referrer,
      currentHost: input.currentHost,
    })
  ) {
    return { action: 'skip', reason: 'protected-transition' };
  }

  const resolved = resolveAttribution(input);
  if (sameSnapshot(resolved, input.existing)) {
    return { action: 'skip', reason: 'unchanged' };
  }

  return { action: 'persist', snapshot: resolved };
}

/**
 * Browser capture step: re-reads consent and stored attribution at call time
 * and persists only real changes. Never throws (storage failures fail closed
 * inside `persistAttribution`).
 */
export function runAttributionCapture(input: {
  url: string;
  referrer?: string | null;
  currentHost: string;
}): AttributionCaptureDecision {
  const decision = decideAttributionCapture({
    url: input.url,
    referrer: input.referrer,
    currentHost: input.currentHost,
    consent: readConsent(),
    existing: readStoredAttribution(),
  });
  if (decision.action === 'persist') {
    persistAttribution(decision.snapshot);
  }
  return decision;
}
