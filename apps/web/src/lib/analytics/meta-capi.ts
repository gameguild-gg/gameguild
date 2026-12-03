/**
 * Consent-gated direct Meta Conversions API (CAPI) client & deduplication
 * engine (issue #1223, Epic #1212).
 *
 * Architecture decision: direct server-to-Meta Graph API delivery (no sGTM
 * runtime required), disabled by default unless `META_CAPI_ENABLED=true` and
 * server-only `META_CAPI_DATASET_ID` + `META_CAPI_ACCESS_TOKEN` are set.
 *
 * Guarantees:
 * - Shared `(event_name, event_id)` tuple with browser `MetaPixel` for Meta
 *   deduplication (`buildConversionEventId`).
 * - Field-specific normalization + SHA-256 hashing per Meta's user_data spec
 *   (`em`, `ph`, `external_id`); raw PII and access tokens are never sent or logged.
 * - Trusted-proxy client IP derivation (`deriveTrustedClientIp`); untrusted
 *   `x-forwarded-for` headers are never trusted blindly.
 * - Strict server-side consent enforcement + application-side idempotency +
 *   bounded retries + kill switch + redacted diagnostics.
 */

import { createHash } from 'node:crypto';
import { isIP } from 'node:net';
import { sanitizeAnalyticsUrl } from './attribution';
import {
  buildConversionEventId,
  isConfirmedConversionStatus,
  type ConversionLifecycleStatus,
  type ConversionMilestone,
} from './conversions';

export type MetaStandardEventName =
  | 'CompleteRegistration'
  | 'SubmitApplication'
  | 'StartTrial'
  | 'Purchase'
  | 'Subscribe';

const MILESTONE_TO_META_EVENT: Record<ConversionMilestone, MetaStandardEventName> = {
  registration: 'CompleteRegistration',
  application_submitted: 'SubmitApplication',
  course_enrollment: 'StartTrial',
  purchase: 'Purchase',
  subscription_started: 'Subscribe',
  subscription_renewed: 'Subscribe',
};

const META_COOKIE_FORMAT = /^fb\.[0-9]+\.[0-9]+\.[A-Za-z0-9_-]+$/;
const ISO_CURRENCY_PATTERN = /^[A-Z]{3}$/;

function isValidIpAddress(value: string): boolean {
  return isIP(value) !== 0;
}

export function metaEventNameForMilestone(milestone: ConversionMilestone): MetaStandardEventName {
  return MILESTONE_TO_META_EVENT[milestone];
}

function sha256Hex(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

/** Meta email normalization: trim, lowercase, then SHA-256 hex. */
export function hashMetaEmail(rawEmail: string | null | undefined): string | undefined {
  const normalized = rawEmail?.trim().toLowerCase();
  if (!normalized || !normalized.includes('@')) return undefined;
  return sha256Hex(normalized);
}

/** Meta phone normalization: digits only (E.164 digits without `+`), then SHA-256 hex. */
export function hashMetaPhone(rawPhone: string | null | undefined): string | undefined {
  const digits = rawPhone?.replace(/\D+/g, '') ?? '';
  if (digits.length < 7 || digits.length > 15) return undefined;
  return sha256Hex(digits);
}

/** Meta external_id normalization: trim, lowercase, then SHA-256 hex. */
export function hashMetaExternalId(rawId: string | null | undefined): string | undefined {
  const normalized = rawId?.trim().toLowerCase();
  if (!normalized) return undefined;
  return sha256Hex(normalized);
}

/** Validates genuine Meta browser cookies (`_fbp` / `_fbc`) — never fabricates values. */
export function validateMetaBrowserIdentifier(raw: string | null | undefined): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed || !META_COOKIE_FORMAT.test(trimmed)) return undefined;
  return trimmed;
}

/**
 * Derives client IP only through an explicit trusted-proxy chain (#1223).
 * When `peerIp` is not in `trustedProxies`, forwarded headers are ignored.
 */
export function deriveTrustedClientIp(input: {
  peerIp?: string | null;
  xForwardedFor?: string | null;
  trustedProxies: readonly string[];
}): string | undefined {
  const peer = input.peerIp?.trim();
  if (!peer || !isValidIpAddress(peer)) {
    return undefined;
  }

  const trustedSet = new Set(input.trustedProxies.map((ip) => ip.trim()).filter(Boolean));
  if (!trustedSet.has(peer)) {
    return peer;
  }

  const chain = (input.xForwardedFor ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => isValidIpAddress(entry));

  // Walk backwards from the right-most hop, skipping known trusted proxies, to find the client IP.
  for (let i = chain.length - 1; i >= 0; i -= 1) {
    const hop = chain[i];
    if (hop && !trustedSet.has(hop)) {
      return hop;
    }
  }
  return peer;
}

