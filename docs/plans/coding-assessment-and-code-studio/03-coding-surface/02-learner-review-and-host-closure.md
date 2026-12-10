# 03-B. Learner, review and host closure

Status: bounded solving/submission/review/release implemented and locally proved;
broader negatives and core integration acceptance remain open.
Preserved obligations: `CODE-UX-03/05/06`, `CODE-UI-03/04/05/06`.

## Current scope and next work

CS-ADR-103's [scope map](../GRADING-VALIDATION-SCOPE.md) governs this row.
Keep essential coding solving, frozen submission/review, release, result reading,
access and recovery. Retain all existing complete host assertions, including
staff/revocation/concurrency evidence. Groups, wider races and advanced academic
policy combinations transfer pending to the
[joint plan](../../grading-cross-adapter-validation/README.md).
After E2E-01 scope reconciliation, close startup/failed-editor/boot, basic
gradebook and Quiz regression, then human/CI acceptance. The dated observations
below preserve their original evidence and limits; their old pending matrix
statements do not restart transferred work as a 03-B prerequisite.

CS-ADR-105 now qualifies [isolated editor/boot recovery](../../../testing/coding-grading/editor-loading-evidence.md):
truthful mount state, actual local-module failure, retained exact files/drafts,
reload and unavailable public manifest without a fabricated result. Preserve
all original workbench/host oracles. CS-ADR-106 now qualifies
[actual learner released-result recovery](../../../testing/coding-grading/released-result-recovery-evidence.md)
under local Monaco/public-manifest connection failures, with exact frozen
source, unchanged academic state and normal reload in both families. Both
complete hosts and all preceding oracles pass. CS-ADR-107's
[contrast qualification](../../../testing/coding-grading/editor-failure-contrast-evidence.md)
then proves actual required-message readability and complete recovery under
both supported themes, preserving every prior oracle. The bounded color and
harness session-lifetime repairs do not alter auth/grading/SDK policy.
Startup/C3, gradebook, Quiz, human and CI obligations remain separate; this
qualification is not full UI/UX or 03/04 approval.

## Boundary and expected result

Reuse the existing solving workbench, immutable submission intent, grader and
protected web lifecycle. Public practice remains separate from official
submission. A reviewer sees the frozen response; a learner sees only their
released result even when an editor or runtime cannot start.

Surface owners: `coding-surface/src/solving-*`, `learner-*`, `practice-*`,
`test-results-panel.tsx`, workbench/runtime sessions and public capability ports.
Host owners: `coding-activity-client.tsx`, `submission-intent.ts`, authorized
activity/definition routes, `assessment-grader.tsx` and SpeedGrader composition.
Official execution/adjudication remains with the extracted executor, CodeAdapter
and existing generic assessment workflow. Do not add coding policy to generic
grading or GameGuild policy to the Emception SDK.

03-B1 clarification approved on 2026-12-05: student compilation/link/runtime
failures must remain identifiable academic outcomes, distinct from an ordinary
wrong answer. Worker unavailability, cancellation and infrastructure failures
produce no grade receipt. The current executor transport must therefore carry
explicit categories rather than boolean-only results. Keep the single current
contract, exact request/count validation and private-data redaction; no parallel
wire version, persistence change or Emception IDE change is required.

