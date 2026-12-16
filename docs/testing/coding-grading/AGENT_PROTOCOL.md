# Coding grading validation protocol

Use the [executable catalog](../../../apps/web/scripts/coding-validation-catalog.mts)
and [capability status](./capability-status.md) before changing a validation
case. The catalog owns stable IDs, scope, personas, expected UI/API/grading/
release/audit behavior, forbidden data and failure ownership. CS-REF IDs are
requirements, not another executable status list.

## Delivery scope

CS-ADR-103 / D-04-20 and the
[scope map](../../plans/coding-assessment-and-code-studio/GRADING-VALIDATION-SCOPE.md)
keep essential coding, basic gradebook, human/CI and a basic Quiz regression in
03/04. The [joint Code + Quiz program](../../plans/grading-cross-adapter-validation/README.md)
owns the broader groups/review-race/regrade/override/weights matrix. Preserve all
existing complete official/practice oracles and evidence below as regressions;
their historical extensions are not instructions to start another shared matrix
slice before closing coding. Scope transfer never promotes a capability.

E2E-01's [scope reconciliation](./delivery-scope-evidence.md) implements typed
delivery selection/reporting: 59 cases, 56 technical core, 50 coding-completion,
six shared-grading and three later/limitation cases. All initial 57 IDs/oracles
remain intact. Explicit delivery selection rejects omitted required IDs;
candidate summaries retain unobserved/transferred work as pending and preserve
failed source oracles. The two bounded BASIC-GRADEBOOK cases bind only to
CS-ADR-109's complete 23-case/20-observation official oracle. Binding is source
eligibility, not qualification; failed sources pass zero cases. Actual API/
browser evidence and human review stay required. Full weighted/regrade cases
retain their original contracts. Follow G-QUIZ-CORE in the
[completion gates](../../plans/coding-assessment-and-code-studio/03-coding-surface/QUALITY-GATES.md)
before final integration acceptance. Known coding failures remain with 03/04.

## Scope and boundaries

Record the source commit, worktree, selected IDs/families, local origins and
exact source/artifact hashes. Use only the existing tools and owned synthetic
scenarios. SystemAdmin prepares the web lab; instructor and learner behavior
uses separate real Member sessions. Never replace authorization with props,
browser storage or direct database operations.

Interactive practice executes in the client. The existing trusted official
executor produces technical evidence for backend grading. This validation
program changes neither boundary and introduces no scenario lifecycle CLI.

## Start with contracts

The current root browser test recipes are registered under CS-ADR-122 /
D-04-39; [their ledger](./profile-entry-evidence.md) separates local contract
proof from actual execution. Smoke executes complete practice/official sources
(36 cases), while full selects all 49 automatic completion obligations across
six sources. Human acceptance remains explicitly not observed and whole-plan
certification false. Neither is a scenario lifecycle CLI; humans keep using
the protected web lab. All original source oracles and required failures remain.

Latest core qualification at clean `dce18d8eee`: 739 contracts and actual smoke
pass all 36 cases before the authorized develop merge. Its original receipts
and operator compiler shutdown remain in the profile ledger. Subsequent
[integration `d6ab1cb08e`](./develop-integration-evidence.md) qualifies affected
client/web/security/build/Quiz regressions, not another whole Coding smoke/full.
The separate five-obligation isolated proof retains older `54300ae566` and its
distinct layers. Required authoring/C3 remains failed; no current full pass is
claimed. The user explicitly confirmed human acceptance is incomplete. The
ledgers retain host diagnostics, exact receipts and unchanged canonical status.
Do not replay reports as new execution, repeat passing heavy gates for
prose-only changes, or combine these source identities into current
full/human/CI acceptance.

```bash
pnpm coding:validation:smoke
pnpm coding:validation:full
```

Run the existing cross-language contract checks through the root entry:

```bash
pnpm coding:validation:contracts
```

CS-ADR-113 / D-04-30's [ledger](./contract-entry-evidence.md) records exact
scope, actual qualification and eleven unmapped obligations at its baseline. The
entry is serial, stops at the first nonzero exit and bounds the backend worker.
It starts no web/API stack or scenario lifecycle and cannot certify HTTP,
runtime, human or canonical acceptance. The narrower catalog recipes below
remain available for selection/evidence changes.

