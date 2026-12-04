# Part 05. Execution environments and coding capabilities

Status: planned, not started. Updated: 2026-12-04.
Decision: CS-ADR-084. Entry: accepted parts 03/04 basic coding delivery.
This is a new product phase, not the archived `CODE-POL-*` proposal.

## Invariants and boundaries

Apply the [Meta-Harness](./03-coding-surface/06-refoundation/GOVERNANCE.md):
Specification -> Contract/schema -> Test -> Minimum implementation -> Quality gate.
Validate each contract before behavior; audit the result independently.

- Emception remains an independent tool. Prefer public SDK composition and
  generic SDK fixes; repair a proven internal cause surgically with independent
  consumer regressions. No GameGuild imports, policies or special cases upstream.
- Interactive practice executes in the browser. The existing official executor
  supplies technical evidence to backend grading; the surface never owns grades.
- Exercise family, language, execution environment, output and review policy
  remain independent. Canvas is a capability, not a new exercise family.
- Keep the accepted C++/WASI function and I/O workflows working throughout.
  Local graphics support does not imply an official graphical judge.
- Keep private tests/solutions out of learner payloads, storage and artifacts.
  Preserve immutable submissions, artifact identity and migration history.

Allowed owners and dependency direction:

```text
apps/web -> coding-surface -> coding + grading-adapter-code + public Emception SDK
grading-adapter-code -> coding + grading
grading-executor-code -> coding + public Emception SDK/testing
host/API -> CodeAdapter -> generic assessment contracts
Emception SDK/IDE -> independent technical packages, never GameGuild domains
```

Product work lives in the existing `packages/features/{coding,coding-surface,
grading-adapter-code,grading-executor-code}`, Learning host consumers and
`GameGuild.Learning.Assessments.CodeAdapter`. Generic runtime fixes belong to
their owner under `tools/emception`. Preserve `@game-guild/emception-ui` and its
working consumers. No new runtime, dependency or schema is presumed necessary.

## Scope and order

First inventory environments already supplied by the current public Emception
packages. Prioritize SDL3, then evaluate raylib and Allegro independently.
Reconfirm existing C/C++, CMake and Python presets; a preset's existence does
not establish its suitability for both exercise families or official grading.
Implement supported integrations one at a time, with an explicit compatibility
matrix and unavailable reasons. New JavaScript/TypeScript, Ruby, SQL and C#
runtimes belong to [part 07](./07-emception-capability-and-language-review.md).

The capability inventory also includes multi-file workflows and learner-created
files, scalar/compound function transport, instructor-controlled assistance and
per-program RAM enforcement. Each receives a concrete contract and feasibility
disposition before implementation. This phase owns their evaluation; previous
accepted limitations remain effective until their replacement passes. A product
proposal or missing SDK capability is not permission to invent a workaround.
New exercise families require their own model and evidence; do not silently
turn `project` or `sql-query` into implemented requirements here.

Provide usable controls for each delivered capability now. The broader layout,
navigation and interaction redesign belongs to [part 06](./06-coding-surface-ui-and-ux.md).
Do not expose a broken control while waiting for that redesign.

## Atomic slices and terminal gates

Every row executes the full contract-first cycle. Freeze stable case IDs,
expected observations, artifact identity and exact command selection in state
before implementation. Missing tests, skipped required cases or nonzero exits
leave the slice open.

