# Coding completion and shared grading validation

Approved scope: 2026-12-09. Decisions: CS-ADR-103 and D-04-20.
Status: delivery selection/reporting locally qualified under CS-ADR-104 /
D-04-21; essential runtime and final acceptance remain open.

This is the authoritative delivery boundary for parts 03/04 and their testing
protocol. It refines CS-ADR-084/085's completion scope. Historical reports and
ADRs retain their original assertions and results. The broader workflow matrix
now belongs to the [Code + Quiz grading plan](../grading-cross-adapter-validation/README.md).
That program follows coding-core acceptance and has no dependency on completing
coding environments (05), coding UX (06), languages (07) or Code Studio (08).

## Invariants and ownership

- Coding owns exercise definitions, source files, public/private technical
  tests, execution diagnostics and translation through CodeAdapter.
- Shared grading owns attempts, review policies, rounds, academic scores,
  release and gradebook rules. Code and Quiz integrate through separate adapters.
- The web/API host owns authenticated actor/tenant contexts and persistence.
  Emception remains an independent technical tool. The dependency graph in
  [GOVERNANCE.md](./03-coding-surface/GOVERNANCE.md) is unchanged.
- Preserve existing tests, frozen source/artifact identities and historical
  migrations. No failure becomes a pass, optional skip or zero grade through
  this scope change. The approved selector/report implementation is tracked in
  [delivery-scope evidence](../../testing/coding-grading/delivery-scope-evidence.md).
  It changes no product behavior, historical report or canonical status.
- A demonstrated leak, unauthorized mutation, lost answer, wrong academic
  result or broken essential flow must be repaired before coding acceptance,
  even when its cause belongs to shared grading or the host.

## Required now: parts 03/04

Both scalar `function` and `standard-io` exercises in the supported C++/WASI
environment must independently pass the following delivery, in the same course.

| Requirement | Required observation | Owner |
| --- | --- | --- |
| Authoring | create, validate reference/incorrect work, save/reopen and publish the exact acknowledged definition; recover incomplete work | 03-A / E2E-03/04 |
| Solving and practice | public delivery, usable editor/input/output, correct/wrong execution and recoverable edits; no academic effect from practice | 03-B / E2E-04 |
| Submission | exact visible code, immutable revision and response, safe retry without duplicate academic work | 03-B / E2E-03/04 |
| Official grading | real automatic result and instructor review, known correct/wrong outcomes, meaningful technical diagnostics | 03-B / E2E-03/04 |
| Release and result | retained results remain hidden; explicit release exposes only the intended learner's score/feedback after refresh and new login | 03-B / E2E-04 |
| Basic gradebook | each released assessment agrees with its official score/maxScore; the current simple course total agrees; practice and withheld results disclose or contribute nothing unauthorized | E2E-03/04 and 03-C2 |
| Essential safety/recovery | preserve current technical negatives and actor/tenant/private-file protections; result reading survives editor/runtime failure; owned workers and fixtures clean up | 03-A/B and affected consumer gates |
| Quiz regression | existing Quiz automatic and instructor-review paths still submit, withhold/release and show the expected result | G-QUIZ-CORE / E2E-06 |
| Final acceptance | same web-prepared fixtures, explicit human academic walkthrough, affected strict tests/builds and actual selected CI evidence | 03-C / E2E-00/05/06/07 |

Retain the already qualified complete 21-case official and eight-case practice
oracles, including staff review/revoke/restore and prior access/concurrency
observations. Do not remove these assertions to make the new scope smaller.
Re-run them when their sources/dependencies change or for final integration;
documentation edits and unaffected steps do not require repeated heavy runs.

The simple gradebook proof is independently specified and registered in E2E-01
as the two `CG-*-BASIC-GRADEBOOK-001` cases, now locally qualified by
CS-ADR-109 / D-04-26's complete actual source below.
The existing `CG-*-GRADEBOOK-001` cases also
require zero/positive weights and replay: a basic proof cannot pass those full
cases. Report the bounded observation separately and keep the broader cases open.