CS-ADR-114 / D-04-31 integrates the existing six-case real-runtime authoring
proof under its own source kind. See the [ledger](./runtime-source-evidence.md).
Initially only `CG-AUTHOR-VALIDATE-001` binds to its complete both-family oracle.
CS-ADR-115 / D-04-32 adds `CG-AUTHOR-RESET-001` through its
[transaction ledger](./authoring-transactions-evidence.md): all six actual
fresh-check/cancel/confirm rows become mandatory, with three additional draft-
owner hashes. The test fixture observes the actual `onChange` port; it does
not replace that port with a mock or establish real API persistence. Both
catalog obligations require the complete strengthened source oracle.
Candidate `executionLayer: isolated-runtime` and runtime-specific evidence
labels never imply host/API/persistence, official grading or human acceptance.
Configured host URLs are context only; the actual local runtime origin is
recorded separately. Runtime-only selection must not start/contact the shared
host stack. Preserve all three host source oracles, the failed C3 source and
the remaining unmapped completion obligations. At that historical checkpoint
browser smoke/full were unregistered; use the current profile entry above.
Old reports keep their original source and status.

CS-ADR-116 / D-04-33 integrates only `CG-CONTRACT-PARITY-001` through the
complete original 72-test TS publication/response corpus and 282-test backend
CodeAdapter project. See the [parity ledger](./parity-source-evidence.md).
Vitest JSON/VSTest TRX must retain every test and unique test identity, all
required shared rows, exact counts, zero failures/skips and source/fixture/
assembly hashes. xUnit display labels may truncate identically; keep distinct
real `testId` values rather than dropping rows or fabricating IDs. Preserve
the first failed reader source/zero-pass candidate and the independent REDs.
The actual controller/owned transport starts no API/web/Docker and contacts no
configured host for this source. `executionLayer: contract` and contract-oracle
labels cannot certify HTTP/UI, runtime, academic, human or canonical status;
no runtime artifact digest is claimed.

CS-ADR-117 / D-04-34 adds `CG-CONTRACT-IDENTITY-001` through that same complete
source, with [actual backend SubmitAsync tests](./identity-source-evidence.md).
Require both canonical positives and all 32 independent both-family negatives:
explicit owning errors, zero executor/finalization calls, no tracked or stored
grades/result evidence, exact round presence per rejection stage and fresh
store readback. Keep valid immutable hashes; corrupt bytes cannot substitute
for semantic identity rejection. Preserve every original row and require all
34 new names, reconciling the complete backend total from 282 to 316. Old
reports keep their historical scope and fail the strengthened current oracle.
This is service integration with recorded external ports, not HTTP/auth or real
compiler execution. Private/access/consumer cases remain separately unmapped.
At that baseline eligibility is 43 cases and seven unmapped
completion obligations, including the human walkthrough. No new human CLI or
scenario lifecycle is introduced; original host/runtime oracles are unchanged.

CS-ADR-118 / D-04-35 adds `CG-PROJECTION-PRIVATE-001` through the complete
actual official host, not the parity source or row labels. Require both
families at delivery/after-practice/withheld/released/fresh-session, private-
owner positive canaries, full-definition learner HTTP 403, actual public
definition/runtime HTTP 200, frozen identity, exact public source tabs,
document/completed-response/log/storage inspection and unchanged academic
snapshots. Delivery persists an empty edit delta, practice one public edit,
and new read-only contexts no draft; never insert a fabricated draft.

Keep the original HTTP-only observer and its five tests unchanged. A separate
single-owner learner observer composes console/document/storage checks, live
pending reads and owned cleanup, with the same bounded drain. Reuse the flow's
verified API pair; a separate HTTP observer must not instrument console or
create new logins that evict retained credentials. An unreadable event fails.
Run both observer suites, original core/mapper/catalog controls, strict types,
exact unsuppressed lint and the existing root Coding/Quiz/security selections.

The [privacy ledger](./private-projection-evidence.md) records strict/independent
REDs, all failed sources and the qualified complete 24-case official/eight-case
practice run, with eight academic flows, twenty gradebook stages and ten
privacy rows. At that baseline eligibility is 44 cases/six unmapped completion obligations
(five automated/one human). Four aborted server headers/eight uncaught labels
remain unclassified; a functional source pass is not error-free host/C3,
human or final CI acceptance. No canonical status is promoted automatically.

CS-ADR-119 / D-04-36 adds only `CG-ACCESS-TENANT-001` through the complete
official source; see the [tenant-source ledger](./tenant-access-source-evidence.md).
Retain every previous case and all original tenant identity/API/UI/aggregate/
release/archive observations. Both families before/after actual release must
also deny valid draft read/edit/publish requests with HTTP 403, redacted bodies
and unchanged real owner draft/full definition plus authorized academic state.
Require every distinct operation/moment, strict sanitized parsing and the real
authoring controller, capability gate and persistence owner hashes. Oracle,
mapper, binding and provenance REDs precede behavior; no 401/404, malformed
body, row label or incomplete old report can certify access.