| Slice | Specification | Contract/schema | Independent test | Minimum implementation | Gate |
| --- | --- | --- | --- | --- | --- |
| `CODE-CAP-00` | inventory each family/environment/mode and existing finding | typed available/unavailable states; local and official support separate | unknown/incompatible selections rejected; existing WASI identity retained | reconcile the existing capability resolver/catalog | G05-CONTRACT + G05-SURFACE; inventory disposition recorded |
| `CODE-CAP-01` | make one real graphical environment usable | public canvas session/input/resize/stop/ownership contract | pixels, input, resize and five stop/reopen cycles; listener/worker/resource limits retained | consume public graphics API; correct the proven owner when needed | G05-CONTRACT + G05-GRAPHICS + G05-COMPAT |
| `CODE-CAP-02` | integrate further existing environments separately | per-environment files, build/run, I/O and failure contracts | actual edited source executes; unsupported combinations fail explicitly | one environment integration per slice; no fallback to another environment | G05-CONTRACT + G05-SURFACE + G05-HOST + G05-COMPAT per environment |
| `CODE-CAP-03` | add the agreed file/function/assistance capabilities | typed author configuration, learner permissions and frozen delivery semantics | enabled/disabled behavior, invalid input, private-file protection, preview/official parity where applicable | smallest approved extension in its actual owner | G05-CONTRACT + G05-SURFACE + G05-CORE; named browser cases for each delivered capability |
| `CODE-CAP-04` | determine how each capability participates in grading | technical evidence and official executor support; no UI-owned review policy | no local pass becomes a grade; official cases agree or publication rejects unsupported combinations | adapt owned execution/adapter boundaries only where proven necessary | G05-CORE + affected API/security and executor gates |
| `CODE-CAP-05` | accept the delivered matrix and hand it to UI/UX | evidence/limitations manifest and human tasks | actual host instructor/learner flows plus retained core and IDE regressions | reconcile availability, docs, case mapping and findings | all applicable gates + inspected captures + explicit human acceptance |

## Executable gates

These entries exist. Extend their independent assertions for each selected
capability before counting them as its proof; the current WASI core alone
cannot certify an additional environment.

```sh
# G05-CONTRACT
pnpm --filter @game-guild/coding typecheck
pnpm --filter @game-guild/coding-surface typecheck
pnpm --filter @game-guild/grading-adapter-code typecheck

# G05-SURFACE
pnpm --filter @game-guild/coding test --maxWorkers=1
pnpm --filter @game-guild/coding-surface test --maxWorkers=1

# G05-GRAPHICS: preserve real pixels/input/cleanup and explicit artifact selection
E2E_RUN=1 node apps/web/scripts/coding-surface-graphics-e2e.mjs

# G05-HOST: extend the existing actual-host proof for each offered combination
E2E_RUN=1 node apps/web/scripts/coding-activity-browser-e2e.mjs

# G05-CORE
E2E_RUN=1 pnpm --filter @game-guild/web run test:browser:coding-cycle:core

# G05-COMPAT: affected independent SDK and preserved UI
pnpm test:emception
pnpm test:emception:types
pnpm --filter @game-guild/emception-ui test
```

Also run scoped lint without suppressions, changed executor gates, actual IDE
runtime regressions and root `AGENTS.md` API/security/build requirements when
their owners change. Record exact selected commands and exits; an empty filter
does not pass. Build only affected consumers/producers, retaining conditional
artifact provenance. Run heavy proofs sequentially, preserve OS headroom and
leave two CPU cores available when possible.

## Negative constraints

No private imports, copied runtime, product coupling upstream, invented visual
judge, loose typing, rule suppressions, relaxed assertions, silent WASI fallback
or false success. Do not enable a capability from its preset name alone, hide
infra failures as wrong answers, or bypass existing permissions to test it.
No forced IDE release for consumer-only changes. No mass cleanup of user data.

## Memory, acceptance and handoff

Use [state.md](./05-execution-capabilities/state.md) for the current slice,
baseline, exact gates, evidence and next action, and
[DECISIONS.md](./05-execution-capabilities/DECISIONS.md) for short decisions.
The [shared findings register](./emception-independence/FINDINGS.md) remains
the only mutable defect register. Preserve CS-REF-10 and existing finding IDs.
See CS-ADR-084 for the transfer from part 03; transfer never means pass.

Accept each environment separately for SDK support, browser practice and
official grading. Missing official support must be visible and enforced by
the publication/execution contract. All committed scope needs real evidence;
any proposed deferral requires an explicit disposition, not a hidden skip.
Regression of the already accepted core blocks this phase immediately.
Hand the measured capability matrix and unresolved limitations to part 06.
