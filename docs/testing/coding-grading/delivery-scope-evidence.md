# Delivery scope reconciliation

Date: 2026-12-09. Plan: E2E-01, CS-ADR-103 / D-04-20.
Status: selection/report contract qualified locally; no new runtime evidence.
Decisions: CS-ADR-104 / D-04-21. Source: `22919cc378f6c3edfc70a19a40ee255810f0be17`
plus this worktree, not a new source identity for any historical host report.

## Specification and boundary

The executable catalog keeps every existing case, original oracle, technical
scope and baseline status. A separate typed `delivery` identifies the approved
completion owner. The six existing family-specific regrade, override and
weighted-gradebook cases belong to `shared-grading`; the other current core
cases belong to `coding-completion`. Later environment, UX and accepted
limitation cases retain their named delivery. This changes only validation
metadata, selection and sanitized reports, under `apps/web/scripts/`.

Two new cases, `CG-FUNCTION-BASIC-GRADEBOOK-001` and
`CG-STANDARD-IO-BASIC-GRADEBOOK-001`, specify the bounded gradebook obligation.
For both known correct and incorrect responses, compare released assessment
score/maxScore, the simple course total and fresh authenticated learner reads.
Practice and withheld results must not disclose or contribute unauthorized
grades. These cases start at `harness-gap`, without a source mapping. They
cannot inherit a pass from the original official host or close the broader
weighted/replay cases. The resulting inventory is 59 cases: 56 technical core,
50 coding-completion, six shared-grading and three later/limitation cases.

## Contract and independent controls

- An explicit delivery selection requires every case within its declared
  family/technical-scope intersection. An `ids` subset cannot imply complete
  delivery. Existing diagnostic per-case selection stays explicitly per-case.
- Unknown delivery, empty/duplicate IDs, incompatible filters and omitted
  required cases fail before execution or artifact creation.
- A candidate retains the complete catalog and a summary for every delivery.
  The summary rejects unknown, duplicate or missing observations and inconsistent
  status/evidence pairs. Any failed source observation fails its delivery;
  an unobserved required case keeps that delivery pending.
- A passed source certifies only its complete existing oracle. It cannot turn
  another source, the new gradebook cases or transferred cases into passes.
- Reports preserve source commit, original hashes, actual failure category,
  private permissions and sanitized projection. Historical files and canonical
  status are never rewritten. Summary data is not a new runtime execution.

Dependency direction stays contracts -> catalog -> evidence -> report writer;
no lifecycle CLI, product/SDK/API change or additional dependency is needed.

## Atomic gates

1. Validate the typed contract with `typecheck:coding:validation` before logic.
2. Demonstrate behavioral REDs for independent selection, inventory, summary,
   source-failure and report/privacy controls before implementing them.
3. Implement only the declared catalog/selection/report changes, then run
   `test:coding:validation:catalog`, strict scoped types, exact unsuppressed
   script lint and the adjacent authoring/practice/official contract suites.
4. Record actual outputs and next work in both live implementation states.

No browser, compiler, API, human or final acceptance is inferred by these gates.
Startup readiness, failed editor/boot, C3 and the basic gradebook runtime proof
remain open with their existing owners.

## Qualification

The initial strict contract check exits 0 before behavior changes. The new
behavioral controls then demonstrate seven independent failures: unchanged
57-case inventory, unknown delivery selection, unchecked delivery ownership,
missing bounded gradebook cases, absent summaries, absent failed-source summary
and absent Markdown scope output. The other 29 selected checks pass. This is
behavioral RED evidence, independently of the earlier sandbox launch failure.

The minimum implementation preserves all original IDs/oracles/baselines and
adds required delivery metadata, complete-scope selection and derived JSON/
Markdown summaries. A selected subset remains possible for diagnostic cases;
requesting a named delivery with missing required IDs rejects. Reporting a
passing source still leaves its unobserved coding obligations pending. In the
official fixture, exactly 21 original source rows pass, 29 coding rows remain
pending and all six shared-grading rows remain pending. A failed or incomplete
source produces 21 failed coding rows and no delivery pass. Source-controlled
summary claims and private metadata are discarded.

Final gates, all exit 0 with no required skips:

```bash
pnpm --filter @game-guild/web typecheck:coding:validation
pnpm --filter @game-guild/web test:coding:validation:catalog
node --test --test-concurrency=1 apps/web/scripts/coding-authoring-browser-contracts.test.mjs apps/web/scripts/coding-learner-browser-contracts.test.mjs apps/web/scripts/coding-cycle-core-contracts.test.mjs apps/web/scripts/coding-navigation-contracts.test.mjs apps/web/scripts/coding-cycle-worker-control.test.mjs apps/web/scripts/coding-cycle-cancellation-control.test.mjs
```

The catalog/candidate/legacy suite passes 37 checks; the adjacent suite passes
76. Exact six-file ESLint also exits 0 with `--no-inline-config`,
`--max-warnings 0` and an explicitly empty temporary suppressions file. No repo
suppression or config was changed. `git diff --check` and the final local-link/
ownership audit pass.

Retained command failures: the isolated sandbox first prevents Node child
launches and the worker controls' loopback listeners (`EPERM`); the complete
unchanged commands pass with the necessary local execution permission. pnpm's
local version-manager database likewise requires that permission. An invalid
ESLint option and then its nonexistent explicit suppression-file path are
corrected against installed CLI help, using an empty file rather than the
repo's suppression baseline. The initial post-implementation type check also
rejects a malformed negative fixture; `Reflect.set` now corrupts a typed copy
at runtime without weakening the catalog validator or production types.

The final read-only audit loads the original catalog from `22919cc378`, uses
the installed TypeScript parser to resolve its imports and compares all 57
original case objects against the current catalog after removing only the
new `delivery` field. Every original field, oracle, source and baseline matches.
Exactly the two unmapped BASIC-GRADEBOOK IDs are added. The same audit verifies
13 changed Markdown files, 249 local links and both new unique decisions;
canonical status and historical report paths have no diff.

No API, browser host, runtime artifact or compiler changed or ran. No generated
historical report was rewritten and the canonical status inventory is intact.
The two new gradebook cases remain unmapped `harness-gap` obligations; actual
API/browser assertions must be qualified before mapping a source. Next: essential
startup/failed-editor/boot and the retained C3 owner investigation, followed by
basic gradebook, G-QUIZ-CORE and human/build/CI acceptance.
