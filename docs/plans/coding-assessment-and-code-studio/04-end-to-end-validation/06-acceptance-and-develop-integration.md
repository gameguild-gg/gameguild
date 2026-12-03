# 4.6. Aceite e integracao em develop

Status: planejado; depende de `CODE-E2E-05`.

IDs: `CODE-E2E-06`, `CODE-E2E-07`.

## Objetivo

Executar a validacao consolidada, revisar humanamente os reports e preparar o
PR integrado das partes 01 a 04 sem incluir expansao de linguagem ou Code
Studio.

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
6. Mapear toda assertiva restante do runner anterior para case ID ou divida de
   harness explicita.
7. Registrar blockers de linguagem na parte 6 e questoes de Code Studio no
   plano correspondente, sem inclui-los neste aceite.
8. Revisar o diff para excluir trabalho alheio ao programa.
9. Abrir um unico PR para `develop` cobrindo as partes 01 a 04, com comandos,
   resultados, case IDs, riscos e blockers aceitos.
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
- nao incluir linguagens da parte 6 nem refundacao do Code Studio.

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

CS-ADR-081 prioritizes this milestone under [CORE-DELIVERY.md](../CORE-DELIVERY.md),
including a combined human course and individual automatic cases. Record its
acceptance separately from complete UX06, EMC02/03 and full E2E acceptance.
Do not describe the whole roadmap or integrated PR as complete merely because
the basic course passes; the broader mandatory gates below remain required.

## Gate de aceite

- todos os casos obrigatorios estao `pass` ou possuem blocker externo aceito e
  documentado; the basic-core table above admits no blocker waiver;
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

CS-ADR-062 withdraws the automatic polishing phase. Keep the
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

Part 06 starts only after its core/checkpoint prerequisites and language baseline
are satisfied; part 07 keeps its separate discovery decision. Neither requires
an archived CODE-POL gate. The integrated parts 01-04 PR and per-language PR
strategy remain. No capability status is promoted by this scheduling change.
