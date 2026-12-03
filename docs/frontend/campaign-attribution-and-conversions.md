# Campaign Attribution & Verified Conversion Lifecycle

Policy and implementation reference for issue **#1222** (Epic **#1212**).
Implemented in `apps/web/src/lib/analytics/attribution.ts` and
`apps/web/src/lib/analytics/conversions.ts`, paired with the versioned event
contract in `apps/web/src/lib/analytics/events.ts` and consent enforcement in
`apps/web/src/lib/consent/store.ts`.

## 1. Attribution Policy

| Property | Rule |
|---|---|
| First-touch storage | `localStorage` key `gg:attribution:first`; retained up to **90 days** (`FIRST_TOUCH_RETENTION_MS`). Immutable while unexpired. |
| Session storage | `sessionStorage` key `gg:attribution:session`; retained up to **30 minutes** (`SESSION_ATTRIBUTION_TTL_MS`). Refreshed only by external arrivals carrying genuine campaign params or an external referrer. |
| Supported UTM params | `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `utm_id` (trimmed, lowercased, <=100 chars). |
| Supported click IDs | `gclid`, `gbraid`, `wbraid`, `fbclid`, `msclkid` (trimmed, case preserved, <=100 chars). |
| Consent requirement | Requires granted `analytics` consent (#1206). When denied or absent, nothing is persisted and no identifier is ever fabricated. Consent revocation purges both `gg:attribution:first` and `gg:attribution:session` in `clearTrackingIdentifiers()`. |
| PII & token exclusion | `sanitizeAnalyticsUrl` and `extractCampaignParameters` reject email/JWT values and strip sensitive query keys (`token`, `code`, `email`, `password`, `state`, `nonce`, `redirectTo`, `session`, `sig`, etc.). |

### Naming conventions

- Use lowercase `snake_case` for `utm_source`, `utm_medium`, and `utm_campaign`
  (for example `utm_source=youtube&utm_medium=video&utm_campaign=launch_2026`).
- Never place UTM parameters on internal navigation links, promo banners inside
  `gameguild.gg`, or locale toggles.

## 2. Redirect & Cross-Domain Inventory

Audited routes across `apps/web/src/app`:

| Flow | Routes / Redirects | Cross-domain link decoration needed? | Attribution guard |
|---|---|---|---|
| Locale switching | `/en-US/...` <-> `/pt-BR/...` (`next-intl` middleware) | No (same host `gameguild.gg`) | Same-host referrer treated as internal (`isProtectedInternalTransition`) — preserves existing touch. |
| Legacy redirects | `/verify-email` -> `/verify`, `/email-code` -> `/magic-link`, `/programs` -> `/courses` | No (same host) | Protected internal transition; sensitive tokens stripped by `sanitizeAnalyticsUrl`. |
| Auth & OAuth callbacks | `/sign-in`, `/sign-up`, `/verify`, `/magic-link`, `/auth/*`, `/api/auth/*` (Google/Discord/SAML) | No (third-party IdP returns to `gameguild.gg`) | Path pattern `AUTH_OR_CALLBACK_PATH_PATTERN` prevents IdP referrers (`accounts.google.com`, `discord.com`) from overwriting acquisition context. |
| Checkout & Stripe | Embedded Stripe Elements on `/marketplace`, `/workspace/economy/subscriptions/plans`, `/marketplace/[productId]` | No (in-page PaymentElement / SetupElement; no cross-domain handoff) | Attribution stays intact on `gameguild.gg`. |

## 3. Verified Conversion Milestones & Lifecycle

Conversions are derived exclusively from confirmed authoritative backend state
(`createConversionLedger` in `conversions.ts`):

| Milestone | Event name | Authoritative source | `event_id` format | `transaction_id` format | Monetary fields required |
|---|---|---|---|---|---|
| `registration` | `sign_up` | Confirmed user creation | `conv:registration:{userId}` | `{userId}` | No |
| `application_submitted` | `generate_lead` | Confirmed Testing Lab / Creator / Mentor application | `conv:application_submitted:{applicationId}` | `{applicationId}` | No |
| `course_enrollment` | `course_enrollment` | Confirmed enrollment record | `conv:course_enrollment:{enrollmentId}` | `{enrollmentId}` | No |
| `purchase` | `purchase` | Confirmed order payment capture / settlement | `conv:purchase:{orderId}` | `{orderId}` | Yes (`value >= 0`, ISO-4217 `currency`) |
| `subscription_started` | `subscription_started` | Confirmed subscription activation or card-backed trial | `conv:subscription_started:{subscriptionId}` | `{subscriptionId}` | Yes |
| `subscription_renewed` | `subscription_renewed` | Confirmed recurring billing cycle payment | `conv:subscription_renewed:{subscriptionId}:cycle_{n}` | `{subscriptionId}:cycle_{n}` | Yes + integer `billingCycleNumber >= 1` |

### Lifecycle state rules

- **Counted as conversions:** `completed`, `recurring`.
- **Never counted as conversions:** `initiated`, `pending`, `failed`, `refunded`.
- **Idempotency across retries:** repeated webhooks/callbacks for the same
  `authoritativeId` (and `billingCycleNumber` for renewals) yield the identical
  `event_id` and are rejected as `duplicate` by `createConversionLedger`.
- **Distinct recurring charges:** billing cycle `1`, `2`, `3` of the same
  subscription produce distinct `event_id` and `transaction_id` values so
  legitimate renewals are counted once per cycle without collapsing into cycle 1.

## 4. Operational vs Consented Analytics Totals

Operational database totals (Orders, Subscriptions, Users) are **not expected
to match** GA4 / Firebase / ad-platform totals one-to-one:

1. **Consent refusal & Do Not Track:** users who decline analytics/marketing
   consent or enable DNT are excluded from measurement by design (#1206).
2. **Refunds & chargebacks:** operational net revenue deducts post-settlement
   refunds; initial conversion events reflect confirmed captures unless
   separately reconciled via server adjustment.
3. **Browser ad-blockers & reporting latency:** client-side delivery can be
   blocked or delayed up to 24–48h in reporting views.
4. **Absence of attribution:** direct/organic/post-revocation conversions omit
   `utm_*` fields cleanly rather than fabricating synthetic values.
