# 4.2. Lifecycle de cenarios

Status: bounded basic-core lifecycle implemented; remaining scenario coverage,
recovery and later checkpoints pending. Full closure depends on `CODE-E2E-01`.

Paired work: supply E2E-03/04 and 03-B/C with the existing shared fixtures;
E2E-05 presents this lifecycle. D-04-14 does not restart scenario implementation.

ID: `CODE-E2E-02`.

CS-ADR-083 records the initial strict contracts and independent failing
ownership/lifecycle controls. The Code adapter shares its two-family fixtures
and protected web lifecycle with the official core; no coding CLI or second
seeder is added. The initial implementation supports authoring-ready and
learner-ready only. The later checkpoints below remain planned, not aliases
for automatic learner answers. Normal operation locks fail closed; recovery
of interrupted locks or a recreated local environment needs its own proof.

CS-ADR-092 extends that same lifecycle with a uniquely marked access tenant and
learner A's Member membership, retaining the original tenant/course enrollment.
Preparation-only Owner commands and Member self-reads use existing public APIs.
Private manifest fields retain exact tenant/member identity; reset validates
ownership and verifies the normal inactive archive, not physical deletion.
The [evidence](../../../testing/coding-grading/other-tenant-evidence.md) retains
the first real preparation failure, separate explicit reset, current complete
host qualification and isolated ownership guard. Lost create/membership receipt
recovery is additionally unit-tested; broad actual crash/receipt/environment
recovery and concurrent human takeover are not inferred from normal success.

## Objetivo

Complete and qualify the existing lifecycle shared by Playwright and the web
lab for preparing, verifying, resuming and cleaning owned coding scenarios.

## Existing behavior to preserve and extend

- reuse the implemented `GradingScenarioAdapter` of code in
  `apps/web/src/lib/grading-scenarios/adapters/code/`;
- preparar instructor, learner, reviewer autorizado e outsider com sessoes
  independentes;
- criar curso, enrollment, conteudo, assessment, revisao e grading group pelas
  APIs e comandos oficiais;
- executar author -> approve -> publish explicitamente quando o checkpoint
  exigir jornada learner;
- suportar checkpoints `authoring-ready`, `learner-ready`, `review-ready` e
  `released`;
- registrar recursos em ownership manifest por run;
- tornar setup e verify idempotentes;
- limpar somente recursos comprovadamente pertencentes ao manifest;
- produzir diagnostico acionavel para residuo, API indisponivel, auth, artifact
  e worker;
- compartilhar o mesmo lifecycle entre automacao e uso humano.

`authoring-ready` and `learner-ready` are implemented. `review-ready` and
`released` preparation remain unqualified obligations, not prerequisites for
manually answering/reviewing/releasing the existing learner-ready course.
Only an explicitly selected later checkpoint may submit declared fixture answers;
preparing learner-ready must leave learner work unanswered.

O adapter deve usar os contratos de autenticacao e MFA vigentes depois da
reconciliacao com `develop`. Nao alterar auth para facilitar os cenarios e nao
usar SystemAdmin como substituto das personas sob teste.

## Dados minimos

An individual run contains its explicitly selected family; the combined run
contains both `function` and `standard-io`, each with distinct public/private
cases. Full acceptance covers both individually and together. Local credentials
may be short, but never enter source control or CI artifacts.

## Remaining atomic work

Each row follows Specification -> Contract/schema -> Test -> Minimal
implementation -> Quality gate, using the [shared commands](../03-coding-surface/QUALITY-GATES.md).

| Row | Contract and independent test | Minimal action | Gate |
| --- | --- | --- | --- |
| Additional personas and checkpoints | independent authorized/unauthorized Members; explicit review-ready/released transitions tied to actual API state and frozen work | extend the existing adapter and shared fixture, without a second seeder | `G-CORE-LAB`, actual selected E2E-03/04 assertions; no checkpoint alias or successful local-only state |
| Interrupted preparation and recovery | manifest/run ownership, stale lock and recreated-environment identity; refuse live/unowned/destructive cleanup | add only proven recovery paths and actionable diagnostics; keep normal locking fail-closed | `G-CORE-LAB` plus controlled real interruption/resume/reset evidence; mocks alone cannot close recovery |
| Partial failures and cleanup | unavailable API/auth/assets/worker, half-created resources, repeated verify/reset and isolation of unrelated data | repair the actual lifecycle cause, preserving API authorization and explicit ownership | `G-CORE-LAB`, `G-OFFICIAL-HOST` and each new scenario control; unchanged unrelated resources verified |

Record new recovery/checkpoint assertions before implementation; missing tests
or zero selection keep the affected row open. Successful normal prepare/reset
does not prove crash recovery. Existing human scenarios must not be replaced
implicitly by a test run.

## Gate

- setup nao escreve diretamente no banco;
- reset nao remove recurso sem ownership comprovado;
- uma falha intermediaria pode ser retomada ou limpa com diagnostico;
- o estado publicado e confirmado antes de abrir a jornada learner;
- manifests distinguem run, tenant, persona e recursos;
- automation e web lab usam a mesma implementacao de lifecycle;
- nao existe CLI especifica de coding.

## Fora do escopo

- definir politica de review dentro do adapter de cenario;
- expor private tests ao learner;
- mudar schema, migration, tenant ou permission model.
