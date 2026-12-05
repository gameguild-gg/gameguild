# 3.6.5. Learner and review experiences

Status: in progress; UX05-A1 offline cases and UX05-A2 shared solving/execution
are implemented, with A2's scoped closing gates passed in the shared ledger.
The typed A3 real-host harness is implemented. The 2026-12-04 closing replay
`host-solving-QrGu39/report.json` passes all eight original runtime cases on
the actual Next/Turbopack/API host, with non-admin owner and two enrolled
Member sessions. Each family's full-definition read now allows its Member
owner and denies its learner. API/security regressions, the full solution build
and full web strict types pass. Earlier host config/shell lint diagnostics and
remaining feedback/technical-negative observations stay recorded. This bounded
solving/access proof does not by itself close official grading or human acceptance.
Historical Suspense/reload and teacher-preview EOF failures remain recorded;
neither reproduces in this bounded replay. This is not a general HMR guarantee.
The separate `host-official-vuxUxn/report.json` now verifies the bounded
UX05-B/C core: nine cases, both families with correct/incorrect answers,
same-snapshot/key retry after backend commit, one attempt/round, immutable
review after teacher republication, withholding and actual released feedback
after refresh/new session. No errors/leaks/remaining workers/cleanup failures.
The shared lab now registers Code beside Quiz and supplies this same course
to the official core. `host-official-7Dnuif` passes all nine cases/four flows
using protected web preparation/reset, with 19 matched hashes and no errors,
leaks, remaining workers or cleanup failures. Its learner-ready preparation
does not answer for learners. Follow the
[manual walkthrough](../../../../../../testing/coding-grading/manual-core.md) and
[CORE-DELIVERY.md](../../../../CORE-DELIVERY.md), retaining technical/access negatives and
human acceptance rather than claiming the whole B/C or CS-REF matrix closed.
The full independence checkpoint is not a blanket entry requirement, but
affected SDK/IDE regressions remain mandatory. Full B/C acceptance stays open.
Gate: `CODE-UX-05`.
Depends on `CODE-UX-04`, with the named entry exception below.

Specific entry exception: CS-ADR-050 allows independent core preparation while
the global preference offline finding awaits separately scoped owner investigation.
CS-ADR-062 removes the former part-05 schedule. Carry the
exception explicitly; it neither closes C3 nor waives human acceptance, other
entry requirements or any learner/grading/security gate in this subplan.

## Invariants and boundaries

Apply [GOVERNANCE.md](../../../../03-coding-surface/GOVERNANCE.md). Surface owns solving/inspection views
and local diagnostics; host/grading own submission, authorization and release.
Consume frozen/redacted data and existing recovery contracts. Reviewer views
cannot restore mutable learner drafts or imply release through local execution.

## Outcome

Deliver a problem-solving experience, not a read-only teacher editor or a full
generic IDE. The instructor's learner preview and the actual learner must share
presentation logic while retaining different authorized effects and scratch state.

## Atomic sequence and terminal gates

Each row completes Specification -> Contract/schema -> Test -> Minimal
implementation -> Quality gate; see [QUALITY-GATES.md](./QUALITY-GATES.md).

| Slice | Specification | Contract / schema | Test oracle | Minimal implementation | Quality gate |
| --- | --- | --- | --- | --- | --- |
| UX05-A | solve both families using samples/custom input and diagnose errors | shared learner/preview props, immutable samples, scratch and authorized result states | expected/actual display, no-oracle output, stale/cancel/error states; scratch never changes teacher/academic data | focused problem/editor/cases/results views with usable narrow navigation | contract compilation + G-SURFACE/G-WEB + G-RUNTIME for CS-REF-03/04/14 |
| UX05-B | recover edits and submit the exact visible snapshot once | scoped recovery and official-submit intent/ack/retry contract | refresh/actor switch, duplicate click, retry, later edits and no silent reset | host recovery/submission integration and distinct submitted state | G-SURFACE/G-WEB + G-RUNTIME for CS-REF-07/15; affected API cases |
| UX05-C | inspect frozen attempts and show only authorized released feedback | reviewer read-only props and host pending/withheld/released read models | later teacher edits cannot change reviewed work; unreleased data withheld; feedback survives runtime failure | reviewer and learner feedback composition with adaptive regions | G-WEB + G-RUNTIME for CS-REF-16 + applicable quiz-grading protocol; persona walkthroughs |

