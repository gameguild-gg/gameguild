# Coding surface execution governance

Status: required for the rebuilt part 03, its completion slices and part-04 validation;
also inherited by the new roadmap parts 05/06 under CS-ADR-084.
CS-ADR-103 / D-04-20 now define the delivery boundary through
[GRADING-VALIDATION-SCOPE.md](../GRADING-VALIDATION-SCOPE.md): essential coding
integration and a basic Quiz regression now; the broader shared grading matrix
belongs to the [joint Code + Quiz program](../../grading-cross-adapter-validation/README.md).
This changes task ownership, not dependency rules, existing test oracles or
canonical capability status.
Adopted: 2026-11-19, by explicit product instruction (Meta-Harness).

## Invariants and boundaries

1. Preserve root/app `AGENTS.md`, platform purity, dependency direction,
   authorization, tenant isolation and reviewed anonymous-endpoint rules.
2. Coding owns problems, signatures, files and technical cases. Grading owns
   official attempts, academic scores, review and release. Surface execution
   produces diagnostic evidence; it never becomes the academic authority.
   Name the authoring task **Validate exercise**, not bare Validate/Validation.
   It checks the prepared exercise with reference/incorrect solutions; it is
   not the Assessments/Grading workflow for evaluating learner submissions.
   Localized labels must retain that explicit exercise scope.
3. The host owns authentication, persistence, concurrency, routing and official
   commands. Packages consume typed ports; they do not import app internals.
