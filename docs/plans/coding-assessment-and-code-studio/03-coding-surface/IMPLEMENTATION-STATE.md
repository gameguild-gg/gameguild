# Coding surface implementation state

Updated: 2026-12-05. Current plan: [part 03](../03-coding-surface-and-web-integration.md).
Decision: CS-ADR-085. Historical execution: [archived ledger](../archive/part-03-before-rebuild-2026-12-04/03-coding-surface/IMPLEMENTATION-STATE.md).

## Current checkpoint

- Branch: `feature/coding-grading`. E2E-01 and plans/history are committed in
  `8529561850` and `ad0ed4fc22`; the web import-resolution repair is `5006cef0be`.
- 03-A1's contract qualification is committed in `974e0ef07d`; its
  [evidence](../../../testing/coding-grading/contract-evidence.md), D-04-15,
  remains bounded to its actual TS/C# assertions. No canonical status changed.
- **03-A2 contract/component/native-runtime checks pass**, paired with E2E-04.
  [Authoring evidence](../../../testing/coding-grading/authoring-evidence.md),
  D-04-16, records 844 selected tests, six real WASM rows, exact source hashes
  and the current working-tree test/proof-config changes. That A2 slice changed
  no product source; B1's separate owned executor/adapter repair is described below.
- **C3 and full 03-A remain nonpassing**: `host-authoring-vMJTDX` completes all
  eight functional rows, then exits 1 for three uncaught offline Server Action
  fetch errors. Cleanup succeeds and compiler/academic commands stay zero.
  `candidate-M29Z8v` promotes no case. CS-ADR-050/062's separate owner-scoped
  investigation remains deferred; exact global caller attribution is not proved.
- Active row: **03-B1 / bounded repair qualified; named application negatives open**,
  with E2E-03/04. [Technical/recovery evidence](../../../testing/coding-grading/technical-recovery-evidence.md)
  records actual commands, source identities, RED/GREEN and remaining acceptance.
  D-04-17 records the user's decision to distinguish student compile/link/runtime
  outcomes from wrong answers while keeping infrastructure/cancellation failures
  without an academic receipt. The old boolean-only transport reproduced the
  category loss; the current contract now requires closed `outcomes` categories.
- Allowed changes: owned executor contracts/mapper/worker and CodeAdapter reader,
  scoring/feedback/cancellation guard; their native/C# regressions and existing
  surface/submission-intent tests. No SDK/IDE, platform/schema/migration, generic
  grading production, authentication or `dev:fast` change is involved.
- Current checks pass: surface 465, web 370, executor 258, CodeAdapter 276,
  Assessments 463, native 21, actual C# worker transport 10 and the mandatory
  focused security/architecture selections. Strict types, scoped unsuppressed
  lint, catalog, host contracts, consumers and Quiz/Grading contracts also pass.
- Unchanged real-host oracles pass: `host-official-Limng6` has nine IDs/four
  correct-wrong flows; `host-solving-8jeiCE` has all eight A3 IDs. The user-approved
  retained `basic-coding` reset used the existing UI. Both owned API/web processes
  stop normally and the fixture manifest is removed after teardown.
- **New safety blocker, not waived:** `CS-HOST-REQUEST-ERROR-PRIVACY` records
  unredacted headers/cookie in shared web instrumentation after a server stream
  error. Browser/academic oracles pass, but do not certify global server logs.
  The raw local log is mode 0600; no credential is copied into evidence/candidates.
  Final shared-host/03/04 safety acceptance needs the web owner's repair.
- Next action: integrate the named technical cases at the authorized application
  boundary, preserving the original 8/9 oracles. Apply the affected recipes in
  [QUALITY-GATES.md](./QUALITY-GATES.md); do not repeat qualified native work
  without a source change or rerun/weaken C3 merely to obtain green.
- Part 04 records the same handoff in its
  [compact state](../04-end-to-end-validation/IMPLEMENTATION-STATE.md).

