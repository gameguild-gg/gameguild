# 4.0. Entrada, baseline e fechamento da parte 3

Status: early baseline/preflight can proceed; final official CI closure is open.
Paired row: 03-C3, after local 03-A/B and 03-C1/C2 evidence, under D-04-14.

IDs: `CODE-E2E-00`, `CODE-UI-07`.

## Current scope, 2026-12-09

D-04-20 / CS-ADR-103 and [GRADING-VALIDATION-SCOPE.md](../GRADING-VALIDATION-SCOPE.md)
define coding completion. Preserve current full tests and source evidence.
Essential coding behavior, basic gradebook, Quiz regression and human/CI gates
remain here. The advanced group/policy/concurrency matrix is pending in the
[joint Code + Quiz plan](../../grading-cross-adapter-validation/README.md).
Historical unqualified rows keep their actual result; the scope map assigns
their current delivery owner. No executable selection changes in this document.

## Objetivo

Estabelecer uma baseline atual da `develop`, revalidar o harness e o contrato
entregues e obter a evidencia oficial que falta para concluir a parte 3.
CS-ADR-085 / D-04-13 distinguish final closure from already authorized core
preparation: E2E-01/02/03/04/05 proofs may proceed alongside 03-A/B/C. They
supply evidence needed here; their final acceptance still depends on this gate.

Local prerequisite for final closure: the rebuilt
[part-03 acceptance slice](../03-coding-surface/03-acceptance-and-validation-handoff.md)
has local core authoring, solving, review and human acceptance evidence.
Do not require 03-C3's CI proof before running this same gate: one official
result supplies both obligations. Canvas and
expanded environments/UX remain with 05/06. A failed C3 exception remains
explicitly nonpassing; do not certify an old surface or ignore that failure.

CS-ADR-084 scopes [basic-core delivery](../CORE-DELIVERY.md) and the retained
UX06/part-04 acceptance. Revalidate contracts, executor paths, frozen artifacts,
consumer migration and affected SDK compatibility. Keep these prerequisites
pending until proved; do not reintroduce the
old product worker or certify the old UI to bypass unfinished current flows.

Inspect branch/develop differences early, but do not make an unrelated merge
or run a whole platform rebuild merely to start the scoped proof. Record the
tested commit and remaining CI/baseline obligations; final integration still
requires the reconciled branch and exact applicable provenance below.

Revalidate the existing fixture/frozen binding through 03-A1 and compatible
asset preflight before real execution. Historical `CODE-UX-01/03` obligations
remain mapped in part 03; they are not instructions to recreate their work.
There is no mandatory upstream IDE build/publication.

## Atomic work and gates

Use the [shared commands](../03-coding-surface/QUALITY-GATES.md). Every row follows
Specification -> Contract/schema -> Test -> Minimal implementation -> Quality gate.

| Row | Contract and independent test | Minimal action | Gate |
| --- | --- | --- | --- |
| Early inspection | current source/worktree, fixture identity, artifact compatibility and changed-path classification | record baseline; fix only a demonstrated harness/preflight divergence | `G-CONTRACT`, relevant `G-REGRESSION` preflight/observer/transport checks; record exact selected tests |
| Final coding coverage | selected core cases, preserved 39 legacy assertion dispositions, missing/failed-source controls and conditional producer provenance | coordinate E2E-06 command/CI wiring; retain equivalent coverage rather than substituting a green older cycle | orchestration contract tests, `G-REGRESSION`, `G-FINAL`, applicable `G-API`, then official `PR Verify` coding evidence |

Early inspection is not final acceptance. A missing exact source artifact or a
failed selected case leaves its gate open; no fabricated manifest or weaker
classifier may turn it green. Record run ID, commit and artifact identity.

## Implementacao

1. Registrar branch, HEAD, relacao com `origin/develop`, worktree e versoes das
   toolchains em `IMPLEMENTATION-STATE.md`.
2. Inspect relevant `develop` changes early; reconcile the branch before final
   evidence, not as a blanket prerequisite for scoped contract tests. Record
   effects on auth, coding, Emception, CI and the browser cycle. This plan
   review does not execute a merge or remote action.
3. Revalidar `buildCodingContent()` em
   `apps/web/scripts/coding-cycle-browser-e2e.mjs` para emitir o
   `ExerciseType` e os demais campos exigidos pelo contrato entregue; corrigir
   somente divergencias novas, sem reabrir compatibilidade especulativa.
4. Cobrir explicitamente `function` e `standard-io`; nao usar ausencia do campo,
   alias ou fallback para preservar payload antigo.
5. Executar os testes unitarios do observer, transport e runtime web.
6. Executar o preflight do ciclo de coding.
7. Qualify D-04-41's current `coding:validation:full` entry in both workflows.
   Preserve the 39 legacy assertion dispositions, existing runtime guards and
   all current complete source oracles. The web cycle recipe also delegates to
   full; the old IDE driver stays as historical audit source, not a new pass.
   Verify the schema-2 assets
   against the frozen executable identity and
   refresh them if it changed. Run official browser E2E through `PR Verify`
   using its existing supported entry. Preserve exact-source acquisition when
   the changed-path classifier requires it; otherwise consume the matching
   published package. Do not dispatch the independent Emception deployment
   merely to generate assets (`CS-ADR-024` in part 3).
8. Registrar a evidencia no estado da parte 3 e marcar `CODE-UI-07` concluido
   somente depois da lane verde.

## Gate

- branch reconciliada e baseline persistida;
- fixture do runner usa somente identidades canonicas;
- ambos os tipos de exercicio possuem cobertura identificavel;
- the official lane verifies the pinned schema-2 assets and any applicable
  exact-source producer provenance; no compulsory new release for UI changes;
- browser E2E oficial passou sem manifest fabricado ou verificacao relaxada;
- SDK changes remain generic and pass the independence/compatibility gates;
  necessary retained-UI adjustments preserve public behavior and consumers,
  following CS-ADR-054 rather than the superseded blanket read-only rule;
- retain the shared finding dispositions under CS-ADR-062/084/085 and the
  explicit CS-ADR-050 exception; no automatic polishing schedule, hidden skip,
  false academic verdict or private leak;
- parte 3 registra `CODE-UI-07` como concluido com link ou run ID da evidencia.

## Bloqueios

- mudanca da `develop` que invalide o contrato atual deve ser caracterizada e
  decidida antes de adaptar o runner;
- incompatible assets or missing required source provenance keep `CODE-UI-07`
  open; a missing producer for an out-of-scope consumer commit is not a blocker;
- falha real do produto nao pode ser escondida como falha do harness.

## Fora do escopo

- criar catalogo novo;
- criar lifecycle de cenarios;
- mudar auth ou MFA para facilitar o teste;
- adicionar linguagem, schema, migration ou nova versao de adapter.