### UX05-A execution checkpoints

Boundary decision: [CS-ADR-051](../../../../03-coding-surface/DECISIONS.md#cs-adr-051-prepare-learner-cases-independently-from-execution-and-grades).

1. **A1, offline case preparation:** define/compile public-only controlled
   practice state and component ports, then prove immutable public cases,
   personal copy/edit/duplicate/confirmed-delete, incomplete scalar buffers,
   missing versus empty expectations and context separation. Implement only
   the pure model and offline panel. Gate: strict package types, contract and
   component/model tests, architecture negatives, unsuppressed lint and affected
   existing consumers. This does not enable a run action or close runtime/API
   requirements; the current solver is not replaced by an unfinished panel.
2. **A2, solving composition and execution:** install the panel in the shared
   learner/preview workspace with focused problem/editor/case/result views.
   Reuse one existing execution owner. Specify and test known-expectation
   comparison versus no-oracle observation, including typed function input,
   cancellation, errors and stale results. No fabricated expected value,
   private reference solution, alternative executor or academic command.
   CS-ADR-052 records the owned console-frame contract: the textual WASI
   runtime explicitly does not support opening result files. Retain the failed
   file-return evidence, remove that assumption rather than adding a fallback,
   and use only its supported public channels. Validate record identity,
   multiplicity, scalar encoding and output budget; preserve unrelated logs.
   Scoped closure on 2026-11-24: complete package/consumer suites, strict
   types/lint, trusted worker build and isolated actual Monaco/WASI controls
   pass. Four UI flows, 18 layouts and five scalar observations are recorded
   in `ux05-a2-browser-cr11Bq/report.json`; this is not authenticated host,
   persona, official grading or human acceptance.
3. **A3, acceptance:** prove actual UI/runtime behavior for both families and
   current-source host/persona integration using the existing bounded harnesses.
   Keep CS-REF-03/04/14, human approval and official grading distinct. An A1
   component/type pass cannot promote these later gates.
   CS-ADR-053 now defines the typed driver behind the existing activity E2E
   entry, real Member browser credentials, the ordinary attempt baseline and
   strict no-practice-mutation/error/cleanup oracles. The original failures,
   including `host-solving-yCHX3G/report.json` (Suspense/reload), are historical
   evidence, not overwritten by the current pass. The 2026-12-03 repairs correct
   the observer's enrollment identity, missing COEP on the actual Turbopack
   worker bootstrap, and mobile header overflow. `host-solving-RBdSya` then
   passes eight cases and 24 layouts with zero mutations/leaks/remaining workers
   or cleanup errors. Fifteen source/artifact hashes match the closing tree.
   The later `host-solving-QGoLuh` replay qualifies the bounded protected-read
   repair as well: same contextual Edit guard, real owner 200/learner 403 for
   both families, explicit client failures and selected-tenant context. Its
   20 source/artifact hashes and 24 captures identify the actual proof. Preserve
   `host-solving-8znGPe`, whose new observer initially expected the wrong wire
   casing, as failed harness evidence with successful owned cleanup. Preserve
   baseline lint and remaining light-theme diagnostic contrast/failed-boot gaps
   in the ledger/register. Do not relax a required assertion, substitute an
   admin, or infer official grading from A3. The later separate official core
   evidence below does not turn this A3 proof into a grading oracle.

### UX05-B/C bounded official checkpoint

The host intent compiles against the existing canonical response, freezes every
file level and verifies matching attempt/revision/files before success. A
synchronous latch prevents duplicate captures. Any unconfirmed response keeps
the same bytes/key, including HTTP 400/422 because their status alone cannot
prove non-commit. Actor changes/unmount invalidate late callbacks; already
submitted work cannot restore/persist a newer local draft. Learner/reviewer
consumers install the existing Next Monaco worker configuration before use.
No SDK/IDE, backend/authentication or schema modification is required.

The named `test:browser:coding-cycle:core` gate in QUALITY-GATES.md verifies
the nine immutable UX05-B/C IDs before driver implementation and requires all
four real official flows. `host-official-vuxUxn` records 14 identities and 12
captures; `host-solving-QrGu39` separately regresses all original A3 cases.
The expanded 326-test host selection, full/isolated strict types, unsuppressed
changed-file lint, required security and shared quiz/grading contracts pass.
An editor-import failure preserves released feedback in a component control;
this is not the live failed-runtime negative. Canonical status is unchanged.

Next deliver the existing shared lab/lifecycle for human solving and review
using these fixtures. Live technical-error/access/concurrency negatives,
weighted gradebook, full visual/accessibility and human walkthrough obligations
remain in their current gates. Preserve the retained contrast and empty-delta
review-warning findings; do not create a future polishing phase to hide them.

## Work

1. Compose the problem, examples and constraints alongside a focused editor.
   Use adjustable regions and tabs for files, cases, results and available
   outputs. Preserve task context when changing tabs; avoid forcing simultaneous
   statement, file tree, canvas, terminal and results into narrow columns.
2. For functions, expose the signature/starter and typed sample cases without
   requiring transport boilerplate. For I/O, make batch input and expected
   output explicit. Render only environment actions proven by 3.6.3.
3. Add private-to-the-learner scratch cases. These are experimentation data, not
   official teacher cases or new attempts. Without a permitted expected value,
   show observed output rather than a correctness verdict. Never evaluate
   scratch inputs by sending a hidden reference solution to the browser.
4. Keep Run program, Run tests and Submit separate and clearly scoped. Display
   diagnostics and authorized case differences; distinguish pending, running,
   cancelled, error, pass and fail. Show when results describe an older file
   state. No local result changes the official grading workflow.
5. Integrate draft recovery keyed by tenant, learner, exercise revision and
   attempt. Explain available recovery through status, not misleading server
   Saved labels. Reset requires confirmation; server conflict/revision change
   cannot silently overwrite work. Cancel outstanding runs before context changes.
6. Make the submit boundary deterministic: capture the current editable file
   state once, route through the official host command and preserve idempotent
   retry behavior. Prevent double submission and accidental edits during capture.
   Store/display the acknowledgement and distinguish submitted code from later
   local changes. Do not run a second local grading pass merely to submit.
7. Integrate pending review, withheld result and released feedback through
   existing grading read models. Refresh/new session uses server truth. Already
   released feedback remains readable even if a compiler artifact cannot load.
8. Build reviewer inspection around the frozen revision, submitted files and
   authorized evidence. Do not load mutable learner drafts as the submission.
   Review commands remain host/grading actions, and local inspection runs do
   not regrade implicitly. Keep the existing reviewer permission checks.
9. Ensure narrow layouts, keyboard navigation and focus restoration work in
   solving and inspection, not only in teacher authoring. A visible graphics
   panel must not make the problem or execution errors inaccessible.

## Evidence and gate

- `CS-REF-03`, `04`, `14`, `15` and `16` pass using independent instructor,
  learner and reviewer sessions. Do not substitute SystemAdmin for a learner.
- Both families cover an incorrect attempt, correction, local tests, official
  submission and refresh. User-editable code agrees with the captured payload.
- Scratch activity and author-test produce no official submission/review effects.
- Cross-actor/revision recovery, protected files and private-case redaction
  remain covered by negative tests from `CODE-UX-02`.
- Official pending/released states come from the API. Duplicate-click and
  retry cases do not create duplicate academic work.
- Review inspects the original revision after a teacher changes the current
  exercise. A failed execution is never converted into a zero-grade fallback.
- Runtime unmount/disposal and layout behavior remain verified when switching
  real learner activities, not only in an isolated component fixture.

Use focused Vitest/component checks first, then one-worker real-browser flows.
Follow the quiz-grading agent protocol for shared review/release/result paths;
do not alter authentication/MFA or unrelated suites to facilitate a coding test.

Update consumers, decisions and actual evidence in the part 3 trackers. Next:
[3.6.6](./06-web-integration-and-acceptance.md).
