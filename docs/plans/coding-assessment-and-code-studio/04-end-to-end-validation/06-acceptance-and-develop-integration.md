# 4.6. Aceite e integracao em develop

Status: orchestration and final acceptance open; reuse the implemented catalog
and shared lab. Final closure depends on the current essential scope and
G-QUIZ-CORE. The joint advanced matrix retains separate pending gates.
Paired work: 03-C1/C2/C3 and E2E-00, under D-04-14.
Capacidades ampliadas (05), UI/UX (06), linguagens (07) e Code Studio (08)
sao entregas posteriores, sem dispensar as regressoes afetadas pelo core.

IDs: `CODE-E2E-06`, `CODE-E2E-07`.

## Current scope, 2026-12-09

D-04-20 / CS-ADR-103 and [GRADING-VALIDATION-SCOPE.md](../GRADING-VALIDATION-SCOPE.md)
define coding completion. Preserve current full tests and source evidence.
Essential coding behavior, basic gradebook, Quiz regression and human/CI gates
remain here. The advanced group/policy/concurrency matrix is pending in the
[joint Code + Quiz plan](../../grading-cross-adapter-validation/README.md).
Historical unqualified rows keep their actual result; the scope map assigns
their current delivery owner. No executable selection changes in this document.

## Objetivo

Executar a validacao consolidada, revisar humanamente os reports e preparar o
PR integrado das partes 01 a 04 sem incluir expansao de linguagem ou Code
Studio.

## Remaining atomic work

Every row follows Specification -> Contract/schema -> Test -> Minimal
implementation -> Quality gate. Use the [existing command recipes](../03-coding-surface/QUALITY-GATES.md).
D-04-30 registers `coding:validation:contracts`. D-04-39 now registers browser
smoke/full with strict selection/process/provenance controls and 187 complete
catalog tests. At `54300ae566`, actual smoke and separate isolated groups
qualify 41/49 automatic obligations locally, both full builds and basic Quiz
pass, but required full still fails authoring/C3. Human and CI coverage/
execution remain open; use the
[profile ledger](../../../testing/coding-grading/profile-entry-evidence.md).

| Row | Contract and independent test | Minimal action | Gate |
| --- | --- | --- | --- |
| Root orchestration / 03-C1 | strict explicit ID/family/suite/delivery-scope selection; complete required coding coverage after E2E-01 reconciliation; unknown, empty, missing and failed sources cannot return success; failure exit propagates | preserve qualified contracts, actual smoke and isolated groups; resolve the required full's authoring failure before claiming full acceptance | `G-CATALOG` and orchestration tests must exit 0 before using browser entries; then execute each registered command on its declared scope |
| Current coding evidence / 03-C2 | both families, essential negatives, frozen review, release, basic gradebook and G-QUIZ-CORE; source/artifact hashes; no existing assertion silently dropped | fill remaining E2E-03/04 assertions and collect candidates, preserving original failed evidence | relevant `G-API`/actual-host/consumer gates plus registered full; `G-HUMAN` remains a separate recorded decision |
| Basic Quiz regression / 03-C2 | current Quiz automatic and instructor-review submission, withholding/release and fresh results survive shared changes | execute existing contracts and smoke entries, fix a reproduced regression in its owner; broader Quiz types/policies remain with their programs | `G-QUIZ-CORE`; no inference of complete Quiz/shared-matrix acceptance |
| Final source/CI / 03-C3 and E2E-00 | integration source, preserved independent consumers and actual coding-lane coverage/provenance | qualify D-04-41's full-profile wiring in both workflows; retain historical failures, 39-assertion audit and actual official run | `G-REGRESSION`, `G-FINAL`, applicable `G-API` and official CI run ID with the exact selected cases |
| Acceptance/PR / E2E-06/07 | reviewed canonical outcomes, complete core gates, accurate limitations and matching approved diff | prepare one integrated parts 01-04 PR after acceptance; remote actions follow the user's request | source-matching prior gates, reviewed report/status and explicit human acceptance; no automatic promotion |

Orchestration contracts may be prepared alongside 03-A/B and E2E-03/04; they
are not blocked waiting for final CI to run the very commands CI needs.
03-C1/C2 supplies local/human evidence; E2E-00 and 03-C3 share one final CI
closure. Only then can E2E-06/07 claim complete integration readiness.
All 49 automatic completion obligations now have source associations; human
acceptance remains separate and unobserved. Association is not actual passing
qualification. Do not substitute filtering an old report for executing a case.

