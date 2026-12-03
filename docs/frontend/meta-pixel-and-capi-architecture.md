# Meta Pixel & Conversions API Architecture

Architecture, consent enforcement, deduplication contract, and operations
runbook for issue **#1223** (Epic **#1212**).

## 1. Architecture Decision: Direct Server-to-Meta CAPI

GameGuild uses **direct server-to-Meta Graph API delivery**
(`apps/web/src/lib/analytics/meta-capi.ts`) paired with the consent-gated
browser loader (`apps/web/src/components/app/meta-pixel.tsx`) rather than
deploying a separate server-side GTM (sGTM) cluster:

- Zero additional container infrastructure to host, scale, or patch.
- Conversions derive directly from authoritative backend state (#1222) and
  trusted server-side consent records (#1206, #1219).
- No unrestricted public event-forwarding endpoint is exposed; `META_CAPI_ACCESS_TOKEN`
  remains strictly server-side.
- Both browser Pixel and server CAPI remain **disabled by default** until
  explicitly activated via environment variables.

## 2. Environment Configuration & Kill Switch

| Variable | Scope | Default | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_META_PIXEL_ID` | Client (public) | unset | Enables `MetaPixel` component when marketing consent is granted. Unset = zero footprint. |
| `META_CAPI_ENABLED` | Server only | `false` | Master kill switch for CAPI dispatch (`enabled: process.env.META_CAPI_ENABLED === 'true'`). |
| `META_CAPI_DATASET_ID` | Server only | unset | GameGuild-owned Meta Dataset ID (separate datasets for staging vs production). |
| `META_CAPI_ACCESS_TOKEN` | Server only | unset | System User token; never logged or serialized into diagnostics. |
| `META_CAPI_TEST_EVENT_CODE` | Staging/Test | unset | Routes staging events to Meta Events Manager Test Events tab. |
| `META_CAPI_TRUSTED_PROXIES` | Server only | empty | Comma-separated trusted reverse-proxy IPs for `deriveTrustedClientIp`. |

## 3. Event Deduplication Contract

Browser Pixel (`trackMetaPixelEvent`) and server CAPI (`createMetaCapiDispatcher`)
share the exact `(event_name, event_id)` tuple:

| Milestone (#1222) | Meta `event_name` | Shared `event_id` (`buildConversionEventId`) |
|---|---|---|
| `registration` | `CompleteRegistration` | `conv:registration:{userId}` |
| `application_submitted` | `SubmitApplication` | `conv:application_submitted:{applicationId}` |
| `course_enrollment` | `StartTrial` | `conv:course_enrollment:{enrollmentId}` |
| `purchase` | `Purchase` | `conv:purchase:{orderId}` |
| `subscription_started` | `Subscribe` | `conv:subscription_started:{subscriptionId}` |
| `subscription_renewed` | `Subscribe` | `conv:subscription_renewed:{subscriptionId}:cycle_{n}` |

- Application-side idempotency (`deliveredEventIds`) ensures retried backend
  webhooks never inflate CAPI counts.
- Meta deduplicates paired browser + server events sharing the same `event_name`
  and `event_id` within Meta's deduplication window.

## 4. Data Minimization, Hashing & Consent

- **Browser:** `MetaPixel` never injects `fbevents.js` while `marketing` consent
  is denied or absent; revocation calls `fbq('consent', 'revoke')`, removes
  `#gg-meta-pixel-loader`, and `clearTrackingIdentifiers()` removes `_fbp` and
  `_fbc` cookies.
- **Server:** `dispatch` refuses any event where `marketingConsentGranted !== true`
  or `status` is not `completed`/`recurring`.
- **Normalization + SHA-256:** `em` (trimmed lowercase email), `ph` (digits-only
  7–15 digits), `external_id` (trimmed lowercase ID). Raw values never leave the
  server.
- **Identifiers:** `_fbp`/`_fbc` are validated against `fb.<ver>.<ts>.<id>` and
  never fabricated; client IP is extracted only through `trustedProxies`.

## 5. Validation, Diagnostics & Rollback

- **Diagnostics:** `MetaCapiDiagnostics` records `outcome` (`delivered`,
  `deduplicated`, `disabled`, `consent_denied`, `non_completed`, `invalid`,
  `failed`), retry `attempts`, `httpStatus`, and boolean `matchQuality` flags
  without logging PII or tokens.
- **Pre-production validation:** configure staging `META_CAPI_TEST_EVENT_CODE`,
  verify browser-only, server-only, and paired events in Meta Test Events, confirm
  paired deduplication and consent revocation suppression, and reconcile controlled
  orders against backend records.
- **Instant rollback:** set `META_CAPI_ENABLED=false` (server) and unset
  `NEXT_PUBLIC_META_PIXEL_ID` (web) to disable all Meta collection immediately.
