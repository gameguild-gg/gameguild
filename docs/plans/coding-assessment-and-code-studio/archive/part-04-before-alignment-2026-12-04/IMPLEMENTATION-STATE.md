# Estado de implementacao da parte 4

Atualizado: 2026-12-04.

## Current prerequisite

CS-ADR-085 / D-04-13 reconstruct part 03 as completion rows 03-A/B/C.
Continue the named E2E-03 parity/identity qualification alongside 03-A1;
then the missing technical/access/gradebook oracles. The shared lab and catalog
already exist. Final E2E-00 consumes local/human acceptance and records official
CI; it does not block this authorized preparation. No gate status is promoted
by the plan rewrite. Historical subplan numbers below are not the active queue.

E2E-01 is now implemented and locally qualified under D-04-12: the executable
catalog contains 57 cases (54 core), 25 preserved host IDs, all 22 CS-REF mappings
and an inventory of 39 legacy report assertions. Its 15 focused tests and 15
adjacent source-oracle regressions pass. Candidate reports are emitted by the
three existing host entrypoints; failed source outcomes propagate nonzero.
Preserved-report conversion is qualified without changing canonical status or
claiming a new runtime run. Read the
[coding validation protocol](../../../../testing/coding-grading/AGENT_PROTOCOL.md).
Full E2E-00/CI, named negatives, gradebook and human acceptance stay open.

CS-ADR-084 / D-04-11 now define the accepted phase split: 03/04 functional
C++/WASI core; 05 existing environments/capabilities; 06 UI/UX; 07 languages;
08 Code Studio. Canvas and expanded UX have explicit new owners, not passing
results. Core safety, artifact/CI and affected SDK/IDE regressions remain required.
The user has manually executed code as instructor and learner. Record only
that observation; the full grading/release/gradebook walkthrough is not yet
confirmed. The earlier full-matrix sequencing below is historical.

Full part 04 entry/acceptance remain open. The scoped basic-core adapter and
shared web lifecycle are implemented under CS-ADR-083; `host-official-7Dnuif`
passes the nine official cases/four flows through protected-lab prepare/reset,
with 19 matched hashes, 12 captures and zero errors/leaks/workers/cleanup failures.
The [manual walkthrough](../../../../testing/coding-grading/manual-core.md)
explains the qualified existing lab, explicit worker deployment and unanswered enrolled
learner checkpoint. This does not implement the full capability catalog or
review-ready/released preparation checkpoints. Under CS-ADR-081,
[CORE-DELIVERY.md](../../CORE-DELIVERY.md) now records passed bounded upstream
proofs: `host-solving-QrGu39` (eight original actual A3 cases) and
`host-official-vuxUxn` (nine official two-family capture/retry/review/release
cases, four correct/incorrect flows). This does not close E2E-00, official CI,
canonical capability status, broader negatives or human acceptance. Scoped core E2E/lab
preparation may proceed alongside applicable UX05/06 work; full UX06/EMC03 and
E2E-00 closure remain distinct requirements, not silently passed.

Use the [part-03 ledger](../../03-coding-surface/IMPLEMENTATION-STATE.md) for the
current next command. No storage migration is an assumed prerequisite. Preserve
affected SDK/IDE compatibility and all academic/privacy/frozen-data gates.
The `coding:validation:*` scripts remain planned, not registered root commands.
The upstream local proof is real; no part-04 gate passes by copying its status.
Its test-owned stack process-scopes official-worker paths. The Code lab now
checks matching browser metadata and actual official reference test runs
before confirming learner-ready. The current checkout's ignored root `.env`
has the four existing deployment paths; no dev orchestrator or authentication
source is changed. A complete human dev-fast walkthrough and broader artifact/
failure acceptance remain explicit obligations, not inferred local passes.

The baseline and priority decisions below are historical. CS-ADR-062 withdrew
the automatic part-05 schedule; CS-ADR-081 supersedes the blanket checkpoint
pause. The single findings register retains the unresolved requirements.

## Historical post-plan debt handoff (superseded scheduling)

CS-ADR-039 in part 3 records the user's priority: complete core parts 03/04
before deferrable artifact/enhancement work. CS-ADR-043 formalizes that work as
part 05. Reuse the single
[post-04 findings register](../../emception-independence/FINDINGS.md),
not a second mutable status list. Preserve failed graphics-cleanup evidence;
do not skip a core E2E failure or report graphics as leak-free. At acceptance,
list accepted limitations, exact failing oracles, owners and repair actions
separately from passed workflows. Privacy, official verdicts, immutable
submissions/release and worker ownership remain mandatory. This priority does
not claim that CODE-UX-06 is complete or start part 4 prematurely.

User clarification in CS-ADR-041: part 04 must prove simple scalar-function
and standard-I/O exercises through official grading and released learner
results, with independent correct/wrong/error and access controls. Core
failures admit no blocker waiver. Then complete the
[part 05 stabilization (archived)](../../archive/emception-stabilization-and-polish/README.md)
with the responsible owners before part 06. This does not claim new runtime/
E2E success or discard existing required UX work.

## Baseline observada

