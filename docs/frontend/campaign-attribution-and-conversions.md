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

## 5. Wiring — what the app actually calls today

Browser-side wiring for the modules above (no tag is enabled by this wiring
alone: GA4/GTM/Meta/Ads still activate only through their environment variables,
and nothing fires without consent).

### Attribution capture

- `apps/web/src/components/app/attribution-capture.tsx` is mounted once in the
  root layout (`apps/web/src/app/layout.tsx`, next to `AnalyticsConsent`). On
  mount, on every pathname change, and on every consent change it runs
  `runAttributionCapture` (`apps/web/src/lib/analytics/attribution-capture.ts`):
  `resolveAttribution({ url, referrer, currentHost, consent: readConsent(),
  existing: readStoredAttribution() })`, persisted through `persistAttribution`
  only when the resolved snapshot differs from what is stored. Without granted
  analytics consent it does nothing; auth/callback, locale, and internal hops
  (`isProtectedInternalTransition`) are skipped entirely. The pure decision
  lives in `decideAttributionCapture` and is unit-tested.

### Verified conversion entry point

`apps/web/src/lib/analytics/track-conversion.ts` (`createConversionTracker` /
`trackVerifiedConversion`) is the single browser entry point. Per call it
re-reads consent, builds the verified input from `readStoredAttribution()`,
deduplicates through the shared `createConversionLedger`, and on acceptance:

- pushes to `window.dataLayer` via `createDataLayerEmitter` (sanitized,
  `event_version`-stamped, stale-parameter-safe, #1221);
- pairs the Meta Pixel browser event with the identical
  `(event_name, event_id)` tuple, only under `marketing` consent (#1223);
- dispatches through `createGoogleAdsDispatcher` bound to
  `NEXT_PUBLIC_GOOGLE_ADS_ID` — a no-op while unset, with every default mapping
  `ga4_import` (#1224).

`initiated` / `pending` statuses record nothing; the tracker never throws into
product flows.

### Call sites (one call, after confirmed success only)

| Point | Milestone | Authoritative id source | File |
|---|---|---|---|
| Free course self-enrollment confirmed | `course_enrollment` | `enrollmentId` surfaced by `enrollInFreeCourse` (self-enroll response) | `apps/web/src/components/courses/course/course-self-enroll-button.tsx` |
| Marketplace Stripe order captured + completed | `purchase` | `orderId` prop; `total`/`currency` surfaced by `reconcileMarketplaceStripeOrderAction` | `apps/web/src/components/marketplace/stripe-payment-element.tsx` |
| Launch Pad project application submitted | `application_submitted` | `LaunchPadApplication.id` returned by `submitLaunchPadApplication` | `apps/web/src/components/launch-pad/launch-pad-application-form.tsx` |
| Content-creator application (course proposal) submitted | `application_submitted` | created proposal `id` surfaced by `submitContentCreatorApplicationAction` | `apps/web/src/components/content-creators/content-creator-application-wizard.tsx` |

### Deliberately NOT wired

- **Server-side Meta CAPI dispatch** (`meta-capi.ts`): requires `META_CAPI_*`
  env, owner sign-off, and a privacy-policy update. The browser Pixel pairing is
  itself inert until `NEXT_PUBLIC_META_PIXEL_ID` is set.
- **Native Google Ads dispatch**: `NEXT_PUBLIC_GOOGLE_ADS_ID` stays unset; every
  default mapping remains `ga4_import` (single-owner invariant untouched).
- **Sign-up / registration** (`registration` milestone): the browser has no
  authoritative user id at registration time; needs the server-authoritative
  path.
- **Subscription conversions from the checkout screens**: checkout only receives
  an `initiated` subscription, which the lifecycle rules never count; confirmed
  activation must come from server state.
- **Economy (virtual-currency) marketplace checkout** (`checkoutMarketplaceEconomyAction`):
  settles in `Hard`/`Soft`/`FixedMix` with no ISO-4217 amount in hand, so the
  `purchase` monetary contract cannot be satisfied from the browser.
- **Paid course checkout** (`completeCourseCheckout`): the response carries an
  entitlement id and amount, not an authoritative `orderId`, so the
  `conv:purchase:{orderId}` identity cannot be built in the browser.
- **Mentorship profile upsert** (`upsertMentorProfileAction`): a profile *edit*
  surface (fires on every save), not an application confirmation — emitting
  there would re-emit `generate_lead` after routine edits.
