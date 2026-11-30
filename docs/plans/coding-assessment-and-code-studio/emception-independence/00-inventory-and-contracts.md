# Inventory and contracts

Status: delivered on 2026-11-30. Gate: `CODE-EMC-00` passed for inventory and
contracts only; executable extraction remains CODE-EMC-01.
Inherit the [checkpoint invariants](../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md).

## Atomic sequence

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| `EMC00-A` | account for work constrained by earlier upstream restrictions through UX05 | inventory with source phase, stable finding ID, owner, current/target behavior, repair versus product decision and preserved oracle | every gap, accommodation and deferred SDK/UI finding in the source records has an explicit disposition; historical passes are not new evidence | existing ledgers, findings, consumer/duplication records and focused reproducer fixtures | G-EMC-DOC plus G-EMC-BASELINE |
| `EMC00-B` | separate execution integration from the independent tool | typed request/receipt/errors, frozen bindings, public coding exports and allowed package graph | schema fixtures reject altered receipts, unknown identities and private-data projection; dependency fixtures reject UI/app imports and reverse SDK dependencies | new package manifest/strict contract fixtures and necessary pure exports only | G-EMC-CONTRACT before runtime implementation |

## Inventory requirements

Captured implementation inventory:
[INVENTORY.md](./INVENTORY.md). It records actual consumers, artifact/source
hashes, the canonical backend versus retained historical helper discrepancy,
earlier phase dispositions and extraction/repair control separation.

Capture HEAD, worktree, local SDK/package versions, source and built-artifact
hashes. Read the current SDK architecture and build documentation. Record what
belongs to this branch and what came from develop without rolling either back.

Trace every consumer of `tools/emception/grading`, its output directories and
environment settings: backend worker/options, current and historical bindings,
web proofs/preflight, `.github/workflows/pr-verify.yml`, release classification,
deployment configuration and documentation. Include dynamically resolved paths,
not just direct imports. Do not print secrets from local environment files.

Inventory `ui-emception` public assessment exports and their actual consumers.
Choose public pure contract ownership in `coding`; retain a UI-boundary adapter
only where its existing public input differs legitimately. The new executor
must not import a UI barrel or deep-import another package's `src` files.

Reconcile every entry in the shared findings register, the original runtime
audit, capability gaps, duplication register and ADRs 028-053. Separate:

- confirmed SDK or integration defect: repair here when part of retained scope;
- earlier workaround/narrow implementation: evaluate generic replacement and
  implement it if needed for the approved behavior;
- already corrected behavior: retain its regression oracle;
- explicitly accepted product limitation: retain or record a new scope decision;
- unrelated product issue: preserve its owner and existing scheduling.

The inventory is not permission to declare a defect optional. Missing evidence
requires a minimal reproducer. Keep current required failures nonpassing.

## Contract decisions

Keep the current backend request/receipt protocol and frozen identities unless
a demonstrated semantic requirement warrants a separate decision. Define which
files and exports are safe technical contracts and which are server-only worker
entry points. Supply deployment-controlled runtime/CDN locations; student input
cannot choose executables, arguments or artifacts.

The existing public SDK owns compilation, technical tests and runtime mechanics.
The package owns GameGuild request mapping, budgets and receipt transport. It
does not become another compiler, comparator engine or academic-policy engine.

Record the selected repair rows and their independent expected outcomes in the
single findings register before `CODE-EMC-01`. New package scripts listed in
[QUALITY-GATES.md](./QUALITY-GATES.md) are deliverables, not existing evidence.

Freeze two explicit case lists: passing extraction controls that must not
regress in EMC01, and known failing repair controls required by EMC02/03.
Keep the latter reports red; do not turn a known faulty result into an expected
success. Contract fixtures validate the target graph now; checking that every
live consumer has migrated belongs to EMC01-C, not this preimplementation gate.

## Delivery evidence

EMC00-A captures consumers, artifact hashes and all earlier dispositions in the
inventory. EMC00-B delivers public `coding/assessment-wire`, compatible UI type
re-exports and private `grading-executor-code/contracts`. The process protocol
remains schema 1. The envelope validates transport only, retaining backend
ownership of complete definition validation. Runtime/build scripts remain EMC01.

Contract/type, strict lint and boundary checks pass: 33 protocol cases and 14
dependency cases, including independent forbidden-import fixtures. An added
TypeScript import-equals control first failed because the auditor missed that
syntax; the unchanged control passes after fixing traversal. Adjacent coding,
adapter and retained UI regressions pass. Exact commands/counts/exits are in the
[shared ledger](../03-coding-surface/IMPLEMENTATION-STATE.md).

No official execution, artifact acquisition, SDK repair, server startup or new
persona acceptance was performed. This gate does not close A3 or CODE-EMC-01/02/03.