The [current qualification](../../../testing/coding-grading/technical-recovery-evidence.md)
passes the bounded contract/native/transport repair and unchanged eight-case
practice/nine-case official oracles. Its subsequent
[application extension](../../../testing/coding-grading/technical-application-evidence.md)
qualifies COMPILE/RUNTIME in both families with four additional complete
flows; all nine original cases/four correct-wrong flows remain mandatory.
The [submission extension](../../../testing/coding-grading/submission-application-evidence.md)
adds both SUBMISSION cases, twelve actual HTTP rejections per family and
unchanged academic state followed by complete valid-flow recovery. All 15
cases are mandatory in that recorded oracle. Its separate
practice/final-check results remain explicit in the evidence.
The [worker extension](../../../testing/coding-grading/worker-application-evidence.md)
adds both WORKER obligations to its recorded 17-case oracle. Its actual gate
result, failed attempts and recovery evidence are recorded there; the source
mapping alone is not a pass. The [timeout extension](../../../testing/coding-grading/timeout-application-evidence.md)
passes all 19 current official cases and eight unchanged practice cases. A
typed runtime-budget failure preserves academic state, exposes a real form
error/HTTP 409 and permits corrected-code recovery after reload under a new
intent, followed by frozen review/release in both families. The lab owns all
four learners and the original architecture guard stays intact.
The [cancellation extension](../../../testing/coding-grading/cancellation-application-evidence.md)
passes all 21 official cases/eight flows and eight unchanged practice cases.
Both authenticated HTTP aborts occur after observed worker/browser startup,
leave no observed owned processes or academic result, then recover the same
intent through full UI review/release/new-session feedback. A retitled Chrome
renderer required only a harness observation repair; preserve its failed
attempt and independent RED. No new official Cancel button, SDK/backend change
or longer deadline is implied. The subsequent
[feedback qualification](../../../testing/coding-grading/feedback-application-evidence.md)
repairs the two named B2 defects and passes all 21 official/eight practice
cases, both families' frozen-note/read-only observations and twelve actual
theme/state contrasts. It preserves the standalone dark fallback. The
[03-B3 navigation/access qualification](../../../testing/coding-grading/navigation-access-evidence.md)
retains those complete oracles, four navigation rows per host, 28 same-tenant
API denials and four supported-theme rows. It repairs the reviewer back links
and qualifies actual English/Portuguese return/reopen paths. **03-B3 remains
open**; at that recorded source, UI/inactive/other-tenant and narrow/console
qualifications were still outstanding. Later bounded qualifications below do
not retroactively change that report's scope.
The subsequent [selection qualification](../../../testing/coding-grading/reviewer-selection-evidence.md)
repairs closed labels and stale submission queries, preserving selected actor,
frozen source/score and reload/return identity in both families/locales. Real failed-editor/boot transport
and final requirements are not inferred from component or healthy-browser
checks, and no whole access catalog case is promoted.
CS-ADR-097's [bounded repair](../../../testing/coding-grading/request-error-privacy-evidence.md)
qualifies the separately observed `CS-HOST-REQUEST-ERROR-PRIVACY` hook exposure
without auditing every logger or attributing the stream error. Preserve its
actual safe-event/source gates; it never inherits C3's unrelated deferral.

## Atomic sequence

| Row | Specification and contract | Test before implementation | Minimal change if needed | Terminal gate |
| --- | --- | --- | --- | --- |
| **03-B1: technical failure and recovery** | separate compile/runtime/timeout/cancel/worker outcomes from wrong answers; isolate actors/revisions; one execution owner; frozen retry bytes/key | use existing local/session tests, then E2E-03/04's `CG-FUNCTION-*` and `CG-STANDARD-IO-*` COMPILE/RUNTIME/TIMEOUT/CANCEL/WORKER/SUBMISSION cases; retain eight `UX05-A3-*` and nine `UX05-BC-*` cases | repair only the failing surface, host, executor or SDK owner; preserve runtime versus preparation budgets and valid consumer behavior | `G-SURFACE`, `G-WEB`, `G-LEARNER-HOST`, `G-OFFICIAL-HOST`; applicable `G-API`/`G-REGRESSION` |
| **03-B2: review and released feedback** | empty editable delta can validly mean unchanged starter; technical errors remain readable; frozen work and released feedback survive editor/runtime failure | regress `CS-REVIEW-EMPTY-DELTA-WARNING`, `CS-SURFACE-LIGHT-DIAGNOSTIC-CONTRAST`; retained release/read-only/error tests, actual browser views and light/dark captures | correct wording/diagnostic presentation and failure isolation without changing response files, grading policy or scores | `G-SURFACE`, `G-WEB`, `G-OFFICIAL-HOST`; inspected captures and no hidden failure |
| **03-B3: access and natural navigation** | course/content/activity/reviewer routes work through real persona navigation; missing/denied/failed data stay distinct; narrow layouts remain usable | E2E-03/04's `CG-ACCESS-OUTSIDER/UNENROLLED/REVIEWER/TENANT-001`, existing owner 200/learner 403 controls, routes with locale, panels open/closed, keyboard and focus | fix owned route, context or basic usability defects; use existing authorization contracts and keep broader redesign in 06 | `G-WEB`, `G-LEARNER-HOST`, `G-OFFICIAL-HOST`, affected `G-API`; browser permission assertions and inspected wide/narrow captures |

