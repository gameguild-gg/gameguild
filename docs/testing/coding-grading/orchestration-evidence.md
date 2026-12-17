# Coding validation orchestration

## Atomic scope: CS-ADR-111 / D-04-28

Baseline: `ca7c8b7dd7`, clean after the two requested Quiz commits. This slice
specifies and tests the execution controller before connecting real hosts or
registering root commands. Controller fixtures are not new product evidence.

### Invariants and ownership

- Keep the existing catalog as the only case/delivery registry. Reject unknown,
  duplicate, empty and contradictory ID/family/suite/scope/delivery selections.
- Delivery selection requires every obligation in its filter intersection.
- A fixed host is an indivisible execution group. Selecting one of its cases
  invokes the complete original source oracle, including both families when
  required. Report requested cases separately from the full executed group.
- Any selected case without an executable source blocks execution before
  lifecycle acquisition. Do not drop manual or unmapped required obligations.
- Invoke each required group once, serially, inside one acquired lifecycle.
  Always attempt its release, including partially failed acquisition. Failure
  stops later groups, and cleanup failure cannot produce a passing result.
- Preserve nonzero process exit, signals, rejected/missing/failed raw source,
  wrong commit/host/hash identity and source drift as observable failures.
- Apply the existing complete raw-source verifier, not a prefiltered candidate.
  A stored historical report is not an execution adapter.
- Return only allowlisted IDs, categories and numeric exits; no raw source,
  credentials, actor identifiers, arbitrary exception text or answer payloads.
  Reports remain candidates, never canonical promotion.

Dependency graph, only within `apps/web/scripts`:

```text
orchestration controller -> catalog + orchestration contracts + evidence mapper
catalog -> existing source-case contracts + validation contracts
future process adapter -> controller + existing actual hosts/shared web lifecycle
```

No dependency points back from product packages or Emception into this harness.
No new library, seeder, human CLI, grading policy, auth, SDK or schema change.
No weak types, lint suppression, weakened host oracle, swallowed failure,
fabricated success, or automatic status promotion.

### Contract-first gate

1. Declare strict types and compile the controller's unimplemented signatures.
2. Independent Node controls must fail against those signatures before behavior
   is written. Cover both positive execution and the negative boundaries above.
3. Implement the minimum controller and add it to the existing G-CATALOG test
   entry, not to a new unproved root command.
4. Run both existing G-CATALOG commands, exact-path unsuppressed lint and
   `git diff --check`; record exact counts/exits and remaining adapter work.

Real process/host integration, source capture, usable root commands and actual
selected executions are the next atomic step. Full delivery, human acceptance,
startup/C3 and the recorded host findings remain open.

## Qualification, 2026-12-10

Only the controller boundary is locally qualified at the baseline plus the
six captured package/script files. Existing product/runtime/SDK/authentication
and schema sources were not edited. No new actual host run, whole-delivery
acceptance, production build, remote CI or canonical promotion is claimed.

| Gate | Result |
| --- | --- |
| Contract before behavior | new signatures/types compile strictly; 14 independent controls fail against the unimplemented signatures |
| First behavioral run | 13/14 pass; the remaining failure identifies the controller's catalog-order grouping instead of original source order; repaired by reusing the catalog's existing source-ID lists, not weakening the assertion |
| Final controller controls | 17 pass, no skips; three extra audit controls cover serial progression, wrong source kind and in-place capture mutation |
| Existing `typecheck:coding:validation` | exit 0 with the repository's strict TypeScript configuration |
| Existing `test:coding:validation:catalog` | 57 pass, zero failures/skips; original catalog/evidence/legacy tests remain selected |
| Exact-path lint | five executable files, root ESLint, no inline config, no suppressions, zero allowed warnings: exit 0 |
| Required AGENTS selections | 587 Authorization + 833 Authentication + 8 API architecture tests pass, no skips; warning-as-error, one MSBuild/test worker, four process CPUs |
| Frozen-source check | six package/script hashes match before/after all six gates and the independent audit |
| G-DOC/scope audit | 11 Markdown files, 266 existing local links, unique paired ADRs and `git diff --check` pass |

The initial sandbox Node invocation failed before running the individual cases;
the unsandboxed RED is the actual 14-case contract proof. The initial pnpm
typecheck was blocked opening pnpm's local database, before TypeScript ran.
The unchanged pnpm command passes outside that restriction. Preserve both
environment attempts, not as product failures or passing contract evidence.

### Execution receipts

- Initial sandbox attempt: `/tmp/coding-orchestration-red.log`.
- Contract RED: `/tmp/coding-orchestration-red-unsandboxed.log`.
- First implementation/order failure: `/tmp/coding-orchestration-green-1.log`.
- Final isolated controls: `/tmp/coding-orchestration-green-2.log`.
- Initial pnpm environment failure: `/tmp/coding-orchestration-typecheck.log`.
- Exact commands, exits, durations and six source hashes:
  `/tmp/coding-orchestration-gates-2lJiUq/report.json`, SHA-256
  `bf9fb462d2f89f4bb57b0d611183dbeb25f12b1d097593f28345f364cb989312`.
- Independent source/catalog/package/doc audit:
  `/tmp/coding-orchestration-audit-U9GSmH/report.json`.

The audit compares the unchanged TypeScript AST initializers for ten original
case-definition declarations, not just counts: all 59 IDs, 50 coding-completion
obligations and baseline statuses are retained. Complete source groups remain
8 authoring, 8 solving and 23 official cases, with their original source order.
Only the existing package catalog test entry gains the new controller test;
no root validation command is registered. No generated candidate is rewritten.

After the gates completed, ordinary `dotnet build-server shutdown --vbcscompiler`
successfully released the compiler server's approximately 10 GiB retained RSS.
No API, web application, user process, SDK setting or dev command was stopped
or changed by that compiler cleanup. No host/scenario was started by this slice.

## Handoff

This records the handoff at `045789f429`. The following
[host-transport slice](./host-transport-evidence.md) implements the actual
process/source-capture boundary and preserves a failed current authoring source;
use the paired implementation states for the next action.

Connect the actual existing host functions/processes and current source/artifact
capture to the qualified ports, with independent process failure/signal/cleanup
controls before command registration. Preserve one shared stack and protected
web-lab ownership; do not create another seeder or infer runtime execution from
historical reports. A bounded selection is not a complete-delivery claim.

Eleven coding-completion obligations currently lack a direct executable source
mapping, including human acceptance. Reconcile each with its actual owning
proof before any full-delivery success; do not silently omit them or add a
source link just because a related host passed. The controller's deliberate
preflight block makes that gap explicit. Human review and startup/C3/host
findings remain separate required work; no new polishing phase is introduced.
