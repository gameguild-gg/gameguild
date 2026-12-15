# Part-03 completion gates

Commands below are repository entries checked on 2026-12-06; B2 feedback and
B3 natural-navigation/access observations retain separate scoped contracts.
Run from the repository root with its installed Node/pnpm. Select the gates
for the current atomic row; do not rerun every heavy suite after a prose edit.
Old specialized proof recipes are retained in the archive, not the default queue.

## Current delivery boundary

CS-ADR-103 / D-04-20 and the
[scope map](../GRADING-VALIDATION-SCOPE.md) distinguish essential coding closure
from the later joint Code + Quiz matrix. Current 28-case official and eight-case
practice oracles remain complete required regressions when affected, preserving
all 25 obligations preceding the same-tenant closure extension; their
qualified staff, revocation and concurrency checks are not removed. New broad
shared cases are not a prerequisite to close 03/04. Initial readiness,
failed-editor/boot behavior, basic gradebook, privacy and the failed C3 oracle
retain their current owners and cannot be waived by this split.

## Rules

- Contract checks precede implementation. A behavior change needs independent
  failing evidence, minimal repair, and passing affected regressions.
- Required selected tests must run and exit 0, without hidden skips, suppressed
  diagnostics or relaxed assertions. Record count, identity, command and exit.
- Use one heavy browser/compiler/API run at a time. Leave OS headroom and at
  least two CPU cores where practical; do not force allocation of all RAM/swap.
  Do not stop the user's stack, alter `dev:fast` or substitute Webpack.
- Apply ESLint to exact changed source/test paths with `--no-inline-config`
  and `--max-warnings=0`. Existing suppression baselines must not hide findings
  in touched files; use the established empty-suppression audit when needed.
- Live gates require verified assets, actual personas and owned cleanup. A
  source-report replay verifies conversion only. No local success claims CI.
- Reports are candidates. Human review alone promotes canonical capability
  status, and automated checks never sign off the human walkthrough.
- CS-ADR-099: when an inspected capture appears blank or incomplete, decode
  and measure the original PNG before changing a component. Retain exact file
  identities and distinguish DOM text, stored pixels and the viewing path.
  Byte-equal original code regions can falsify a visual suspicion without a
  product repair; do not replace the evidence or infer universal readability.
  See the [pixel investigation](../../../testing/coding-grading/reviewer-capture-pixel-evidence.md).

## G-DOC: plan integrity

```bash
git diff --check
```

Audit local links, retained gate/case/finding IDs, actual command paths and
archive-to-successor mapping, scope ownership and reciprocal links to the joint
program. Confirm every transferred obligation retains its original ID, result
and destination, and that no catalog or canonical status changed in a prose-only
edit. Record any script used and its output in the current checkpoint. Documentation-only changes need no compiler/API restart.

## G-CONTRACT: pure coding and adapter

```bash
pnpm --filter @game-guild/coding typecheck
pnpm --filter @game-guild/grading-adapter-code typecheck
pnpm --filter @game-guild/coding test --maxWorkers=1
pnpm --filter @game-guild/grading-adapter-code test --maxWorkers=1
```

For 03-A1, identify exact TS/backend assertions for parity, frozen identity and
private projections in E2E-03. Passing this TS group alone cannot prove C# parity.

## G-CATALOG: strict IDs, selection and evidence

```bash
pnpm --filter @game-guild/web typecheck:coding:validation
pnpm --filter @game-guild/web test:coding:validation:catalog
```

These are available package commands. CS-ADR-113 / D-04-30 adds the root
contract entry over existing strict TS, catalog, shared corpus and complete
C# CodeAdapter checks:

```bash
pnpm coding:validation:contracts
```

Its [ledger](../../../testing/coding-grading/contract-entry-evidence.md) records
its dated qualification and eleven source gaps at that baseline.
It starts no application and certifies no browser/human or whole-delivery case.
CS-ADR-122 / D-04-39 registers `coding:validation:smoke` and
`coding:validation:full` with 31 direct controls/187 catalog tests. See the
[profile ledger](../../../testing/coding-grading/profile-entry-evidence.md).
Smoke retains both complete practice/official sources; full selects all 49
automatic completion cases and separately reports human acceptance not observed.
Neither certifies whole-plan completion. At `54300ae566`, actual smoke passes
36 cases; isolated runtime/parity/consumer groups qualify five more obligations
at their actual layers. Full still fails required authoring/C3, leaving the
later groups not run in that invocation. Both full builds and basic Quiz pass;
human, unresolved host findings and CI coverage/execution remain open. Known
source failures stay nonzero. Catalog selection does not give fixed host
drivers arbitrary per-case execution or turn 41/49 local obligations into a
passing single full profile. Exact receipts/hashes are in the linked ledger.

