# Basic coding grading delivery

Status: bounded authoring/solving, protected reads and official two-family
submission/review/release and shared web-lab lifecycle verified, 2026-12-04;
human execution confirmed; full grading walkthrough and acceptance pending.
Current scope: CS-ADR-103 / D-04-20, approved 2026-12-09.
[GRADING-VALIDATION-SCOPE.md](./GRADING-VALIDATION-SCOPE.md) is authoritative:
essential coding grading and basic Quiz regression close 03/04; the advanced
shared workflow matrix follows in the
[Code + Quiz program](../grading-cross-adapter-validation/README.md).
The dated evidence below retains its original result and scope.
This is the delivery map for existing parts 03/04, not another implementation
phase, capability catalog or replacement for their full acceptance gates.

Current checkpoint, 2026-12-11: CS-ADR-109 qualifies the actual bounded basic
gradebook; CS-ADR-110 qualifies the
[functional Quiz regression](../../testing/quiz-grading/core-result-readback-evidence.md).
Neither closes original C3/startup, unattributed host diagnostics, full human
walkthrough or final CI. CS-ADR-112 connects [actual host transport](../../testing/coding-grading/host-transport-evidence.md)
and retains its failed complete authoring source without promotion. CS-ADR-113
registers only the contract entry and
[reconciles remaining source gaps](../../testing/coding-grading/contract-entry-evidence.md).
Its actual 600-test command and required security/type/lint gates pass.
CS-ADR-114 connects only `CG-AUTHOR-VALIDATE-001` to the complete six-case
[isolated runtime proof](../../testing/coding-grading/runtime-source-evidence.md),
not host/API or grading acceptance. CS-ADR-115 extends the same full source
with `CG-AUTHOR-RESET-001`'s
[six transactions](../../testing/coding-grading/authoring-transactions-evidence.md),
not a new runner or API claim. CS-ADR-116 qualifies only
`CG-CONTRACT-PARITY-001` through the complete original TS/C# suites and actual
controller as a distinct [contract source](../../testing/coding-grading/parity-source-evidence.md),
not host/runtime or academic evidence. Preserve its first failed reader
attempt, all original rows and exact test identities. CS-ADR-117 adds
`CG-CONTRACT-IDENTITY-001` through the same complete source plus
[real backend service negatives](../../testing/coding-grading/identity-source-evidence.md),
not another driver: 32 no-grade rejections/two canonical positives in both
families, all original rows retained in 72/316 tests. This is not HTTP/auth or
real execution acceptance. Forty-three cases have
eligible sources; seven completion obligations remain unmapped, including
the human walkthrough.
Next: remaining exact source adapters, truthful browser root scopes and
real-host qualification, not a repeated gradebook/Quiz or advanced matrix
slice. The current runtime qualification belongs to its evidence ledger.

CS-ADR-085 reconstructs the [part-03 execution plan](./03-coding-surface-and-web-integration.md)
from current code and evidence. Use its compact state and 03-A/B/C completion
slices for the next action; earlier build/refoundation tasks are archived.
Part 04 supplies the named oracles while part 03 repairs demonstrated product
causes. The scope and failures below are preserved, not restarted or waived.

## Accepted completion scope and subsequent phases

CS-ADR-103 refines CS-ADR-084: parts 03/04 must close the functional two-family
C++/WASI core with essential academic/error/access, basic gradebook, Quiz
regression, artifact/CI, affected-consumer and human gates. They no longer require the
entire expanded capability/UX program first. Existing IDs and failures stay
visible; a transfer changes the delivery owner, never the technical result.

| Requirement | Completion owner | Obligation retained in 03/04 |
| --- | --- | --- |
| `function` and `standard-io`, authoring/practice/submission/review/release/results | parts 03/04 | complete automated/human core, correct/wrong outcomes, essential negatives and basic gradebook agreement |
| Quiz automatic/instructor-review regression | parts 03/04, G-QUIZ-CORE | current contracts and real Quiz smoke after shared changes; no inferred whole-Quiz acceptance |
| Groups, advanced review/regrade/override/release/weight combinations and contention | shared Code + Quiz program | preserve existing passing tests and known failures; advanced unexecuted rows stay pending |
| CS-REF-10, graphical output and further existing environment combinations | [part 05](./05-execution-environments-and-capabilities.md) | unavailable combinations remain explicit; changed SDK/IDE consumers must not regress |
| Additional file/compound-value/assistance/RAM capabilities | part 05 contract and feasibility slices | current supported contracts and accepted limitations stay enforced; no fake support |
| Expanded CS-REF-17 layout/navigation/panel ergonomics and usability refinement | [part 06](./06-coding-surface-ui-and-ux.md) | usable controls, readable truthful feedback, keyboard access, no blocking overflow or lost answers |
| New language runtimes | [part 07](./07-emception-capability-and-language-review.md) | no unsupported language selected as if officially graded |
| Lexical Code Studio discovery | [part 08](./08-code-studio-discovery-and-refoundation.md) | independent scope; no changes required for core delivery |

