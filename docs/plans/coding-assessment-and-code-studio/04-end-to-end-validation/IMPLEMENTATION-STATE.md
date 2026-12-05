# Part-04 implementation state

Updated: 2026-12-05. Current authority: D-04-11/12/13/14 and CS-ADR-085.
Read the [coordinator](../04-end-to-end-validation-and-cutover.md) and active row,
not the [archived chronology](../archive/part-04-before-alignment-2026-12-04/README.md).

## Current checkpoint

- Branch: `feature/coding-grading`; HEAD `8d679aeb99`. Existing uncommitted
  E2E-01 implementation and part-03 reconstruction are preserved. Record a fresh
  source/worktree identity before executing the next row.
- Next: **E2E-03 / specification, paired with 03-A1**. Inventory actual TS/C#
  parity, frozen-identity and private-projection assertions; map them to
  `CG-CONTRACT-PARITY-001`, `CG-CONTRACT-IDENTITY-001` and
  `CG-PROJECTION-PRIVATE-001`. Do not start another catalog or lifecycle.
- Initial allowed files: existing catalog/evidence contracts and corresponding
  coding/adapter/API tests. Add product files only after a reproduced failure
  identifies the owner and affected regressions.
- First gates: `G-CONTRACT`, `G-CATALOG`, applicable `G-API` in the
  [shared recipes](../03-coding-surface/QUALITY-GATES.md).
  Case inspection needs no compiler/browser boot. Run actual selected assertions
  before claiming parity; source/report mapping alone is insufficient.

## Current delivery and remaining work

| Gate | Implemented or observed | Still required |
| --- | --- | --- |
| `CODE-E2E-00` / `CODE-UI-07` | scoped local asset/consumer proofs exist | fresh integration baseline, source-matching builds and official coding lane coverage/provenance |
| `CODE-E2E-01` | catalog/report implementation locally qualified | named-source integration and final evidence review; no canonical promotion |
| `CODE-E2E-02` | shared basic two-family lifecycle | additional personas/checkpoints, interruption/environment-recreation recovery and full ownership proof |
| `CODE-E2E-03` | existing domain/adapter contracts and bounded official core | named TS/C# parity/identity/projection, technical/access, regrade/override and gradebook qualification |
| `CODE-E2E-04` | eight solving and nine official cases locally proved | remaining authoring/technical/access/review cases, basic usability and current integrated evidence |
| `CODE-E2E-05` | protected Code lab and real shared prepare/reset replay | later checkpoint/diagnostic/recovery UI and full human academic acceptance |
| `CODE-E2E-06` / `CODE-E2E-07` | requirements and source mappings recorded | root command/driver contracts, reviewed full reports, human/CI gates and integrated PR readiness |

These are delivery checkpoints, not canonical capability statuses. Scoped
proofs and orchestration preparation proceed alongside 03-A/B/C. E2E-00 final
closure consumes local 03-A/03-B, 03-C1 and 03-C2 evidence and supplies the same CI
proof as 03-C3. No final gate passes by this scheduling clarification.

## Evidence retained

- `host-solving-QrGu39`: eight original A3 cases; owner 200/learner 403
  protected-definition reads in both families.
- `host-official-vuxUxn`: nine official cases, four correct/wrong flows,
  immutable capture/lost-acknowledgement retry, frozen review, withholding,
  release and fresh learner session.
- `host-official-7Dnuif`: same official core through the protected lab's
  prepare/reset; 19 matched hashes, 12 captures and no errors/leaks/workers/
  cleanup failures. Its recorded regressions include 42 lab checks and 19
  private executor consumer controls.
- E2E-01: 57 cases (54 core), 25 original host IDs, 22 CS-REF mappings, 39 legacy
  assertion dispositions; 15 catalog/report tests and 15 adjacent oracle tests
  passed in the implementation slice. The three source entrypoints emit
  sanitized candidates and preserve failed-source nonzero outcomes.
- User observation: code executed as instructor and learner. This is not
  acceptance of the complete grading/release/gradebook journey.

Full historical commands and source identities remain in the linked archive
and part-03 history. Reuse only within their recorded scope. Preserved-report
conversion is not a new runtime run, and declared `expectedBinding` is not
newly observed API binding. Canonical inventory remains 30 partial, 26
harness-gap, one scoped not-applicable and zero passes until human review.

## Open failures and unqualified work

- `CS-HOST-OFFLINE-PREFERENCES`: complete authoring C3 is failed despite eight
  completed functional rows. CS-ADR-050 defers the unrelated global owner's
  repair, not its unchanged error-free oracle or full-closure requirement.
- `CS-REVIEW-EMPTY-DELTA-WARNING` and
  `CS-SURFACE-LIGHT-DIAGNOSTIC-CONTRAST`: product feedback repairs in 03-B;
  part 04 verifies their affected journeys.
- Technical/access/regrade/override/gradebook cases need named evidence; inspect
  existing code before classifying a product feature as missing.
- Only `authoring-ready` and unanswered enrolled `learner-ready` are currently
  offered by the Code lab. Automatic `review-ready`/`released` preparation and
  interruption/environment-recreation recovery remain pending, not aliases.
- Root `coding:validation:contracts`, `coding:validation:smoke` and
  `coding:validation:full`, plus arbitrary case-driver integration, are pending
  E2E-06 work. The actual CI coding lane still invokes the older cycle.
- Wider environments/canvas -> 05; broad UI/UX -> 06; languages -> 07;
  Code Studio -> 08. Changed independent consumers still require regressions.

Use [manual-core.md](../../../testing/coding-grading/manual-core.md) for the
existing shared lab. A borrowed dev stack must have its own valid official-worker
configuration; a passing test-owned API proves nothing about that deployment.
Do not alter authentication, `dev:fast` or global data to prepare the proof.

## Alignment audit

D-04-14 updates documentation only: current responsibilities, atomic remaining
rows and gate references replace obsolete creation/restart instructions.
The former ledger is preserved with rebased links. Catalog, reports, application
code, fixtures, workflows and canonical capability status are unchanged.

Verification on 2026-12-05:

- `/tmp/audit-coding-plan04.mjs`: exit 0; all seven original subplans and eight
  E2E gate IDs retained; archived state identical except rebased links.
- Its shared audit checks 106 Markdown documents, 538 links/anchors, 22
  requirement rows, 42 finding IDs and 34 existing command lines. Prior
  tracked/untracked implementation and canonical capability status are unchanged.
- Catalog, evidence and legacy-map tests: 15 passed, zero skips, using Node's
  `--test --test-isolation=none --test-concurrency=1` over the three existing
  `coding-validation-*.test.mjs` files.
- Strict `tsc --project apps/web/scripts/coding-validation-proof.tsconfig.json
  --noEmit --pretty false` and `git diff --check`: exit 0.

Builder/Auditor: same agent, separate review pass. No live API/browser, full
build, human acceptance or CI was rerun or inferred from these checks.

## Handoff discipline

After each slice replace the current checkpoint with allowed files, exact
commands/exits, case IDs, source/artifact identity, Builder changes, Auditor
findings and one next action. Archive long chronology. Update the paired part-03
row by linking the same evidence, not by running or maintaining a duplicate
validation program. Commit/push/PR actions require the user's request.