CS-ADR-114 / D-04-31 adds the [distinct runtime source](../../../testing/coding-grading/runtime-source-evidence.md)
for `CG-AUTHOR-VALIDATE-001`: one catalog obligation requires all six original
Monaco/WASM cases in both families, exact reference/incorrect counts, stale
state, privacy and actual cleanup. Its evidence is explicitly runtime-only,
not host/API/persistence/grading or human acceptance. The source registry
contained 41 mapped cases and nine unmapped completion obligations after
CS-ADR-115's [transaction extension](../../../testing/coding-grading/authoring-transactions-evidence.md).
The same source must also prove six fresh-check/cancel/confirm transactions
with exact impact, unchanged cancellation, one confirmed host edit and stale
results, plus all three existing draft-owner hashes. This is the actual edit
port, not persisted API state. Preserve the
first failed real attempt and unchanged C3. Actual replay and final gate results
belong to the linked ledger, not the synthetic source fixtures.

CS-ADR-116 / D-04-33 adds the [actual parity contract source](../../../testing/coding-grading/parity-source-evidence.md)
only for `CG-CONTRACT-PARITY-001`. Existing complete 72-test TS/282-test backend
suites must preserve every row, unique IDs, required shared names and exact
no-skip/failure results with source/fixture/assembly provenance. Keep its first
failed xUnit-label attempt; a fresh complete source qualifies the real-ID fix.
Use the existing strict validation, catalog/root contracts, unsuppressed lint
and required AGENTS gates. Contract-only acquisition contacts no configured
API/web, starts no stack and claims no runtime digest. It cannot close any
host, private-storage/log, academic or human obligation.

CS-ADR-117 / D-04-34 strengthens the same source with
[identity integration](../../../testing/coding-grading/identity-source-evidence.md):
all 32 unknown-identity negatives and two canonical positives in real backend
SubmitAsync, isolated store readback, no executor/finalization/grade effects on
rejection and exact per-boundary failures. Keep every original 72/282 row;
reconcile the new backend total to 316 and require all 34 new names. Old reports
remain qualified only historically; current incomplete evidence passes neither
parity nor identity. Eligibility at that baseline is 43 cases; seven completion obligations
remain unmapped (six automated/one human). Browser root entries, C3, remaining
real transport and final CI stay open. Service tests do not certify HTTP/auth.

CS-ADR-118 / D-04-35 adds the [actual privacy source](../../../testing/coding-grading/private-projection-evidence.md).
Require all five stages in both families, actual private-owner/public/denied
reads, frozen identity, complete observed HTTP/DOM/log/storage boundaries and
unchanged academic state, alongside every original official/practice oracle.
Both observer suites, strict types, exact unsuppressed lint, original core/
mapper/catalog and root Coding/Quiz/AGENTS gates must pass before full actual
source qualification. Its evidence passes 24 official/eight practice cases,
eight academic flows, twenty gradebook and ten privacy rows, with owned cleanup
and exact source/candidate/capture audits. At that baseline eligibility is 44 cases; six
completion obligations remain unmapped (five automated/one human). Four
aborted server headers/eight uncaught labels remain unclassified; no C3,
error-free host, human, final CI or canonical pass follows automatically.

CS-ADR-119 / D-04-36 adds the [complete tenant-access source](../../../testing/coding-grading/tenant-access-source-evidence.md).
All original official/practice assertions remain, plus both families' draft
read/edit/publish HTTP-403 denials before/after actual release, redacted bodies,
unchanged owner draft/full definition/academic state and exact endpoint owners.
Strict types, exact unsuppressed lint, independent oracle/mapper/binding/hash
REDs and complete navigation/core/catalog tests precede the actual source.
All nine stable gates pass; the initial command-green/DLL-drift receipt stays
failed. The actual 25-case official/eight-case practice source passes eight
academic flows, twenty gradebook/ten privacy stages and twelve new denials;
exact candidate, 128 source/transport/276 gate/286 capture hashes and owned
cleanup pass audit. Eligibility is 45 cases with five unmapped completion
obligations (four automated/one human). Three aborted host headers/six uncaught
labels and two sanitized request-error events remain unclassified; final C3,
host/human/build/CI and root browser profile acceptance are not inferred.

CS-ADR-111 / D-04-28 qualifies the strict
[execution controller](../../../testing/coding-grading/orchestration-evidence.md)
through this same G-CATALOG entry: suite intersections, full-source grouping,
failed/missing evidence, process exits/signals, identity drift and cleanup.
Fourteen RED controls precede implementation; 17 final controls are included
in all 57 catalog tests. These use independent fixtures, not live execution.
CS-ADR-112 / D-04-29 adds the [actual transport](../../../testing/coding-grading/host-transport-evidence.md),
current identity capture and one owned shared stack. All 79 catalog/transport/
stack controls and 63 original neighbors pass. The real selected authoring run
executes its eight rows but fails the unchanged full oracle on browser fetch
errors; exit 1, zero verified/candidate passes and clean owned teardown are
retained. Shared regressions pass: 171 Quiz contracts, ten browser tests and
AGENTS 587/833/8. Preserve the current Quiz 20 aborted headers/ten uncaught labels,
not an error-free host. New-transport practice/official qualification,
unmapped/manual obligations and browser root commands remain pending. The
contract-only entry above is a distinct CS-ADR-113 follow-up, not a host pass.
Selecting one fixed-host case will execute its full original source group,
explicitly distinguished from the requested IDs, rather than filter an old report.