export interface MetaCapiEventInput {
  readonly milestone: ConversionMilestone;
  readonly status: ConversionLifecycleStatus;
  readonly authoritativeId: string;
  readonly billingCycleNumber?: number;
  readonly eventTimeUnixSeconds?: number;
  readonly eventSourceUrl: string;
  readonly marketingConsentGranted: boolean;
  readonly value?: number;
  readonly currency?: string;
  readonly user?: {
    readonly email?: string | null;
    readonly phone?: string | null;
    readonly externalId?: string | null;
    readonly fbp?: string | null;
    readonly fbc?: string | null;
    readonly clientUserAgent?: string | null;
    readonly peerIp?: string | null;
    readonly xForwardedFor?: string | null;
  };
}

export interface MetaCapiDiagnostics {
  readonly eventId: string;
  readonly eventName: MetaStandardEventName;
  readonly outcome: 'delivered' | 'deduplicated' | 'disabled' | 'consent_denied' | 'non_completed' | 'invalid' | 'failed';
  readonly attempts: number;
  readonly httpStatus?: number;
  readonly matchQuality: {
    readonly hasHashedEmail: boolean;
    readonly hasHashedPhone: boolean;
    readonly hasExternalId: boolean;
    readonly hasFbp: boolean;
    readonly hasFbc: boolean;
    readonly hasTrustedIp: boolean;
  };
}

export interface MetaCapiIdempotencyStore {
  has(eventId: string): boolean;
  add(eventId: string): void;
}

export interface MetaCapiConfig {
  readonly enabled: boolean;
  readonly datasetId?: string;
  readonly accessToken?: string;
  readonly apiVersion?: string;
  readonly testEventCode?: string;
  readonly trustedProxies?: readonly string[];
  readonly maxAttempts?: number;
  readonly baseBackoffMs?: number;
  readonly idempotencyStore?: MetaCapiIdempotencyStore;
  readonly sleepImpl?: (ms: number) => Promise<void>;
  readonly fetchImpl?: typeof fetch;
}

export interface MetaCapiSerializedPayload {
  readonly data: readonly [
    {
      readonly event_name: MetaStandardEventName;
      readonly event_time: number;
      readonly event_id: string;
      readonly action_source: 'website';
      readonly event_source_url: string;
      readonly user_data: Record<string, string | string[]>;
      readonly custom_data?: Record<string, string | number>;
    },
  ];
  readonly test_event_code?: string;
}

/**
 * Builds a sanitized, hashed Meta CAPI payload without exposing raw PII.
 */
export function buildMetaCapiPayload(
  input: MetaCapiEventInput,
  options: { trustedProxies?: readonly string[]; testEventCode?: string; nowUnixSeconds?: number } = {},
): { payload: MetaCapiSerializedPayload; matchQuality: MetaCapiDiagnostics['matchQuality'] } {
  const eventName = metaEventNameForMilestone(input.milestone);
  const eventId = buildConversionEventId({
    milestone: input.milestone,
    authoritativeId: input.authoritativeId,
    billingCycleNumber: input.billingCycleNumber,
  });

  const em = hashMetaEmail(input.user?.email);
  const ph = hashMetaPhone(input.user?.phone);
  const externalId = hashMetaExternalId(input.user?.externalId);
  const fbp = validateMetaBrowserIdentifier(input.user?.fbp);
  const fbc = validateMetaBrowserIdentifier(input.user?.fbc);
  const clientIp = deriveTrustedClientIp({
    peerIp: input.user?.peerIp,
    xForwardedFor: input.user?.xForwardedFor,
    trustedProxies: options.trustedProxies ?? [],
  });

  const userData: Record<string, string | string[]> = {};
  if (em) userData.em = [em];
  if (ph) userData.ph = [ph];
  if (externalId) userData.external_id = [externalId];
  if (fbp) userData.fbp = fbp;
  if (fbc) userData.fbc = fbc;
  if (clientIp) userData.client_ip_address = clientIp;
  if (input.user?.clientUserAgent?.trim()) {
    userData.client_user_agent = input.user.clientUserAgent.trim().slice(0, 256);
  }

  const customData: Record<string, string | number> = {};
  if (typeof input.value === 'number' && Number.isFinite(input.value) && input.value >= 0) {
    customData.value = Number(input.value.toFixed(2));
  }
  const currency = input.currency?.trim().toUpperCase();
  if (currency && ISO_CURRENCY_PATTERN.test(currency)) {
    customData.currency = currency;
  }

  let sanitizedSourceUrl = input.eventSourceUrl;
  try {
    const parsedSource = new URL(input.eventSourceUrl);
    sanitizedSourceUrl = `${parsedSource.origin}${sanitizeAnalyticsUrl(input.eventSourceUrl)}`;
  } catch {
    sanitizedSourceUrl = sanitizeAnalyticsUrl(input.eventSourceUrl);
  }

  const eventTime = input.eventTimeUnixSeconds ?? options.nowUnixSeconds ?? Math.floor(Date.now() / 1000);
  const payload: MetaCapiSerializedPayload = {
    data: [
      {
        event_name: eventName,
        event_time: eventTime,
        event_id: eventId,
        action_source: 'website',
        event_source_url: sanitizedSourceUrl,
        user_data: userData,
        ...(Object.keys(customData).length > 0 ? { custom_data: customData } : {}),
      },
    ],
    ...(options.testEventCode?.trim() ? { test_event_code: options.testEventCode.trim() } : {}),
  };

  return {
    payload,
    matchQuality: {
      hasHashedEmail: Boolean(em),
      hasHashedPhone: Boolean(ph),
      hasExternalId: Boolean(externalId),
      hasFbp: Boolean(fbp),
      hasFbc: Boolean(fbc),
      hasTrustedIp: Boolean(clientIp),
    },
  };
}