The ledger records all nine stable gates and complete actual 25-case official/
eight-case practice qualification, eight academic flows, twenty gradebook/ten
privacy stages and twelve new authoring denials, with exact source/candidate/
capture/cleanup audits. Eligibility is 45 cases; five completion obligations
remain unmapped (four automated/one human). Preserve three aborted host headers,
six uncaught labels and two allowlisted request-error events as unclassified,
not clean-host/C3 approval. Original findings and human/build/CI/root-profile
acceptance remain separate; canonical status does not change.

CS-ADR-108 / D-04-25 adds one owned 10000-unit (100%) grade group to the
existing Code lab's unanswered learner-ready fixture, with exact placements
for its selected families. Record its ID in the current strict manifest;
never migrate or discard older ownership implicitly. Live Verify is read-only.
Reset refuses foreign/ambiguous groups or live assessment/content mismatches,
requires a real content ID to own an active assessment and resumes an absent
pair only after both are missing from active reads. The fake must match the
existing APIs: content deletion also hides its linked assessment; group
deletion clears placements. Retain failed delete/receipt attempts and verify
group absence before deleting the course. No second seeder/CLI or direct DB
write. Preparation alone cannot pass the two BASIC-GRADEBOOK IDs. See the
[fixture ledger](./basic-gradebook-fixture-evidence.md) and keep their actual
score/release/total proof separate, with all original host oracles unchanged.

```bash
pnpm --filter @game-guild/web typecheck:coding:validation
pnpm --filter @game-guild/web test:coding:validation:catalog
```

These checks qualify the catalog, source-oracle mapping, legacy assertion
inventory, strict selection and candidate privacy. They do not run a compiler,
start the API, prepare a course or establish new runtime acceptance.

Before changing the official driver, also run its pure oracle and owned fault
control units. These units must work without a private root `.env`:

```bash
node --test --test-concurrency=1 apps/web/scripts/coding-response-privacy.test.mjs apps/web/scripts/coding-private-browser-observation.test.mjs apps/web/scripts/coding-cycle-core-contracts.test.mjs apps/web/scripts/coding-cycle-worker-control.test.mjs apps/web/scripts/coding-cycle-cancellation-control.test.mjs apps/web/scripts/coding-cycle-editor-support.test.mjs apps/web/scripts/coding-route-observation.test.mjs apps/web/scripts/coding-result-recovery-contracts.test.mjs
```

03-B2 feedback changes also require their strict observations and actual
stylesheet/browser control:

```bash
node --test --test-concurrency=1 apps/web/scripts/coding-feedback-contracts.test.mjs apps/web/scripts/coding-feedback-contrast.test.mjs apps/web/scripts/coding-learner-browser-contracts.test.mjs
```

The stylesheet control uses installed Chrome without API/scenario setup,
including the package's standalone dark fallback. It qualifies colors, not
learner/authentication/academic behavior. The full
practice host independently requires passed/failed/stale text contrast in
both themes for both families; the official host requires truthful unchanged
starter/changed-response notes and actual read-only frozen source. All prior
case/flow oracles remain mandatory. Missing feedback observations cannot
certify a current candidate. Original reports retain their own oracle hashes.
An unavailable-editor component test is not a real failed-module transport
proof; retain that qualification separately from healthy-editor captures.

CS-ADR-105's [recovery proof](./editor-loading-evidence.md) uses the installed
local Monaco module and public manifest with real delayed/HTTP-503 controls,
retaining exact read-only files, owned reload recovery and every original
workbench execution/plateau assertion. Only actual mounting reports ready;
existing file controllers/results are independent of visual editor loading.
Select program input through Results before the first execution, not a priming
run. Preserve each failed attempt and exact source/artifact hashes. The isolated
proof does not qualify authenticated released-result reading under failure,
the historical initial-readiness cause, C3, gradebook, human or CI acceptance.
The official exact-source path pastes through the actual accessible Monaco
textbox: a synthetic event on an inactive textarea is ignored, and multiline
keyboard insertion can autoindent bytes. Keep both exact-code/wire comparisons
unchanged. Route assertions must reject the awaited action through the scoped
guard, not escape as an unhandled Node rejection that skips owned cleanup.

CS-ADR-106's [released-result ledger](./released-result-recovery-evidence.md)
extends the complete official oracle with both families under an actual local
Monaco-module and public-manifest connection failure. Require fresh verified
Member sessions, unchanged read-only frozen source and canonical snapshots,
visible released score/feedback, disabled Submit, zero academic writes and no
fabricated local result. Remove only the owned fault and require normal reload/
editor/result recovery. Preserve every previous 21/eight-case observation and
exact source/candidate/capture/cleanup audits. Record network aborts truthfully,
never as HTTP 503, and retain unrelated HTTP/browser failures as errors.

