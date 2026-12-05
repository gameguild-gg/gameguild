# Part-03 completion baseline

Inspected: 2026-12-04, branch `feature/coding-grading`, HEAD `8d679aeb99`.
The worktree already contained uncommitted E2E-01 catalog/report integration.
This planning change preserves it; it is not all represented by that HEAD.

## Implemented and observed in bounded proofs

| Area | Current code | Evidence and limit |
| --- | --- | --- |
| Domain and adapter | `packages/features/coding/src/`, `grading-adapter-code/src/`; backend `GameGuild.Learning.Assessments.CodeAdapter` | canonical family/draft/publication/delivery/submission contracts and adapter tests exist; final cross-layer catalog qualification remains E2E-03 |
| Instructor tasks | `coding-surface/src/authoring-surface.tsx`, task views, `exercise-validation.ts`, `authoring-persistence.ts` | task UI, incomplete drafts, protected reference checks and redacted preview implemented; local/native evidence exists; full host C3 is nonpassing below |
| Learning persistence | `lesson-authoring-workspace.tsx`, `learning-authoring-document.ts`, `learning-draft-persistence.ts`, authorized definition redirects | one revisioned writer, exact save acknowledgement and publication; eight C3 functional rows executed, not an error-free gate |
| Learner | `coding-surface.tsx`, `solving-layout.tsx`, `practice-runner.ts`, `workbench-session.ts`, host `coding-activity-client.tsx` | `host-solving-QrGu39`: all eight A3 cases, owner 200/learner 403 for both families, real Monaco/WASI, no practice academic mutation/private leak/remaining worker |
| Official submission and review | host `submission-intent.ts`, `assessment-grader.tsx`, CodeAdapter and `grading-executor-code` | `host-official-vuxUxn`: nine cases/four correct-wrong flows, immutable capture, committed-but-lost acknowledgement/retry, one attempt, frozen review, withholding and released result after new login |
| Shared web lab | `apps/web/src/lib/grading-scenarios/adapters/code/`, existing grading-validation components | `host-official-7Dnuif`: the same nine official cases through protected prepare/reset; 19 matched hashes, 12 captures, no recorded errors/leaks/workers/cleanup failures |
| Catalog and candidate reports | `apps/web/scripts/coding-validation-*.mts` and tests | E2E-01 local contracts qualified: 57 cases, 54 core, 25 retained host IDs, 39 legacy assertions; replaying a report is not a new application run |
| Independent tool boundary | `tools/emception` public SDK; product worker in `packages/features/grading-executor-code` | extraction and bounded generic SDK repairs have recorded native/consumer evidence; whole EMC02/03 and every environment are not thereby accepted |

Source reports are ignored local files under
`apps/web/test-results/coding-surface-refoundation/<proof-id>/report.json`.
The [historical ledger](../archive/part-03-before-rebuild-2026-12-04/03-coding-surface/IMPLEMENTATION-STATE.md)
preserves commands, original failures, source/artifact identities and outcomes.
Never overwrite their identities to claim a current run. If missing or no
longer source-matching, reproduce only the applicable proof with its existing
oracle. Sanitize shared evidence under the validation protocol.

## Implemented but not fully qualified

- Local/native and unit success is not the complete authoring/learner/reviewer
  human journey. The user confirmed code execution in both accounts only.
- Broader technical errors, cancellation, worker failure, malformed submissions,
  access negatives, regrade, instructor override and weighted gradebook need
  their named E2E-03/04 evidence in each applicable family.
- Routes/redirects, host panel combinations, narrow layouts and reviewer feedback
  during editor/compiler failure need retained core integration acceptance.
- The catalog is executable, but root `coding:validation:contracts`, `:smoke`
  and `:full` orchestration and arbitrary per-case drivers are still pending.
- `.github/workflows/pr-verify.yml` currently runs the older
  `test:browser:coding-cycle` entry in its coding lane. It does not automatically
  qualify the newer core/catalog entries. E2E-00 must reconcile this coverage
  and preserve required legacy assertions and artifact provenance.
- Full current build/security/CI evidence must match the eventual integration
  diff. Earlier build/test counts are bounded history, not a fresh build.

An absent named oracle is a `harness-gap`, not evidence that the production
feature is missing. Inspect the behavior before proposing implementation.

## Confirmed defects and external exception

| Finding | Required disposition |
| --- | --- |
| `CS-REVIEW-EMPTY-DELTA-WARNING` | repair misleading reviewer text: an empty editable delta can validly submit the starter; preserve frozen source and official score |
| `CS-SURFACE-LIGHT-DIAGNOSTIC-CONTRAST` | repair unreadable core diagnostics and inspect light/dark, narrow/wide views; broad UI redesign stays in 06 |
| `CS-HOST-OFFLINE-PREFERENCES` | `host-authoring-AvKD2P` records eight functional cases but uncaught offline global-preference errors; full C3 remains failed. Preserve CS-ADR-050's owner-scoped deferral; do not silently filter the errors |

These entries summarize the [shared register](../emception-independence/FINDINGS.md);
update that register when their status changes, not a parallel backlog here.

## Later work, not implicit blockers

The required 03/04 delivery is scalar C++/WASI function and standard-I/O.
Production canvas and further existing environment combinations belong to 05;
broader UI/UX to 06; new languages to 07. Accepted compound-value and configurable
exercise-RAM limitations remain explicit. A preset/export alone is not proof
that the surface or official grading supports it.

Unfinished directory-removal, archive, graphics and ABI work retains its finding
and evidence. It blocks the core only on a demonstrated dependency or affected
consumer regression. Do not reopen completed input/memory/lifetime investigations
without contrary evidence. Follow SDK-first for a new confirmed cause.

## Baseline versus acceptance

This reconstruction reads code, scripts and retained evidence. It runs no
native compiler, API stack or live browser and changes no canonical capability
status. Relocation is checked with the prototype's strict types and 14 existing
contract tests; those checks are not new production/runtime acceptance.
The next execution starts with existing parity/identity contracts, then the
remaining named error/access/gradebook oracles. All final gates remain explicit.