E2E-01's [delivery contract](../../../testing/coding-grading/delivery-scope-evidence.md)
is locally qualified: 59 cases/56 technical core, 50 coding-completion, six
shared-grading and three later/limitation obligations. Named delivery selection
requires its complete family/scope intersection. JSON/Markdown distinguishes
failed source oracles, pending required cases and transfer ownership. The two
bounded BASIC-GRADEBOOK cases bind only to CS-ADR-109's complete extended source;
they cannot promote the original regrade/weighted cases. These contracts are
not a whole-delivery execution or a canonical status change.

## G-SURFACE: components, state and ownership

```bash
pnpm --filter @game-guild/coding-surface typecheck
pnpm --filter @game-guild/coding-surface test --maxWorkers=1
node --test --test-concurrency=1 apps/web/scripts/coding-feedback-contracts.test.mjs apps/web/scripts/coding-feedback-contrast.test.mjs
```

Local fake-port tests establish typed behavior, not real compiler, permission
or official grading acceptance. Add the applicable actual-host gate below.
The B2 stylesheet control uses installed Chrome but no API/scenario; it is not
an academic gate. Actual host theme observations remain separately mandatory.

CS-ADR-105's [editor recovery ledger](../../../testing/coding-grading/editor-loading-evidence.md)
adds an actual delayed/failed local Monaco module and public-manifest transport
control through production components. Run its existing browser entry when
that boundary changes, retaining all five lifecycle/eight execution assertions:

```bash
RAYON_NUM_THREADS=4 GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL=chrome node apps/web/scripts/coding-surface-workbench-e2e.mjs
```

Require both exact-source reload recoveries, no fabricated grade/test result,
zero uncaught errors and owned cleanup. This isolated proof and a healthy
authenticated replay do not establish released-result reading under an actual
failed editor/runtime request. Keep the original startup/C3 findings separate.

## G-WEB: current host consumers

```bash
pnpm --filter @game-guild/web exec vitest run src/lib/coding-assignment src/components/learning/authoring/coding-authoring-route.test.ts src/components/learning/authoring/coding-authoring-route-contracts.test.ts src/components/learning/authoring/lesson-authoring-workspace.test.tsx src/components/learning/authoring/lesson-authoring-workspace-picker.test.tsx src/components/learning/coding-activity-client.test.tsx src/components/learning/assessment-grading/assessment-grader.test.tsx 'src/app/[locale]/learn/courses/[slug]/activities/[activityId]/coding-activity.test.tsx' --maxWorkers=1
pnpm --filter @game-guild/web exec vitest run 'src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/speedgrader-viewers.test.tsx' 'src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/code-grader-panel.test.tsx' --maxWorkers=1
pnpm --filter @game-guild/web exec vitest run 'src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/speedgrader-route.test.tsx' 'src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/speedgrader-shell.test.tsx' src/components/learning/learning-shell.test.tsx src/components/learning/learning-shell-a11y.test.tsx src/components/learning/course-learner-nav.test.tsx src/components/learning/my-courses-list.test.tsx src/lib/learner/routes.test.ts --maxWorkers=1
pnpm --filter @game-guild/web exec tsc --noEmit --pretty false
```

Include any additional touched test paths in the recorded selection. Source
types and generated-client provenance must be current; do not hand-edit clients
or substitute a narrow proof config for a failing full web typecheck.

## G-REQUEST-ERROR: shared error safety

For CS-ADR-097 / `CS-HOST-REQUEST-ERROR-PRIVACY`, use the actual exported
hook and pure web-local report, not a mock sanitizer:

```bash
pnpm --filter @game-guild/web exec tsc -p scripts/request-error-proof.tsconfig.json --pretty false
pnpm --filter @game-guild/web exec vitest run src/instrumentation.test.ts --maxWorkers=1
node --test --test-isolation=none --test-concurrency=1 apps/web/scripts/request-error-report.browser.test.mjs
```

The last control runs the source in real Chrome with Web Crypto and an
independent SHA-256 oracle, without API or external network. It is browser
portability evidence, not an actual Next Edge deployment. Require the same safe
serialized event for console, telemetry and delivery failure, no raw request/
diagnostic values and no suppressed error occurrences. Dedicated strict types
include the tests excluded from the ordinary full web config. Both current
official/practice reports and their candidate provenance must include the
instrumentation/report owner hashes; preserve every earlier case/observation.
Qualify unchanged complete hosts, inspect emitted hook records and verify exact
source/candidate/cleanup. A log containing no event does not replace positive
direct-hook tests. Historical unredacted logs remain private and retain their
old source scope; this control does not audit unrelated loggers or waive C3.