The retired polishing proposal stays archived. Necessary generic Emception
repairs still follow SDK-first in the phase affected, not a wait until 05.
Residual independence work follows demonstrated impact and its assigned
capability; regressions caused by this branch cannot be reclassified as expansion.

## Invariants and boundaries

- Emception remains an independent tool. Prefer its public SDK; repair a proven
  internal cause surgically in its owner. Preserve working IDE consumers.
- Interactive execution stays in the client. The existing server-controlled
  official executor returns technical evidence; backend grading owns academic
  decisions, permissions, frozen submissions, review and release.
- Keep the current canonical contracts and frozen artifact identities. Do not
  introduce compatibility or migrations for disposable implementation fixtures.
  Shared IDE storage and historical submissions are not disposable by inference.
- No hidden skips, false success, silent fallback, swallowed errors, loose types,
  lint suppression, weakened oracle or arbitrary zero-grade infrastructure error.
- Private cases/solutions remain server-side. Real Member instructor/learner
  sessions must work; SystemAdmin can prepare fixtures, not stand in for them.

Ownership and imports remain one-way (arrows mean consumer -> dependency):

```text
apps/web -> coding-surface -> coding + grading-adapter-code + public Emception SDK
host/backend -> CodeAdapter -> generic assessment/grading contracts
grading-adapter-code -> coding + grading
grading-executor-code -> coding + public Emception SDK/testing
Emception SDK/IDE -> independent technical packages, never GameGuild domains
```

Implementation stays in `packages/features/{coding,coding-surface,
grading-adapter-code,grading-executor-code}`, the existing web consumers, and
`apps/api/Source/Modules/GameGuild.Learning.Assessments.CodeAdapter`.
Generic SDK repairs belong to their current owner under `tools/emception`.
No new runtime, generic grading special case, CLI or testing-lab page is needed.

## Concrete completion milestone

One course contains two small exercises in the currently supported C++/WASI
environment: a scalar integer-addition `function` and a two-integer
`standard-io` sum. Use fixed public/private cases with independent expected
outcomes, including zero/negative values. Prove each exercise separately and
both through the same combined course. Do not replace one family with the other.

For each, prove: instructor creates, saves/reopens and publishes; enrolled
learner solves and runs public checks; exact visible files are submitted once;
official evaluation and instructor review operate on the frozen attempt;
withheld results stay hidden; release makes the expected grade and feedback
visible after refresh and a new learner session. Include a known incorrect
submission and technical-error/access negatives, not only the happy path.

Completion requires automated evidence **and** a human walkthrough using the
same web-prepared fixtures. A local run, an SDK test count, or the preserved IDE
does not establish this milestone. Closure also needs the named part-04
technical/access/gradebook, build/CI and evidence gates. Do not claim broader
EMC02/03 or parts 05-08 are complete when accepting the 03/04 delivery.

## Execution order using existing slices

Every row follows Specification -> Contract/schema -> Test -> Minimum
implementation -> Quality gate. Do not write production logic before the
affected contracts and independent oracle are validated.

