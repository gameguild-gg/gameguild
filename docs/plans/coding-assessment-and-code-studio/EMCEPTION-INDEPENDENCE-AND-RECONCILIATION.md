# Emception independence and integration reconciliation

Status: in progress; CODE-EMC-00 and CODE-EMC-01 passed. EMC01-A/B/C qualify the
packaged worker, actual C# backend invocation and retirement of old product
sources, preserving all 12 native controls and historical artifact identities.
The former Authentication failure was corrected separately in `bfdb5c5115`.
EMC02-A input and EMC02-B execution/error/budget repairs are qualified by strict,
real-browser/native/consumer and actual backend gates, including public IDE
terminal transport. EMC02-C is partial: C2 per-run input and shared terminal
queue/subscription lifetime are qualified by 67 focused controls, 37 SDK and
nine actual standalone IDE observations plus complete regressions. C3 bounded
native lifetime/resources now passes 39 oracle controls, ten real observations
and complete regressions without another production repair. C1 still fails its
original listener/RSS gate; continue canonical SDL cleanup/build reconciliation,
then D. No full IDE, graphics or original host A3 acceptance is inferred.
CODE-EMC-02/03 remain mandatory before
resuming UX05-A3; exact evidence is in the shared implementation state.
Decision: CS-ADR-054, 2026-11-30, in the shared
[decision record](./03-coding-surface/DECISIONS.md).

## Invariants and boundaries

1. Emception is an independent tool. Its SDK, runtime and technical test engine
   may evolve to solve needs discovered here through reusable public contracts.
   They must build and work without GameGuild coding, grading, Learning, auth,
   routes or application configuration. A second actual consumer is not required
   to justify a concrete generic capability.
2. GameGuild owns exercise definitions, frozen submissions, academic policy and
   the official executor integration. Extract `tools/emception/grading` into
   `@game-guild/grading-executor-code`, a private workspace package under
   `packages/features/grading-executor-code`. Keep `emception/testing` upstream.
3. The executor returns technical evidence to the backend CodeAdapter. It does
   not calculate/persist academic grades, authenticate users or own release.
   `grading-adapter-code` stays a pure translator; generic grading stays code-free.
4. Interactive compilation/execution, terminal, canvas and local checks remain
   in the client browser. Official grading keeps its existing server-controlled
   reexecution. This extraction does not change that authority boundary.
5. `@game-guild/emception-ui` may receive necessary contract/import/composition
   corrections. Preserve its public behavior and consumers. It is not an
   execution-contract authority or a dependency of the executor/coding-surface.
   The standalone Emception IDE remains usable; no product-driven redesign,
   removal or migration of its unrelated consumers is authorized.
6. Preserve frozen identities, historical runtime artifacts, submissions and
   migrations. Moving a package is not a reason to change wire/adapter versions,
   reset data, reinterpret a historical submission or invent compatibility for
   disposable implementation drafts.
7. SDK fixes use public contracts and the existing runtime/test engines.
   Preserve valid behavior; a demonstrated bug may be corrected without keeping
   its faulty result as a default. Incompatible API/policy changes need a recorded
   compatibility decision, not a hidden grading-specific branch.
8. Retain all failed evidence and acceptance IDs. Do not suppress errors, weaken
   types, broaden deadlines to hide preparation costs, or call an unavailable
   capability implemented. Independent terminal and actual-runtime gates apply.

These rules supersede prior blanket read-only/exact-file approval restrictions
on Emception and `ui-emception` for this scope. Historical ADRs retain their
original authorizations and results. Ordinary generic repairs no longer require
repeated permission; structural requirement conflicts, new undeclared libraries,
destructive compatibility changes and unrelated products still require a decision.
Use the [Meta-Harness](./03-coding-surface/06-refoundation/GOVERNANCE.md).

## Directory topology and dependency graph