## G-AUTHOR-HOST: real instructor persistence

```bash
pnpm --filter @game-guild/web exec tsc --project scripts/coding-authoring-proof.tsconfig.json --noEmit --pretty false
node --test --test-concurrency=1 apps/web/scripts/coding-authoring-browser-contracts.test.mjs
E2E_RUN=1 node apps/web/scripts/coding-definition-authoring-browser-e2e.mjs
```

Retain all eight C3 cases and the zero-uncaught-error/cleanup oracle. The known
global-preference failure remains nonpassing under CS-ADR-050; eight completed
functional rows do not close this gate. Independent work may proceed with
that disposition explicitly recorded. Use existing runtime validation proof
when candidate/reference execution is affected:

```bash
GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL=chrome node apps/web/scripts/coding-surface-exercise-validation-e2e.mjs
```

The diagnostic proof does not replace real host persistence or human review.

## G-LEARNER-HOST: real public practice

```bash
pnpm --filter @game-guild/web exec tsc --project scripts/coding-learner-proof.tsconfig.json --noEmit --pretty false
node --test --test-concurrency=1 apps/web/scripts/coding-learner-browser-contracts.test.mjs
node --test --test-concurrency=1 apps/web/scripts/coding-navigation-contracts.test.mjs apps/web/scripts/coding-navigation-browser-support.test.mjs
E2E_RUN=1 node apps/web/scripts/coding-activity-browser-e2e.mjs
```

Eight A3 cases, two independent enrolled learners and owner 200/learner 403
protected reads for both families remain required. Assert no practice academic
mutations, private leaks, surviving workers or uncaught errors.

## G-OFFICIAL-HOST: frozen submission, review and release

CS-ADR-109 additionally requires all twenty basic-gradebook observations in
both families/answer variants: withheld/released, refresh, fresh session and
completed-course totals, exact identities, visible feedback and unchanged
projections around actual local reviewer runs. The complete oracle is now
23 cases, preserving all original 21; source binding does not promote either
basic case without the whole oracle. Historical receipts retain their exact
source scope. See [academic evidence](../../../testing/coding-grading/basic-gradebook-evidence.md).

Controlled gradebook navigation requires a live completed-read drain and an
actual same-page reload, not goto plus reload. Preserve the original teardown,
terminated-worker and unreadable-body controls and the thirty-second read
budget. The isolated fixtures qualify synchronization, not academic results.
Staff-access lab operations require a matching same-origin/path action,
HTTP 200 and actual UI acknowledgement within one bounded infrastructure
budget, followed by the original live capability/snapshot assertions. Do not
wait indefinitely for a streamed action's transport EOF or accept UI success
with a non-200 response. Preserve the independent streaming negative controls.

```bash
node --test --test-concurrency=1 apps/web/scripts/coding-basic-gradebook-contracts.test.mjs apps/web/scripts/coding-basic-gradebook-browser.test.mjs apps/web/scripts/coding-response-privacy.test.mjs apps/web/scripts/coding-lab-browser-support.test.mjs
```

```bash
node --test --test-concurrency=1 apps/web/scripts/coding-cycle-core-contracts.test.mjs apps/web/scripts/coding-cycle-worker-control.test.mjs apps/web/scripts/coding-cycle-cancellation-control.test.mjs apps/web/scripts/coding-cycle-editor-support.test.mjs apps/web/scripts/coding-route-observation.test.mjs apps/web/scripts/coding-result-recovery-contracts.test.mjs
E2E_RUN=1 pnpm --filter @game-guild/web test:browser:coding-cycle:core
```

CS-ADR-105 retains exact rendered and submitted source comparisons. The
official paste targets the actual accessible Monaco textbox; byte-changing
multiline typing or an inactive textarea is not equivalent. The scoped
unavailability observer must propagate callback assertions into the awaited
action, unregister only its own handler and permit outer finally cleanup.
Its controls include a real Chromium failure, without API/scenario preparation.

CS-ADR-106 additionally requires four actual released-result recovery rows:
both families under failed local Monaco and public manifest transport. Require
verified fresh Member sessions, exact read-only source, known released score/
feedback, disabled Submit, no academic write/fabricated local result, unchanged
owner/learner runtime and queue, then normal reload/mount recovery and owned
cleanup. Observe the actual selected request failure; no HTTP-503 claim for a
network abort and no unrelated-error filtering. Current candidates reject any
missing/false/duplicated row. Preserve all preceding complete oracles and their
historical hashes. [Evidence](../../../testing/coding-grading/released-result-recovery-evidence.md).