The current required-message contrast extension observes every family/fault in
both supported host themes, for eight unique rows. Select the normal theme
menu before measuring the isolated fault; assert persisted theme on navigation
and recovery. Require finite actual message contrast in [4.5, 21] alongside
every previous recovery guarantee. Candidate projection retains only known
theme/measurement fields and rejects absent/unreadable observations. The real
Chrome stylesheet control reads the product's current workbench CSS; it cannot
substitute for authenticated host measurement. Preserve the independent RED
and actual failed-host receipts in the
[contrast ledger](./editor-failure-contrast-evidence.md). No canonical promotion
or relaxed execution/error/source oracle follows from a color repair.
Each recovery attempt uses the existing verified same-Member API renewal and
independent browser sign-in; renew its outer final count read after the added
contexts. Existing session limits may evict retained APIs. A recorded 401 and
the independent unexpired-retained-401/fresh-200 probe remain failures/diagnostic
evidence, never authorization acceptance or an excuse to alter auth policy.

03-B3 adds independent navigation/access contracts before changing its drivers:

```bash
node --test --test-concurrency=1 apps/web/scripts/coding-navigation-contracts.test.mjs apps/web/scripts/coding-navigation-browser-support.test.mjs
```

Current solving observations require both families reached through My courses,
course navigation and Activities in canonical English and explicit Portuguese,
with keyboard link activation and a real return/reopen path. Actual viewport
hit tests and mobile-modal focus checks supplement, not replace, screenshots.
The isolated Chrome route fixture proves harness synchronization and persisted
locale selection, not product access or grading. Reuse the real course-route
helper and exact next-intl locale variants; wait for the streamed redirect and
select English explicitly after Portuguese rather than altering identity or
product cookie policy. Keep the early list-navigation preflight.
The official extension requires normal assessment-list/submission-list/Grade/
Back links in both locales, supported theme menu actions followed by reload,
and readable enabled score/feedback controls. Same-tenant negative observations
require every declared operation for the lab outsider and another active
learner to return actual HTTP 403, without disclosure or authorized snapshot
changes. A 400 binding error, 404 missing resource or 500 is not authorization
acceptance. Retain all 21 official/eight practice cases and B2 observations.
This bounded subset does not promote the broader access catalog cases:
inactive-enrollment, other-tenant and remaining UI negative obligations still need
their named proofs. The canonical status remains human-controlled.

Reviewer selection additionally requires four family/locale observations:
the closed picker identifies the authorized queue learner, keyboard selection
switches frozen source and score together, reload retains the selected
submission and returning restores the original learner. Assert both runtime
snapshots and the queue remain unchanged. Keep deep-link `submission` and
positional `nav` consistent; retain the server's existing identity priority.
Use only the exact installed English locale variants for the same assessment,
and explicit Portuguese, without resetting browser identity. Candidate
projection must discard raw learner labels, IDs, files and arbitrary metadata.
A component pass cannot replace actual selection/reload proof.

Reviewer viewport evidence additionally requires both families/locales at
390x844, retaining the preceding wide selection/reload proof. Observe bounded
and hit-testable header/form/command controls, reachable frozen source and idle
output, actual keyboard switch/reload/return, restored wide context and unchanged
academic snapshots/queue. Do not require complete code-line rectangles to fit:
Monaco may legitimately scroll horizontally. Keep complete source comparison,
contained editor-frame and source-token hit tests, with isolated Chrome
counterfactuals for clipped frames and covered source. Component panel stubs
do not qualify actual geometry or human UX. Require all previous cases and
the exact candidate projection, including mobile-hook/resizable provenance.
Preserve failed attempts and identify control failures by static role without
publishing user/code content. See [viewport evidence](./reviewer-viewport-evidence.md).
Reachable idle output is not actual local compiler/console qualification.
CS-ADR-095 requires eight actual reviewer observations across both families,
locales and correct/incorrect frozen responses: all three frozen cases,
truthful estimates and nonofficial label, wrong-answer diagnostics, actual
worker startup/cleanup, unchanged form/runtime/queue and zero mutating browser
requests. Standard-io additionally proves empty/configured batch input, exact
stdout, empty stderr and both console tabs. Function uses its test harness,
not a fabricated standalone main. Record actual diagnostic presentation:
none for successful work, the existing exact harness summary for wrong
functions, expected/actual stdout for wrong input/output. Reject generic or
technical failures; do not require or invent function expanded values the
SDK did not expose. Preserve the first failed observer and the limited
phase-06 diagnostic-detail finding. Switching/reload/return clears local output
without mixing the frozen source or academic identity. Strict independent
counterfactuals and candidate privacy precede driver edits; require existing
execution-owner source hashes, all prior 21/eight cases and complete actual
host/audit/cleanup gates. See [local execution evidence](./reviewer-local-execution-evidence.md).
CS-ADR-096 requires four additional stale-review observations in the same
official flows. Two independently authenticated contexts of the same Member
owner load the pending frozen review; the ordinary first UI confirmation
finalizes it. Different feedback with the same valid score from the stale
context must display an explicit conflict and retain the draft. A separate
valid authenticated request must return HTTP 409. After each rejection,
compare canonical owner/learner runtimes, queue and the independent submission;
retain one round and withheld results. Reload must restore the first final
form, and the existing explicit release/fresh learner result must still pass.
Contracts/counterfactuals precede the driver; require exact source provenance,
candidate privacy, complete prior hosts and owned cleanup. This is overlapping
sessions with ordered writes, not simultaneous requests, different staff or
group review. See [the stale-session ledger](./reviewer-stale-session-evidence.md).
Those ordered-session checks alone cannot qualify groups, simultaneous
scheduling, public failed-boot or complete 03/04 acceptance.

