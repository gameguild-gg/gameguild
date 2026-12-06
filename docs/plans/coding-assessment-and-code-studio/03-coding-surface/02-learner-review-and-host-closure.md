# 03-B. Learner, review and host closure

Status: bounded solving/submission/review/release implemented and locally proved;
broader negatives and core integration acceptance remain open.
Preserved obligations: `CODE-UX-03/05/06`, `CODE-UI-03/04/05/06`.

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
or longer deadline is implied. The next independent row is **03-B2**; the
remaining public failed-boot, B2/B3 and final requirements are not inferred from
these named official checks. The separately observed
`CS-HOST-REQUEST-ERROR-PRIVACY` blocks final shared-host safety acceptance and
must not inherit C3's unrelated preference deferral.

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

## Coordination with part 04

Part 04 owns the tests, case selection and candidate reporting. Qualify
instructor override, regrade and weighted gradebook there using the existing
two-family course; do not create another course setup or calculation in the UI.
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

Close retained core requirements only with separate results for both families,
named negative cases, cleanup and source/artifact identities. No required skips
or silent fallback. Incompatible/unsupported environments remain explicit.
Production canvas, additional environments and instructor assistance do not
enter this slice; regressions in changed SDK/IDE consumers still block it.

Human review of basic readability, controls, recovery and navigation is separate
from screenshots and terminal success. Update the shared finding record and
the compact state; do not call the whole learner/reviewer phase complete from
the already qualified bounded official core alone.
