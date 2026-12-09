# 4.3. Contratos, API e seguranca

Status: 03-A1's contract slice passed locally on 2026-12-05; coding-specific
HTTP/privacy, technical/access, grading and gradebook qualification remains open.
See [named evidence](../../../testing/coding-grading/contract-evidence.md), D-04-15.
The subsequent [application qualification](../../../testing/coding-grading/technical-application-evidence.md)
proves both families' COMPILE/RUNTIME through the existing authenticated host,
review, withholding and release. The subsequent
[submission qualification](../../../testing/coding-grading/submission-application-evidence.md)
adds both SUBMISSION cases: 24 actual HTTP rejections with unchanged academic
state and subsequent valid-flow recovery in the complete 15-case oracle.
The [worker extension](../../../testing/coding-grading/worker-application-evidence.md)
adds both WORKER obligations to the complete 17-case oracle, with actual
UI/API rejection, unchanged academic state and same-intent recovery required.
Its actual qualification and failed attempts are recorded separately.
The [timeout qualification](../../../testing/coding-grading/timeout-application-evidence.md)
now passes both TIMEOUT cases in the complete 19-case official oracle, with
actual no-grade UI/HTTP 409 errors, unchanged academic state and corrected-code
review/release recovery. The unchanged eight-case practice regression passes;
strict TS/C# budget labels do not create a student receipt or a new wire version.
The [cancellation qualification](../../../testing/coding-grading/cancellation-application-evidence.md)
passes both CANCEL cases in the complete 21-case official oracle and unchanged
eight-case practice replay. Each real authenticated request abort follows
owned worker/browser startup, preserves academic snapshots and completes
same-intent UI retry/review/release recovery. No official Cancel button or new
backend/SDK behavior is introduced. Access/review/gradebook and shared-host
privacy requirements remain open; next independent repair row is 03-B2.
The shared lifecycle and existing assertions are preserved; inspect them before
adding tests or concluding that product behavior is missing.

ID: `CODE-E2E-03`.

## Current scope, 2026-12-09

D-04-20 / CS-ADR-103 and [GRADING-VALIDATION-SCOPE.md](../GRADING-VALIDATION-SCOPE.md)
define coding completion. Preserve current full tests and source evidence.
Essential coding behavior, basic gradebook, Quiz regression and human/CI gates
remain here. The advanced group/policy/concurrency matrix is pending in the
[joint Code + Quiz plan](../../grading-cross-adapter-validation/README.md).
Historical unqualified rows keep their actual result; the scope map assigns
their current delivery owner. No executable selection changes in this document.

## Objetivo

Provar que o pipeline servidor executa, avalia e libera coding assessments sem
conhecimento de code no core generico e sem vazamento de material privado.

## Cobertura obrigatoria

- paridade de fixtures TypeScript e C# para `function` e `standard-io`;
- roundtrip e redacao de definition, delivery, submission e evidence;
- identidade canonica `code-assessment-type@1`, `code-wasm-review@1` e
  `code-files`;
- falha fechada para type, version, handler ou schema desconhecido;
- submission invalida, limite, timeout, cancelamento e worker indisponivel;
- automatic result, normal instructor review, frozen initial attempt and explicit release;
- advanced override/regrade matrices remain pending in GV-03 with their existing IDs;
- score inteiro, `maxScore`, report por teste e feedback permitido;
- autorizacao negativa, outsider e tenant isolation;
- ausencia de private tests em responses, logs e evidence learner.
- basic released assessment/simple-course gradebook agreement and no unauthorized
  contribution/disclosure from local practice or withheld results; the full
  positive/zero-weight/replay matrix stays pending in GV-03.

## Remaining atomic work

Every row follows Specification -> Contract/schema -> Test -> Minimal
implementation -> Quality gate. Use the [shared commands](../03-coding-surface/QUALITY-GATES.md).

| Row / paired part 03 | Contract and independent assertion | Minimal action | Gate |
| --- | --- | --- | --- |
| Parity/identity/projection / 03-A1, contract-qualified locally | retained actual TS/C# shared fixtures and negative assertions map to `CG-CONTRACT-PARITY-001`, `CG-CONTRACT-IDENTITY-001`, `CG-PROJECTION-PRIVATE-001` | preserve the named evidence and rerun when affected; complete the separate HTTP/privacy obligations | `G-CONTRACT`, `G-CATALOG`, applicable `G-API` passed in this scope; units do not establish HTTP acceptance |
| Technical and access cases / 03-B | each family's compile/runtime/timeout/cancel/worker/submission cases and `CG-ACCESS-*` use independent expected outcomes and actual authorized/denied endpoints | extend current API/executor tests and fixtures where the named assertion is absent | `G-API`, affected executor tests and actual official API evidence; required cases must execute and exit 0 |
| Basic frozen result and gradebook / 03-B/C2 | each family's initial result, integer score/maxScore, withholding/release and current simple course total agree across authorized reads and UI | specify/register a bounded oracle in E2E-01; repair only a demonstrated owner defect; keep the broader REGRADE/OVERRIDE/GRADEBOOK IDs with GV-03 | `G-API`, actual E2E-04 browser/API agreement and fresh-session read; no direct DB oracle |

The executable catalog retains the existing IDs above. The bounded basic
gradebook case is a new E2E-01 deliverable, not an already implemented source.
Selection/mapper changes use strict contracts; actual API binding must be observed rather than
copied from declared `expectedBinding`. Record exact test names/counts and
source identities. A unit test cannot replace required HTTP authorization,
persisted-result or real-worker evidence; add the appropriate layer explicitly.

API and browser work can progress on independent qualified contracts. Their
final acceptance still needs all retained cases and E2E-00; neither a complete
plan-03 sign-off nor the final CI run is a prerequisite for producing these proofs.

## Suites minimas

- `@game-guild/coding`;
- `@game-guild/grading-adapter-code`;
- `GameGuild.Learning.Assessments.CodeAdapter.UnitTests`;
- `GameGuild.Learning.Assessments.UnitTests` focados;
- `GameGuild.Learning.Courses.UnitTests` focados;
- integracao PostgreSQL/HTTP aplicavel ao pipeline;
- suites de arquitetura e autorizacao exigidas pelo `AGENTS.md` se o diff
  tocar seus limites.

## Gate

- erro tecnico permanece erro tecnico e nunca vira resposta errada;
- D-04-17 distinguishes identifiable student compile/link/runtime outcomes
  from unavailable infrastructure/cancelled execution: only valid student
  receipts can contribute a grade; private diagnostics never become feedback;
- resultado aponta causalmente para submission, revision, handler e round;
- regrade usa as identidades congeladas, nao defaults atuais;
- core de assessments continua sem condicionais de code;
- todos os endpoints tocados mantem decisao explicita de autorizacao;
- testes e build backend afetados ficam warning-clean.

## Tratamento de achados

Correct the harness here when its oracle is wrong or absent. A demonstrated
product defect is repaired in its actual owner through the relevant part-03
completion row, with independent evidence and affected regressions. Generic
SDK/internal repairs retain standing SDK-first authorization. Record a decision
only for an actual incompatible contract, product ambiguity, undeclared library
or unrelated/destructive change. Necessary schema changes include migrations;
test preparation never bypasses platform policy or writes directly to the DB.