CS-ADR-098 adds `reviewerConcurrent` to the current complete official oracle.
Use two independent same-Member browser contexts and hold both actual review
POSTs before forwarding them unchanged. Require observed client overlap,
matching structured submission/feedback/code-score/idempotency arguments and
background actions falling through their existing interceptors. Require
distinct feedback, exactly one persisted winning form and one visible conflict
with retained draft, original frozen identity/round, independent work and
withholding. Do not force which context wins or rewrite action responses.
Then retain all four ordered stale UI/API-409/reload observations, release and
fresh learner feedback with the winner's content. Missing/duplicate/false rows
invalidate the whole current candidate. Strict contracts and actual-Chrome
scheduler/failure-cleanup controls precede driver changes; all preceding
21/eight cases, source privacy, complete host/audit/cleanup gates remain.
See [the competing-action ledger](./reviewer-concurrent-session-evidence.md).
Client overlap is not an instrumented database schedule, distinct-staff/group
review, a release/regrade race, canonical promotion or final 03/04 acceptance.

CS-ADR-099 separates stored PNG pixels from a visual inspection's impression.
For a reported blank/incomplete editor capture, preserve the original file/
report hashes, decode its actual code rectangle and compare against the
original reference before attributing a product or SDK defect. Complete DOM
text is not pixel proof; an apparent blank image in a viewing path is not proof
that its PNG lacks glyphs. The [pixel investigation](./reviewer-capture-pixel-evidence.md)
falsifies `CS-HOST-REVIEWER-DARK-PAINT` with exact original RGBA equality.
Retire only that false-positive claim, not unrelated theme/readiness or human
acceptance obligations; never manufacture a product RED/GREEN for it.

CS-ADR-100 prepares a separate `staffReviewer` Member through the protected
web lab. Only the current SystemAdmin session may prepare/revoke the exact
recorded course Review grant using existing Authorization endpoints; never
solve or review as SystemAdmin, enroll staff or grant Edit/Publish/wildcards.
Persist intent before a mutation, retain failed/lost receipts and verify live
denial before deleting owned resources. Require independent contract/cleanup
controls, strict types, unsuppressed lint, shared-lab regressions and exact
grant-owner source/built provenance in official candidates. A successful
fixture diagnostic proves only preparation/cleanup and its named API reads
or negatives; actual staff review/release, groups and the unchanged complete
official/practice oracles still require their own real host evidence.

CS-ADR-101 adds two mandatory `staffReview` rows to the complete official
oracle, using the existing compile-error attempts in both families. Require
an independent same-tenant, unenrolled Review-only Member, verified browser
identity and matching owner/staff frozen runtime and queue. Actual authoring
read/edit/publish decisions must remain HTTP 403; use valid existing request
bodies and verify unchanged authoring/other work. Confirm review and release
through that Member's ordinary UI, with one unchanged frozen round, withheld
result and fresh learner feedback matching the canonical staff/owner result.
Preserve every original case, flow, concurrency/stale and practice observation.
Missing/false/duplicate staff rows reject the entire current source candidate;
discard raw identity/code/credential metadata. Contracts/counterexamples and
strict types precede driver edits; complete real hosts, capture/source/artifact/
candidate/cleanup audit and affected unsuppressed gates end the slice. This is
not persisted audit-actor proof, revoked-session academic access, group or
distinct-actor concurrency qualification. See [the application ledger](./staff-review-application-evidence.md).

