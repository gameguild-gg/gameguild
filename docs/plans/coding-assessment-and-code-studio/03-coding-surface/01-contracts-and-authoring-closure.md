# 03-A. Contracts and authoring closure

Status: 03-A1 contract qualification passes locally. On 2026-12-05, 03-A2's
contract/component/runtime checks pass, but its shared real-host gate and
03-A3 remain nonpassing under the recorded offline exception. See
[contracts](../../../testing/coding-grading/contract-evidence.md) and
[current authoring evidence](../../../testing/coding-grading/authoring-evidence.md).
Start with [governance](./GOVERNANCE.md) and [baseline](./BASELINE.md).
Preserved obligations: `CODE-CONTRACT-CANONICALIZATION`, `CODE-UX-02/04`, `UX04-C3`.

## Current scope

CS-ADR-103's [delivery boundary](../GRADING-VALIDATION-SCOPE.md) keeps all
essential authoring, persistence, publication and C3 obligations here. The joint
grading matrix cannot absorb an unresolved coding authoring failure. Historical
technical results and the existing global-owner follow-up remain unchanged.

## Boundary and expected result

An instructor edits an incomplete draft, validates a complete candidate,
saves/reopens it and publishes exactly the acknowledged revision. The candidate
check is **Validate exercise**, not assessment grading. Learner preview uses
only the public projection and independent scratch state.

Existing owners: `packages/features/coding/src/`, `grading-adapter-code/src/`,
`coding-surface/src/authoring-*`, `exercise-validation*`, the Learning lesson
writer and `apps/web/src/lib/coding-assignment/`. Backend parity stays in
Courses and CodeAdapter; authentication/platform policy is not a fixture tool.

## Atomic sequence

Each row executes specification, contract, test, minimal implementation and
Auditor gate in that order. A valid existing implementation may require only
additional independent evidence. Do not duplicate passing tests by renaming them.

| Row | Specification and contract | Test before implementation | Minimal change if needed | Terminal gate |
| --- | --- | --- | --- | --- |
| **03-A1: parity and identity** | canonical family, problem/files/limits, revision and frozen `code-assessment-type@1` / `code-wasm-review@1` / `code-files`; reject unknown identity and incompatible artifacts | map actual TS/C# assertions to `CG-CONTRACT-PARITY-001`, `CG-CONTRACT-IDENTITY-001`, `CG-PROJECTION-PRIVATE-001`; both families and negative controls | complete missing test/report integration in E2E-03; repair only a demonstrated contract divergence in its owner | `G-CONTRACT`, `G-CATALOG`, applicable `G-API`; source identity and exact selected assertions recorded |
| **03-A2: candidate and publication** | reference passes, incorrect solution fails, editing makes results stale; incomplete input remains recoverable; publication uses exact revision/body acknowledgement | retain all eight `UX04-C-*` cases; qualify `CG-AUTHOR-VALIDATE-001` and `CG-AUTHOR-RESET-001`, preview redaction, lossless cancellation, failed save/conflict | fix the smallest reproducible authoring/persistence defect; retain one Learning writer | `G-SURFACE`, `G-WEB`, `G-AUTHOR-HOST`; real runtime evidence for candidate checks, not mocked execution |
| **03-A3: authoring failure disposition** | full C3 requires no uncaught errors and owned cleanup; distinguish a coding defect from `CS-HOST-OFFLINE-PREFERENCES` | preserve failed `host-authoring-AvKD2P` and original oracle; after an owner correction, rerun that oracle against current sources | repair core-owned causes; carry CS-ADR-050's existing global-owner deferral explicitly, without changing unrelated preferences/auth | `G-AUTHOR-HOST` must exit 0 to close C3; otherwise retain failed gate/owner and continue only independent work |

## Evidence and stop condition

03-A2 now has 844 passing selected contract/component tests, both families'
six-case actual-runtime proof and a fresh complete C3 attempt. The unchanged
`host-authoring-vMJTDX` completes all eight functional rows with no compiler/
academic calls or cleanup errors, but three uncaught offline Server Action
fetch errors keep the command at exit 1. Its sanitized candidate correctly
promotes none of those rows. This is the same observed failure class as
`host-authoring-AvKD2P`, not a new clean C3 result or precise attribution of
each stack to a global synchronizer.

03-A3's disposition is recorded under the existing CS-ADR-050/062 deferral;
the full authoring gate is still open. The next independent row is 03-B1.
No new global-owner repair question or repeated attempt to obtain green is
needed. A later scoped owner repair must pass the original complete oracle.

03-A1 uses the existing catalog and
[E2E-03 contract/security work](../04-end-to-end-validation/03-contract-api-and-security.md).
Its passing contract checks do not establish current official execution,
gradebook or CI. E2E-03/04 own those later oracles.

For each actual-host run retain both families, commit/worktree, personas,
artifact/API source identity, observations and exit. A report with eight
successful rows and global errors is still nonpassing. Do not weaken the
candidate writer to promote those rows or filter global failures from C3.

The explicit global-preference deferral permits continuation, not full 03-A or
part-03 completion. It remains an owner-scoped follow-up with no automatic
assignment to phase 05. No new authorization question is needed merely to
preserve this already recorded decision.

03-B may proceed on the already implemented valid contracts and independent
flows while that exception remains open. Record which gate is blocked. A real
privacy, grading or submission failure blocks its dependent work immediately.

## Do not reintroduce

- Old coding-definition forms, legacy-draft adapters or a second save loop.
- Demo/compiler boot while merely editing a form.
- JSON-only fields replacing typed exercise parameters.
- Schema/fixture compatibility or platform edits to make tests green.
- A mandatory upstream IDE build/release for unchanged public runtime assets.

Update the compact state and consumer map after the Auditor pass. Preserve all
existing `CS-REF-01/02/05/06/07/08/09/19/21/22` mappings in the catalog.