Each row follows Specification -> Contract/schema -> Test -> Minimal
implementation -> Quality gate. Public error states and cancellation semantics
must be agreed in the current typed contracts before changing behavior.
Record an expected assertion failure, not a dependency/bootstrap error, as RED.

### 03-B2 execution contract

- Preserve the single `code-files` envelope: an explicit empty `files` object
  means unchanged frozen starter files; a missing or malformed response is an
  error, not evidence of an empty delta. Use the existing adapter parser.
- Review must identify unchanged starter files without implying absent code,
  while changed files (including an intentionally empty file) remain changed
  responses. Never manufacture submitted files or change a score.
- Practice passed/failed/stale labels must retain their literal meaning and
  measure at least 4.5:1 against their actual opaque background in both host
  themes and the package's standalone dark fallback. A stylesheet/browser
  control precedes the minimal color repair; real learner views must
  independently qualify both families and themes. Use the consumer foreground
  without requiring a product theme import; keep explicit verdict text.
- Add read-only B2 observations to the existing host reports and strict
  candidate projection. Retain all 21 official cases and eight practice cases;
  incomplete B2 observations cannot become a current passing candidate.
- Keep released feedback readable independently of editor startup. Retain the
  explicit failed-editor component control; do not claim actual failed-module
  transport acceptance without a separately observed browser failure.
- Allowed product owners are the existing reviewer host, its frozen-response
  reader and `learner-solving.css`. No SDK/IDE, executor, backend, schema,
  authentication, dependency, runtime-budget or generic grading-policy change.
- Quality gates: independent RED, focused regressions, G-SURFACE/G-WEB,
  G-LEARNER-HOST/G-OFFICIAL-HOST, strict proof types, scoped unsuppressed lint,
  inspected light/dark captures and source/artifact/cleanup audit. Human UX,
  C3, shared log privacy, B3 and final 03/04 acceptance remain separate.

### 03-B2 editor-alert contrast slice

Investigate `CS-SURFACE-EDITOR-FAILURE-CONTRAST` before the basic gradebook.
Keep the existing four family/fault recovery obligations and independently
observe each in both supported themes: eight unique family/fault/theme rows.
Each row must retain every original source/result/no-write/reload guarantee
and require a finite actual required-message contrast between 4.5:1 and 21:1.
Select the theme through the existing supported menu before fault observation;
require the persisted theme after navigation and recovery. Preference writes
do not enter the measured academic interval. Do not toggle root classes to
substitute for supported host-theme selection in this slice.

Sequence: validate the typed contract; prove missing/theme/contrast rejection
with independent controls; measure the actual failed-editor host and preserve
its RED/capture; only then repair the owned `.gg-coding-error` foreground if
needed. Reuse the existing semantic foreground and standalone fallback; do
not add a theme dependency or alter message meaning. A real Chrome control
must read the actual workbench stylesheet rather than duplicate its rules.
Allowed product edit: that workbench error-color rule only. Emception, API,
grading, auth, budgets, dependencies and all other oracles stay unchanged.
Finish with complete official/practice proofs, affected package/web/tests,
strict types, unsuppressed lint, exact provenance/cleanup and ledger updates.

## Coordination with part 04

### 03-B3 bounded execution contract

The first B3 slice uses the current two-family course and existing personas.
It does not create another lifecycle or change authorization policy.

