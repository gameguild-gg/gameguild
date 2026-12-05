# Coding authoring qualification

Scope: 03-A2 / CODE-E2E-04, started on 2026-12-05 from `974e0ef07d`.
This record does not promote canonical capability status or close C3's known
global-preference failure. Human academic acceptance remains separate.

## Specification and boundaries

`CG-AUTHOR-VALIDATE-001` checks the current function and standard-I/O candidates
with a correct reference and a deliberately incorrect solution. Their exact
public/private cases must run; editing invalidates the old diagnostics. These
checks are technical preparation, not a grade or an official submission.
Learner preview receives only the public candidate and independent scratch.

`CG-AUTHOR-RESET-001` requires an impact review before changing family,
language/environment or replacing starter source. Cancelling preserves the
entire draft and current validation; confirming emits one controlled edit and
marks previous checks stale. Preserved old diagnostics must not appear current.
No form edit, cancellation or confirmation starts a compiler or writes storage.

The eight original `UX04-C-*` cases retain the complete real-host oracle:
incomplete drafts save/reopen, both families publish the acknowledged candidate,
conflicts and failed saves retain local work, and context/layout remain valid.
A mismatched publication scope, revision, body or content version must not
trigger success navigation. The one Learning writer and exact acknowledgement
guards remain authoritative; mocked component checks alone cannot prove API
persistence or runtime execution.

## Existing assertion owners

| Obligation | Existing checks | Evidence layer |
| --- | --- | --- |
| candidate reference/incorrect, stale and technical errors | `exercise-validation.test.ts`, `authoring-validation.test.tsx` | controlled runner contracts/component state |
| protected solutions and redacted, independent preview | `authoring-validation.test.tsx`, `exercise-preparation.test.ts` | component/pure projection |
| destructive review/cancel/stale | `authoring-surface.test.tsx`, `authoring-validation.test.tsx`, coding draft transactions | controlled edit/state, not runtime acceptance |
| incomplete recovery, exact body/revision and conflict locks | `authoring-persistence.test.ts`, `learning-authoring-document.test.ts`, `lesson-authoring-workspace.test.tsx` | memory ports and real host component with mocked transport |
| real reference/incorrect, stale and preview | `coding-surface-exercise-validation-e2e.mjs` | real Monaco/browser/WASM; not Next/API or academic grading |
| eight original save/publication/context/layout rows | `coding-definition-authoring-browser-e2e.mjs` | real Next/API/non-admin course owner; errors and cleanup required |

## Current slice

Contract/schema stays unchanged. First run existing strict surface/host contract
checks. Extend only the missing combined destructive-change assertions in
`authoring-validation.test.tsx` and publication-acknowledgement integration
negatives in `lesson-authoring-workspace.test.tsx`. Parameterize existing
validation/preview assertions for both families instead of cloning tests.
Include the changed host test and its existing type-contract test in the
strict authoring proof configuration; the app config otherwise excludes tests.
No production change is planned without an independently failing assertion.

Run applicable `G-SURFACE`, `G-WEB`, `G-AUTHOR-HOST` and `G-CATALOG` from
[the gates](../../plans/coding-assessment-and-code-studio/03-coding-surface/QUALITY-GATES.md).
One heavy runtime/host/build operation at a time, with OS headroom and local
owned fixture cleanup. Preserve the original failed C3 report; do not filter
its errors, shorten its eight-case selection or change global preferences.

## Executed contract and component gates

Measured base: `974e0ef07d` plus the tests/proof configuration in this slice.
No production source, schema, migration, SDK/IDE or academic rule changed.

| Selection | Passed | Failed / skipped |
| --- | ---: | ---: |
| complete coding-surface suite | 457 | 0 / 0 |
| G-WEB's complete 17-file host selection | 368 | 0 / 0 |
| authoring source-oracle contracts | 4 | 0 / 0 |
| catalog/evidence/legacy-map contracts | 15 | 0 / 0 |

These are 844 distinct tests, not 844 academic scenarios. The new assertions
are six family/language/starter transactions, a second family's existing
validation and preview checks, and five mismatched publication acknowledgements.
The latter explicitly reach the publication port, reject its inconsistent
response and retain the editable statement without success navigation.