The current editor-error readability extension requires those four obligations
in both supported themes: eight unique family/fault/theme rows. Select the
normal theme menu before the isolated fault/no-academic-write interval and
verify persistence after navigation/reload. Require finite actual required-
message contrast in [4.5, 21], not a boolean or hard-coded CSS-pair estimate.
The same observer must still prove exact frozen code, score/feedback, disabled
Submit, exact failure counts, unchanged snapshots, recovery and cleanup.
The actual workbench-CSS Chrome control and incomplete/unreadable candidate
counterexamples precede any owning color repair. Keep earlier reports at their
original contracts; the [contrast ledger](../../../testing/coding-grading/editor-failure-contrast-evidence.md)
records current execution, including unsuccessful observations.
Repeated browser sign-ins must not retain an obsolete API credential across
attempts. Use the existing verified same-Member renewal per owned recovery
pair and for the final outer count read. Preserve the original 401 failure and
independent session-policy diagnostic; no increased session limit, expiry
change, 401 retry or permission-denial reclassification is allowed.

CS-ADR-101 also requires two complete `staffReview` observations: the existing
distinct Review-only Member reviews/releases both compile-error attempts via
the ordinary UI, without live-authoring permission, and fresh learners see the
matching released result. Keep the entire original official/practice oracle,
strict missing/false/duplicate/privacy controls, source/artifact/capture audit
and owned cleanup. A fixture diagnostic or partial replay cannot qualify it;
group, revoked academic access and distinct-actor races remain separate.

CS-ADR-102 adds two `staffRevocation` observations before actual staff review.
Require a known pending review in an already-authenticated browser, lab-owned
revoke/restore, retained resources, visible denied confirmation with its draft,
eight exact API-403 rows (four operations, old/fresh credentials), four fresh
forbidden UI rows (two routes/locales), unchanged academic/authoring/independent
work and verified restoration in finally. Keep every existing full host oracle.
Missing/false/duplicate rows or 401/404 are not passes. Generic lab commands
must stay behind registered adapter metadata and the current SystemAdmin action;
the existing architecture guard cannot be relaxed. Require shared-lab/error/
ownership regressions, strict types, exact lint and complete real hosts/audit.
Probe retained credentials before a fresh login can evict them. Keep explicit
403s, owned restoration and fresh ordinary sessions for subsequent review.
For streamed navigation, wait for exact link uniqueness before interacting;
permanent duplication must still fail. Never select the first match, change
data or extend deadlines to pass. Run both complete hosts after shared
observer source changes; preserve earlier reports at their original hashes.

Retain all nine original IDs/four correct-wrong flows and four named
COMPILE/RUNTIME cases, with full technical flow evidence and unchanged
retry/review/release guards. The current extension adds both families'
SUBMISSION cases: twelve HTTP-400 rejections each, unchanged academic state,
redacted errors, usable draft and a complete subsequent valid flow. The WORKER
extension requires both families' real UI failure/retry, HTTP 409, unchanged
academic state and complete same-intent recovery. TIMEOUT requires real
runtime-budget failures with no grade and corrected new-intent recovery after
reload. CANCEL requires an authenticated submit request aborted after the
owned worker/browser starts, observed cleanup, unchanged academic snapshots
and full same-intent UI retry/review/release recovery. It is not practice Stop
or a newly implemented official Cancel button. Its process observer requires
Linux and never signals processes or reads their environments; unsupported
hosts fail explicitly rather than skipping the requirement. The complete
oracle requires 21 cases, not a replacement happy path. Previous nine/13/15/
17/19-case reports keep their original source identities and historical scope.
The test uses the same
protected lab lifecycle as humans, builds the owned executor and verifies frozen
assets. It must not replace a retained human scenario implicitly. The official
fault-control entry requires idle API/web ports, installed Chrome and no `.env`
override of its browser-directory/channel controls; refuse an occupied or
shadowed deployment without changing it. Remove/restore only the test-owned
empty dependency directory, never the installed worker or SDK/CDN bytes.
Its current coverage is bounded: essential technical/access recovery and basic
gradebook evidence still need E2E-03/04 acceptance. Regrade/override, groups,
broader race and weighted-gradebook cases remain pending in the joint program;
neither this command nor the scope transfer proves them. Do not weaken this
existing complete host oracle to obtain a narrower green result.

CS-ADR-088 additionally requires four reviewer-selection observations across
both families/locales: visible queue identity, keyboard-selected frozen
source/score, reload and return identity, with both runtime snapshots and
the queue unchanged. Preserve all existing cases. Shell/route/shared Select
hashes are required provenance; raw learner labels and IDs never enter the
sanitized candidate. Inspect the new selection/return captures separately
from the prior theme/navigation captures.

CS-ADR-089 extends the 21-case official oracle with 36 strict same-tenant
UI-denial observations. Require explicit forbidden/enrollment UI on the exact known
routes/locales, no private work/controls/workers and unchanged authorized
snapshots/queue. Next's streamed 200 alone is not a denial; 404/500/login or
generic unavailable UI cannot pass. Preserve actual API-403 observations,
all previous cases, failed reports and private candidate projection. The
[UI access ledger](../../../testing/coding-grading/ui-access-evidence.md)
records separate harness/application qualifications and broader open gates.