CS-ADR-100's implemented preparation slice adds a `staffReviewer` Member
in this same protected web lab. The current SystemAdmin session may grant and
revoke only `Program.{recordedCourseId}.Review` through existing Authorization
endpoints; the reviewer remains non-owner, unenrolled and unable to Edit or
Publish. Persist the owned grant intent before the API call, recover lost
receipts by live capabilities and revoke/verify denial before deleting the
course. Partial failures retain the manifest. Strict manifest/port contracts,
independent failure tests, proof types, lint and shared-lab regressions precede
actual review-driver integration. Preparation alone cannot qualify distinct
staff review, group behavior or the complete access catalog case.
The [bounded evidence](../../../testing/coding-grading/staff-review-fixture-evidence.md)
records the actual preparation/access/reset result and preserves both failures.

CS-ADR-101's locally qualified slice requires two `staffReview` observations in the existing
official oracle, one per family, using the existing compile-error attempts.
The recorded staff Member must remain distinct, same-tenant, unenrolled and
Review-only. Verify the independent browser session, matching owner/staff
frozen runtime/queue, actual authoring read/edit/publish HTTP 403s and unchanged
authoring/other work. Confirm review and release through the ordinary UI and
compare the fresh learner's released result with the owner/staff canonical
result. Keep one round and the frozen submission identity. No persistence
audit-actor claim is inferred from a session or an evidence reference.

Contracts/counterexamples precede driver edits; strict types, unsuppressed
lint, full unchanged 21-case/eight-flow official and eight-case practice
oracles, source/candidate/capture/cleanup audit end the slice. Preserve existing
same-owner concurrency and stale-session proofs. Do not grant Edit to read
live `/full`: grading uses the immutable submission runtime. Group review,
revoked-session academic access and distinct-actor races remain separate.
No production/SDK/platform/schema or operational lifecycle CLI change is
authorized by this test slice, and no canonical case is promoted.
Its [application ledger](../../../testing/coding-grading/staff-review-application-evidence.md)
records both complete host passes and all scoped regression/audit gates.
CS-ADR-102 qualifies revoked academic access below; real group behavior and
distinct-actor/release races remain separate from reset's capability denial.

CS-ADR-102 locally qualifies the retained-resource revocation slice. Add only optional
registered operations to the protected lab; keep domain implementation behind
the registry and preserve Quiz without new commands. The existing Code store
lock, ownership checks and current-session permission helper revoke/restore
the recorded grant without removing its cleanup intent or academic resources.
Revoked `learner-ready` remains unhealthy, and failed mutations remain visible.
Before both compile-error staff reviews, prove denied stale-form confirmation
with retained draft, four actual API-403 operations with old/fresh credentials,
fresh forbidden UI in both locales and unchanged owner/learner/draft/queue/
independent work. Finally restore the grant and verify original frozen reads;
then require the unchanged actual staff review/release and full host oracles.
The [ledger](../../../testing/coding-grading/staff-review-revocation-evidence.md)
records all failures, 21/eight final host passes and source/candidate/cleanup
audit. Probe retained credentials before issuing a replacement login; session
eviction is not a 403. Reauthenticate ordinary sessions after restoration.
Groups and wider races are pending with the joint owner under CS-ADR-103;
contracts alone never qualify a host. The current next task is scope reconciliation.

- Specify and validate read-only navigation/access observations before editing
  the existing browser drivers. Retain all 21 official and eight practice IDs
  and the independent B2 observations in their full source oracles.
- Learners reach both exercises through My courses -> course -> Activities,
  using both default English and explicit Portuguese routes. Reviewers use
  the course assessment list -> submissions -> Grade -> Back to submissions.
  Assert real link activation, locale/course/assessment/submission identity and
  return paths; direct URL construction alone cannot qualify navigation.
  Reuse the existing author-qualified workspace course resolver. Explicit
  locale-prop links can prefix English under the installed next-intl/RSC
  contract; accept only those exact two English destinations, never a foreign
  course, resource, query, origin or locale. Keep the learner paths strict.
  Check course/assessment-list navigation before the expensive submission loop.
- Use existing theme menu actions and normal navigation/reload when attributing
  the controlled dark-grader observation. Measure actual text/control contrast.
  Do not use root-class overrides as evidence of persisted application themes.
