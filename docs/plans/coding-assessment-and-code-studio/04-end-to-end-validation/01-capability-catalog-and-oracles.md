# 4.1. Catalogo de capabilities e oracles

Status: implemented and locally qualified on 2026-12-04 under D-04-12;
integrated acceptance still depends on `CODE-E2E-00`.

ID: `CODE-E2E-01`.

Preserve the implemented D-04-12 catalog. Under D-04-14, E2E-03/04 supplies
new qualified sources for the existing IDs, and 03-C1 consumes the same evidence.
Keep known correct/wrong/error outcomes, real personas and release/access
negatives under [CORE-DELIVERY.md](../CORE-DELIVERY.md). Unverified cases retain
their actual status; a combined run cannot replace per-case evidence.

## Current scope, 2026-12-09

D-04-20 / CS-ADR-103 and [GRADING-VALIDATION-SCOPE.md](../GRADING-VALIDATION-SCOPE.md)
define coding completion. Preserve current full tests and source evidence.
Essential coding behavior, basic gradebook, Quiz regression and human/CI gates
remain here. The advanced group/policy/concurrency matrix is pending in the
[joint Code + Quiz plan](../../grading-cross-adapter-validation/README.md).
Historical unqualified rows keep their actual result; the scope map assigns
their current delivery owner. CS-ADR-104 / D-04-21 implements the typed delivery
selector and complete candidate summaries, with 37 catalog/report/legacy and
76 adjacent contract controls passing. See the
[qualification](../../../testing/coding-grading/delivery-scope-evidence.md).
Both bounded BASIC-GRADEBOOK cases are registered but still lack an actual
qualified API/browser source; source integration remains open.

## Objetivo

Definir um programa executavel e auditavel para coding grading, com IDs
estaveis, oracles autorizados e ownership de cada falha.

## Existing implementation to preserve

These artifacts already exist; do not recreate them or start a second registry:

```text
docs/testing/coding-grading/
  AGENT_PROTOCOL.md
  capability-catalog.*
  capability-status.md
  product-heuristics.md
  reports/
```

Maintain the catalog contract:

- possuir casos separados para `function` e `standard-io`;
- cobrir authoring, projecao, test run, learner, submission, review, release,
  regrade, seguranca e falhas de infraestrutura;
- registrar expected state em UI, API, grade result, release e auditoria;
- mapear owner para coding, adapter TypeScript, CodeAdapter backend,
  assessments, surface, app, harness ou Emception;
- usar os status `pass`, `bug`, `partial`, `missing`, `decision-needed`,
  `harness-gap`, `external-blocker` e `not-applicable`;
- registrar commit, ambiente, adapter/handler version e artifact em cada run;
- definir evidencia sanitizada e politica de retencao;
- mapear cada assertiva do runner anterior para case ID ou classifica-la como
  diagnostico transitorio.

## Oracles permitidos

- resposta de API autorizada;
- estado de UI carregado em sessao real da persona;
- evento, audit record ou grade result exposto por contrato oficial;
- resultado do worker vinculado causalmente a submission e review round.

Leitura direta de banco, texto incidental de log e estado apenas local nao sao
oracles de aceite. O probe de `RubricScoresPayload` continua somente como
diagnostico transitorio ate existir oracle oficial equivalente.

## Remaining atomic work

Apply Specification -> Contract/schema -> Test -> Minimal implementation ->
Quality gate to each addition. Use the [shared commands](../03-coding-surface/QUALITY-GATES.md).

| Row | Contract and independent test | Minimal action | Gate |
| --- | --- | --- | --- |
| Reconcile delivery scope first: locally qualified | validate coding-completion versus shared-grading ownership separately from canonical status; reject unknown/empty/duplicate selections and omitted required core evidence | implemented in the existing typed catalog/selector and complete candidate summaries; all original 57 IDs/oracles/reports preserved | `G-CATALOG` and selection/report negative controls pass; no new host execution inferred |
| Register basic gradebook evidence | independently compare the two released assessment scores and current simple course total, practice/withholding isolation and fresh reads | add the missing bounded case/source only after its contract passes; keep all existing `CG-*-GRADEBOOK-001` weighted/replay assertions pending with GV-03 | `G-CATALOG`, actual API/browser assertions and candidate tests; no whole weighted-case pass from basic agreement |
| Qualify a new named source | exact case IDs/families, actual assertions, provenance and forbidden-data projection; missing/failed/unknown source must reject | extend the existing typed mapper only when E2E-03/04 produces the corresponding source | `G-CATALOG` plus the source's own contract/API/browser gate; conversion alone proves no product behavior |
| Reconcile acceptance mappings | preserve all 22 CS-REF mappings, original host IDs and legacy assertion dispositions; no required case can disappear | update references when the real oracle changes through a justified decision | `G-CATALOG`, `G-DOC`; human review remains separate from automated candidates |

E2E-06 owns root command registration and driver selection. The current typed
catalog has 59 cases/56 technical core: 50 coding-completion, six shared-grading
and three later/limitation obligations. The delivery selector and report summary
exist; a runtime driver for arbitrary delivery selections remains separate.
Do not modify historical reports, auto-promote statuses or remove full source assertions.
This catalog's selection API is not already an arbitrary-case runtime driver. Keep the older
cycle until equivalent execution coverage is qualified, not merely mapped.

## Gate

- IDs sao unicos e estaveis;
- todo caso declara pre-condicoes, passos, oracle, owner e dados proibidos;
- todo skip possui ID, motivo e tracking;
- reports gerados nao alteram automaticamente o status canonico;
- private tests, answer keys, tokens, cookies e secrets nao entram em evidence;
- nenhum caso depende de inspecao direta do banco para passar.

## Fora do escopo

- corrigir bugs descobertos;
- criar fixtures no banco;
- copiar o catalogo de quiz ou misturar seus IDs com coding.

## Local delivery and remaining acceptance

The executable
[catalog](../../../../apps/web/scripts/coding-validation-catalog.mts)
contains 57 cases: 54 core obligations, phase-05 graphics, phase-06 UX and the
accepted scalar limitation. All 25 original host IDs and all 22 CS-REF mappings
are retained. The
[legacy assertion inventory](../../../../apps/web/scripts/coding-validation-legacy-map.mts)
assigns each of the old runner's 39 report assertions to a case or explicit
diagnostic; the database probe cannot close academic acceptance.

The [coding protocol](../../../testing/coding-grading/AGENT_PROTOCOL.md),
[status inventory](../../../testing/coding-grading/capability-status.md) and
candidate report writer are implemented. The three host entrypoints emit
private sanitized reports; a failed source writes a nonpassing candidate and
rejects instead of returning command success. Expected adapter/handler binding
is explicitly distinguished from a newly observed API binding.

Existing executable gates:

```bash
pnpm --filter @game-guild/web typecheck:coding:validation
pnpm --filter @game-guild/web test:coding:validation:catalog
```

The local catalog/mapper suite passes 15 tests; 15 adjacent host-oracle contract
tests also pass. Preserved solving/official reports convert with 8/9 passing
candidate cases at their original commits. A failed authoring source yields
zero passing candidates; an older source without required API hashes is
rejected without fabricated metadata. This replay is not a new browser run.

No canonical capability is promoted and no product, API, SDK, migration or
human acceptance is inferred. Per-case driver integration, new technical/
access/gradebook oracles, runtime/CI entry gates and the full human walkthrough
remain open in their existing subplans. Root smoke/full/contract orchestration
is not registered by this catalog delivery.
