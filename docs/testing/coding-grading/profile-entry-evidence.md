# Coding validation profile entries

Date: 2026-12-12. Scope: 03-C1 / E2E-06, CS-ADR-122 / D-04-39. Implemented;
local contracts qualify; first actual full and smoke invocations fail.
No complete 03/04 acceptance is claimed here.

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

## First actual invocations, source `0a5cfd8deb`

The full solution builds warning-clean in
`/tmp/coding-final-prepare-Apq2E8/report.json`. All ten gates in
`/tmp/coding-access-gates-C90Ocz/report.json` pass with 403 stable identities:
strict validation/learner types, exact 32-path unsuppressed lint, 738 Coding,
121 adjacent, 66 lab, 171 Quiz and AGENTS security selections 587/833/8.
These local contracts do not establish application acceptance.

`pnpm coding:validation:full` exits 1 in 107,023 ms. Preserve
`/tmp/coding-profile-live-full-2tSXbU/receipt.json` and
`profile-full-77YIPj/report.json`. Original `host-authoring-n0sLJy` completes
all eight functional authoring rows but records three browser `Failed to fetch`
errors and the consequential whole-oracle error. Zero cases are verified;
the other five groups are explicitly not run. Owned cleanup succeeds. The
unchanged error-free C3 gate remains failed. A generic Server Action stack
alone does not identify each current failing action or prove a new root cause.
Keep the existing user-deferred global-preference investigation separate.

Read-only `/tmp/coding-full-failure-audit-L6iICj/report.json` verifies nonzero
propagation, exact failed source/candidate, zero passing rows, reviewed hashes,
private permissions, canonical bytes and owned cleanup. This is a passing
failure-propagation audit, **not** a passing full profile.

`pnpm coding:validation:smoke` also exits 1, in 2,158,872 ms. Preserve
`/tmp/coding-profile-live-smoke-UtdNuF/receipt.json` and
`profile-smoke-Ti6tRG/report.json`. Practice `host-solving-Qb2TjW` passes all
eight cases. Official `host-official-gLX2vq` fails after three academic flows
and nine gradebook observations: `worker-snapshot-install` remains unfinished.
The candidate verifies zero official cases. No private leak or surviving
worker is reported and owned fixture/port cleanup succeeds, but privacy
inspection/protocol cleanup is correctly failed.

CS-ADR-123 / D-04-40's [lifetime repair](./worker-snapshot-lifetime-evidence.md)
has a real isolated reproducer and independent REDs. Its minimal observer-only
change passes all ten local gates; fresh whole-source qualification is pending.
Preserve all failed sources. Final isolated sources, Quiz, web build, human
and official CI remain separate; no canonical status changes.
