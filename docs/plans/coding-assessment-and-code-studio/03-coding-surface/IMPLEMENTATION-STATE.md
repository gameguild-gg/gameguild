# Coding surface implementation state

Updated: 2026-12-05. Current plan: [part 03](../03-coding-surface-and-web-integration.md).
Decision: CS-ADR-085. Historical execution: [archived ledger](../archive/part-03-before-rebuild-2026-12-04/03-coding-surface/IMPLEMENTATION-STATE.md).

## Current checkpoint

- Baseline: `feature/coding-grading`, HEAD `8d679aeb99`; prior uncommitted
  E2E-01 catalog/report work is preserved. Record a fresh identity before executing.
- Active row: **03-A1 / specification**, coordinated with `CODE-E2E-03`.
- Next action: map existing TS/backend parity and frozen-binding negatives to
  `CG-CONTRACT-PARITY-001` / `CG-CONTRACT-IDENTITY-001`; qualify the actual
  assertions before extending the official host cycle's missing cases.
- Initial allowed files: current catalog/evidence contracts and corresponding
  coding/adapter/API tests. Add production files only after a reproduced failure
  identifies the owner; record the reason and affected regressions.
- Initial gates: `G-CONTRACT`, `G-CATALOG`, applicable `G-API` in
  [QUALITY-GATES.md](./QUALITY-GATES.md). No heavy runtime is needed to inspect
  the contract mapping. Full API/browser/CI runs remain separately scheduled.
- Part 04's alignment (D-04-14, 2026-12-05) preserves this same next row and
  existing implementation. Its [compact state](../04-end-to-end-validation/IMPLEMENTATION-STATE.md)
  records the evidence handoff; the two plans do not run duplicate programs.

## Completion status

| Slice | State | Remaining obligation |
| --- | --- | --- |
| 03-A contracts and authoring | implemented foundation; qualification open | named parity/identity evidence, current authoring validation/reset coverage, failed C3 disposition |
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

## This planning change

Archived the previous execution plans, long ledger, old consumer snapshot and
gate recipes; reconstructed the current coordinator and three completion slices.
Preserved ADRs, all CS-REF/case IDs, prototype/reference material and unresolved
findings. No product implementation, live run or acceptance promotion occurs.

Documentation audit: `/tmp/audit-coding-plan03.mjs` exits 0; 104 Markdown
documents, 524 local links/anchors, all 17 archived documents unchanged apart
from link rebasing, 22 requirement rows unchanged, all 42 finding IDs preserved
and 34 declared command lines checked. Prior tracked/untracked implementation
changes and canonical capability status are unchanged. `git diff --check`
exits 0; no production reference uses the relocated prototype path.
The relocated prototype passes strict TypeScript and its 14 existing contract
tests (zero skips). No native/API/live-browser/build or CI gate was rerun.
Builder/Auditor: same agent, separate review pass; no independent/human approval.

## Checkpoint discipline

Replace the current checkpoint after each slice with the source identity,
allowed files, contract/test evidence, actual gate exits, runtime/human state,
first blocker and next action. Keep it compact. Extended chronology belongs
in a dated archive with a link here; do not append competing active instructions.