- Observe wide and narrow controls in the actual viewport, including scrolling,
  focus and modal navigation. A full-page screenshot alone does not prove an
  unobscured button or usable focus restoration.
- On each family's known submission, the lab outsider and an independent
  enrolled learner must be denied private-definition, foreign-runtime,
  foreign-start/submit, queue, instructor-review and release operations.
  Use structurally valid requests, actual HTTP 403, redacted denial bodies and
  unchanged authorized snapshots, never malformed requests that fail binding.
- This same-tenant subset cannot close inactive-enrollment or other-tenant
  acceptance. Retain those catalog obligations without promotion, alongside
  real failed-editor/boot paths, C3, shared log privacy and final human gates.
- Quality gates: strict observation counterfactuals and candidate privacy,
  narrow/full web types, unsuppressed lint, affected G-WEB, complete actual
  G-LEARNER-HOST/G-OFFICIAL-HOST, inspected viewport captures and owned cleanup.
  A failed application assertion remains nonpassing until its owning defect is
  repaired and the unchanged complete oracle is rerun.

Part 04 owns the essential tests, case selection and candidate reporting.
Qualify basic released-score/course-total agreement there. Full instructor
override, regrade and weighted-gradebook matrices now belong to the joint
program; reuse existing fixtures and never calculate an alternative grade in UI.
If a case exposes a product defect, record it and return to the relevant 03-B
row/actual owner. A missing harness assertion alone is not a product defect.

The original four official flows and lost-acknowledgement retry already have
passing local evidence. Preserve them; extend the same oracle without replacing
it with an easier happy path. A component test cannot substitute for real API
permission enforcement or proof that released grades survive a new session.

Use the [shared manual course](../../../testing/coding-grading/manual-core.md).
`learner-ready` enrolls learners without answering for them. Automated tests
must not reset a retained human scenario implicitly. `review-ready`/`released`
automatic preparation is unqualified; no new checkpoint is required to let a
human complete the flow.

## Acceptance and limits

### 03-B3 stale review in overlapping sessions

CS-ADR-098 supplements the ordered observations below with four competing
browser-action observations. Two separate same-Member contexts load the same
pending review and submit distinct valid feedback. Hold their actual review
POSTs until both are present, then forward unchanged requests together.
Match the current structured submission/feedback/score/idempotency arguments;
unrelated background actions must fall through without counting as reviews.
Require observed client overlap, exactly one finalized form and one conflict
retaining its draft. Read the actual winner from canonical authorized state;
do not prescribe request order, rewrite responses or infer database-level
simultaneity. Preserve one round, frozen work, independent submission and
withholding. Afterwards perform the existing ordered stale UI/API-409 and
reload checks, explicit release and fresh-session result with the winner's
feedback. Typed counterfactuals and a real-Chrome scheduling control precede
the driver. Require all preceding complete hosts and exact privacy/source/
cleanup gates. Different staff/group review remain unqualified.
The [bounded ledger](../../../testing/coding-grading/reviewer-concurrent-session-evidence.md)
now records all four actual competing/ordered observations, complete original
official/practice passes and exact audits, preserving the observer RED and
interrupted first run. The initial dark-source inspection suspicion is
falsified by CS-ADR-099's [original-pixel audit](../../../testing/coding-grading/reviewer-capture-pixel-evidence.md):
recovered dark and reference light code regions are byte-identical. This
retires only that false-positive blocker, not actual human readability,
general theme acceptance or the separate earlier dark-capture finding.

CS-ADR-096 starts the concurrent-context obligation with two real browser
sessions of the same authorized Member owner, loaded before the first review.
Keep the existing four ordinary family/locale flows. After the first UI review
finalizes the round, a second UI attempt with different feedback and the same
valid score must display a conflict and retain its unsaved feedback. A separate
valid API probe must return HTTP 409, not a binding/authentication failure.
After each rejection compare canonical owner/learner runtime, queue and the
independent learner's submission; require the original round/files/revision,
first result and withholding. Reload must restore the canonical finalized
form, followed by the existing explicit release and fresh learner result.