CS-ADR-090 additionally requires both families' inactive-enrollment observations:
same recorded Member/tenant, both active sources disabled through existing APIs,
16 actual API-403 denials, 20 explicit UI denials, no private runtime work and
finally restoration of original IDs/capabilities without academic changes.
Keep all preceding cases/observations and both inactive families mandatory in
the strict oracle and candidate parser. Run navigation/core/candidate units,
narrow/full-web types, scoped lint and complete official/practice gates, then
audit source/built hashes (including the enrollment/access owners), captures,
candidate privacy and cleanup. Read the
[inactive ledger](../../../testing/coding-grading/inactive-enrollment-evidence.md)
for the actual result; this specification alone is not runtime acceptance.

CS-ADR-091 additionally requires four narrow reviewer observations, preserving
all existing wide picker/reload checks. At 390x844, verify control containment
and hit tests, reachable frozen source/idle output, keyboard switch/reload/
return identity, restored wide context and unchanged academic snapshots/queue.
Do not require whole source lines to fit: actual Monaco may horizontally scroll.
Keep complete rendered-source comparison and independent Chrome controls that
reject clipped editor frames and covered source tokens. Component panel stubs
do not prove real geometry. Retain failed reports, exact private candidates and
source hashes including the mobile hook/resizable wrapper; run the complete
official/practice oracles and affected web/Quiz/types/lint gates. This does not
qualify actual local test execution, other tenants, group/concurrent queues,
shared logging safety or complete 03/04. See the
[viewport ledger](../../../testing/coding-grading/reviewer-viewport-evidence.md).

CS-ADR-092 adds a bounded other-tenant API gate through the same protected lab:
exact recorded owner/Member and separate tenant, actual original-runtime HTTP
200 for that same learner, positive own-membership read, matching real
JWT/browser sessions and fourteen actual API-403 observations.
Each probe retains authorized owner/learner/queue snapshots. Require independently
tested create/membership receipt recovery and ownership-checked archive cleanup;
the tenant record is archived/inactive, not physically purged. The current whole
oracle/candidate refuses partial observations or missing archive confirmation.
Run strict contracts/types, affected lab/reviewer/Quiz/security regressions and
complete official/practice hosts, then audit source/artifact/candidate/captures
and owned cleanup. Other-tenant UI and remaining catalog operations stay open.

CS-ADR-094 additionally requires both families' real foreign-Member denials
before review and after the same correct submission's actual release. Preserve
the original-runtime HTTP 200 and released-result positive control, real
JWT/own-membership/browser identity, eight API-403 denials and ten fresh
locale/UI denials per family/moment. Current round/version/response requests
must leave owner/learner/queue snapshots unchanged; private work/feedback,
controls and runtime startup must remain absent. No missing/duplicate/false
phase or malformed/stale denial can qualify a current whole candidate.
Keep every preceding case/observation, normal session policy, scoped lint/
strict types/web/Quiz gates and complete official/practice replays. Inspect
captures and audit exact source/built hashes, private candidates and owned
archive/reset. The [phase ledger](../../../testing/coding-grading/other-tenant-release-evidence.md)
retains the actual outcome; broader authoring mutations and remaining
reviewer/group/boot/human/CI/C3/privacy/03/04 gates are not inferred.

CS-ADR-095 additionally requires actual reviewer local execution, not idle
console visibility: eight family/locale/response observations retain all three
frozen cases, expected pass/fail counts and local estimate, nonofficial label,
wrong-answer diagnostics, real worker startup/cleanup and read-only source.
Standard-io proves empty/configured batch input and actual stdout/stderr tabs;
function uses the existing test harness. Require unchanged form/runtime/queue,
zero mutating browser requests, and clean selection/reload/return output.
Strict counterfactual/candidate controls precede browser changes; retain all
prior cases/observations, scoped execution-owner provenance, strict types,
unsuppressed lint, affected surface/web/Quiz regressions, full official/practice
replays and inspected captures/exact audits. The
[ledger](../../../testing/coding-grading/reviewer-local-execution-evidence.md)
records the actual result; group/concurrent, boot, C3, logging, human/CI and
whole-phase acceptance cannot be inferred.

CS-ADR-096 additionally requires four family/locale stale-review observations:
two real same-Member owner contexts load the pending frozen review before the
first UI confirmation. Different feedback from the second context must show a
conflict, retain its unsaved draft and have a separate valid API-409 contrast.
After each rejection compare owner/learner runtime, queue and the independent
submission; keep one round, first result and withholding. Reload must recover
the canonical finalized form before ordinary release/fresh learner feedback.
Use strict missing/false/duplicate/status/schedule and private-candidate
controls before driver edits, then affected types/lint/web/surface/Quiz gates,
complete original hosts and exact source/artifact/capture/cleanup audit. The
[ledger](../../../testing/coding-grading/reviewer-stale-session-evidence.md)
records actual qualification, not this specification. The ordered schedule
does not qualify simultaneous requests, separate staff, group review, regrade,
release races, C3, logging safety or complete human/CI/03/04 acceptance.