CS-ADR-108 / D-04-25 implements its missing simple-course prerequisite in
`915b21805a`: one owned 100% grade group and exact selected-family placements
through the existing protected web laboratory. Strict ownership, read-only
verification and safe reset/partial-recovery controls pass locally. Complete
current-source official/practice regressions and their paired provenance/
cleanup audit also pass; actual crash/lost-receipt recovery is not inferred.
See the
[fixture ledger](../../testing/coding-grading/basic-gradebook-fixture-evidence.md)
for actual replay results and limits. Preparation/reset cannot qualify either
BASIC-GRADEBOOK score/total case. CS-ADR-109 / D-04-26 now binds those two
stable IDs only to the complete extended 23-case/20-observation official
oracle. Source eligibility alone is not qualification: four failed actual
replays retain zero-pass candidates. The current complete official source
`host-official-7PY0XB` / `candidate-ZG7Y6O` passes all 23 cases/twenty rows,
and unchanged practice `host-solving-H2TjPP` / `candidate-leuntJ` passes eight
cases, with exact paired evidence/cleanup audited and no reported errors.
See [academic evidence](../../testing/coding-grading/basic-gradebook-evidence.md)
for owning repairs, failed receipts and bounded qualification. The broader matrix and all
canonical statuses remain unchanged.

## Transferred: joint Code + Quiz program

These are pending obligations with a new delivery owner, not approved behavior.
The shared plan records their atomic work, gates and adapter applicability.

| Existing obligation / identity | Joint plan owner | Boundary retained in coding |
| --- | --- | --- |
| Real groups, collective submissions and group review; CS-ADR-098/101/102's remaining group obligation; `QG-REVIEW-COLLECTIVE-001`, `QG-ACCESS-COLLECTIVE-001` | GV-02 | individual author/learner/reviewer workflow and existing group regression tests remain intact |
| Distinct-reviewer competition, release/regrade races, obsolete rounds and wider role/grant permutations | GV-02 | preserve current competing/stale/revoked staff tests and essential authorization; no known overwrite or access defect is deferred |
| `CG-FUNCTION-REGRADE-001`, `CG-STANDARD-IO-REGRADE-001`, `QG-LIFECYCLE-REGRADE-001` | GV-03 | frozen initial submission/review/release and adapter contracts remain required |
| `CG-FUNCTION-OVERRIDE-001`, `CG-STANDARD-IO-OVERRIDE-001` and equivalent Quiz instructor-score behavior | GV-03 | normal instructor review and the released chosen score must work now |
| `CG-FUNCTION-GRADEBOOK-001`, `CG-STANDARD-IO-GRADEBOOK-001`, `QG-LIFECYCLE-WEIGHT-ZERO-001`, `QG-LIFECYCLE-WEIGHTED-001`; attempts/contribution permutations | GV-03 | basic released assessment and simple course-total agreement remain required now |
| Automatic/manual/scheduled release combinations, self/peer/AI review combinations, deadlines and operational recovery | GV-03 | automatic evaluation plus instructor review and explicit release remain required; exercise only each adapter's declared capabilities |
| Full shared SpeedGrader/review/gradebook UX and a mixed Code + Quiz course | GV-04 | readable, keyboard-usable coding review/result controls remain required; Quiz smoke runs now |
| Additional automatic `review-ready`/`released` lab checkpoints and broad crash/environment-recreation/concurrent-operator matrix | GV-01/04 | current prepare/verify/reset, owned partial-failure cleanup and unanswered `learner-ready` must work |

Group-specific and advanced-policy cases that have no catalog ID yet must be
registered during GV-01. The table is an ownership mapping, not a new capability
catalog. Reuse the existing Quiz and Code case IDs; do not create duplicate cases
merely to move them between plans. Unsupported adapter combinations need an
explicit capability disposition, never a fabricated successful execution.

