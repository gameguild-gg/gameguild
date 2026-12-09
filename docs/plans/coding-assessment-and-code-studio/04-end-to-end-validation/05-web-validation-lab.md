# 4.5. Laboratorio web

Status: basic core adapter/lifecycle and real replay qualified; human acceptance
pending. Full closure still depends on `CODE-E2E-04`.
Paired work: E2E-02 supplies the lifecycle; 03-C2 uses its human journey.
D-04-14 preserves the implemented lab and its bounded evidence.

CS-ADR-081 allows the core lab slice alongside the official-flow integration,
once its shared adapter/lifecycle contracts pass. Full phase closure keeps the
dependency above. Follow [CORE-DELIVERY.md](../CORE-DELIVERY.md).

ID: `CODE-E2E-05`.

Current bounded delivery (CS-ADR-083): Code is registered beside Quiz in the
existing lab. `basic-coding` selects function, standard-I/O or both; only
authoring-ready and learner-ready are offered. Preparation never submits for
learners. Worker readiness is proved by instructor-owned official test runs,
not assumed from a manifest. The actual-host core uses this same protected
web preparation/reset path and the same private fixture definitions.
See the [manual walkthrough](../../../testing/coding-grading/manual-core.md).
`host-official-7Dnuif` proves lab preparation/reset and all nine official core
cases with four correct/incorrect flows; 42 lab regressions and 19 private
executor consumer controls pass. This does not close the full lab gate.
Automatic review-ready/released preparation, runtime coverage for the remaining
catalog cases, crash/environment-recreation recovery and human sign-off remain
unqualified. The catalog itself is implemented under E2E-01.

## Current scope, 2026-12-09

D-04-20 / CS-ADR-103 and [GRADING-VALIDATION-SCOPE.md](../GRADING-VALIDATION-SCOPE.md)
define coding completion. Preserve current full tests and source evidence.
Essential coding behavior, basic gradebook, Quiz regression and human/CI gates
remain here. The advanced group/policy/concurrency matrix is pending in the
[joint Code + Quiz plan](../../grading-cross-adapter-validation/README.md).
Historical unqualified rows keep their actual result; the scope map assigns
their current delivery owner. No executable selection changes in this document.

## Objetivo

Permitir que uma pessoa prepare e inspecione os mesmos cenarios usados pela
automacao sem montar manualmente curso, personas, exercises e reviews.

## Integracao

Preserve the implemented owned course with the simple scalar function and
standard-I/O exercise, individual selection and a combined scenario. Its
learner-ready checkpoint has published exercises, active enrollments and no
automatic learner answers, so the human can solve both. A future review-ready
checkpoint may submit the declared fixture answers for automated review tests;
label it distinctly. Show per-persona URLs/checkpoints and retain resources
until an explicit owned reset or the chosen test teardown policy.

The automated cases and the human course must use the same lifecycle and
definitions. Do not create a second seeder or direct database mutation, and
do not require the broad graphics/language matrix to prepare this basic course.

- preserve the code adapter registration in
  `apps/web/src/lib/grading-scenarios/registry.server.ts`;
- usar o contrato generico `GradingScenarioAdapter`;
- manter a UI em `/workspace/learning/grading-validation`;
- oferecer cenarios individuais por exercise type e um cenario combinado;
- oferecer prepare, verify, refresh e reset;
- mostrar checkpoint, recursos, URLs por persona, capabilities e diagnosticos;
- oferecer credenciais locais curtas sem persisti-las em source control;
- limitar operacoes destrutivas ao ownership manifest.

Quiz e code continuam adapters independentes. O registry generico pode
conhecer ambos; o adapter de quiz nao pode ganhar condicionais de code e o
adapter de code nao pode depender de fixtures de quiz.

## Remaining atomic work

Apply Specification -> Contract/schema -> Test -> Minimal implementation ->
Quality gate, using the [shared commands](../03-coding-surface/QUALITY-GATES.md).

| Row | Contract and independent test | Minimal action | Gate |
| --- | --- | --- | --- |
| Present current core lifecycle | show only implemented E2E-02 checkpoints, exact persona/resource ownership and unanswered learner-ready; automatic review-ready/released belongs to GV-01/04 | repair only a demonstrated essential lab defect; do not add advanced checkpoints as coding prerequisites | `G-CORE-LAB`, `G-WEB`, real protected-page prepare/verify/refresh/reset; no misleading ready state |
| Recovery and diagnostics | API/auth/artifact/worker failure and interrupted setup remain actionable, without leaking private material or erasing unrelated resources | expose the same E2E-02 result, not a second retry/reset engine | lifecycle failure contracts and actual controlled recovery flow; normal core replay alone is insufficient |
| Human academic acceptance / 03-C2 | the existing manual course supports each persona answering/reviewing/releasing both families, including wrong work and gradebook | repair a reproduced core blocker in its owner; retain the scenario until explicit owned reset | `G-OFFICIAL-HOST`, `G-HUMAN` with recorded user/reviewer confirmation |

No new course/lab implementation is required to begin the manual walkthrough.
Later automatic checkpoints remain pending in the joint program and must not
be silently renamed to learner-ready or required for coding completion. Root test commands belong to E2E-06, not a new human CLI.

## Gate

- nenhum fluxo humano exige CLI especifica de coding;
- a interface usa o mesmo lifecycle e os mesmos case IDs do E2E;
- uma pessoa consegue continuar o fluxo nas contas de instructor e learner;
- private tests, answer keys, tokens e secrets nao sao exibidos;
- reset nao apaga dados alheios ao cenario;
- falha de API, auth, artifact ou worker aparece como diagnostico, nao como
  estado vazio.

## Fora do escopo

- criar uma segunda pagina de testing lab;
- transformar o laboratorio em feature de producao para learners;
- duplicar regras de assessment ou grading na UI.
