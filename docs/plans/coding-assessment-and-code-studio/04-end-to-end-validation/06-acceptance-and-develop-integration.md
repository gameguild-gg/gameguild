# 4.6. Aceite e integracao em develop

Status: orchestration and final acceptance open; reuse the implemented catalog
and shared lab. Final closure depends on all retained gates, not only E2E-05.
Paired work: 03-C1/C2/C3 and E2E-00, under D-04-14.
Capacidades ampliadas (05), UI/UX (06), linguagens (07) e Code Studio (08)
sao entregas posteriores, sem dispensar as regressoes afetadas pelo core.

IDs: `CODE-E2E-06`, `CODE-E2E-07`.

## Objetivo

Executar a validacao consolidada, revisar humanamente os reports e preparar o
PR integrado das partes 01 a 04 sem incluir expansao de linguagem ou Code
Studio.

## Remaining atomic work

Every row follows Specification -> Contract/schema -> Test -> Minimal
implementation -> Quality gate. Use the [existing command recipes](../03-coding-surface/QUALITY-GATES.md)
until the new root commands below are implemented and contract-tested.

| Row | Contract and independent test | Minimal action | Gate |
| --- | --- | --- | --- |
| Root orchestration / 03-C1 | strict explicit ID/family/suite selection; complete required coverage; unknown, empty, missing and failed sources cannot return success; failure exit propagates | register planned contracts/smoke/full commands over existing suites/drivers, with one shared lifecycle | `G-CATALOG` and new orchestration contract tests must exit 0 before using the commands; then execute each registered command on its declared scope |
| Current full evidence / 03-C2 | both families, every required negative, frozen review, release and gradebook; selected source/artifact hashes; no legacy assertion silently dropped | fill remaining E2E-03/04 assertions and collect candidates, preserving original failed evidence | relevant `G-API`/actual-host/consumer gates plus registered full; `G-HUMAN` remains a separate recorded decision |
| Final source/CI / 03-C3 and E2E-00 | integration source, preserved independent consumers and actual coding-lane coverage/provenance | connect the qualified orchestration to the existing lane; do not claim its older entry already runs the new core | `G-REGRESSION`, `G-FINAL`, applicable `G-API` and official CI run ID with the exact selected cases |
| Acceptance/PR / E2E-06/07 | reviewed canonical outcomes, complete core gates, accurate limitations and matching approved diff | prepare one integrated parts 01-04 PR after acceptance; remote actions follow the user's request | source-matching prior gates, reviewed report/status and explicit human acceptance; no automatic promotion |

Orchestration contracts may be prepared alongside 03-A/B and E2E-03/04; they
are not blocked waiting for final CI to run the very commands CI needs.
03-C1/C2 supplies local/human evidence; E2E-00 and 03-C3 share one final CI
closure. Only then can E2E-06/07 claim complete integration readiness.
Per-case driver integration is still missing even though catalog selection
already exists. Do not substitute filtering an old report for executing a case.

## Implementacao

1. Registrar e testar os scripts planejados (ainda inexistentes no root)
   `coding:validation:contracts`, `coding:validation:smoke` e
   `coding:validation:full` na integracao E2E existente; provar selecao de casos
   e propagacao de falhas. Depois executar contracts, smoke e
   `coding:validation:full` sobre a branch reconciliada com `develop`.
2. Executar builds warning-clean, suites backend afetadas e verificacoes de
   arquitetura/autorizacao exigidas pelo `AGENTS.md`.
3. Revisar cada report e promover o status canonico somente por decisao humana.
4. Validar o `DUPLICATION-REGISTER.md` contra o diff real.
5. Confirmar que os consumidores de grading migrados na parte 3 usam
   `coding-surface` e que os consumidores preservados continuam funcionando.
6. Preserve the existing inventory of 39 legacy assertion dispositions. Qualify
   equivalent executable oracles before retiring any old regression; a mapping
   or diagnostic label alone does not replace a required assertion.
7. Registrar blockers de linguagem na parte 7 e questoes de Code Studio no
   plano correspondente, sem inclui-los neste aceite.
8. Revisar o diff para excluir trabalho alheio ao programa.
9. Prepare the single parts 01-04 PR to `develop` with commands, results, case
   IDs, risks and separately scoped limitations. Commit/push/PR actions follow
   the user's request; this documentation alignment performs none of them.
10. Reconcile all Emception-related findings into the
    [shared register](../emception-independence/FINDINGS.md), preserving
    IDs, source evidence, owners, failures and repair oracles. Critical core
    defects still block part 04 and cannot be accepted as post-plan debt.

`workflow_dispatch` e draft PR podem ser usados antes para obter artifact e
evidencia de CI. Eles nao substituem o PR final integrado.

## Preservacao obrigatoria

