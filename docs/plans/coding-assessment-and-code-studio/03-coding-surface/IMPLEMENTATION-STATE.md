# Coding surface implementation state

Updated: 2026-12-05. Current plan: [part 03](../03-coding-surface-and-web-integration.md).
Decision: CS-ADR-085. Historical execution: [archived ledger](../archive/part-03-before-rebuild-2026-12-04/03-coding-surface/IMPLEMENTATION-STATE.md).

## Current checkpoint

- Branch: `feature/coding-grading`. E2E-01 and plans/history are committed in
  `8529561850` and `ad0ed4fc22`; the web import-resolution repair is `5006cef0be`.
- **03-A1 is locally qualified at the contract layer**, paired with E2E-03.
  Exact commands, counts, source/report hashes and limits are in
  [contract-evidence.md](../../../testing/coding-grading/contract-evidence.md), D-04-15.
  Both languages execute the same 40 rows; publication and frozen identity use
  existing assertions plus missing negatives. Canonical statuses are unchanged.
- Active next row: **03-A2 / specification**. Map existing candidate/reference,
  stale validation, destructive-change cancellation and exact save/publication
  assertions to `CG-AUTHOR-VALIDATE-001`, `CG-AUTHOR-RESET-001` and the eight C3 IDs.
  Qualify those assertions before adding behavior or rerunning a heavy proof.
- Initial allowed files: current authoring/validation/persistence tests and
  corresponding catalog/evidence mapping. Add production files only for a
  demonstrated owner-scoped failure; preserve the single Learning writer.
- Next gates: applicable `G-SURFACE`, `G-WEB`, `G-AUTHOR-HOST` in
  [QUALITY-GATES.md](./QUALITY-GATES.md). Runtime candidate checks need actual
  execution; preserve C3's complete error/cleanup oracle and existing exception.
- Part 04 records the same handoff in its
  [compact state](../04-end-to-end-validation/IMPLEMENTATION-STATE.md).

## Completion status

| Slice | State | Remaining obligation |
| --- | --- | --- |
| 03-A contracts and authoring | 03-A1 contract-qualified; authoring closure open | current validation/reset/save/publication coverage and failed C3 disposition; broader HTTP negatives remain E2E-03/04 |
| 03-B learner/reviewer/host | bounded local core qualified; closure open | named technical/access/gradebook negatives, retained feedback fixes and natural-navigation/basic usability evidence |
| 03-C acceptance/handoff | open | human academic walkthrough, affected regressions, source-matching builds and E2E-00 CI |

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

- `CS-HOST-OFFLINE-PREFERENCES`: C3 full oracle remains nonpassing despite eight
  completed functional rows. CS-ADR-050 defers the unrelated global owner's
  repair; independent work may continue. This is no C3 pass or general waiver.
- `CS-REVIEW-EMPTY-DELTA-WARNING` and
  `CS-SURFACE-LIGHT-DIAGNOSTIC-CONTRAST`: core feedback fixes retained in 03-B.
- Remaining named negatives, regrade/override, gradebook, human review and
  root orchestration/CI are unqualified. Check code before calling them missing.
- Additional environments/canvas -> 05; broader UX -> 06; languages -> 07.
  Preserve affected SDK/IDE regression gates and the shared findings register.

## Latest gate result

03-A1: 1,609 distinct selected tests pass with zero failures/skips: coding 147,
adapter 16, host 72, CodeAdapter 242, Courses coding 392, Authorization security
176, Authentication security/context 177, API architecture/security 372 and
catalog 15. Strict package/proof/full-web types and scoped lint pass; applicable
.NET builds are warning-clean. The 4 GB web-check OOM and subsequent TS5097
failure/rerun are retained in the evidence, not counted as passes.

The same-agent Auditor verifies the actual Vitest/TRX 40-row family/case sets.
No live browser/native WASM/official-worker or remote CI gate ran; human and
canonical acceptance remain open. The previous rebuild/link/prototype audit is
preserved by `ad0ed4fc22` and the archives, not rerun as application evidence.

## Checkpoint discipline

Replace the current checkpoint after each slice with the source identity,
allowed files, contract/test evidence, actual gate exits, runtime/human state,
first blocker and next action. Keep it compact. Extended chronology belongs
in a dated archive with a link here; do not append competing active instructions.