Specify contracts/counterfactuals before the driver and require the complete
preceding hosts, strict types/lint/regressions and exact evidence audit. This
proves overlapping sessions with ordered conflicting writes, not simultaneous
request scheduling, distinct staff, group review, regrade or release races.
Those obligations remain open. No backend policy or SDK change is presumed.

### 03-B3 actual reviewer local execution

CS-ADR-095 requires eight family/locale/response observations using the same
frozen submissions and existing full-test/console commands. Run all three
frozen cases, distinguish correct and incorrect local results, inspect
wrong-answer diagnostics, and retain the explicit nonofficial preview label.
Record the observed diagnostic format rather than implying expanded function
values: current function summaries and standard-io expected/actual output have
separate strict controls; richer function details remain a phase-06 finding.
Observe actual worker startup/cleanup, unchanged review form, runtime snapshots
and queue, and zero mutating first-party browser requests. Standard-io also
proves empty-input exit 1 then configured-input exit 0, actual stdout/stderr;
function execution uses its test harness, not standalone `main()`.
Selection/reload/return must clear local results without mixing academic
identity. Add strict contracts/counterfactuals before driver edits and require
the entire preceding official/practice oracle, exact source/candidate audit
and inspected captures. Idle output or component stubs cannot close this row.

### 03-B3 protected tenant UI and released-result contrast

CS-ADR-094 extends the same two-family fixture after the bounded aggregate
repair. Before review and after the correct submission's actual review/release,
require original-tenant runtime HTTP 200 for the same learner and an actual
learner-visible result in the released contrast. Reverify the real foreign
Member/JWT, positive own-membership read and fresh browser session. Normal
session renewal must preserve actor/tenant; do not change the platform cap.

At each moment require eight actual API-403 denials (learner definition plus
the seven retained protected operations), current round/version/response
identity and unchanged owner/learner/queue snapshots. Qualify ten fresh UI
destinations per family/moment: activity and four staff routes in both locales.
Require explicit enrollment/forbidden UI, inspected document/RSC, no private
controls or runtime startup and no official feedback after release. Public
published enrollment metadata is distinct from private work/results.

Independent contract/candidate REDs precede driver edits. The current full
oracle requires both moments, while retaining all previous 21 official/eight
practice cases, scoped reads/home/content observations and archive/reset.
Use strict types, unsuppressed lint, affected web/Quiz contracts, both complete
hosts and exact source/artifact/candidate/capture/cleanup audit. The
[ledger](../../../testing/coding-grading/other-tenant-release-evidence.md)
now qualifies the complete official/practice replays and exact evidence/cleanup
audits, retaining the first failed HTTP-200 report and minimal stored-course
helper repair. A specification or partial replay cannot replace those oracles.
Only a confirmed owning-domain repair may follow a real failure; no speculative
product, SDK/schema/platform/auth/dev-script change or canonical promotion.
Broader authoring mutations, local reviewer tests/console,
group/concurrent context and other final gates remain separate.

### 03-B3 learner aggregate request-context repair

CS-ADR-093 continues `CS-HOST-TENANT-LEARNER-AGGREGATE`. Establish actual
same-actor/tenant API-versus-SSR contrasts before attributing the defect.
Independent regressions use the existing contextual Learn evaluator, deny
foreign/missing tenant, non-member and inactive enrollment before academic
projection, and retain allowed courses before applying search limits. Repair
only confirmed owning-domain projections; keep platform/authentication and
Emception intact. A collection's legitimate empty response is not a substitute
for any of the fourteen protected API-403 observations. Preserve all preceding
oracles and qualify current aggregates/home output separately, with normal
owned web reset, full affected gates and unchanged candidate privacy. This
does not close the remaining tenant UI, C3, logging, human or 03/04 obligations.
The [causal ledger](../../../testing/coding-grading/learner-aggregate-tenant-evidence.md)
now qualifies this bounded repair locally, with the full original case sets,
five scoped reads, empty home and fresh known-content gate per family. The
own-progress consumer uses the same Learn port and retains 401/404; the
published public enrollment metadata remains distinct from academic progress.

### 03-B3 bounded other-tenant API execution contract