CS-ADR-102 requires actual revoked-staff observations while resources still
exist. Use only declared operations in the protected web lab, the recorded
owned Review grant and finally restoration. A preloaded staff form must deny
confirmation without losing its draft. Old/fresh Member API reads/review/release
must return 403; fresh submission-list/SpeedGrader destinations in both locales
must expose a private-data-free forbidden boundary.
Probe retained credentials completely before issuing a fresh login: existing
session eviction is not permission denial and never qualifies as a 403.
After restoration, authenticate ordinary sessions again for the next phase.
Verify unchanged academic, authoring, queue and independent work plus restored
frozen reads. Preserve all
prior full official/practice requirements. The generic lab cannot import its
adapters or accept caller-provided actor/scope/credentials. Contract controls,
exact types/lint and shared-lab regressions precede complete real-host/source/
candidate/capture/cleanup qualification; do not infer denial from deletion or
promote canonical status. See [the revocation ledger](./staff-review-revocation-evidence.md).

Same-tenant UI denials are separately mandatory: 36 family/locale/actor/route
observations cover known private definitions, submission lists, former grade
redirects and SpeedGrader for both Members, plus the outsider's activity.
The independent enrolled Member's own activity is allowed, not a negative.
Observe explicit forbidden/enrollment UI, exact destination, document/RSC
privacy, absent private controls/runtime workers and unchanged authorized
runtime snapshots/queue. Installed Next permits a streamed HTTP 200 only
with the actual forbidden boundary and noindex; 404/500, login redirects and
generic unavailable screens are not passes. Keep strict real API-403 probes,
all preceding cases/observations, candidate privacy and separate inactive/
other-tenant obligations. An isolated Chrome denial fixture validates the
observer, never product authorization. Use one fresh authenticated Member
context per denied destination: real-lab diagnostics prove previous-page
fetch/RSC bodies can disappear during hard navigation, even with earlier
response listeners. Keep both privacy collectors and fail on unreadable
bodies; do not suppress or filter them to pass. See [UI access evidence](./ui-access-evidence.md).

The shared learner-response privacy collector preserves its original scope:
successful completed HTML/RSC/JSON responses observed during the active test.
At teardown end the `requestfinished` subscription, drain every registered
body read, then close the context. Merely snapshotting promises while leaving
the subscription active races context destruction. Conversely, a request with
no response is not an inspected body: Chrome can omit terminal events when a
worker is terminated. Do not claim it was read, filter URLs or ignore a real
completed-body read failure. Real-Chrome delayed-read, terminated-worker and
unreadable-body controls must pass; markers retain both leak/error reporting.
Collector hashes are required for both official and practice candidates. This
finite test lifecycle does not repair shared instrumentation logging privacy.

The gradebook observer additionally drains completed-body reads while keeping
the subscription alive before/after controlled navigation. Refresh reloads the
exact already-observed page once. Require the live-drain, late-registered-read
and actual navigation controls alongside the three original collector controls;
never filter an unreadable body or claim an undelivered worker body was scanned.
The single thirty-second observation budget is unchanged. These isolated
fixtures cannot replace the complete actual official/practice oracles.

Privileged staff-access lab operations match the actual same-origin/path
Server Action and require HTTP 200 plus its durable UI acknowledgement within
one infrastructure budget. A streaming transport's EOF is not a commitment
oracle. Explicit UI failure/non-200 responses still reject; subsequent real
capability/snapshot checks stay mandatory. Require the independent streaming
controls in `coding-lab-browser-support.test.mjs`. This boundary neither
filters learner body-read errors nor attributes the older generic action error.

CS-ADR-097 qualifies that shared hook separately. For a request-error sink
change, run the real exported hook's console/telemetry/fallback tests,
`scripts/request-error-proof.tsconfig.json` and the actual-Chrome Web Crypto
control in `scripts/request-error-report.browser.test.mjs`, plus affected
web/Quiz contracts and unchanged complete hosts. Both current official and
practice reports/candidates must include `src/instrumentation.ts` and
`src/lib/server/request-error-report.ts` in their source hashes. Emit one
allowlisted JSON event, not incoming URL/headers or free-form error values;
keep error occurrence, known kind and safe correlation rather than suppressing
events. Audit actual emitted hook records, exact candidates and owned cleanup.
A zero-event log is not a substitute for positive controls, and a hook repair
does not audit every logger, attribute the stream failure, waive C3 or promote
canonical status. Retain the [dated evidence](./request-error-privacy-evidence.md).

