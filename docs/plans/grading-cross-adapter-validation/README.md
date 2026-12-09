# Shared grading validation for Code and Quiz

Created: 2026-12-09. Status: planned; execution follows coding-core acceptance.
Authority: CS-ADR-103 / D-04-20 and the
[delivery boundary](../coding-assessment-and-code-studio/GRADING-VALIDATION-SCOPE.md).
Live handoff: [IMPLEMENTATION-STATE.md](./IMPLEMENTATION-STATE.md).

## Invariants and boundaries

1. Generic grading owns attempts, review, rounds, scores, release and gradebook
   rules. Code and Quiz keep their own definitions, response validation and
   evaluation adapters. Shared tests must not introduce type switches in grading.
2. Host composition owns sessions, tenants, authorized APIs and the shared web
   lab. Real Member personas exercise the workflow; SystemAdmin prepares only.
3. Preserve frozen work, official score precision, audit, guarded permission mutations,
   historical migrations and private-data isolation. Fix demonstrated defects
   in their actual owner with the required regression/migration evidence.
4. All selected required tests execute and fail honestly. No weakening an oracle,
   broad retries, required skips, type/lint suppression or infrastructure-derived
   zero grades. Generated reports remain candidates for human review.
5. Emception stays independent. Shared academic validation adds no product logic
   to its SDK/IDE and requires no new tool release merely to test grading.

Use root/app AGENTS, the [Quiz protocol](../../testing/quiz-grading/AGENT_PROTOCOL.md),
the [Code protocol](../../testing/coding-grading/AGENT_PROTOCOL.md), and the
[atomic governance](../coding-assessment-and-code-studio/03-coding-surface/GOVERNANCE.md).

## Topology and dependency direction

| Existing location | Responsibility |
| --- | --- |
| `packages/features/grading/` | generic contracts; no dependency on quiz, coding, UI or Emception |
| `packages/features/grading-adapter-quiz/`, `grading-adapter-code/` | independent type-specific translation |
| `apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/` | common academic lifecycle and policy |
| corresponding `Assessments.QuizAdapter` / `Assessments.CodeAdapter` modules | type-specific server integration |
| `apps/web/src/lib/learning/grading-runtime-actions.ts` and SpeedGrader | authenticated commands and shared review composition |
| `apps/web/src/lib/grading-scenarios/` | existing registry, generic lab and independent scenario adapters |
| `e2e/learning/quiz-grading/`, `apps/web/scripts/coding-validation-*` and existing browser proofs | independent adapter-specific drivers and existing catalogs |
| this directory | cross-adapter ownership, execution state and evidence links; no duplicate status registry |

```text
web/API composition -> shared grading contracts/workflow
                    -> Quiz adapter -> Quiz + generic grading contracts
                    -> Code adapter -> Coding + generic grading contracts
existing test orchestration -> typed shared workflow expectations
                            -> independent Quiz/Code drivers
generic grading -X-> Quiz, Coding, Emception, UI
scenario adapter -X-> other adapter's private fixtures
platform modules -X-> domain modules
```

A mixed course belongs to host/test composition using the existing web lifecycle
and owned-resource manifest. Do not build a second seeder, human CLI, lab, judge
or alternative grading engine. Use only the installed Vitest, .NET, Node and
Playwright tools. New dependencies or incompatible contracts need a recorded
design decision before implementation.

## Scope and entry

Parts 03/04 first prove coding authoring, solving, technical failures, individual
automatic/instructor review, explicit release, basic gradebook, essential access
and the human journey, with a current Quiz smoke. This program then validates
the broader common workflow against Code and Quiz, individually and together.
It does not require finishing roadmap 05/06/07/08 before starting.

Reuse existing evidence and findings. The
[transfer table](../coding-assessment-and-code-studio/GRADING-VALIDATION-SCOPE.md)
is the complete initial ownership assignment. Preserve the six Code REGRADE,
OVERRIDE and GRADEBOOK IDs and the listed Quiz IDs. Existing broader access IDs
keep their whole oracle; observed subcases do not imply a complete pass.
Add a missing case to its actual catalog before execution, with an independent
expected outcome. The same business rule uses equivalent adapter-specific
fixtures; identical payloads or support for every review method are not assumed.

## Atomic execution

Each row follows Specification -> Contract/schema -> Test -> Minimal
implementation -> Quality gate. Validate contracts before production behavior;
write independent negative controls for the observer and selection too.