| Deliverable / existing slices | Contract and independent test first | Implementation boundary | Terminal acceptance |
| --- | --- | --- | --- |
| Actual authoring and solving, UX05-A3 | current typed host driver, exact eight required cases for both families, finite input and no academic effects from practice | reuse actual authoring/activity harnesses; fix the first reproduced blocker in its owner | the three A3 commands below exit 0; preserve case IDs, no skips, expected outputs and cleanup |
| Official submitted work and released result, UX05-B/C and E2E-00/01/02/03 | frozen file snapshot, actor/revision recovery, idempotent acknowledgement, private redaction, official score/feedback and release oracle | existing host/backend and extracted executor; extend the existing coding cycle where coverage is missing | affected strict types/lint/unit/API/security suites and real coding-cycle command exit 0 for both families and required negatives; register case IDs before claiming coverage |
| Reproducible human course and evidence, E2E-05/06 with applicable UX06 | code adapter for the existing lab, owned resource manifest, individually selectable/combined fixtures and resumable checkpoints | existing web lab and shared automated lifecycle, no second setup engine | registered contracts/smoke/full commands below and lab lifecycle/ownership tests exit 0; human walkthrough recorded separately, never inferred from automation |

The third row may be developed alongside the second once its adapter/lifecycle
contract passes. The combined course is not conditional on implementing every
language, graphics combination or optional filesystem capability first. Full
phase closure still requires all of that phase's mandatory gates/dispositions.

### Retained checkpoint, 2026-12-04: actual host and official core proof

The 2026-12-04 closing `host-solving-QrGu39/report.json` replay passes all eight
original A3 cases and both families' owner 200/learner 403 definition controls.
`host-official-vuxUxn/report.json` additionally passes nine UX05-B/C cases:
correct and incorrect answers in each family, exact immutable capture, actual
backend commit with lost acknowledgement, same-key/response retry, one attempt/
round, frozen review after teacher republication, withheld results and actual
release visible after reload/new learner session. Non-admin personas and the
real trusted worker are used. The four grades agree at every official layer;
no private leak, browser error, surviving worker or cleanup failure occurs.

Strict types/lint, 326 affected web tests, required security suites, CodeAdapter
and shared quiz/grading contracts pass. The API host builds warning-clean;
the previous full-solution qualification remains recorded on unchanged backend
source, not rerun as a new full-solution result. The ledger retains failed
candidates, baseline diagnostics and incomplete broader negatives. These are
bounded local proofs, not canonical capability promotion, full UX05/06/EMC03,
CI integration or human acceptance. The shared two-exercise lab is now
implemented and replayed as `host-official-7Dnuif`: all nine official cases and
four correct/incorrect flows pass through the protected page's prepare/reset,
with 19 matched hashes, 12 captures and no errors/leaks/workers/cleanup failures.
Forty-two lab regressions, 19 consumer controls, strict types/lint, mandatory
security and adjacent Quiz/Grading contracts pass. See CS-ADR-083 and the
[manual walkthrough](../../testing/coding-grading/manual-core.md).
The user subsequently confirmed code execution as instructor and learner.
Record only that observation; manual grading/release/gradebook acceptance is
still open. Next: the remaining named technical/access/gradebook oracles and
full manual grading walkthrough, then the scoped part-03/04 closure/CI gates.
Root `coding:validation:*` entries and the core capability catalog remain to
be integrated into final orchestration; no full phase pass is inferred.
The E2E-01 catalog is now locally qualified under D-04-12: 57 cases (54 core),
25 preserved host IDs, 22 mapped requirements and 39 legacy assertion
dispositions. Its focused web package commands run strict types and 15 tests;
the adjacent host oracles add 15 passing regressions. Existing host entries
emit sanitized candidates without updating canonical status. Broader named
technical/access/gradebook cases still lack their own official evidence.
See the [coding protocol](../../testing/coding-grading/AGENT_PROTOCOL.md).

For the affected regression, inspect the ledger, working tree, matching assets
and isolated-stack preflight, then use the existing entries from the root:

```sh
pnpm --filter @game-guild/web exec tsc --project scripts/coding-learner-proof.tsconfig.json --noEmit --pretty false
node --test --test-concurrency=1 apps/web/scripts/coding-authoring-browser-contracts.test.mjs apps/web/scripts/coding-learner-browser-contracts.test.mjs
E2E_RUN=1 node apps/web/scripts/coding-activity-browser-e2e.mjs
```

These commands exist. A3's eight required cases are unchanged. Retain the latest
passing proof and the historical stdin/HMR failures; do not presume a general
HMR fix or that a future failure has the same cause. On failure,
retain the report, identify the first causal blocker, repair that owner and
rerun the same gate. Host protected-read failures cannot be masked as empty data.
One runtime proof at a time, with bounded cleanup and OS headroom; do not stop
the user's running stack or substitute Webpack for the supported dev workflow.