Inactive enrollment has a separate strict observation: recorded learner D
starts active, pauses their canonical Learning enrollment and the authorized
course owner removes Courses membership, using only their existing APIs.
Both enrollment sources must be disabled; one paused row alone is not proof.
Retain the row/IDs, explicit denied capabilities and known own-submission IDs.
Each family requires eight actual API-403 denials and ten locale/UI denials,
with no private work, runtime workers or unauthorized academic mutation.
In finally restore both sources and verify original IDs, active capabilities,
authorized reads and original runtime/queue snapshots. Keep the existing
21-case oracle and every preceding observation. Missing/partial inactive
evidence prevents a current passing candidate; no raw new identity/body fields
may be projected. See [inactive enrollment evidence](./inactive-enrollment-evidence.md).
This does not qualify other-tenant access or promote a whole access catalog case.

Other-tenant API observations require the existing lab's recorded access tenant
and learner A's Member membership. First require actual HTTP 200 on the same
learner's own original-tenant runtime; then verify explicit-tenant login, matching
JWT and browser session, active membership identity and positive own-membership
read before each family's seven protected operations. Require actual HTTP 403,
no work/results and unchanged owner/learner/queue snapshots. A spoofed header,
401, missing resource or failed login is not a pass. Reset must verify the owned
tenant's inactive/archived state, not claim physical deletion. Incomplete rows
or archive cleanup invalidate the current whole official candidate; preserve all
preceding 21 cases/eight flows and eight practice cases. New fixture/transport
owners and their built tenant/authentication modules need provenance. This
bounded subset does not promote `CG-ACCESS-TENANT-001` or qualify its UI and
remaining read/write paths. No platform/auth policy or SDK change is authorized.

Current other-tenant evidence also requires five scoped learner reads per
family: dashboard/search/tasks keep their collection contracts; inaccessible
workspace and own-progress retain not-found responses. Inspect actual home
HTML/RSC for the original course identity and open the known content URL in a
fresh verified Member context, requiring its enrollment gate and no academic
outline. Public published-course enrollment metadata is distinct from private
progress. Do not merely remove a link. The existing contextual Learn evaluator
owns these decisions; a new tenant/auth policy is not authorized. Require
complete observations, exact projection-owner/built-module hashes, affected
domain/security/type/lint gates and both complete existing hosts. These reads do
not replace any of the fourteen protected API-403 denials or approve all tenant
UI/access. See [the causal ledger](./learner-aggregate-tenant-evidence.md).

The current tenant extension requires eight protected API-403 observations
and ten fresh locale/UI denials per family both before review and after that
same correct attempt's actual review/release. Preserve same-learner original
runtime HTTP 200, actual released result, explicit foreign Member/JWT,
positive own-membership and fresh browser session. Use valid current
round/version/response identities and compare owner/learner/queue snapshots
after every probe/view. Keep the original fourteen operations and scoped
aggregate/home/content controls, not a replacement easier fixture. Forbid
private work/results and the exact released feedback in observed document/RSC;
no private control or runtime worker may start. Normal session renewal cannot
be replaced by a larger auth cap or acceptance of HTTP 401. Current candidates
reject any missing phase, UI, definition or identity observation. Preserve all
21 official/eight practice cases, failed evidence and verified owned cleanup.
See [the release contrast ledger](./other-tenant-release-evidence.md). Broader
authoring mutations, group/concurrent review and final acceptance remain
separate; no canonical access case is automatically promoted.

Readiness is a preparation observation: workspace, lazy Monaco and the enabled
command share one existing 120-second deadline. Do not let the inner editor
check accidentally inherit a five-second default, reset the budget per check
or alter student/compiler/executor limits to accommodate a cold editor.
The isolated delayed-editor control is not actual application acceptance;
the full hosts must still render the real editor and preserve all assertions.

The existing full official core entry remains:

```bash
E2E_RUN=1 pnpm --filter @game-guild/web test:browser:coding-cycle:core
```

It prepares/resets the same protected web lab used by
[manual-core.md](./manual-core.md). Do not silently replace a retained human
scenario. Keep one heavy proof active, preserve OS headroom and leave at least
two CPU cores free where practical. Do not stop the user's stack, change
`dev:fast` or switch bundlers to facilitate a test.

