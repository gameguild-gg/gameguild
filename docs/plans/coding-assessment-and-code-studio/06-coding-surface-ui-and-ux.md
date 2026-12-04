# Part 06. Coding surface UI and UX

Status: planned, not started. Updated: 2026-12-04.
Decision: CS-ADR-084. Entry: accepted part-05 capability matrix and part-04 core.

## Invariants and boundaries

Apply the [Meta-Harness](./03-coding-surface/06-refoundation/GOVERNANCE.md) and
its Specification -> Contract/schema -> Test -> Minimum implementation ->
Quality gate cycle. This phase improves the actual instructor/learner/reviewer
experience over working capabilities; it does not replace their contracts.

```text
apps/web -> coding-surface -> coding + grading-adapter-code + public Emception SDK
grading-adapter-code -> coding + grading
grading-executor-code -> coding + public Emception SDK/testing
Emception SDK/IDE -> independent technical packages, never GameGuild domains
```

UI ownership stays in `packages/features/coding-surface/src/` and its existing
`apps/web` Learning consumers. The host retains auth, tenant, persistence and
official commands. Grading owns assessment policy, scores and release.
`@game-guild/emception-ui` and the standalone IDE remain independent.
Necessary generic SDK fixes still use public contracts and compatibility tests.

## Product scope

- Instructor: coherent problem, environment, starter/files, tests and
  **Validate exercise** tasks; use available width, contextual settings and
  practical file/tab interactions without placing test forms inside output.
- Learner: readable problem/examples, editor/files, cases, terminal and canvas
  arranged around solving; clear local run versus official submit and result.
- Reviewer: readable frozen code, authorized evidence, feedback and release
  state; no ambiguity between unchanged starter code and a missing submission.
- Cross-cutting: panel resize/persistence, navigation, focus, keyboard access,
  contrast, themes, responsive sizing and clear loading/error/recovery states.

Reuse the [product model](./03-coding-surface/06-refoundation/PRODUCT-MODEL.md)
and [competitive evidence](./03-coding-surface/06-refoundation/COMPETITIVE-BASELINE.md),
but revalidate relevant assumptions against actual tasks and part-05 features.
Do not reproduce an IDE layout merely because its runtime is reused. Use the
existing Monaco/terminal/public canvas integrations and declared UI controls.
The old prototype is evidence and a starting point, not an immutable design.

## Atomic slices and terminal gates

Preserve requirement IDs, including the expanded CS-REF-17 work transferred
from part 03. Each row validates its view/state contract before behavior and
records exact tests plus separate visual/human acceptance.

| Slice | Specification | Contract/schema | Independent test | Minimum implementation | Gate |
| --- | --- | --- | --- | --- | --- |
| `CODE-UXP-00` | audit complete teacher/learner/reviewer tasks on current capabilities | task matrix, information hierarchy, view states and non-regression requirements | executable task/state controls and baseline viewport measurements | scoped design prototype using existing tools | G06-TYPES + G06-UI; explicit design review before rollout |
| `CODE-UXP-01` | organize instructor configuration and exercise checking | panel selection, draft/ack/conflict state, file/test actions and lossless context changes | create/reopen/edit/validate each accepted family/environment without lost work | teacher layout and controls in coding-surface plus host composition | G06-TYPES + G06-UI + G06-AUTHOR; inspected captures and teacher tasks |
| `CODE-UXP-02` | make solving efficient with terminal/canvas and multiple files | editor/panel state, case selection, local results and submission intent | run/edit/stop/retry/navigation preserve files and exact official submission | solver presentation over existing runtime/host ports | G06-UI + G06-LEARNER + G06-CORE; learner task review |
| `CODE-UXP-03` | clarify frozen review and released feedback | authorized read-only views, verdict/diagnostics, release/pending/error state | no private leaks; all supported result states remain accurate even without editor boot | reviewer and learner-result presentation | G06-TYPES + G06-UI + G06-CORE; reviewer task review |
| `CODE-UXP-04` | qualify responsive/accessibility/resource behavior | viewport/theme/focus/resize expectations and lifecycle ownership | real wide/constrained/mobile layouts, keyboard paths, both themes, no leaks/overlap | only observed root-cause fixes | all gates, actual part-05 graphics regressions, inspected captures and explicit human acceptance |

## Executable gates

Existing entries below must gain the task/capability coverage specified above.
Passing an old WASI-only selection cannot certify graphical or expanded UX.

```sh
# G06-TYPES
pnpm --filter @game-guild/coding-surface typecheck
pnpm --filter @game-guild/web exec tsc --noEmit --pretty false

# G06-UI
pnpm --filter @game-guild/coding-surface test --maxWorkers=1
pnpm --filter @game-guild/web exec vitest run src/components/learning --maxWorkers=1

# G06-AUTHOR
E2E_RUN=1 node apps/web/scripts/coding-definition-authoring-browser-e2e.mjs

# G06-LEARNER
E2E_RUN=1 node apps/web/scripts/coding-activity-browser-e2e.mjs

# G06-CORE
E2E_RUN=1 pnpm --filter @game-guild/web run test:browser:coding-cycle:core
```

Run scoped unsuppressed lint and affected preserved-consumer/build gates too.
Keep real browser tests sequential, actual screenshot inspection and graphics
pixel/input checks. Current commands do not imply that their future required
coverage already exists. Missing coverage or nonzero exit keeps the gate open.
Read-only planning changes do not require starting these heavy suites.

## Negative constraints

No new runtime, replacement editor, private imports, grading rules in UI, new
dependencies without a need/decision, loose types or suppressed checks. Never
discard draft data to simplify navigation, hide errors, weaken accessibility
assertions or label local diagnostics as official/released results. No full
compiler boot just to edit forms. Preserve the user's supported dev workflow.

## State and completion

[state.md](./06-ui-ux/state.md) and [DECISIONS.md](./06-ui-ux/DECISIONS.md)
preserve the active slice, design decisions, exact evidence and next action.
Use the existing [findings register](./emception-independence/FINDINGS.md);
do not copy it into a new mutable backlog.

Completion needs independent automated assertions, inspected production
captures and separate instructor/learner human acceptance over the accepted
part-05 capabilities. Basic functional usability, truthful feedback and
accessibility blockers in parts 03/04 must be fixed there, not postponed here.
New language runtimes then follow [part 07](./07-emception-capability-and-language-review.md);
Code Studio remains a separately scoped discovery in part 08.