4. CS-ADR-054/062 govern Emception ownership: evolve the independent
   SDK through generic public contracts and its own tests. No dependency on
   GameGuild features/apps or product-specific behavior belongs upstream.
   Consume public exports; no private import or competing runtime/test engine.
   Keep the extracted official integration in `@game-guild/grading-executor-code`
   without UI dependencies. Necessary `ui-emception` contract/import and
   composition repairs are allowed with preserved public behavior/consumers.
   The standalone IDE remains independent and operational. Earlier exact-file
   exceptions in ADRs 028/034/036/037/038/046 retain historical evidence, not a
   blanket veto on new generic fixes. Ordinary in-scope SDK repairs no longer
   require repeated permission. Incompatible contracts, undeclared libraries
   and genuine scope conflicts still require a recorded decision. Preserve
   canonical artifact builds, historical identities and CI provenance.
   Apply the [SDK-first repair policy](../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md#sdk-first-repair-policy):
   investigate the public SDK first and correct the actual internal owner
   surgically when necessary. Core, browser, terminal, IDE and artifact layers
   keep their existing responsibilities. No file-location veto or mandatory
   polishing phase may defer an in-scope defect or force a consumer workaround.
5. Preserve published revisions, submitted files and historical migrations.
   Inventory actual stored data before changing interpretation. A necessary
   storage change follows `SCHEMA-GATE`, with a real migration and upgrade proof.
6. Private cases/reference solutions never enter learner payloads, VFS, logs,
   storage or publicly accessible assets. Preview uses redacted data and its
   own scratch state; hidden controls are not a permission boundary.
7. One coherent contract spans TS, API, snapshots and adapters. Incomplete
   drafts have their own model. No speculative V2 aliases or silent fallback.
8. Canvas is an execution/output capability. Family, language, environment,
   capability and academic policy remain distinct axes. Availability requires
   evidence for the combination, not merely a visible checkbox.
9. Form editing starts no compiler. Use one browser worker, bounded logs,
   sequential heavy checks and the resource policy in
   [PRODUCT-MODEL.md](./reference/PRODUCT-MODEL.md).
   Keep at least two CPU cores free where hardware permits. Do not change
   `dev:fast`, stop unrelated services or reset data to facilitate a test.

## Directory topology

| Location | Owner / permitted responsibility |
| --- | --- |
| `docs/plans/coding-assessment-and-code-studio/03-coding-surface/` | shared state, ADRs, consumers and upstream gaps |
| `reference/` below that directory | retained product model, requirements, competitive evidence and approved prototype; not an execution queue |
| `reference/prototype/` | isolated typed design fixture and bounded tests; never imported by production |
| `packages/features/coding/src/` | framework-independent contracts, parsers and transformations |
| `packages/features/grading-adapter-code/src/` | pure translation between coding and generic grading |
| `packages/features/grading-executor-code/` | product-owned official worker/build/bindings/tests; public coding and SDK contracts only |
| `packages/features/coding-surface/src/` | reusable task views, local state and public runtime integration |
| `apps/web/src/lib/coding-assignment/` | host wire bridges and authorized integration |
| `apps/web/src/components/learning/` | Learning composition and persistence/command ports |
| `apps/web/scripts/coding-cycle-*` | existing test orchestration and artifact preflight |
| `apps/api/Source/Modules/GameGuild.Learning.Courses/` | owned coding content/draft domain paths |
| `apps/api/Source/Modules/GameGuild.Learning.Assessments.CodeAdapter/` | server-side code adapter |
| `apps/api/Source/GameGuild.API/` | host registration and product-specific bridges |
| `apps/api/tests/` | affected contract, domain, integration and architecture tests |
| `tools/emception/` | independent tool; generic SDK/runtime/recipe corrections and regressions, with no product integration |
| `packages/infrastructure/ui-emception/` | existing UI integration; necessary dependency/contract repairs, preserved public behavior and consumers |
| platform modules listed in root `AGENTS.md` | no coding-specific edits or dependencies |

## Dependency graph

Arrows mean "may import/depend on". This is the boundary relevant to this
workstream, not an invitation to remodel all existing application dependencies.

```text
apps/web -> coding-surface -> coding -> zod
                         -> grading-adapter-code -> coding
                                                 -> grading
                         -> public Emception APIs
                         -> declared editor/UI libraries
apps/web -> authorized API client and host persistence/command ports

grading-executor-code -> owned transport/budget/frozen-binding guards
                      -> public pure coding contracts/source composition
                      -> public Emception execution/testing APIs
emception-ui -> public Emception APIs + public coding contracts when needed

API composition root -> Courses
                     -> Assessments
                     -> Assessments.CodeAdapter -> Assessments abstractions
domain modules -> platform modules

prototype fixture/test harness -> declared TS/Node/Playwright tools
production -X-> prototype fixture
grading -X-> coding, quiz, Emception or UI
coding -X-> grading, React, Next.js, browser storage or app routes
platform -X-> domain modules
coding-surface -X-> apps/web, Next.js, emception-ui or private Emception source
coding-surface -X-> grading-executor-code
grading-executor-code -X-> UI packages or app internals
Emception SDK/IDE -X-> GameGuild features, apps, emception-ui or executor
```

Callback ports invert control without reversing these imports. Existing
third-party dependencies are not authorization to install another library.
Check public exports and declared dependencies before planning their use.
The product-specific wrapper, build and tests now live in `grading-executor-code`;
the EMC01 extraction and owned consumer migration are implemented.
Its wire/path guards retain independent negative tests. Generic test engines and
runtime mechanics stay upstream. Review earlier native support/framing
accommodations in the checkpoint; do not replace correct product composition
solely to reduce duplication or introduce academic policy into the SDK.

## Mandatory atomic cycle

Every row in a subplan's atomic sequence executes the following cycle before
the next row. The work list describes requirements, not permission to skip it.

| Stage | Required evidence before advancing |
| --- | --- |
| Specification | user task, preconditions, expected result, failures, stable acceptance IDs and allowed files are recorded |
| Contract / schema | typed inputs, outputs, states, errors, ownership and invariants are defined; strict type/schema checks pass before behavioral implementation |
| Test | assertions are written against the specification; a missing/wrong behavior is shown to fail for the intended reason; dependencies/bootstrap errors are not useful red evidence |
| Minimal implementation | implement only that contract and the current row's behavior; reuse existing libraries; no opportunistic refactors |
| Quality gate | Auditor examines the diff and runs the exact applicable terminal commands; all selected required cases pass with exit 0; record evidence and remaining human/runtime requirements |

A behavioral test is expected to be red before implementation. Compilation,
schema or infrastructure failures must be classified separately. Tests use
independent expected values, public effects and negative cases, not copies of
the implementation's calculations. Freeze expected behavior before coding;
changing an oracle requires a specification/ADR update, never just a green run.

For design-only work, the contract is the prototype's explicit presentation
state and event model. It is not a second production domain or backend schema.
Simulated outcomes are labeled in the evidence and can never satisfy a
real-runtime or official grading gate.

## Blind terminal arbiter

[QUALITY-GATES.md](./QUALITY-GATES.md) defines commands and evidence layers.
Every atomic row names its gate command set. A future test file is an explicit
planned deliverable; a missing file, empty test selection, required skip,
timeout or nonzero exit leaves the gate open.

Terminal success is necessary. UX acceptance additionally requires inspected
screenshots and explicit human task review. Do not translate zero overflow,
a test count, screenshot existence or a simulated pass into usability approval.
Record terminal, runtime and human status separately in the single ledger.

An external failure is recorded with its reproducer and owner. It is not waived
or relabeled green; unaffected checks may proceed within their own boundary.
Do not broaden this workstream into unrelated authentication/economy fixes.

CS-ADR-062 supersedes the blanket post-03/04 repair schedule from CS-ADR-039/043.
Keep failed evidence and continue independent core work, but fix confirmed
in-scope SDK/integration defects with their affected obligation. Private
projection, official verdict/submission/release correctness and actual worker
ownership remain mandatory; an affected optional capability is not silently
promoted while its recorded oracle fails.

The old CODE-POL proposal stays archived. CS-ADR-084 creates explicit product
phases: 05 environments/capabilities, 06 UI/UX, 07 languages and 08 Code Studio.
Keep findings in the [shared register](../emception-independence/FINDINGS.md).
[Basic delivery](../CORE-DELIVERY.md) and the updated CS-REF matrix define
03/04 closure, refined by CS-ADR-103: retain the already qualified A3/core/lab
proofs and complete essential technical/access recovery, basic gradebook,
basic Quiz regression, human and CI acceptance. Groups, broader review races,
regrade/override combinations and weighted-gradebook permutations transfer to
the joint Code + Quiz program. A smaller basic-gradebook check needs its own
case; it cannot pass an existing broader case. Transferred requirements retain
IDs and open results with new owners; no false pass or hidden test skip.
Core defects and affected SDK/IDE regressions remain immediate obligations.
Ordinary generic SDK/internal repairs retain standing authorization.

CS-ADR-050 records the user's specific deferral of global preference offline
investigation, originally assigned to the retired polishing proposal;
carry this named external exception with its owner when continuing independent
parts 03/04 core work or handing it off; the C3 technical result stays nonpassing
until its unchanged error-free oracle passes. This scheduling decision changes
no test, human-acceptance requirement, repair ownership or core privacy/grading/
authorization/release/worker-safety gate. Do not ask again whether to fix those
global components now; it needs a separately scoped follow-up, not an invented
replacement phase. Any later repair stays with its actual owner.

## Negative constraints

- No new explicit/implicit `any`, unvalidated unsafe casts or double assertions
  used to force a value through a contract. Use `unknown` plus real narrowing
  at untrusted boundaries. Do not weaken strict compiler settings.
- No new lint/TypeScript suppressions, suppression baselines, ignored changed
  files, disabled analyzers, `--noCheck`, ignored build errors or fake exit 0.
  Do not expand existing exceptions. Unrelated baseline debt stays visible.
- No weakening assertions, accepting private leaks, broad timeout increases,
  retries that hide a defect, `passWithNoTests`, or required test skips to pass.
  Harness code may change to test current source/local candidates or correct a
  demonstrated oracle defect with independent negative controls. Preserve raw
  failures, required behavior and limits; do not confuse test preservation with
  a blanket prohibition on test edits.
- No package back-imports into the host, new platform/domain coupling, generic
  grading knowledge of coding types, or academic policy implemented in UI.
- No teacher secrets in a learner fixture, browser cache or preview. No real
  course data/credentials in committed screenshots or test fixtures.
- No manufactured artifact/provenance, permissive compiler identity, private
  upstream imports, parallel compiler/judge, or undeclared dependency. Owned
  native function support is limited to CS-ADR-036's shared call/report
  composition; compound transport and a replacement general test engine remain
  prohibited.
- No hardcoded preview that ignores the edited draft, configuration forms in
  terminal output, or raw string fields substituting for the promised typed
  function interaction. Optional advanced raw input must roundtrip safely.
- No destructive family/environment reset without an impact summary and
  lossless cancellation. No Saved label before the relevant persistence ack.
- No simulated output presented as runtime evidence or local pass presented
  as official/released assessment feedback.

## Turn discipline and structural stop

Read context in tiers:

1. **Always:** applicable `AGENTS.md`, the current ledger checkpoint, this
   invariant/graph section and the active atomic row.
2. **For this row:** referenced ADRs, contract exports, relevant acceptance
   rows, current consumers and focused tests. Reuse already-read context.
3. **Only when needed:** upstream implementation, sibling domains, historical
   evidence and other subplans. Record the reason for extending the boundary.

Before edits, record the allowed files and the gate command. Preserve existing
worktree changes. Expand the file set only for a demonstrated dependency of
the current task; update the ledger before doing so.

When a structural ambiguity, requirement conflict or undeclared library need
is found, stop dependent implementation immediately. Record the conflicting
contracts/evidence and ask a concise question with alternatives. Do not invent
a new ownership rule or silently accept a scope reduction. Existing decisions
and explicit authorization remain valid; ordinary local choices inside those
boundaries do not require repeated approval. Independent read-only diagnosis
may continue while the question is pending.

If a later instruction would violate an invariant, do not generate the
violating change. Cite the rule and propose a compliant alternative. A genuine
change of product/ownership policy must be explicitly resolved and recorded
before dependent work resumes; this document is not a silent override of a
later deliberate user decision.

## Builder and Auditor

Builder implements the current row after its contract and test evidence.
Auditor then challenges ownership, negative constraints, missing states,
privacy, stale results and test-oracle validity, and runs its gate. One agent
may perform both passes sequentially; label this honestly as self-review,
not an independent reviewer or human acceptance. Auditor failures return the
same row to its earliest affected stage. Fix the cause; preserve the gate.

## Memory and handoff

[`IMPLEMENTATION-STATE.md`](./IMPLEMENTATION-STATE.md) is this workstream's
required `state.md` ledger. Retain that established filename and a single
source of truth. [`DECISIONS.md`](./DECISIONS.md) holds numbered ADRs;
do not create another mutable tracker in this directory.

Keep the current checkpoint compact:

```text
Baseline: commit, dirty scope, relevant artifact identity
Active row / stage: specification | contract | test | implementation | audit
Allowed files and contract exports:
Acceptance IDs and gate command:
Contract result / behavioral red evidence:
Builder change / Auditor findings:
Terminal evidence: command, selected cases, exit, artifact path
Runtime evidence: observed | pending | blocked | not applicable
Human evidence: reviewed | pending (never inferred)
Open decision/blocker: evidence, owner, dependent work
Next exact action:
```

After each approved row, replace this checkpoint and update affected ADR/consumer/
gap entries. Preserve longer history in a dated archive, with a link from the
current state. CS-ADR-085 replaces the old execution queue; consult archived
plans only for a specific historical decision or proof. Never erase an
unresolved failure or an immutable migration to make the context look cleaner.