The current official oracle retains the nine original cases/four correct-wrong
flows, both families' four named COMPILE/RUNTIME cases and two SUBMISSION cases,
and both WORKER/TIMEOUT cases, and now requires both official CANCEL cases.
All four technical flows must preserve capture/retry, frozen identity,
withholding, instructor-visible category and fresh-session released feedback.
The submission cases require twelve malformed/protected-edit HTTP rejections
per family, unchanged learner/instructor state and a subsequent complete valid
flow. An empty editable delta remains valid; it is not a negative fixture.
WORKER requires actual learner UI failure/retry, HTTP 409, unchanged academic
snapshots and complete same-intent recovery after restoring an owned browser
dependency directory. The isolated official entry requires free API/web ports,
installed Chrome, and no shadowing browser-directory/channel settings in `.env`.
It refuses an occupied stack rather than stopping it. No installed worker,
SDK/CDN file, `.env` or `dev:fast` code is changed to inject the fault.
TIMEOUT requires owner-issued budget labels, actual form error/HTTP 409,
unchanged academic snapshots and corrected-code recovery after reload under
a new intent through the complete review/release flow. All four learners now
belong to the shared lab's recorded/verified lifecycle; the runner may not seed
their enrollments separately. The original architecture guard remains mandatory.
CANCEL requires the actual authenticated HTTP request to abort only after its
owned worker/browser starts, observed descendant cleanup, unchanged authorized
academic snapshots and complete same-intent UI retry/review/release recovery.
The Linux test-only observer never sends signals or reads process environments;
only start/cleanup counters leave it. No new official Cancel button or HTTP
response status is inferred from this transport proof. Local practice Stop
cannot substitute for it. Its candidate mapper requires the complete 21-case
oracle, the lab contract and cancellation-observer source hashes; a row flag
alone or a prior nine/13/15/17/19-case report cannot certify these checks.
Historical reports retain their original source/oracle hashes and scope.

Root contracts, smoke and full are registered with the bounded scopes and
qualification recorded above. Remaining integration means official CI coverage,
not command availability. Selecting IDs does not give the fixed hosts arbitrary
per-case execution. Their controller always requires the complete source oracle;
a failed required group blocks full delivery and leaves later groups not run.

## Evidence and result classification

Allowed acceptance oracles are real persona UI, authorized public API contracts,
official persisted result/audit contracts, and trusted executor evidence tied
to the submission/revision/handler/round. Incidental log text, direct database
queries and local practice output cannot establish an academic result.

Use the eight catalog statuses: `pass`, `bug`, `partial`, `missing`,
`decision-needed`, `harness-gap`, `external-blocker`, `not-applicable`.
Skipped or unimplemented required checks need their ID, reason, tracking and
owner. Student compile/link/runtime failures remain explicit categories in the
official result, distinct from wrong answers. Worker unavailability,
cancellation and infrastructure/budget failures do not produce a receipt or
an arbitrary zero grade (D-04-17). Never infer a student failure from raw error
messages. See [product heuristics](./product-heuristics.md).

Existing source reports keep their original identities. The mapper reruns the
full original authoring, solving or official oracle; individual `passed: true`
rows from a failed/incomplete report cannot become passing candidates. A
metadata/identity failure prevents report creation. A failed source oracle
creates a nonpassing candidate and makes the report writer reject, preserving
the host command's nonzero outcome.

## Candidate reports and privacy

The three actual-host entrypoints write sanitized candidates under:

```text
apps/web/test-results/coding-grading-validation/candidate-*/
  report.json
  report.md
```

Only catalog IDs/statuses, the source-oracle result, commit, credential-free
loopback origins, allowlisted source hashes and an artifact fingerprint are
projected. Raw messages, payloads, private tests/solutions, account credentials,
cookies, tokens, worker URLs and screenshots are not copied. Files are private
on platforms supporting POSIX permissions. Source reports remain local and are
not safe upload artifacts merely because the candidate passed its mapper.

`expectedBinding` records the declared harness contract
`code-assessment-type@1` / `code-wasm-review@1` / `code-files`. It is explicitly
not a newly observed API binding. Runtime reports require their original
manifest hash; authoring records no runtime artifact execution. Handler/version
negative acceptance and exact artifact integrity retain their own named gates.

Replaying a preserved report validates conversion of that report. It neither
reruns the application nor qualifies changed sources or current CI. Never
rewrite its commit/hashes to imply a fresh run.

Generated reports never edit `capability-status.md` or promote canonical status.
Only human-reviewed sanitized evidence belongs in [reports/](./reports/README.md).
Keep failure artifacts until the finding is reviewed and a reproducer/owner is
recorded; do not erase them to obtain a green summary. Clean only the explicitly
owned local report directories. CI retention follows the repository's existing
artifact policy; configuring/uploading the coding lane remains a later gate.

## Findings and follow-up

Record case ID, source identity, expected and observed official behavior,
sanitized evidence, actual owner and next reproducer. Use the existing shared
finding register for Emception findings. Fix in the owning layer and regress
the affected contracts/consumers; do not weaken an oracle or add a hidden skip.
Generic SDK repairs remain authorized under the SDK-first policy and preserve
Emception independence. A schema change requires its actual migration.

Stop only for undefined required product behavior, an incompatible contract,
undeclared dependency or destructive action. Routine scoped repairs and
read-only diagnosis retain their existing authorization. Human academic/UX
acceptance is recorded separately from automated gate results.