| Phase | Specification and contract | Independent tests / minimum implementation | Terminal and review gate |
| --- | --- | --- | --- |
| GV-01: inventory and shared oracles | map stable IDs, adapter capabilities, supported combinations, source identity and delivery ownership; report missing support honestly | test invalid/empty/duplicate selection, absent adapter evidence and failed source propagation; compose existing catalogs/drivers and add only missing typed observation contracts | existing catalog/type/contract commands below; a new cross-adapter contract test entry is a planned deliverable and must pass before matrix execution |
| GV-02: groups and concurrent access | collective membership, exact frozen subject/work, distinct-reviewer contention, revocation and release/regrade conflicts | real persona/API/browser contrasts for both supported adapters; preserve existing staff/revocation/concurrent tests; fix the demonstrated owner defect only | focused Assessments/security tests plus existing actual-host gates for both adapters; all selected rows execute with exit 0 and unchanged unauthorized state |
| GV-03: review and result policies | regrade/history, justified instructor score changes, scheduled release, attempt/contribution policies, positive/zero weights and supported self/peer/AI combinations | independently specified known scores, active/obsolete rounds, delayed/repeated operations and failure recovery; compare API, UI and audit without a direct DB oracle | contract/backend gates and current Quiz/Code browser entries; expected result per adapter and frozen round; no promotion of a whole case from a subset |
| GV-04: common surface and integration | one course contains Quiz and Code, independent work/results plus correct combined gradebook; shared reviewer/learner UX and human tasks | use existing host composition/lab; test navigation, identity, feedback, recovery and mixed totals; repair shared UI after its contract/negative test; basic coding and Quiz regressions remain required | both actual-host gates, inspected captures, explicit human acceptance, affected builds and actual CI source/run IDs |

## Executable gates and planned additions

Existing commands, verified at plan creation:

```bash
pnpm grading:validation:contracts
pnpm --filter @game-guild/web typecheck:coding:validation
pnpm --filter @game-guild/web test:coding:validation:catalog
pnpm grading:validation:smoke
pnpm grading:validation:full
```

The `grading:validation:*` browser commands currently execute Quiz coverage;
they are not an implemented cross-adapter runner. Code's existing
[G-CONTRACT, G-API, G-LEARNER-HOST and G-OFFICIAL-HOST recipes](../coding-assessment-and-code-studio/03-coding-surface/QUALITY-GATES.md)
remain the executable Code gates until explicit orchestration is implemented.
Use stable selection in the actual existing entry; a filtered old report is
not execution. Register any new case/spec before claiming its gate ran.

GV-01's planned pure test entry is
`apps/web/scripts/grading-cross-adapter-contracts.test.mjs`, to be invoked by
`node --test --test-concurrency=1` after creation. It must reject incomplete
adapter coverage, unknown IDs, unsupported combinations falsely claimed as
passing, failed sources and payloads containing private fixture data. Its
implementation and exact invocation are recorded before GV-02 starts.

For GV-02/03 use focused actual tests in
`GameGuild.Learning.Assessments.UnitTests` and touched adapter projects, plus
root AGENTS' Authorization, Authentication and API architecture/security suites.
Record exact filters/counts; zero selected tests cannot close a phase. GV-04
also requires `pnpm run build:web`, applicable warning-clean API builds and
the actual CI lane. None of these commands is run by this documentation change.

Run heavy jobs sequentially, retain OS headroom and avoid duplicating the dev
stack. Reuse evidence only when its source/dependencies and asserted scope still
match. Repeat broader suites for a changed contract, demonstrated failure or
final integration, not merely for another documentation checkpoint.

## Review methods and applicability

Automatic evaluation differs by adapter; common grading invariants do not.
Test self/peer/AI only where the adapter and runtime explicitly support the
method. A missing capability is a finding/decision, not a reason to force it
into Code or automatically label a required case not-applicable. Real AI calls
stay opt-in; controlled provider tests establish deterministic workflow behavior.
Do not use a provider's variable output as the score oracle for all grading.

## Builder, Auditor and handoff

Before each phase record the selected IDs, expected results, allowed files and
commands. After implementation, audit imports, privacy, types and source
provenance, run applicable gates and inspect real UI evidence. Update
[state](./IMPLEMENTATION-STATE.md) with passing/failing results and one next step.
Record new architectural decisions in a short ADR linked from that state;
the initial ownership decision remains CS-ADR-103 / D-04-20.

Known failures stay in their owning finding register with exact evidence.
This plan must not absorb an unresolved essential coding defect merely to
close 03/04. Conversely, absence of an advanced workflow test does not establish
a product defect or prevent the explicitly scoped coding acceptance.

Completion means reviewed source-matching evidence for selected shared rules
in both supported adapters and the mixed course, human workflow acceptance and
CI/build results. Preserve historical evidence and canonical statuses; broader
capability approval still needs human review.