/**
 * Creates a consent-gated, idempotent Meta CAPI dispatcher with bounded retries
 * and redacted diagnostics (access tokens never appear in returned diagnostics).
 */
export function createMetaCapiDispatcher(config: MetaCapiConfig) {
  const deliveredEventIds: MetaCapiIdempotencyStore = config.idempotencyStore ?? new Set<string>();
  const apiVersion = config.apiVersion?.trim() || 'v21.0';
  const maxAttempts = Math.min(Math.max(config.maxAttempts ?? 3, 1), 5);
  const baseBackoffMs = Math.max(config.baseBackoffMs ?? 250, 0);
  const sleepFn =
    config.sleepImpl ??
    ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const fetchFn = config.fetchImpl ?? fetch;

  return {
    async dispatch(input: MetaCapiEventInput): Promise<MetaCapiDiagnostics> {
      const eventName = metaEventNameForMilestone(input.milestone);
      const eventId = buildConversionEventId({
        milestone: input.milestone,
        authoritativeId: input.authoritativeId,
        billingCycleNumber: input.billingCycleNumber,
      });

      const emptyQuality: MetaCapiDiagnostics['matchQuality'] = {
        hasHashedEmail: false,
        hasHashedPhone: false,
        hasExternalId: false,
        hasFbp: false,
        hasFbc: false,
        hasTrustedIp: false,
      };

      if (!config.enabled || !config.datasetId?.trim() || !config.accessToken?.trim()) {
        return { eventId, eventName, outcome: 'disabled', attempts: 0, matchQuality: emptyQuality };
      }

      if (!input.marketingConsentGranted) {
        return { eventId, eventName, outcome: 'consent_denied', attempts: 0, matchQuality: emptyQuality };
      }

      if (!isConfirmedConversionStatus(input.status)) {
        return { eventId, eventName, outcome: 'non_completed', attempts: 0, matchQuality: emptyQuality };
      }

      if (!input.authoritativeId.trim()) {
        return { eventId, eventName, outcome: 'invalid', attempts: 0, matchQuality: emptyQuality };
      }

      if (deliveredEventIds.has(eventId)) {
        return { eventId, eventName, outcome: 'deduplicated', attempts: 0, matchQuality: emptyQuality };
      }

      const { payload, matchQuality } = buildMetaCapiPayload(input, {
        trustedProxies: config.trustedProxies,
        testEventCode: config.testEventCode,
      });

      const endpoint = `https://graph.facebook.com/${encodeURIComponent(apiVersion)}/${encodeURIComponent(config.datasetId.trim())}/events`;

      let lastStatus: number | undefined;
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        let retryDelayMs = Math.min(baseBackoffMs * 2 ** (attempt - 1), 4000);
        try {
          const response = await fetchFn(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${config.accessToken.trim()}`,
            },
            body: JSON.stringify(payload),
          });
          lastStatus = response.status;
          if (response.ok) {
            deliveredEventIds.add(eventId);
            return {
              eventId,
              eventName,
              outcome: 'delivered',
              attempts: attempt,
              httpStatus: response.status,
              matchQuality,
            };
          }
          // Retry only on transient rate-limit (429) or 5xx responses.
          if (response.status !== 429 && response.status < 500) {
            return {
              eventId,
              eventName,
              outcome: 'failed',
              attempts: attempt,
              httpStatus: response.status,
              matchQuality,
            };
          }
          const retryAfterSeconds = Number.parseInt(response.headers.get('Retry-After') ?? '', 10);
          if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0) {
            retryDelayMs = Math.min(retryAfterSeconds * 1000, 10_000);
          }
        } catch {
          // Network failure — retry up to bounded maxAttempts.
        }
        if (attempt < maxAttempts && retryDelayMs > 0) {
          await sleepFn(retryDelayMs);
        }
      }

      return {
        eventId,
        eventName,
        outcome: 'failed',
        attempts: maxAttempts,
        ...(lastStatus !== undefined ? { httpStatus: lastStatus } : {}),
        matchQuality,
      };
    },
    hasDelivered(eventId: string): boolean {
      return deliveredEventIds.has(eventId);
    },
  };
}