## Completion status

| Slice | State | Remaining obligation |
| --- | --- | --- |
| 03-A contracts and authoring | contract/component/native-runtime qualified; full host closure still failed | scoped global-owner investigation and unchanged error-free C3; broader HTTP negatives remain E2E-03/04 |
| 03-B learner/reviewer/host | bounded local core qualified; closure open | named technical/access/gradebook negatives, retained feedback fixes and natural-navigation/basic usability evidence |
| 03-C acceptance/handoff | open; shared-host privacy closure blocked | request-error log/telemetry redaction, human academic walkthrough, final builds and E2E-00 CI |

These are workflow checkpoints, not canonical capability statuses.
Old gate/requirement IDs remain in [TRACEABILITY.md](./TRACEABILITY.md).

## Evidence to retain

- `host-solving-QrGu39`: eight A3 cases and both families' protected reads pass.
- `host-official-vuxUxn`: nine official cases/four correct-wrong flows pass.
- `host-official-7Dnuif`: the same official core passes through shared web-lab
  prepare/reset. The lab is implemented; do not build another lifecycle.
- E2E-01: 57 catalog cases (54 core), 25 original host IDs, 22 requirement
  mappings, 39 legacy assertion dispositions; 15 focused tests plus 15 source
  oracle tests passed in the preceding slice. Candidate conversion never
  promotes canonical status; prior counts remain 30 partial, 26 harness-gap,
  one scoped not-applicable, zero canonical passes.
- User evidence: code executed as instructor and learner. Full grading,
  release/gradebook and usability acceptance have not been confirmed.

Full commands/source identities are retained in the archive. Match their scope
before reuse; report replay is not a fresh runtime test.

## Open defects and limitations

- `CS-HOST-REQUEST-ERROR-PRIVACY`: confirmed shared-web request logging exposes
  credential-bearing headers. Exact stream-abort cause is unproved. This blocks
  final safety acceptance and is not included in CS-ADR-050's unrelated deferral.
- `CS-HOST-OFFLINE-PREFERENCES`: original and fresh C3 full oracles remain
  nonpassing despite eight completed functional rows. CS-ADR-050/062 retain
  the unrelated owner investigation's deferral; independent work may continue.
  This is no C3 pass, exact attribution or general waiver.
- `CS-REVIEW-EMPTY-DELTA-WARNING` and
  `CS-SURFACE-LIGHT-DIAGNOSTIC-CONTRAST`: core feedback fixes retained in 03-B.
- Remaining named negatives, regrade/override, gradebook, human review and
  root orchestration/CI are unqualified. Check code before calling them missing.
- Additional environments/canvas -> 05; broader UX -> 06; languages -> 07.
  Preserve affected SDK/IDE regression gates and the shared findings register.

## Latest gate result

03-B1's owned receipt now retains student categories and rejects unavailable
evidence; budgets, score weights and the generic academic workflow are intact.
Native/transport and full affected test selections pass with zero selected
failures/skips. Actual official/practice entrypoints exit 0 through the shared
web lifecycle with warning-clean builds and no browser/cleanup failures.

The same-agent Auditor reapplies both source validators and candidate mapper,
verifies 21 native observations and 75 source/built fingerprint comparisons,
and inspects wide/narrow captures. Canonical status remains unchanged. The
separately observed server-log privacy defect stays a final safety blocker;
known B2 copy/contrast defects remain visible in captures. This is not full
03-B1, failed C3, human, final-build or remote-CI acceptance. Earlier A1/A2
evidence retains its own source and scope rather than becoming a new run.

## Checkpoint discipline

Replace the current checkpoint after each slice with the source identity,
allowed files, contract/test evidence, actual gate exits, runtime/human state,
first blocker and next action. Keep it compact. Extended chronology belongs
in a dated archive with a link here; do not append competing active instructions.
