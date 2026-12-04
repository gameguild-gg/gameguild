# Basic coding grading delivery

Status: bounded authoring/solving and protected-read proof verified, 2026-12-04;
official submission/review/release and human acceptance pending.
Decision: CS-ADR-081 in [DECISIONS.md](./03-coding-surface/DECISIONS.md).
This is the delivery map for existing parts 03/04, not another implementation
phase, capability catalog or replacement for their full acceptance gates.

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
does not establish this milestone. This milestone alone does not close every
part-03/04 capability, EMC02/03, the full roadmap or authorize the final PR.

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

### Current checkpoint: actual host proof

The 2026-12-04 `host-solving-QGoLuh/report.json` replay passes all eight original
A3 runtime cases and both families' protected-definition controls: actual Member
owner 200, enrolled learner 403. The full read now shares contextual Edit with
the draft, and its client preserves the selected tenant and explicit failures.
The affected API/security suites, full solution build and full web strict types
pass. This is local solving/preview and protected access, not the official
milestone above. The ledger retains earlier failed candidates, baseline host
lint diagnostics and remaining feedback/technical-negative observations. No
capability promotion or full UX05 acceptance is inferred from this bounded pass.
Next: UX05-B/C exact submission, frozen review and released learner feedback.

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

Existing official-cycle entry to extend, not replace:

```sh
pnpm --filter @game-guild/web run test:browser:coding-cycle
```

This entry existing is not evidence that its current coverage closes both
families or all release negatives. Audit assertions against the core table in
[E2E acceptance](./04-end-to-end-validation/06-acceptance-and-develop-integration.md)
before using its result as acceptance.

Source inspection on 2026-12-04 confirms that the current cycle fixture uses
one function experience with mixed standard/function test channels. Its
instructor journey observes Ready to release, not a completed release followed
by a new learner session. Extend this existing cycle for the two independent
exercise families and the final learner-visible result; do not infer either
missing oracle from a historical cycle pass. This inspection is not a new
official-cycle execution or a change to its existing assertions.

`coding:validation:contracts`, `coding:validation:smoke` and
`coding:validation:full` are **planned, not currently registered root scripts**.
E2E integration must register them using the existing test infrastructure,
contract-test their case selection/exit propagation, then execute them. Until
then, their terminal gate is pending, not a command reported as passing.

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

No automatic polishing phase returns. No finding becomes fixed or optional by
rescheduling. Full EMC02/03 and UX/E2E statuses remain separate from core progress.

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
counts. Do not create another prerequisite phase for each new finding. The
next handoff is A3, then exact submission/review/release and the web lab; keep
the broader full-program gaps visible alongside this bounded delivery.
