# Google Ads Conversion Mapping & Duplicate-Count Prevention

Measurement configuration contract and operational runbook for issue **#1224**
(Epic **#1212**). Implemented in `apps/web/src/lib/analytics/google-ads.ts`.
*Scope note: this document covers measurement configuration and validation only;
campaign launch, spending, and bidding changes remain separate decisions.*

## 1. Single-Owner Delivery Policy (No Double-Counting)

Every business outcome has **exactly one** Google Ads delivery owner — either
**GA4 Import** (`ga4_import`) OR **Native Google Ads tag** (`native_gtag`),
never both. `validateGoogleAdsMappings` fails fast at startup if the same
milestone is registered twice or carries a native `sendTo` target alongside
`ga4_import`.

| Outcome (`ConversionMilestone`) | Default Owner | Classification | Counting Rule | Value / Currency | Transaction ID |
|---|---|---|---|---|---|
| `registration` (`sign_up`) | `ga4_import` | Secondary | `one` | Optional | `{userId}` |
| `application_submitted` (`generate_lead`) | `ga4_import` | Primary | `one` | Optional | `{applicationId}` |
| `course_enrollment` | `ga4_import` | Secondary | `one` | Optional | `{enrollmentId}` |
| `purchase` | `ga4_import` | Primary | `every` | Required (authoritative order total + ISO-4217) | `{orderId}` |
| `subscription_started` | `ga4_import` | Primary | `every` | Required (authoritative initial charge + ISO-4217) | `{subscriptionId}` |
| `subscription_renewed` | `ga4_import` | Secondary | `every` | Required (authoritative cycle charge + ISO-4217) | `{subscriptionId}:cycle_{n}` |

### Structural exclusions

- Engagement and RUM telemetry (`web_vitals`, `page_load_timing`, `page_view`)
  are **never** mapped as Google Ads conversion actions.
- Non-completed lifecycle states (`initiated`, `pending`, `failed`, `refunded`)
  are rejected before dispatch.

## 2. Primary vs Secondary Actions & Custom Goals

- **Primary** actions (`purchase`, `subscription_started`, `application_submitted`)
  are eligible for bidding optimization and appear in the Google Ads *Conversions*
  column once validated.
- **Secondary** actions (`registration`, `course_enrollment`,
  `subscription_renewed`) are observation-only (*All conversions*) so mid-funnel
  or renewal events do not distort acquisition bidding.
- Before activating any campaign, audit **Custom Goals** in Google Ads
  (Goals → Conversions → Custom goals) to confirm no secondary action or legacy
  imported action was inadvertently included in an active bidding goal.

## 3. Consent Policy

- Native Google Ads dispatch (`createGoogleAdsDispatcher`) requires granted
  `marketing` consent (`ad_storage`, `ad_user_data`, `ad_personalization` via
  Consent Mode v2 in `apps/web/src/lib/consent/state.ts`).
- When `marketing` consent is denied or absent, native `gtag('event', 'conversion', ...)`
  never fires and `NEXT_PUBLIC_GOOGLE_ADS_ID` stays unset in dev/staging unless
  explicitly pointed at a test account.

## 4. Enhanced Conversions — Separate Explicit Decision

- **Current state:** **DISABLED** (`enhancedConversionsEnabled: false` across
  every default mapping).
- **Activation prerequisites:** requires explicit owner sign-off, privacy-policy
  update covering hashed first-party email/phone matching, documented retention
  and access controls, and marketing consent verification before flipping any
  action's `enhancedConversionsEnabled` flag.

## 5. Validation, Reporting Latency & Rollback

- **Validation:** verify via Google Tag Assistant that (a) a controlled native
  or GA4-imported conversion lands in the intended action with matching
  `value`, `currency`, and `transaction_id`, (b) page reloads and repeated
  callbacks are deduplicated (`duplicate_transaction`), and (c) denied consent
  emits zero marketing conversion hits.
- **Reporting latency:** expect **3–24 hours** for native Google Ads conversion
  diagnostics and **24–48 hours** for GA4-imported conversions and modeled
  conversions to settle in Google Ads reporting.
- **Rollback:** unset `NEXT_PUBLIC_GOOGLE_ADS_ID` to stop native conversion
  emission immediately, or pause/demote the imported conversion action to
  *Secondary* inside Google Ads Goals.
