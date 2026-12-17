# 3.6.4. Instructor authoring and exercise validation

Status: independent UX04-A package task views implemented and locally validated
and committed as `d087071dcc` on 2026-11-23 (CS-ADR-044). UX04-B owned
implementation, terminal, offline-preview and unchanged six-case native gates
pass after restoring OS headroom (`exercise-check-6gYJ2l`, 2026-11-24).
Checkpoint `b20894e38b` includes the authorized optional program-start correction
and compatibility controls (CS-ADR-045/046); prior failures stay recorded.
UX04-C's C1 document/publication/acknowledgement preparation passes its scoped
terminal gates. The user rejected legacy adoption: older screenshots were only
implementation testing. C2 installs the current controlled task surface in
Learning and consolidates both definition routes, without old-editor fallback.
Its terminal closing audit passes with 208 host cases, strict types/lint and
package/retained-UI regressions. C3 actual-host/human proof and whole
`CODE-UX-04` acceptance remain open. Final phase
entry/acceptance still depends on `CODE-UX-03`; advancing an independent row
does not waive its runtime or human gates. See the single implementation ledger
for failed proofs, scoped migration boundaries and next action.

C3's earlier real-host run reproduced a blocking Code publication defect:
the returned draft base is 3 while the actual published content version is 2.
The web no longer assumes an increment; it requires exact agreement with the
published identity/version and frozen candidate. Its 227 focused host checks
pass, but they do not close real publication. The user-authorized correction
to Code's preparation participant now stages changes without saving, and checks
scope before mutation. Its final 194-case CodeAdapter gate and 541 selected
Courses/Quiz/Authorization/Authentication regressions pass, with zero skips.
Three API/full-solution build attempts were interrupted at the OS memory
reserve, not accepted as green. The subsequent user-authorized OS-managed
complete strict Debug solution build passed with zero warnings/errors in
00:25:33.25, including the changed API and test assemblies, without disabling
checks or changing launcher defaults. Current API architecture/security test
execution now passes all 302 selected cases. The real-host rerun completes all
eight functional cases, including both-family publication/reopen, and the
desktop/mobile captures have been inspected. It still correctly exits 1 for
uncaught offline Server Action fetch failures; global preference synchronizers
need owner diagnosis/authorization before alteration. The user explicitly
deferred investigation to its global owner (CS-ADR-050); CS-ADR-062 withdraws
the former part-05 schedule, allowing independent core
continuation with the exception recorded. Keep C3 and human acceptance open,
retain failed reports and the unchanged error-free oracle.
Do not waive the invariant, reuse an old binary or reclassify the pending proof
as post-04 polish (CS-ADR-049).

## Invariants and boundaries

Apply [GOVERNANCE.md](../../../../03-coding-surface/GOVERNANCE.md). Implement the accepted 01a interactions
inside owned surface/host boundaries using 3.6.2 contracts. Forms start no
compiler; reference data stays protected; academic settings stay with grading.
Do not copy prototype state into a competing persistence/schema layer.

## Outcome

An instructor creates and verifies a complete coding exercise without needing
JSON, hidden IDE controls or knowledge of the current component implementation.
The starting point is the teaching task, not a preloaded graphics demo.