- nao remover ou remodelar `@game-guild/emception-ui`;
- nao remover capabilities, toolchains ou consumidores de
  `tools/emception/**`;
- nao remover o coding assignment preservado por este programa;
- nao alterar schema, migration ou modulo de plataforma para fechar o harness;
- nao criar compatibilidade artificial com contratos intermediarios deste
  roadmap;
- nao incluir expansao de capacidades/UI/UX das partes 05/06, novas linguagens
  da parte 7 ou refundacao do Code Studio.

## Mandatory official basic-core proof

Apply CS-ADR-041 before claiming that basic coding grading works. This is an
acceptance requirement, not a passing report or a replacement for existing
part 3/4 requirements. Use simple synthetic exercises and known expectations.

| Core control | Required observable oracle |
| --- | --- |
| scalar `function` | instructor authors/publishes integer addition; learner submits visible code without transport boilerplate; known correct/wrong and zero/negative cases yield expected official outcomes |
| `standard-io` | instructor authors/publishes an I/O sum; public/private cases remain distinct; correct/wrong submissions produce independently specified official results |
| review and release | automated and instructor review use real authorized personas; frozen submission/revision and integer score/feedback agree; results stay hidden before release and appear after learner refresh/new session |
| failure and access negatives | compiler/runtime/infrastructure failures remain distinguishable under the official contract; invalid/missing code cannot pass falsely; private data and other actors/tenants' work remain inaccessible |

Register and contract-test the planned contracts/smoke/full commands before
using them as executable gates; they do not exist at this planning revision.
Run them with real pinned runtime assets,
authorized API execution and isolated persona browsers. Record case IDs, exact
commands/exits, source/artifact identity and sanitized evidence. Mocks, an IDE
demo, local exit 0 or the six text-port controls cannot satisfy this table. A
core failure blocks the affected flow instead of becoming an accepted skip,
arbitrary zero score or fabricated success.

CS-ADR-084 makes the functional core the 03/04 delivery under
[CORE-DELIVERY.md](../CORE-DELIVERY.md), using the already shared human course
and individual automatic cases. Its complete negative, gradebook, human,
build/CI and affected-consumer gates remain required. Canvas and expanded UX
retain open states in 05/06; they no longer silently prevent this acceptance.
Successful code execution alone still cannot close the integrated PR gates.

## Gate de aceite

- all required core cases have reviewed passing evidence; separately scoped
  optional limitations/external findings retain their real results and owners,
  never substitute for a required pass;
- the complete C3 authoring gate is passing before full parts 03/04 closure;
  CS-ADR-050 permits independent work while failed, not a final waiver;
- `function` e `standard-io` passam pelo fluxo completo;
- validacao humana e automatica usam o mesmo lifecycle;
- nenhum aceite final depende de leitura direta do banco;
- toda duplicacao conhecida esta registrada;
- nao existem condicionais de code no core generico;
- frozen artifact identity, applicable source provenance and official browser
  E2E checks pass; no new upstream release is forced merely for UI changes;
- builds e suites obrigatorias passam na branch reconciliada;
- o diff do PR corresponde somente ao dominio, adapter, backend, surface,
  integracao e validacao aprovados nas partes 01 a 04.

## Correcao posterior

Implementacoes transitorias so podem ser removidas em trabalho separado com
evidencia de cobertura equivalente. Um bug encontrado pelo programa deve ser
corrigido no modulo owner e revalidado; nao reduzir o catalogo para obter
verde.

## Findings and next work

CS-ADR-062 withdraws the old automatic polishing proposal. CS-ADR-084 assigns
new explicit capability and UX scope to parts 05/06. Keep the
[single findings register](../emception-independence/FINDINGS.md) as the
disposition source; the original ledgers preserve evidence and phase progress.

Correct confirmed in-scope defects during the phase whose obligation they
affect. Follow the SDK-first policy: public contract and failing reproducer,
minimum SDK or necessary internal repair, strict gates and affected-consumer
regressions. Preserve architecture and working behavior. Generic repairs have
standing authorization; a real incompatible contract or unrelated scope needs
a separate decision. No new permission round is triggered by an upstream path.

Acceptance must still prove the basic official core after corrections. Record
open failures and actual unavailable capabilities accurately; unresolved required
behavior cannot be relabeled optional. Keep instructor/learner/IDE compatibility
and relevant desktop/mobile proof, exact commands/exits and human acceptance.
Optional extensions and the explicitly deferred global-preference issue retain
their owners and limitations, without being assigned to an invented phase.

After this core acceptance, part 05 integrates existing environments and
additional functionality; part 06 improves UI/UX over those capabilities.
Part 07 retains the shared language baseline and individual language PRs;
part 08 keeps Code Studio's separate discovery decision. No archived CODE-POL
gate is reactivated. The integrated parts 01-04 PR remains; this schedule
promotes no technical/canonical capability status.