Reproduce with `G-SURFACE`, `G-WEB` and `G-CATALOG` in the linked gate recipes.
The measured Vitest selections add `--reporter=json` and, respectively,
`--outputFile=/tmp/coding-authoring-surface-final.json` and
`--outputFile=/tmp/coding-authoring-web-final.json`. The authoring contract and
three catalog Node files also run with `--test-isolation=none
--test-concurrency=1`, exposing all 4 and 15 individual assertion names rather
than only file-level summaries. All final selections exit 0, without test-name
filtering. Earlier focused diagnostic runs are not added to these counts.

Strict coding-surface, authoring-proof, validation-proof and full web typechecks
exit 0; the web checks use the previously measured 8 GB Node heap allowance.
The app's own strict settings/source inclusion are unchanged. Scoped ESLint
uses the applicable root/web configs, `--no-inline-config --max-warnings=0`.

Adding the existing host test to strict checking initially exposed its older
incomplete fixtures/`as never` item and unsupported `ByRole` `exact` options,
plus missing Next ambient CSS declarations in this standalone proof config.
The repair types the curriculum item and assessment fixture against real host
contracts, parses branded review methods through the existing parser and
includes the existing `next-env.d.ts`. No type cast, suppression, new ambient
module or relaxed setting hides the errors. String accessible names remain
exact in the installed Testing Library `matches` implementation. All original
host tests remain in the final 368-test selection.

Local failure logs are retained as `/tmp/coding-authoring-proof-types.log` and
`/tmp/coding-authoring-proof-types-rerun.log`; the final strict run is
`/tmp/coding-authoring-proof-types-final.log`. These were test-fixture/proof
configuration failures, not evidence of a product/runtime defect.

## Real runtime qualification

The unchanged command exits 0:

```bash
GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL=chrome node apps/web/scripts/coding-surface-exercise-validation-e2e.mjs
```

Evidence: `apps/web/test-results/coding-surface-refoundation/runtime/exercise-check-ZIYJBq/`.
All six required rows pass: both families, redacted preview, layout, build
failure and cancellation. Each family runs two public/private cases: reference
2 passed / 0 failed, deliberately incorrect solution 0 passed / 2 failed.
The public preview runs its one public case, excludes protected canaries from
DOM/editor models, resets scratch on reopening and leaves browser storage empty.
Draft edits mark old checks stale; compilation failure remains a technical
error rather than an incorrect-solution success. Each family peaks at one
compiler worker and finishes with zero. There are no browser errors or academic
requests. Browsers are cold per family; this is not a memory-plateau proof.

The same-agent Auditor independently parses the final Vitest/runtime/host
reports with `node /tmp/audit-coding-authoring.mjs`: 457 + 368 tests, all six
exact reset combinations, all five acknowledgement negatives, all six runtime
case IDs and 47 matching source/built/artifact hashes. It also verifies that
the real failed host report cannot pass its original arbiter or promote any
candidate row. It does not promote canonical status.

Inspected captures: both desktop check views, standard-I/O narrow learner
preview and function narrow authoring. Controls/text fit the observed width
without incoherent overlap. Results below the large editor require scrolling;
these captures do not establish broad UX or human academic acceptance. No
layout was changed in this qualification.

## Real host qualification

`E2E_RUN=1 node apps/web/scripts/coding-definition-authoring-browser-e2e.mjs`
ran through the existing `startStackSupervisor`, with cleanup in `finally`.
The current report is `host-authoring-vMJTDX/report.json`, under
`apps/web/test-results/coding-surface-refoundation/`.

All eight original functional rows complete: both families save/reopen and
publish; conflict, failed-save recovery, context and layout assertions pass.
Compiler requests, academic browser commands and cleanup errors are zero.
**The whole command exits 1:** three uncaught `TypeError: Failed to fetch`
errors occur in Next's `fetchServerAction` during the offline control. The
full report correctly has `passed: false`. This reproduces the observation in
`CS-HOST-OFFLINE-PREFERENCES` / historical `host-authoring-AvKD2P`, not a clean
C3 or a closed 03-A gate.

Global preference synchronizers remain candidate owners from the earlier
investigation, not a newly proved one-to-one attribution of each anonymous
stack. Their owner-scoped investigation stays deferred under CS-ADR-050/062.
No synchronizer, auth code, request filter, assertion, retry or offline timing
was changed to avoid this failure. Independent 03-B work may continue under
that existing exception; the original full C3 gate still requires exit 0.

