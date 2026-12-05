# Current coding surface consumers

Inspected: 2026-12-04. See [baseline](./BASELINE.md) for evidence boundaries and
[historical consumer inventory](../archive/part-03-before-rebuild-2026-12-04/03-coding-surface/CONSUMER-MAP.md)
for the original migrations and retired-test mapping. The rows below describe
current code, not intended future migrations.

| Consumer | Current composition / ownership | Evidence and remaining gate |
| --- | --- | --- |
| Instructor Learning editor | `apps/web/src/components/learning/authoring/lesson-authoring-workspace.tsx` imports public `CodingAuthoringSurface`; host owns the single revisioned writer | current task UI and eight C3 functional cases exist; full C3 error-free result remains nonpassing (`CS-HOST-OFFLINE-PREFERENCES`) |
| Definition links in console/workspace | `coding-authoring-route.ts` resolves permissions/content and both definition pages reexport it | redirect/component contracts implemented; retain natural-navigation and denied/error browser checks in 03-B3 |
| Instructor learner preview | `coding-surface/src/authoring-learner-preview.tsx` composes public-only solving components and independent scratch state | native candidate checks and A3 preview isolation have bounded evidence; retain current-candidate/privacy regression |
| Learner activity | host `coding-activity-client.tsx` loads `CodingSurface`; `submission-intent.ts` freezes response/key and checks exact acknowledgement | A3 and four official correct-wrong flows proved; broader technical/access/recovery/gradebook qualification remains in 03-B / E2E-03/04 |
| Assessment grader | `assessment-grading/assessment-grader.tsx` renders read-only `CodingSurface` using the server snapshot | bounded frozen review/release proof passes; empty-delta warning, diagnostic contrast and failure-isolated feedback remain retained obligations |
| SpeedGrader | `code-grader-panel.tsx` composes the assessment grader and authorized host commands | preserve Code and non-Code composition; natural navigation/basic usability remain 03-B3 |
| Shared human/automated lab | `grading-scenarios/adapters/code/` beside Quiz; existing protected `grading-validation` components and public actions | authoring-ready/learner-ready and shared official proof implemented; full checkpoint expansion and orchestration remain part 04 |
| Official backend executor | CodeAdapter launches deployment-configured `grading-executor-code/dist/node/worker.mjs` and its private runtime | extracted consumer boundary and bounded official core proved; negative worker/identity/regrade/gradebook gates remain E2E-03/04 |
| Independent IDE/UI | `tools/emception` and `packages/infrastructure/ui-emception` keep public responsibilities and consumers | generic SDK fixes and necessary UI import repairs allowed with regressions; no migration to coding-surface |
| CI | `.github/workflows/pr-verify.yml` coding lane | currently invokes historical `test:browser:coding-cycle`; reconcile retained and named core coverage in E2E-00 before claiming `CODE-UI-07` |

## Dependency and data checks

- `coding-surface` may use public coding, adapter, editor/UI and Emception SDK
  exports; it does not import Next.js, host internals, `emception-ui` or the
  official executor package.
- `grading-executor-code` uses public coding/SDK/testing contracts, not UI.
  The old `tools/emception/grading` location must not return.
- The host supplies actor/tenant/context and authorized commands. Learner
  payloads exclude private cases/solutions; reviewer inputs are frozen server
  data. Preview/practice cannot mutate academic state.
- `next.config.ts`, workspace dependencies and retained UI aliases are shared
  infrastructure. Change them only for a demonstrated need and test consumers.
- Copies remain tracked in [DUPLICATION-REGISTER.md](../DUPLICATION-REGISTER.md).

## Updating this map

The 03-A1 [contract qualification](../../../testing/coding-grading/contract-evidence.md)
adds shared wire/response evidence through these existing owners. It changes no
consumer import, route, runtime or permission boundary; full official/HTTP
consumer acceptance remains separately tracked in E2E-03/04.

Change a row only after inspecting the import/route, source-of-truth and
authorization boundary. Link its actual tests and evidence; distinguish
implemented, locally observed and accepted. Historical test retirement is
preserved in the archived inventory, not counted as a current passing test run.