The historical isolated rubric cycle remains unchanged:

```sh
pnpm --filter @game-guild/web run test:browser:coding-cycle
```

Its existing coverage is not evidence that it closes both families or all
release negatives. Audit assertions against the core table in
[E2E acceptance](./04-end-to-end-validation/06-acceptance-and-develop-integration.md)
before using its result as acceptance.

The named core entry reuses the existing actual-host fixture/authentication/
Monaco helpers and lean Turbopack supervisor, with an independent strict oracle:

```sh
node --test --test-concurrency=1 apps/web/scripts/coding-cycle-core-contracts.test.mjs
E2E_RUN=1 pnpm --filter @game-guild/web run test:browser:coding-cycle:core
```

It verifies frozen toolchain identity and builds only the owned official
executor against available SDK artifacts. Worker paths are configured only for
the test-owned API process. It does not publish/rebuild the IDE or change
dev-fast. A healthy borrowed API must already have the same valid worker
configuration; do not infer that from this test-owned stack. The nine named
UX05-B/C IDs require all four flows, exact snapshots/replay, frozen review,
withholding, release and successful owned cleanup. This is automated test
infrastructure, not a new human scenario CLI. The human lab and this automation
already share definitions and lifecycle (CS-ADR-083).

`coding:validation:contracts` is registered under CS-ADR-113 using the existing
checks, with independent serial/failure tests and separate actual qualification.
It does not execute browser or human academic acceptance. Root
`coding:validation:smoke` and `coding:validation:full` are **planned, not
registered**. E2E integration must contract-test their full declared case
selection/exit propagation before registration and actual execution. Until
then, their terminal gates are pending, not commands reported as passing.

## What blocks this milestone

Fix any reproduced required-flow failure, security/private-data leak, incorrect
academic result, mutable submitted snapshot, release error or leaked/overlapping
active execution before acceptance. A changed SDK component also needs its
affected independent SDK/IDE/executor regressions; core focus never waives them.

Other findings stay in the [single register](./emception-independence/FINDINGS.md),
with technical state, affected gate and next observable trigger. An unproven
dependency warrants a focused check, not a redesign or an indefinite pause:

- Cross-namespace directory removal remains unsupported, B2-B/B3 unfinished.
  Require its broader implementation before this milestone only if a required
  flow actually depends on it. Do not work around refusal with unsafe deletion.
- Retained SDL cleanup, broader graphics/WASI-file support and archive replacement
  remain separately open. An affected current consumer regression or a missing
  required artifact is a blocker; an unrelated matrix cell is not proof of one.
- Retain qualified input, lifetime, import, lint and memory-observer evidence.
  Reuse only with matching source/artifact scope; rerun affected regressions.
  Do not reopen the closed memory diagnosis without contradictory evidence.
- Optional instructor controls, compound function types, configurable exercise
  RAM, new languages and Code Studio do not enter this delivery implicitly.

The old polishing proposal does not return. The new parts 05/06 have the explicit
product scope above. No finding becomes fixed by rescheduling; preserve broader
EMC02/03 evidence and states separately from scoped 03/04 acceptance.

## Decisions, handoff and audit

The [implementation ledger](./03-coding-surface/IMPLEMENTATION-STATE.md) is the
living state: current slice, exact last gate/exits, evidence/source identities,
first blocker and one next action. ADR-081 changes scheduling, not architecture.
At each slice end, audit as a separate step against the restrictions above and
record both passing and failing evidence. Human review alone promotes canonical
capability status. Reports remain candidates under the grading agent protocol.

Ordinary generic repairs are already authorized. Ask only about a demonstrated
structural conflict, incompatible public contract, undeclared dependency or
destructive operation. Do not request a storage-migration decision before a
necessary design is identified. Scenario-owned test data can use its existing
manifest-scoped reset; it does not justify erasing shared IDE databases or
creating an old-draft compatibility layer.

Report progress in completed end-to-end deliverables, not accumulating SDK test
counts. Do not create another prerequisite phase for each new finding. E2E-01
catalog/mapper preparation is qualified locally. The next action is the named
E2E-01 delivery-scope/report reconciliation, remaining essential failures and
basic gradebook/Quiz evidence, then manual grading acceptance using the already
shared web lab. Keep the later capability
and UX obligations visible with their new owners.