The report writer emits `apps/web/test-results/coding-grading-validation/candidate-M29Z8v/`:
`sourceOraclePassed: false`, `sourceFailure: source-reported-failure`. Each
of the eight source cases remains `partial / failed-host-oracle`; none of the
57 candidate cases is promoted to `pass`. The manually qualified
`CG-AUTHOR-VALIDATE-001` / `CG-AUTHOR-RESET-001` assertions here do not invent
an automatic catalog driver; named-source orchestration remains E2E-06 work.

The actual host's `desktop-tests.png` and `mobile-validate-exercise.png` were
also inspected in light mode. Controls and task labels fit the observed widths;
the empty protected-solution state is explicit. This does not replace the
failed whole-host oracle, the real-runtime solution fixture or human acceptance.

The first supervisor attempt could not spawn `pnpm` from the agent's PATH and
was terminated before fixture creation. The rerun uses a temporary Corepack
shim in `/tmp/coding-authoring-bin`, the already cached pinned pnpm 10.34.6,
network-disabled Corepack and `E2E_RUN=1`. No install, package setting or
launcher change was needed. Both API builds succeed with zero warnings/errors;
the first full graph takes 8m23s and the rerun is incremental. The selected
environment uses four logical .NET processors, one MSBuild worker and no shared
compiler. One resource sample observes the API compiler at about 12.9 GiB RSS
and 630% CPU on this 12-logical-CPU host, with about 5.7 GiB host-available
memory. This is a sample, not a measured peak; no simultaneous heavy proof runs.

The API/web processes started by the supervisor are stopped; both health ports
refuse connections after cleanup. Standard Docker infrastructure remains as
the existing supervisor leaves it. The owned course/lessons are deleted;
the isolated Member account remains under the existing sign-up-only account
lifecycle. No existing human scenario or data was reset. Raw logs remain local
as `/tmp/coding-authoring-host.log` and `/tmp/coding-authoring-host-final.log`.
After the host regenerated Next's type files, the strict authoring proof and
full web typecheck both ran again and exited 0. Their final logs are
`/tmp/coding-authoring-proof-types-post-host.log` and
`/tmp/coding-authoring-web-types-post-host.log`.

## Source and report identity

| Source/report | SHA-256 |
| --- | --- |
| `packages/features/coding-surface/src/authoring-validation.test.tsx` | `e6a858dac6f8b60e0d629b9903866ea1f5e5d5ff2f375b6eb1c6bfdb41bd4745` |
| `apps/web/src/components/learning/authoring/lesson-authoring-workspace.test.tsx` | `2c834442ff438dc088182694537ffe223081b7869549557905c82939d00ffc0a` |
| `apps/web/scripts/coding-authoring-proof.tsconfig.json` | `d772b59d4be40c0f4feac9f8b187745d2c711731eae203e0b71dfe109c0d36da` |
| `/tmp/coding-authoring-surface-final.json` | `59c6a3fc9d7ea395fe3f3737600747530d3e136a643a087e4cdab035c23f2497` |
| `/tmp/coding-authoring-web-final.json` | `da1890b9074146be2de197be5597de38611a279235363784ead7d853d730c773` |
| `exercise-check-ZIYJBq/report.json` | `0452fbf16957c080c156844e02a36e10dad9fc54db75b09712f20e7af6f83bb8` |
| deployed local Emception manifest | `f4b9f7944f4def6678cafa7895bb0f766255683e60b0abcd306196a01a581dd8` |
| `host-authoring-vMJTDX/report.json` | `832926297458d1ed2dbbc4050cd84921ede56aa32eb01e82f708d54e4bd847ee` |
| `candidate-M29Z8v/report.json` | `e9d1c9a0face43c841e6efea34e6ca649d8db1264b1927655ab4b27604f926b6` |

The raw reports/captures stay local and are not approved upload artifacts.
Current catalog statuses, official grading/release/gradebook, remaining HTTP
negatives, remote CI and human acceptance are not changed by these results.
The final Markdown audit exits 0 for 108 documents and 559 local links/anchors;
`git diff --check` passes. Protected SDK/IDE, backend/domain production sources,
historical archives and the canonical capability snapshot have no diff.

## Handoff

03-A2 now has current contract/component/runtime qualification, but its shared
real-host gate and 03-A3 remain nonpassing for the named exception. Do not
rerun or weaken C3 merely to obtain a different outcome. Next independent row:
03-B1 specification and existing-coverage mapping for technical failures,
recovery, immutable submission and the named two-family negative cases.