| Location | Responsibility |
| --- | --- |
| `tools/emception/packages/` and its own tests/build recipes | independent SDK, runtimes, toolchain and presentation adapters |
| `packages/features/coding/` | pure exercise contracts and technical source composition |
| `packages/features/grading-adapter-code/` | pure coding-to-grading translation |
| `packages/features/grading-executor-code/` | new server worker, browser execution bundle, receipt/budget checks, frozen bindings and tests |
| `packages/features/coding-surface/` | local exercise UX consuming public SDK APIs |
| `packages/infrastructure/ui-emception/` | existing UI integration, preserved behavior with necessary dependency repairs |
| `apps/web/` and backend CodeAdapter | application composition, authorized commands and deployment configuration |

```text
Emception IDE / react / webcomponent -> public Emception SDK
coding-surface -> coding + grading-adapter-code + public Emception SDK
grading-adapter-code -> coding + generic grading
Backend CodeAdapter -> worker process from grading-executor-code
grading-executor-code -> public coding contracts + public Emception SDK/testing
emception-ui -> public Emception APIs + public coding contracts when needed

Emception -X-> GameGuild features, apps, executor or emception-ui
grading-executor-code -X-> emception-ui, coding-surface or app internals
coding-surface -X-> grading-executor-code or emception-ui
```

Node process launch/browser automation stays in the worker package. Do not ship
its private cases, reference material, Node entry or official receipts through a
learner bundle. Browser preview remains public-only and independently owned.

## Required sequence

This is an inserted checkpoint, not a renumbering of parts 03-07. Pause current
UX05 progression, execute the rows below, then resume the same A3 obligation.

| Order | Subplan | Gate | Required result |
| --- | --- | --- | --- |
| 0 | [Inventory and contracts](./emception-independence/00-inventory-and-contracts.md) | `CODE-EMC-00` | complete retrospective inventory, bounded repair scope and validated package/SDK contracts |
| 1 | [Executor package and consumers](./emception-independence/01-grading-executor-package.md) | `CODE-EMC-01` | worker independent of UI, migrated API/CI/harness consumers, preserved historical execution |
| 2 | [SDK and consumer reconciliation](./emception-independence/02-sdk-and-consumer-reconciliation.md) | `CODE-EMC-02` | previously ownership-constrained behavior corrected and proven through generic SDK APIs |
| 3 | [Regression and resumption](./emception-independence/03-regression-and-resumption.md) | `CODE-EMC-03` | independent tool and product regressions, explicit current limitations and A3 restart handoff |

Every atomic row follows specification -> contract/schema -> independent RED ->
minimal implementation -> [terminal quality gate](./emception-independence/QUALITY-GATES.md).
Missing planned scripts or tests cannot satisfy a gate. No implementation or
runtime gate has passed merely because this checkpoint is documented.

## Scope of the retrospective

Review parts 01/02, completed part-03 slices and current UX05 evidence for work
blocked, narrowed, duplicated or diverted specifically to preserve upstream
files. Implement the applicable SDK and consumer repairs before resuming.
Include the current stdin failure, timing parity, execution-error semantics,
canvas cleanup, repeated-run/input lifecycle and touched SDK lint/import issues.

Review native function support, console result framing, filesystem assumptions
and public editor exports for justified generic improvements. Keep a sound owned
composition when it expresses product needs; do not rewrite it solely because
the SDK is now editable. The inventory must explain each retained accommodation.

The single [findings register](./05-emception-stabilization/FINDINGS.md) owns
scheduling and evidence. Explicit product deferrals (compound signatures,
per-program RAM), new languages, assistance controls and unrelated global
preferences are reviewed but are not silently activated by ownership permission.
Any proposal to change those accepted scopes is recorded separately. Part 05
retains remaining polishing and regressions of repairs completed here; it does
not require implementing the same fix twice. Parts 06/07 retain their purposes.

## Memory and handoff

Use [IMPLEMENTATION-STATE.md](./03-coding-surface/IMPLEMENTATION-STATE.md) as the
only active checkpoint, and the existing decision/consumer/duplication records.
Record allowed files, contracts, expected failures, exact commands/exits and
artifact identities per row. Separate SDK, executor/integration and documentation
commits for review. This plan does not publish a package, deploy, push or open a PR.

Resume UX05-A3 only after `CODE-EMC-03`; then finish UX05-B/C, UX06 and the
existing part-04 program. Earlier failing A3/C3 reports remain failing. The
specific offline-preference exception (CS-ADR-050) is retained, not generalized.