CS-ADR-092 extends the existing protected web lab with a marked access tenant
and recorded learner A's active Member membership. Do not seed a second
lifecycle in a script. Preparation authenticates the recorded instructor as
Owner only in that new tenant; academic behavior remains in the original
Member/course context. Keep both IDs in the private ownership manifest and
recover lost create/membership receipts by exact identity, never by replacing
an existing role or guessing a tenant header.

Before each family's seven existing protected API operations, observe the
learner's actual login/JWT tenant, positive own-membership HTTP read and real
browser session. Require actual HTTP 200 for that same learner's known runtime
in the original tenant, then the cross-tenant denial of that own submission.
This contrast must not depend merely on the outsider having no original grant.
Require actual HTTP 403, redacted denials and unchanged instructor, learner and
queue snapshots. The current whole oracle must reject missing/partial rows and
unverified cleanup, preserving all 21 cases/eight flows and preceding evidence.

Reset validates marker, non-default tenant and active owner membership before
destructive commands, archives only that owned tenant through its existing API
and verifies inactive/archived state. The archive record/accounts remain under
normal platform semantics; do not call this physical deletion. Retain ownership
on failed cleanup. Inventory any existing manifest before changing its current
contract; no silent fixture migration/deletion is allowed.

Contracts/counterfactuals, strict types and fixture regressions precede the
complete official/practice replays and source/artifact/candidate/cleanup audit.
No platform/auth/schema/SDK/dependency/root-dev changes. This bounded subset
does not qualify other-tenant UI, all remaining access operations or the whole
`CG-ACCESS-TENANT-001` case. Human/CI/C3/privacy and other B3 work remain open.

### 03-B3 reviewer narrow-viewport execution contract

CS-ADR-091 qualifies a bounded reviewer viewport slice, not a broad UX redesign.
Its [execution ledger](../../../testing/coding-grading/reviewer-viewport-evidence.md)
now qualifies this slice locally, retaining the first failure and all final
official/practice/regression evidence. Whole B3/03/04 remains open.
Keep both families/locales' existing wide selection/reload proof. In the same
authorized Member context, resize to 390 by 844 CSS pixels and require the
header, picker, previous/next, frozen source, score, feedback and review command
to fit and be hit-testable after scrolling. The idle test/output region must
remain reachable without starting compilation or official grading. Select the
independent learner by keyboard, reload, return to the original and restore
the wide viewport; frozen source, score, URL, runtime snapshots and queue must
stay aligned. Do not type grades or call review/release in this observation.

Specify strict four-row evidence and missing/false/duplicate counterfactuals
before driver edits. A real application failure precedes any product repair;
only the owned reviewer shell/viewport containment may change. Preserve Quiz,
all 21 official/eight practice cases, prior access/inactive observations and
candidate privacy. Narrow shell/component tests cannot certify application
geometry. Inspect actual captures, audit source/artifact hashes and cleanup,
and run affected web/types/lint/neighbor gates. Other-tenant, group/concurrent
queue, actual console execution, failed-editor/boot, C3, shared privacy and
human/final acceptance remain separate; no canonical status is promoted.

### 03-B3 inactive-enrollment execution contract

Local qualification now passes under CS-ADR-090; the
[ledger](../../../testing/coding-grading/inactive-enrollment-evidence.md)
retains the failed stale-session run, complete official/practice replays,
actual normal-session eviction controls and final regressions. This qualifies
only the fully inactive two-source fixture below, not a single-source Pause
action's business semantics, another tenant or complete B3/catalog acceptance.

Continue the existing official proof with the lab's recorded learner D, after
all eight submitted flows and before staff review/release. Do not create an
untracked persona or a second lifecycle. This is a bounded inactive-enrollment
proof, not another-tenant or whole access-catalog acceptance.

- Observe the same authenticated Member, tenant, active canonical enrollment,
  host membership and known submissions before changing the owned fixture.
- Learning.Enrollments and Courses.ProgramEnrollment can independently grant
  Learn. Pause the learner's own canonical enrollment through its status API
  and remove the owned course membership through the instructor's authorized
  Courses API. Require the original enrollment row to remain Paused, missing
  course progress and explicit denied Learn/workspace capabilities. Changing
  only one record is not an inactive fixture and cannot qualify a denial.