The [deferred instructor proposals](../IMPLEMENTATION-STATE.md#deferred-corrections-and-instructor-controls---2026-11-22)
cover supplied-versus-learner-written code, file freedom and editor assistance.
Before implementing them in UX04-A, specify compatible choices and complete the
affected UX02 contracts/tests. Recording these proposals does not approve their
defaults, add a new exercise family or move grading policy into this surface.

## Atomic sequence and terminal gates

Each row completes Specification -> Contract/schema -> Test -> Minimal
implementation -> Quality gate; see [QUALITY-GATES.md](./QUALITY-GATES.md).

| Slice | Specification | Contract / schema | Test oracle | Minimal implementation | Quality gate |
| --- | --- | --- | --- | --- | --- |
| UX04-A | blank-to-complete authoring for both families with compatible defaults | task props/events, signature-derived fields and case operations over accepted draft | typed edits/duplicates/deletes, field errors, no lost navigation state and no runtime boot | Problem/Environment/Starter/Tests task views and compact case editor | contract compilation + G-SURFACE + affected G-WEB + G-AUTHORING; inspect adopted UXP-02 behavior |
| UX04-B | prepare and validate correct/wrong solutions; faithful learner preview | candidate-bound validation and redacted preview ports with isolated scratch | reference passes, wrong solution fails, edits stale results; non-default preview reflects draft without private canary | validation preparation/results and shared solving preview | G-SURFACE + G-WEB + G-RUNTIME for CS-REF-05/19 |
| UX04-C | save/reopen, change impact, conflict recovery and constrained layouts | existing persistence/status ports and lossless transformation intents | save failure is not Saved; cancel preserves input; keyboard/focus and task controls survive panel changes | real persistence/recovery integration and adaptive authoring composition | G-SURFACE + G-WEB + focused G-RUNTIME for CS-REF-01/02/08; instructor walkthrough |

### UX04-C execution checkpoints

1. **C1, document preparation:** typed read-only adapters reopen incomplete
   drafts, compile complete publication candidates and validate exact host
   acknowledgements. Contract compilation precedes independent RED and minimal
   behavior. Gate: G-WEB, including `learning-authoring-document-contracts.test.ts`,
   `learning-authoring-document.test.ts`, existing publication/persistence tests
   and the six-consumer baseline; strict changed-file lint and web types.
2. **C2, controlled Learning composition:** bind the task surface to the one
   existing lesson coordinator, not the direct published upsert. Older stored
   test assignments do not create a compatibility obligation. The user confirmed
   the screenshot was disposable implementation testing. Do not add adoption,
   an old-editor fallback or a legacy decoder; accept the current contract and
   show unsupported data explicitly without deleting or silently resetting it.
3. **C3, acceptance:** prove actual-host save/reopen, failures, conflict recovery,
   panel/focus/layout behavior and removal of superseded owned forms after all
   their consumers migrate. Component mocks alone cannot close this checkpoint
   or the separate human/official grading gates.

C3 reuses the existing `coding-definition-authoring-browser-e2e.mjs` test entry,
not a new human scenario CLI. Its typed driver and Node-tested completion guard
must run against loopback Next/API only, with explicit `E2E_RUN=1`. The instructor
is a fresh non-admin Member who owns the fixture course. Seed empty Code content
through existing API endpoints; author both families through the actual UI,
including an incomplete numeric buffer, Monaco source and public/private cases.
Require all eight named cases: both-family draft/reopen and publication/reopen,
real revision conflict/recovery, an offline save/retry, context navigation and
desktop/mobile controls. No compiler or academic command is needed for these
form workflows. An isolated unprivileged account may remain; course/content
cleanup failures are recorded and fail acceptance. Never dump credentials,
cookies, complete private authoring payloads or tokens into evidence.

## Work

UX04-A exposes `CodingAuthoringSurface` over the existing incomplete draft.
UX04-B supplies local exercise checks and a redacted learner preview. UX04-C/C2
now installs it through the existing Learning writer and redirects both owned
definition routes to that editor. Superseded owned forms are removed only after
zero-consumer/replacement-test controls. The C3 actual-host
save/reopen/recovery/layout and human walkthrough remain required, not silently
dropped because package tests pass.

1. Implement a dedicated authoring surface with a simple exercise-family
   selector and task views: Problem, Environment, Starter code, Tests, Validate
   exercise. The last task checks exercise preparation, not learner grading;
   keep its explicit name in the tab, heading and localized labels.
   Use the accepted draft and typed family registry. Shared state survives view
   changes; navigation is not restricted to a linear wizard.
2. Provide space according to the task: full-width problem/case editing, a
   selected-case inspector beside code where useful, and a preview-focused view.
   Panels resize/collapse without losing the selection or text. Consume the
   available Learning content area; do not rebuild global navigation or nest
   decorative cards around every work area.
3. Problem editing covers statement, examples, constraints and permitted
   supporting material using the repository's existing content primitives. Show
   the same structured examples and instructions in the learner preview. Do not
   show only an entry-point summary where the problem belongs.
4. Environment editing separates language from runtime/libraries and explains
   unavailable configurations through actionable states. Generate a suitable
   starter for the chosen family/environment when supported. Never replace
   authored files with a preset implicitly or enable an untested combination.
5. Starter-code editing exposes file names, editable/read-only status and allowed
   learner-created files. Keep reference solutions separate, protected and easy
   for the instructor to inspect. Author-test runs a copy; it never replaces the
   learner starter with the correct answer.
6. Implement type-specific configuration and cases as described below. Keep
   technical expected results distinct from grading settings. Existing academic
   controls may be composed from grading through explicit ports; do not create
   a second score/review policy implementation in coding-surface.
7. Validate the current candidate against its reference solution and one or
   more deliberately wrong solutions. Report failures by case, including
   infrastructure failures, and invalidate success after changes. A reference
   solution is a powerful authoring aid, not a hidden requirement for manual
   review activities. Never manufacture expected output when no oracle exists.
8. Provide a separate learner-preview action using the same learner components
   and redacted projection, with independent scratch files. Teacher full-case
   validation is not learner preview and must not share private VFS/storage with
   it. Neither action enrolls, submits, grades or releases anything officially.
9. Integrate host persistence ports, dirty/saving/saved/error/conflict states,
   retry and recovery. Confirm destructive type/environment/signature/reset
   actions with a concrete impact summary; cancellation is lossless. Use field
   errors and a navigable summary without moving the whole workbench vertically.

## Family-specific configuration

| Concern | Function | Standard I/O |
| --- | --- | --- |
| Setup | one signature, named parameters, return type, entry source | entry source and applicable execution settings |
| Starter | function stub matching the signature; permitted surrounding code | suitable program scaffold; not an unrelated canvas demo |
| Cases | typed arguments and expected return aligned to the signature | stdin, explicit expected stdout, optional stderr/exit status |
| Editing | structured inputs; optional raw view only if it roundtrips safely | multiline fields showing whitespace/line boundaries when relevant |
| Validation | signature changes reconcile cases atomically | absent expectation differs from intentional empty output |

Both families need compact case navigation, meaningful names, duplicate/delete,
public/private indication, per-case diagnostics and edge-case coverage. Avoid
exposing irrelevant test kinds. Function console diagnostics may still be useful;
restricting case kinds must not hide all stdout/stderr from a function run.

Do not introduce broad matching policies such as regex/tolerance merely because
a competitor offers them. Existing comparison semantics must be visible and
correct; a new comparator requires domain/runtime/server parity and tests.

## Evidence and gate

- `CS-REF-01`, `02`, `05`, `08` and `19` pass on both fresh and reopened data.
- Unit/component tests cover drafts, field errors, keyboard/focus, case selection,
  duplication and cancelled transformations; no backend/compiler is needed just
  to edit those fields.
- Browser tests create each family through the real UI, save and reopen it,
  validate a correct and an incorrect solution, then open redacted learner preview.
- A small instructor walkthrough verifies task completion without JSON,
  misplaced controls or loss of work. Record pending human feedback honestly.
- The host no longer owns family-specific form components or injects them into
  a generic output/explorer slot. Remove superseded owned code only after its
  consumers have moved; keep unrelated consumers and upstream code intact.

Update the part 3 trackers with actual commands and observations. Next:
[3.6.5](./05-learner-and-review-experiences.md).