## Evidence and executable selection

The initial 57 cases and their original oracles are preserved. The current
catalog adds two bounded gradebook obligations: 59 cases, 56 technical core,
50 coding-completion, six shared-grading and three later/limitation cases.
Typed delivery selection and JSON/Markdown summaries are locally qualified;
fixed host drivers and canonical status are unchanged. E2E-01's implemented
scope contract follows these requirements:

1. Specify delivery ownership separately from technical/canonical status and
   map the current IDs to coding completion or shared grading obligations.
2. Validate the typed selection/report contract; independently test unknown,
   empty, omitted-required, duplicate and failed-source selections.
3. Implement the smallest catalog/orchestration change preserving every stable
   ID, full existing source oracle and canonical status. Old reports keep their
   original commit, hashes, counts and interpretation.
4. Run G-CATALOG and the affected source/selection tests. Record the actual
   available commands. Planned root coding commands remain unavailable until
   implemented and tested; no filtered old report counts as a new execution.

After all required sources are qualified, a coding-completion report can pass its explicitly
declared scope while the separately owned advanced matrix remains pending.
It cannot claim the entire grading platform or every catalog case passed.
Any selected current source oracle must still pass in full. Re-scoping its
execution would require a separate contract/evidence change preserving the
original oracle, not silently dropping failing observations.

## Known failures and next order

- `CS-HOST-OFFLINE-PREFERENCES` / C3 remains nonpassing with its existing
  owner-scoped investigation. This grading split does not waive the required
  error-free authoring gate or attribute the error to a different subsystem.
- `CS-HOST-INITIAL-SOLVING-READINESS` still needs causal startup evidence.
  A later warm pass does not establish a durable repair.
- `CS-HOST-SERVER-ACTION-RESPONSE` preserves the nonpassing complete replay
  `host-official-EoeHFr` / `candidate-7NQaEZ`: eight academic flows complete,
  but an uncaught generic response error invalidates the whole oracle and no
  candidate case passes. Owned cleanup succeeds. Keep attribution open;
  no clean repeat, lab guard repair or C3 exception establishes its cause.
- CS-ADR-105 qualifies isolated recovery; CS-ADR-106 adds actual authenticated
  learner frozen-source/released-result reading under local Monaco/public-
  manifest connection failure, with unchanged state and normal reload in both
  families. Preserve the complete official/practice oracles and exact source
  receipts. This does not close startup/C3 or all feedback/UX acceptance.
- `CS-SURFACE-EDITOR-FAILURE-CONTRAST` is locally qualified under CS-ADR-107 /
  D-04-24: independent and real-host REDs precede one owned foreground repair;
  all eight actual family/fault/theme recovery rows and both complete hosts
  pass, with affected gates and exact paired provenance/cleanup. The related
  retained-session failure is repaired only in the harness through existing
  verified Member renewal, without changing auth policy. Preserve the failed
  receipts in the [contrast ledger](../../testing/coding-grading/editor-failure-contrast-evidence.md).
  This is not startup/C3, full UI/UX, human, canonical or 03/04 approval.
- Prior qualified staff/revocation, privacy and technical cases stay qualified
  only for their recorded source; preserve their ledgers and remaining limits.

E2E-01 scope/selection/reporting and bounded basic-gradebook source integration
are locally qualified. Execution order: retain essential authoring/startup/
editor-failure obligations; prove G-QUIZ-CORE with the missing essential
refresh/fresh-Member result readback first; complete the
human walkthrough, affected builds and final CI. Fix only demonstrated causes
through the owning module. Do not restart groups or advanced grading policies
as a prerequisite to this delivery.

## Documentation gate

For scope-documentation changes, G-DOC is `git diff --check` plus local-link, stable-ID,
command-existence and ownership audits. No API/compiler restart or product test
pass is inferred. Update both live states and the joint state; preserve pending
technical results and record the next executable slice.