- Both families require eight actual API-403 denials: learner/private
  definitions, own runtime read/start/submit, queue, staff review and release.
  Use known IDs and structurally valid requests; no 404/400/500 substitution.
  Compare the authorized runtime and queue after every probe, without reading
  the denied learner's runtime as if it were still authorized.
- Require each family's five known UI destinations in both locales, through
  separate real Member contexts: activity enrollment gate plus four staff
  forbidden routes. Reuse document/RSC inspection and zero-worker assertions.
  Login, unavailable and missing-resource screens are not passing denials.
- In finally, restore both owned enrollment sources with their existing APIs,
  even when an assertion fails. Verify the original membership and enrollment
  IDs, active Learn capability, unchanged frozen runtime/queue and resumed
  authorized access. Do not reset grades, responses or attempt counters.
- Contract/candidate counterfactuals precede driver changes. The existing 21
  official cases/eight flows, 28 same-tenant API and 36 UI denials, B2/B3
  observations and eight practice cases stay mandatory. Missing or partial
  inactive rows invalidate the current official candidate. Raw identity,
  enrollment, code and credential details never enter the sanitized candidate.
- Gates: focused strict contracts and candidate privacy, narrow/full-web types,
  unsuppressed scoped lint, complete official and unchanged practice oracles,
  inspected denial captures, exact source/artifact/cleanup audit and applicable
  authorization/Quiz neighbors. Preserve failed reports; do not relax product
  policy or an oracle to obtain a pass.

### 03-B3 same-tenant UI denial qualification

CS-ADR-089 extends the existing official oracle with 36 mandatory UI denials,
not another lifecycle. Both families/locales and the outsider/independent
learner must reach explicit forbidden boundaries for known definition,
submission-list, grading-redirect and SpeedGrader URLs. Only the outsider's
activity is an enrollment negative; the enrolled Member's own activity stays
allowed. Keep the 28 actual API denials and every preceding observation.

Inspect actual document/RSC bodies, absence of private controls/runtime
workers and unchanged owner/subject runtime snapshots and queue. An installed
Next streamed-200 forbidden boundary needs visible denial and noindex; a
generic unavailable state, 404/500 or login redirect cannot qualify. This
does not change the API's strict HTTP-403 requirement. Pure counterfactuals,
candidate privacy and isolated Chrome controls precede the full application
gate. See the [execution ledger](../../../testing/coding-grading/ui-access-evidence.md).
Inactive enrollment, another tenant, reviewer context and complete catalog
acceptance remain separate, with no canonical promotion.

### 03-B3 reviewer selection qualification

Continue the picker-label finding in the current shell, not the shared UI
package. A closed picker must identify its selected queue learner/group and
attempt. Keyboard selection, previous/next, frozen viewer and grading panel
must agree on the same submission. When entering through a submission link,
navigation must update that identity as well as the index; a reload cannot
return to the previous learner because of a stale query parameter.

Component REDs precede the minimal shell repair. Extend the existing strict
official oracle with both families/locales' real keyboard selection, displayed
queue identity, frozen source/score, URL/reload consistency, return to the
original item and unchanged academic snapshots. Never edit grades to test
selection. Keep all preceding cases/observations and candidate redaction.
Run affected reviewer/Quiz regressions, strict types/lint and the whole
official host. This slice does not approve inactive/other-tenant access,
reviewer narrow/console layout, human UX or final 03/04 acceptance.

Close retained core requirements only with separate results for both families,
named negative cases, cleanup and source/artifact identities. No required skips
or silent fallback. Incompatible/unsupported environments remain explicit.
Production canvas, additional environments and instructor assistance do not
enter this slice; regressions in changed SDK/IDE consumers still block it.

Human review of basic readability, controls, recovery and navigation is separate
from screenshots and terminal success. Update the shared finding record and
the compact state; do not call the whole learner/reviewer phase complete from
the already qualified bounded official core alone.