- branch: `feature/coding-grading`;
- HEAD avaliado: `43144e23ec`;
- worktree: limpo antes desta atualizacao documental;
- tracking: alinhado com `origin/feature/coding-grading`;
- relacao com `origin/develop`: 188 commits atras e 7 a frente;
- parte 3: implementacao local consolidada ate 3.5; refundacao 3.6 em seis
  etapas planejadas e `CODE-UI-07` pendente;
- etapa ativa: fora da parte 4; `CODE-UX-02` na parte 3.6;
- current dependency: part 4 stays blocked until `CODE-UX-06`. Fixture/binding
  preparation belongs to `CODE-UX-01`; actual asset synchronization and local
  preflight belongs to `CODE-UX-03`. Part 4 revalidates both with official CI.

Essa baseline e evidencia historica, nao valor permanente. O executor deve
atualiza-la antes de iniciar implementacao.

## Historical gate snapshot

This table belongs to the baseline above, not the current part-03 status.
The active ledger records later UX03/04 work, the paused UX05-A3 obligation
and the independence checkpoint. Authentication and full-build failures below
have subsequent passing evidence; they are preserved here as earlier results,
not current blockers. Part 04 still requires its own entry revalidation.

| Etapa | Estado | Evidencia ou bloqueio |
| --- | --- | --- |
| `CODE-UX-01` | complete | corrected baseline audit passed on 2026-11-21; no compiler/IDE build prerequisite |
| `CODE-UX-02` | in progress / gate open | UX02-A implemented with draft persistence evidence; G-API has the pre-existing Authentication failure and API compilation resource stop; see the single part 3 ledger |
| `CODE-UX-03` a `CODE-UX-06` | nao iniciado | depende do gate anterior; layout-only evidence does not certify runtime or product acceptance |
| `CODE-E2E-00` | bloqueado | depende de `CODE-UX-06`; revalida preparacao da 3.6.1/3.6.3 e fecha evidencia oficial |
| `CODE-UI-07` | pendente | exige artifact Emception schema 2 e browser E2E oficial |
| `CODE-E2E-01` | nao iniciado | depende de `CODE-E2E-00` |
| `CODE-E2E-02` | nao iniciado | depende de `CODE-E2E-01` |
| `CODE-E2E-03` | nao iniciado | depende de `CODE-E2E-02` |
| `CODE-E2E-04` | nao iniciado | depende de `CODE-E2E-03` |
| `CODE-E2E-05` | nao iniciado | depende de `CODE-E2E-04` |
| `CODE-E2E-06` | nao iniciado | depende de `CODE-E2E-05` |
| `CODE-E2E-07` | nao iniciado | depende do aceite completo |

## Achados de entrada

1. Historical finding resolved in `CODE-UX-01`: the browser cycle now imports
   `buildCodingContent()` with explicit `ExerciseType` from its testable fixture
   module. The canonical bridge regression passed; real runtime remains blocked.
2. A parte 3 possui seis subplanos; o sexto e um coordenador de seis etapas de
   refundacao, com requisitos de autoria, aluno e runtime baseados no benchmark.
3. O cutover dos consumidores de grading ja ocorreu na parte 3; a parte 4 deve
   valida-lo, nao repeti-lo.
4. A matriz anterior nao separava obrigatoriamente `function` e `standard-io`.
5. A identidade canonica deste corte e `code-assessment-type@1`,
   `code-wasm-review@1` e payload `code-files`.
6. O artifact local schema 1 nao substitui o artifact oficial schema 2.
7. Updated part 3 evidence: fixture repaired; 5 bridge tests, 26 lightweight
   preflight tests and 30 typed prototype checks recorded. Design and initial
   scalar scope were explicitly accepted. Published 4.5.2 manifests pass the
   frozen binding check; local schema-1 copies still need refresh. No full
   download/local synchronization or real-runtime acceptance was performed.
   The former compulsory source-build assumption is corrected by CS-ADR-024;
   conditional CI provenance remains intact. Canonical status stays in the
   shared [part 3 state](../../03-coding-surface/IMPLEMENTATION-STATE.md).
8. A matriz `CS-REF-*` deve ser mapeada ao catalogo da parte 4, sem duplicar a
   fonte de status ou considerar o planejamento como aceite do produto.

## Proxima acao exata

Follow the first active part-03 continuation. The shared Code scenario adapter
and actual web lifecycle already work; do not reimplement them. The E2E-01
registry/mapping is locally qualified; do not rebuild it. Begin the named
E2E-03 parity/identity contract evidence, then close the technical/access/
gradebook negatives in E2E-03/04. Complete the human academic walkthrough on that same
course. Then finish retained UX06/E2E entry, catalog/checkpoint acceptance,
registered validation commands and applicable final CI. Preserve interrupted
lock/recreated-environment findings; unavailable recovery is not a passing gate.
Use CS-ADR-084's scope instead of restarting SDK/graphics/UX expansion first.

## Checklist de checkpoint

- [ ] baseline atualizada apos reconciliacao;
- [ ] subplano e gate ativos refletem o estado real;
- [ ] arquivos alterados listados;
- [ ] comandos e resultados registrados;
- [ ] decisoes transversais registradas;
- [ ] achados possuem owner e case ID quando aplicavel;
- [ ] bloqueios possuem evidencia;
- [ ] proxima acao e executavel sem depender da conversa.