D-04-28 / CS-ADR-111 qualifies the controller boundary in the existing
G-CATALOG commands: 17 execution controls, 57 total catalog tests and strict
types/lint. See the [ledger](../../../testing/coding-grading/orchestration-evidence.md).
Fixed hosts remain complete indivisible groups; requested IDs and verified
source IDs are distinct. D-04-29 / CS-ADR-112 connects the actual process/source
capture/shared-stack boundary; its real complete authoring source remains
nonpassing despite eight completed functional rows, and is not promoted.
See the [transport ledger](../../../testing/coding-grading/host-transport-evidence.md).
D-04-30 / CS-ADR-113 [reconciles all eleven source gaps](../../../testing/coding-grading/contract-entry-evidence.md)
without inventing a passing binding and registers the contract-only root
entry. Its 600-test actual execution and required security/type/lint gates pass.
D-04-31 / CS-ADR-114 connects the full original six-case real Monaco/WASM
source only to `CG-AUTHOR-VALIDATE-001`; see its
[runtime ledger](../../../testing/coding-grading/runtime-source-evidence.md).
Its explicit runtime layer cannot certify host/API persistence or grading.
The [transaction extension](../../../testing/coding-grading/authoring-transactions-evidence.md)
under D-04-32 / CS-ADR-115 adds `CG-AUTHOR-RESET-001` only with six complete
actual fresh-check/cancel/confirm rows and exact host edits; it is not real API
persistence. D-04-33 / CS-ADR-116 adds only `CG-CONTRACT-PARITY-001` through
the complete actual TS/C# [contract source](../../../testing/coding-grading/parity-source-evidence.md).
Retain its first failed xUnit-label attempt and all original rows. Real test
IDs, no skips and exact provenance qualify without host/runtime or academic
claims. D-04-34 / CS-ADR-117's
[identity extension](../../../testing/coding-grading/identity-source-evidence.md)
adds real backend SubmitAsync controls: two canonical positives and 32 no-grade
negatives across both families, all original rows retained in 72/316 suites.
This is service integration, not HTTP/auth or actual compiler execution.
At that identity-source baseline, seven completion obligations remained
unmapped, six automated. D-04-37/38/39/40 now supply the remaining automated
associations, implemented root profiles, qualified smoke/isolated groups and
the bounded worker-lifetime repair. Their exact current results are in the
profile ledger. Human acceptance is not an automated passing case; C3, other
host findings and source/CI gates stay separate.

## Implementacao

1. Preserve D-04-30's qualified `coding:validation:contracts` entry using the
   unchanged existing cross-language suites; rerun when affected. Preserve the
   implemented and independently tested `coding:validation:smoke` and
   `coding:validation:full` entries, their complete selection/nonzero failure
   propagation, passing actual smoke and retained failed full. Resolve the
   required authoring/C3 gate before claiming a passing full, then execute on
   the branch reconciled with `develop` for final official evidence.
   The full command covers the explicit coding-completion profile and preserves
   its complete source oracles; its report separately lists transferred pending
   matrix obligations. It must not pretend all 57 catalog cases passed.
   Run G-QUIZ-CORE using the existing Quiz commands at the final shared source.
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

The contract and browser entries are registered with their direct failure /
selection / process / provenance tests. Their separate ledgers retain actual
qualification or pending status; contracts cannot replace complete actual
source oracles. Full explicitly runs the 49 automatic obligations and reports
the manual case not observed, never whole-plan approval.
Run them with real pinned runtime assets,
authorized API execution and isolated persona browsers. Record case IDs, exact
commands/exits, source/artifact identity and sanitized evidence. Mocks, an IDE
demo, local exit 0 or the six text-port controls cannot satisfy this table. A
core failure blocks the affected flow instead of becoming an accepted skip,
arbitrary zero score or fabricated success.

CS-ADR-084 makes the functional core the 03/04 delivery under
[CORE-DELIVERY.md](../CORE-DELIVERY.md), using the already shared human course
and individual automatic cases. CS-ADR-103 narrows the delivery to essential
negatives, basic gradebook, Quiz regression, human, build/CI and affected-consumer
gates. The shared advanced matrix keeps its pending owner and original oracles. Canvas and expanded UX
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
