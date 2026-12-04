# 4.5. Laboratorio web

Status: basic core adapter/lifecycle and real replay qualified; human acceptance
pending. Full closure still depends on `CODE-E2E-04`.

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
Automated review-ready/released checkpoints, the broader capability catalog,
crash/environment-recreation recovery and human sign-off remain unqualified.

## Objetivo

Permitir que uma pessoa prepare e inspecione os mesmos cenarios usados pela
automacao sem montar manualmente curso, personas, exercises e reviews.

## Integracao

First deliver one owned course with the simple scalar function and standard-I/O
exercise, with individual selection and a combined scenario. Prepare a
learner-ready checkpoint: published exercises, active enrollments and no
automatic learner answers, so the human can solve both. A review-ready
checkpoint may submit the declared fixture answers for automated review tests;
label it distinctly. Show per-persona URLs/checkpoints and retain resources
until an explicit owned reset or the chosen test teardown policy.

The automated cases and the human course must use the same lifecycle and
definitions. Do not create a second seeder or direct database mutation, and
do not require the broad graphics/language matrix to prepare this basic course.

- registrar o adapter de code em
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