CS-ADR-098 supplements it with four `reviewerConcurrent` family/locale rows.
Require two independent authenticated contexts, both actual review POSTs held
before forwarding, observed client overlap and unchanged transport payloads.
Match exact structured submission/feedback/code-score/idempotency arguments;
background actions must fall through existing interceptors, not satisfy the
barrier. Keep the independent Chrome counterexample and interrupted run.
The persisted authorized runtime must identify exactly one winner; the other
form displays a conflict and retains its valid draft. Keep frozen identity,
one round, independent work and withholding, then the original ordered stale
UI/API-409, canonical reload, release and fresh-session feedback checks.
Pure counterfactual/privacy tests and real-Chrome scheduling/failure-cleanup
controls precede the full driver. Both complete hosts, strict types, nine-path
unsuppressed lint, affected web/Quiz regressions and exact source/candidate/
capture/log/cleanup audit are required. The
[ledger](../../../testing/coding-grading/reviewer-concurrent-session-evidence.md)
owns actual qualification. Do not infer instruction-level database simultaneity,
different staff, groups, release/regrade races or whole-phase acceptance.

CS-ADR-093 additionally requires isolated dashboard/search/task collections,
not-found workspace/own-progress reads and inspected empty home plus a fresh
known-content enrollment gate for each real foreign Member. Use the existing
Learn port in confirmed domain owners, never a replacement tenant policy or
hidden UI filter. Preserve public published-course metadata and every existing
actual API-403/case/flow observation. Require the independent denied/mixed/global
course and progress-controller REDs, complete affected domain suites, mandatory
security selections, strict types/unsuppressed lint, both full hosts and exact
provenance/candidate/capture/cleanup audit. Its
[ledger](../../../testing/coding-grading/learner-aggregate-tenant-evidence.md)
retains failures and current qualification. Other protected tenant UI, human/CI,
logging privacy, C3 and final 03/04 acceptance stay separate.

Privacy collection also requires the real-Chrome lifecycle controls:

```bash
node --test --test-concurrency=1 apps/web/scripts/coding-response-privacy.test.mjs
```

End completed-response observation before awaiting its registered body reads
and closing the context; leaving listeners active races destruction. A delayed
completed-body read must still finish, and markers/read errors must still fail
the source oracle. Do not mistake an unanswered terminated-worker fetch for
an inspected body or suppress real read failures. Keep the collector hash in
both host candidates. This does not repair shared instrumentation logging.

Lazy Monaco preparation must share the workspace's existing 120-second
deadline instead of inheriting Playwright's five-second assertion default.
The browser-support control delays editor attachment past five seconds and
also requires a closed page to fail. This is a bounded host synchronization
control, not an increased program/compiler/executor budget or a substitute
for real editor/reload observations in both complete host proofs.

## G-CORE-LAB: shared lifecycle regressions

```bash
pnpm --filter @game-guild/web exec tsc --project scripts/coding-scenario-proof.tsconfig.json --noEmit --pretty false
pnpm --filter @game-guild/web exec vitest run src/lib/grading-scenarios src/components/learning/grading-validation --maxWorkers=1
pnpm --filter @game-guild/grading-executor-code test:consumers
```

Use G-OFFICIAL-HOST for the real prepare/reset path. Preserve manifest ownership,
partial failures, explicit locks and both family selections. Never mutate the
database directly to make the scenario ready or clean.

CS-ADR-100 adds a distinct review-only Member to that same lifecycle. Require
strict owned-grant intent and independent lost-receipt, extra-privilege,
unrecorded-grant and revoke-verification controls. Use only the current local
SystemAdmin request to prepare/revoke the exact course Review permission;
verify the Member's actual capabilities and never enroll or promote them.
Current official provenance must include the server-only mutation boundary,
lab access guard, existing Authorization controller/command/service sources
and built Authorization module. Missing hashes invalidate a candidate, while
the original case/flow oracles remain unchanged. A fixture prepare/reset
diagnostic or capability read does not qualify actual staff review/release,
group submissions or a new complete official/practice run.

CS-ADR-108 additionally requires one owned 10000-unit basic grade group and
exact selected-assessment placements. Keep strict manifest identity, independent
create/placement/deletion lost-response controls, read-only live verification
and refusal of foreign/ambiguous resources before destructive commands.
Verify group absence before deleting the owned course and retain ownership on
partial failure. The original official proof independently reads the actual
group and placements; its complete existing cases remain mandatory. Preserve
the full practice regression and exact source/candidate/cleanup audit. See the
[fixture ledger](../../../testing/coding-grading/basic-gradebook-fixture-evidence.md).
Successful preparation/reset is not an academic gradebook score or total pass.

## G-API: backend changes and named server evidence

