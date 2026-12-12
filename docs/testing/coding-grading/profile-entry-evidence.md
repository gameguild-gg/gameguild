# Coding validation profile entries

Date: 2026-12-12. Scope: 03-C1 / E2E-06, CS-ADR-122 / D-04-39. Implemented;
local contracts qualify, but no actual
profile qualification or complete 03/04 acceptance is claimed here.

## Specification and boundaries

The root test recipes reuse the existing controller, strict executable catalog,
owned child transport and protected shared web lab. They are test entrypoints,
not another scenario lifecycle CLI. Human setup/manipulation remains in the web
lab. No new dependencies, application API, seeder, authentication shortcut or
Emception/IDE modification is needed.

- `smoke`: both complete current practice and official sources. At the current
  catalog this is eight practice and 28 official cases, including both families,
  correct/wrong work, essential negatives, release and basic gradebook.
- `full`: every automatic coding-completion obligation, currently 49 cases in
  six source groups. Keep all original whole-source oracles and stop on failure.
  Never filter away a newly unmapped automatic case to manufacture success.
- `CG-MANUAL-CORE-001` remains explicit `not-observed` human acceptance in both
  summaries. No automated recipe certifies whole-plan completion, CI acceptance
  or canonical capability status. The existing full-delivery selector still
  blocks on the manual obligation; these recipes explicitly select automation.
- Current C3/global-preference and other host findings remain failures, not
  exclusions, error filters or optional skips. A failed required source makes
  the test recipe nonzero and leaves subsequent sources unexecuted.
- Raw child/source evidence stays private. Public summaries/candidates are
  allowlisted, include exact source/commit/artifact identity and retain failed
  or not-run groups. Cleanup failure and interruption cannot return success.
- Capture the reviewed source scope, including the root commands and profile
  implementation, before/after each group. Require one commit/environment and
  consistent overlapping hashes across groups. Only allowlisted hashes and
  local context enter public provenance; a changed or foreign identity cannot
  execute the next group. Failed acquisition may have null provenance, never
  a successful invented source identity.

Contract types and strict checks precede independent selection/process tests,
then minimal entry implementation and actual execution. Keep the final frozen
host invocation separate: new unimported test files do not replace its source
identity or qualify a profile that has not actually run.

## Local contract qualification

Strict interfaces pass before behavior. Intended REDs are retained in `/tmp`:
`coding-profile-selection-red-20261212.tap`,
`coding-profile-execution-red-20261212.tap`,
`coding-profile-output-red-20261212.tap`,
`coding-profile-process-red-20261212.tap`,
`coding-profile-entry-red-20261212.tap` and
`coding-profile-provenance-red-20261212.tap`.

The 31 new selection/execution/filesystem/real-process/registration/provenance
controls pass. The complete existing catalog/transport suite now passes all
187 tests, without skipped or filtered predecessors. Strict validation types
and exact twelve-path unsuppressed lint pass. The original contract recipe and
writer's nonzero failed-oracle behavior are preserved; the structured recorder
returns a failed candidate for the controller to reject, not a passing result.

Registered commands:

```bash
pnpm coding:validation:contracts
pnpm coding:validation:smoke
pnpm coding:validation:full
```

Both browser recipes require idle standard local ports and use the existing
owned stack and protected web lab. Raw child/source logs stay in private
directories. The profile's `report.json` and `candidate-*/report.json` /
`report.md` contain only normalized evidence. Neither recipe offers prepare,
reset, fresh or human-lifecycle flags. Human scenario manipulation stays at
`/workspace/learning/grading-validation`.

## Pending actual gates

Actual recipe execution remains required; unit process fixtures are not
application acceptance. Final same-source gates must follow the last commit.
Preserve consumer/access qualification in their separate ledgers, plus final
Quiz, builds, human and official CI acceptance. No canonical status changes.