```bash
dotnet test apps/api/tests/GameGuild.Learning.Assessments.CodeAdapter.UnitTests/GameGuild.Learning.Assessments.CodeAdapter.UnitTests.csproj -m:1
dotnet test apps/api/tests/GameGuild.Learning.Courses.UnitTests/GameGuild.Learning.Courses.UnitTests.csproj -m:1
dotnet test apps/api/tests/GameGuild.Learning.Assessments.UnitTests/GameGuild.Learning.Assessments.UnitTests.csproj -m:1
dotnet test apps/api/tests/GameGuild.Identity.Authorization.UnitTests/GameGuild.Identity.Authorization.UnitTests.csproj -m:1
dotnet test apps/api/tests/GameGuild.Identity.Authentication.UnitTests/GameGuild.Identity.Authentication.UnitTests.csproj -m:1
dotnet test apps/api/tests/GameGuild.API.UnitTests/GameGuild.API.UnitTests.csproj -m:1
dotnet build apps/api/GameGuild.sln --nologo -m:1 -p:TreatWarningsAsErrors=true
```

Select touched projects plus mandatory security/architecture checks from
AGENTS.md. Focused filters must name actual tests and record counts; zero tests
is not evidence. Backend acceptance needs warning-clean relevant builds and
public API/persisted-result oracles where units cannot establish the behavior.

## G-REGRESSION: preserved consumers and artifact classification

```bash
pnpm --filter @game-guild/emception-ui test
pnpm --filter @game-guild/grading-executor-code test:consumers
node --test --test-concurrency=1 apps/web/scripts/coding-cycle-toolchain-support.test.mjs apps/web/scripts/coding-cycle-editor-support.test.mjs apps/web/scripts/coding-cycle-web-runtime.test.mjs scripts/ci/tests/classify-release-changes.test.mjs scripts/ci/tests/pr-required-gate.test.mjs
```

An SDK/executor change additionally runs its affected strict package and actual
native/consumer checks from [the independence gates](../emception-independence/QUALITY-GATES.md).
Choose by the changed contract, not all unrelated environment cells. Keep
independence, frozen identities and working IDE consumers. Adjacent Quiz/Grading
changes follow their [protocol](../../../testing/quiz-grading/AGENT_PROTOCOL.md).

## G-QUIZ-CORE: basic Quiz regression

```bash
pnpm grading:validation:contracts
pnpm grading:validation:smoke
```

Run these existing commands against the final affected shared-grading/web
source before 03/04 closure. The current smoke includes automated and
instructor-review flows plus its selected question-type cases; keep the whole
selected smoke and its release/result assertions, with real persona sessions,
owned lab lifecycle, nonzero failure propagation and sanitized evidence. Check
its actual source oracle before claiming fresh-session feedback coverage; any
missing essential release/readback assertion must be added and proven, not
inferred from a command name. CS-ADR-110 / D-04-27 closes the inspected
retained-page coverage gap in the owning Quiz suite: strict/independent Chrome
controls, withholding, exact instructor overall/item feedback, one actual
gradebook reload and a new authenticated same-Member user/tenant context.
The [Quiz ledger](../../../testing/quiz-grading/core-result-readback-evidence.md)
records 171 contracts and the complete ten-test smoke passing with exact-source
and owned-cleanup audit. Re-run affected sources; this is bounded functional
qualification, not a demonstrated product repair or broader canonical acceptance.
The same log's unclassified `CS-HOST-QUIZ-AUTHORING-RESET` diagnostics stay open
for final error-free host acceptance alongside the distinct original C3/startup
and generic action-response findings. Passing assertions do not erase them.
Failures in shared review/release/results block
that integration until corrected in their owner. Do not start the full Quiz
matrix or live AI provider merely for this basic gate.

This establishes a bounded Quiz regression, not all Quiz capabilities and not
the joint Code + Quiz matrix. Those cases retain their own statuses and owners.

## G-FINAL: builds and official CI

```bash
pnpm run build:web
```

Run the applicable G-API and regression set, including G-QUIZ-CORE, for the
final integration diff. Essential coding failures remain blockers; documented
transferred matrix obligations are not silently counted as passing.
Part-04 E2E-00 records the actual `PR Verify` coding run, source commit,
selected checks and schema-2 artifact identity/provenance. D-04-41 wires both
workflows and the existing web cycle recipe to the current full profile.
Qualify that replacement with complete sources and the retained assertion
inventory before closing `CODE-UI-07`. Configuration tests or a local build
cannot close the remote lane; missing or failed CI stays pending.

Use compatible published assets when allowed by the existing classifier. Build
generic packages or a candidate only when changed/absent/stale outputs require
it; source-classified SDK changes keep their exact-source provenance. Do not
dispatch an independent IDE release merely to test this consumer.

## G-HUMAN: separate acceptance record

Follow [manual-core.md](../../../testing/coding-grading/manual-core.md) with real
Member instructor/learner sessions. Record both families, correct/wrong work,
review/release/new-session feedback and gradebook; include a mistake/recovery
and usable narrow view. Inspect wide/narrow and light/dark captures for the
affected core views. Terminal success is necessary but cannot supply this
human decision. Keep the gate pending until the user/reviewer confirms it.
