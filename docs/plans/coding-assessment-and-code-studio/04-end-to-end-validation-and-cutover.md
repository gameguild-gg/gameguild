# Part 04. End-to-end validation and coding grading acceptance

Aligned: 2026-12-17. Scope: D-04-20 / CS-ADR-103. Active: E2E-06 / 03-C.
Status: catalog, shared web lab and automatic profiles implemented;
actual smoke/isolated sources, basic Quiz and both builds locally qualified;
required authoring/C3, human and final official CI qualification remain open.

## Current delivery boundary

Latest maintenance: [merge `c3cfd86893`](../../testing/coding-grading/ci-closure-evidence.md#authorized-vite-integration-2026-12-17)
integrates develop through `24aea7b4b3` and the Vite repair. Clean dependency CI,
affected contracts/consumers/types/lint, three demo bundles and the full Web
build pass locally. Existing browser/full/C3, human and hosted quality gates
are not promoted. Read the current state for inherited warnings and exact scope.

Retained integration: [merge `d6ab1cb08e`](../../testing/coding-grading/develop-integration-evidence.md)
brings develop `5d4fcbf89a` without changing protected Coding/Grading/SDK/API
production source or migrations. Affected contract/security/web gates, full
backend/Web builds and basic Quiz smoke pass. The 36-case Coding smoke remains
qualified at pre-merge `dce18d8eee`, not this merge. Human acceptance is explicitly
undone; C3/global-owner deferral, current full and actual official CI/quality
remain open. Read the current state before the retained checkpoints below.

Retained maintenance checkpoint: CS-ADR-126 / D-04-43's
[same-major repair](../../testing/coding-grading/semver-ci-unblock-evidence.md)
qualifies the separately authorized semver update. Unchanged complete dependency
checks pass in an isolated clean copy; the developer-store command's four old
glob/minimatch failures are preserved, not hidden or repaired here. All affected
contract/consumer gates, full Web build and the unchanged ten-test Quiz smoke
pass with exact source/cleanup evidence. Existing host diagnostics, deferred
C3, current integrated full, human and actual official CI/Codacy remain open.
No product/API, SDK/IDE, preference, grading, migration or dev-command change.

Retained readiness checkpoint, 2026-12-16: CS-ADR-125 / D-04-42's
[readiness evidence](../../testing/coding-grading/authoring-readiness-evidence.md)
records an owned SSR/hydration repair, eight completed real-host functional
rows and four remaining uncaught offline global preference rejections. Exact
action IDs establish the current accessibility/editor owners, not permission
to modify them or waive their existing deferral. C3 remains failed with zero
verified cases. The
[published-head dependency audit](../../testing/coding-grading/ci-closure-evidence.md#published-head-dependency-blocker)
also blocks CI before academic Coding execution; final full/build/Quiz,
human and official CI acceptance remain open. Do not recreate completed CI
wiring or relabel historical receipts as new runs.

[GRADING-VALIDATION-SCOPE.md](./GRADING-VALIDATION-SCOPE.md) owns the current
required scope. Retain complete existing Code oracles and the exact-source
bounded gradebook/Quiz evidence; re-run affected sources. Advanced groups, regrade/override,
policy combinations and contention are pending in the
[shared Code + Quiz program](../grading-cross-adapter-validation/README.md),
which follows coding-core acceptance independently of roadmap 05-08.
E2E-01's typed delivery selection/reporting is locally qualified under
D-04-21 / CS-ADR-104: 59 cases/56 technical core, 50 coding-completion, six
shared-grading and three later/limitation obligations. The two bounded gradebook
cases now bind to D-04-26's complete 23-case/20-row actual source. D-04-27's
[Quiz proof](../../testing/quiz-grading/core-result-readback-evidence.md) passes
171 contracts and the full ten-test smoke; its unclassified authoring reset
diagnostics remain open. Original 57 IDs/oracles and canonical statuses remain
intact. D-04-29 connects [actual host transport](../../testing/coding-grading/host-transport-evidence.md)
and retains a failed complete authoring source, not a passing C3 gate.
D-04-30 registers the contract-only root entry and
[reconciles the eleven unmapped obligations](../../testing/coding-grading/contract-entry-evidence.md)
without promoting any case. Its 600-test actual command and required security/
type/lint gates pass. D-04-31 binds only `CG-AUTHOR-VALIDATE-001` to the full
original six-case [runtime source](../../testing/coding-grading/runtime-source-evidence.md).
Its distinct layer cannot certify host/API persistence or grading. Retain
D-04-32's [transaction extension](../../testing/coding-grading/authoring-transactions-evidence.md).
That same source now requires all six real fresh-check/cancel/confirm rows;
host edit-port observations are not API persistence. D-04-33 qualifies only
`CG-CONTRACT-PARITY-001` through the complete original TS/C# suites and the
actual controller's distinct [contract source](../../testing/coding-grading/parity-source-evidence.md).
Preserve the first failed source and original rows; the owning fix uses real
test IDs instead of truncated display labels. D-04-34 extends that complete
source with `CG-CONTRACT-IDENTITY-001`'s
[actual backend SubmitAsync proof](../../testing/coding-grading/identity-source-evidence.md):
two canonical positives and 32 no-grade negatives, retaining every original
row in the 72/316 suites. This is service integration, not HTTP/auth or runtime.
Current eligibility is 49 automatic mapped cases; D-04-39 registers the strict
smoke/full profiles with 31 new/187 catalog controls. Human acceptance stays
separate. At clean source `54300ae566`, actual smoke qualifies all 36 cases
(eight practice/28 official). Three separate isolated runtime/parity/consumer
groups qualify five further obligations, with their actual layer/provenance;
41/49 local automatic obligations is not a passing full invocation. Both full
builds, strict types/lint, surface/web/consumer/security regressions and basic
Quiz smoke pass. D-04-40's minimal observer-lifetime repair has independent REDs
and fresh whole-source qualification. All historical failed sources remain.

At retained source `54300ae566`, required root full exits 1 on authoring/C3: eight functional rows but
three browser fetch errors, zero verified cases and five groups not run. The
[profile ledger](../../testing/coding-grading/profile-entry-evidence.md) owns
exact receipts/hashes and unresolved diagnostics. Next: actual-owner host/C3
follow-up respecting the named user deferral, full human academic walkthrough
and actual integrated CI/source/artifact qualification. D-04-41 now implements
the profile wiring locally; use the
[closure ledger](../../testing/coding-grading/ci-closure-evidence.md) and the
[single queue](./03-coding-surface-and-web-integration.md#closure-queue-2026-12-15)
for current work rather than repeating historical preparation. Actual full,
human and remote CI acceptance remain open. Automation never promotes canonical
or human status or whole 03/04.

## Invariants first

1. Part 03 completes or repairs the product; part 04 owns independent evidence.
   A missing test is not a missing feature. A product defect is not repaired
   by relaxing its test. Use the existing contracts and migrated consumers.
2. Interactive practice runs in the client. The existing server-controlled
   official executor supplies technical evidence; backend grading owns academic
   results, permissions, review and release. Local practice and **Validate
   exercise** never create an official attempt, gradebook entry or release.
3. Private cases/reference solutions never reach learner delivery, VFS, storage,
   logs or public artifacts. Actor and tenant come from authenticated contexts.
   Each instructor, learner and negative persona uses its own real session.
4. Preserve canonical identities, frozen revisions/submissions, integer scores,
   ownership-scoped cleanup and historical migrations. Unknown identities fail
   closed; technical failures do not become wrong answers or arbitrary zero grades.
5. Emception remains independent. Generic SDK-first repairs and surgical internal
   fixes are authorized with compatibility evidence, not product coupling.
   Preserve its IDE and `@game-guild/emception-ui`. Keep the product worker in
   `@game-guild/grading-executor-code`; never restore `tools/emception/grading`.
6. Use official APIs and the shared web lab. No direct database setup/oracle,
   second seeder, coding lifecycle CLI, parallel lab or authentication shortcut.
   Necessary product schema changes require their migration; the harness itself
   neither authorizes nor performs such a change.
7. No hidden skips, fake passes, speculative compatibility, loose types, lint
   suppressions, swallowed failures or automatic canonical status promotion.

Apply [governance](./03-coding-surface/GOVERNANCE.md), root/app `AGENTS.md` and
the existing [coding validation protocol](../../testing/coding-grading/AGENT_PROTOCOL.md).
Changes shared with Quiz/Grading also follow its
[protocol](../../testing/quiz-grading/AGENT_PROTOCOL.md).

## Delivery and boundaries

Prove one course containing scalar integer addition (`function`) and a
two-integer sum (`standard-io`) in C++/WASI. Each family must independently
cover correct/wrong solutions, zero/negative values, essential technical/access
negatives, frozen official review, withholding/release, refreshed/new-session
learner feedback and basic gradebook agreement. A basic Quiz automatic/instructor
review regression also remains required before final acceptance. Human and
automated journeys use the same owned definitions and lifecycle.

Execution alone, an IDE demo or a local compiler pass does not close this
delivery. Canvas/additional environments belong to 05, broader UI/UX to 06,
languages to 07 and Code Studio to 08. Basic usable controls, readable feedback,
recovery, privacy and affected SDK/IDE regressions remain required in 03/04.
There is no revived polishing phase or blanket ban on upstream repairs.

| Location | Responsibility |
| --- | --- |
| `apps/web/scripts/coding-validation-*` | existing catalog, selection, source mapping and sanitized candidates |
| `apps/web/scripts/coding-*-browser-*` and related contract tests | actual-host drivers and independent assertions |
| `apps/web/src/lib/grading-scenarios/adapters/code/` | existing code adapter to the shared scenario lifecycle |
| `apps/web/src/lib/grading-scenarios/registry.server.ts` and protected lab | compose independent Quiz/Code adapters, not their domain rules |
| `docs/testing/coding-grading/` | protocol, human walkthrough, reviewed capability status and reports |
| existing coding/adapter/API test projects | contract, authorization and official-result evidence |
| product packages, web/API owners and independent SDK | demonstrated repairs through the appropriate part-03 row |

Dependency direction is unchanged: host -> surface -> coding/adapter/public SDK;
CodeAdapter -> generic grading contracts; product executor -> coding/public SDK.
The independent SDK/IDE never imports product features. Validation consumes
these boundaries; it does not add policy to generic grading or app imports to
reusable packages. The full topology remains in governance.

## Preserve the implemented baseline

- E2E-01 contains 57 catalog cases, including 54 core obligations, all 25 original
  host IDs, 22 CS-REF requirement mappings and 39 legacy assertion dispositions.
  Catalog/report contracts are locally qualified, not full product acceptance.
- The three host entrypoints emit sanitized candidate reports. Failed complete
  source oracles cannot promote their individually successful rows.
- The shared `basic-coding` lab already supports individual/combined families,
  `authoring-ready` and unanswered enrolled `learner-ready`.
- `host-solving-QrGu39`, `host-official-vuxUxn` and
  `host-official-7Dnuif` retain bounded local proof at their recorded sources.
  They do not establish the missing named negatives, current CI or human sign-off.
- The user confirmed instructor/learner code execution only. Complete manual
  grading, release and gradebook acceptance is still open.
- `CS-HOST-OFFLINE-PREFERENCES` leaves the complete C3 authoring oracle failed,
  despite eight completed functional rows. CS-ADR-050 permits independent work,
  not a passing gate. Retain the owner and unchanged reproducer.

Use the compact [state](./04-end-to-end-validation/IMPLEMENTATION-STATE.md)
for the current checkpoint and the [archive](./archive/part-04-before-alignment-2026-12-04/README.md)
for earlier chronology. Do not recreate implemented structures.

## Coordination with the rebuilt part 03

| Product completion row | Evidence owned by part 04 | Handoff |
| --- | --- | --- |
| 03-A1: canonical contracts and identity | E2E-03 maps existing TS/C# assertions to parity, identity and private-projection catalog cases | qualified assertions/source identity, or a reproduced divergence in its owner |
| 03-A2/A3: candidate, publication and authoring failure | E2E-04 retains all eight authoring cases and complete error/cleanup oracle | exact persistence/publication proof; failed C3 stays failed |
| 03-B: learner, review, access and basic usability | E2E-03/04 close essential technical/access and basic gradebook evidence; preserve existing wider tests | fix demonstrated causes in product owners; keep one evidence stream |
| 03-C1: evidence reconciliation | E2E-01 mappings and E2E-06 orchestration contracts | selected cases, provenance and nonzero failure propagation |
| 03-C2: human academic acceptance | E2E-02/05 shared lab and E2E-04 journeys | one recorded walkthrough, not a second course/lifecycle or inferred approval |
| 03-C3: final branch/CI | E2E-00 baseline and official coding lane; E2E-06 acceptance | same CI evidence closes `CODE-UI-07`; E2E-07 then prepares the integrated PR |

03-A1's E2E-03 contract qualification passes locally; the
[named evidence](../../testing/coding-grading/contract-evidence.md) retains the
three catalog IDs and their unexecuted HTTP/runtime obligations.
03-A2's [authoring qualification](../../testing/coding-grading/authoring-evidence.md)
passes its contract/component/native-runtime checks. The fresh complete C3
attempt still exits 1 despite eight completed functional rows, preserving the
recorded offline exception and nonpassing candidate. **03-B1's named official
application negatives, 03-B2's named feedback repairs and 03-B3's bounded
navigation/access slice qualify locally with E2E-03/04; remaining active row:
03-B3**. The technical/recovery/submission
[bounded repair and replay](../../testing/coding-grading/technical-recovery-evidence.md)
pass. The [application extension](../../testing/coding-grading/technical-application-evidence.md)
qualifies both families' COMPILE/RUNTIME cases in the existing official driver,
requiring 13 cases while preserving all nine original cases/four flows.
The [submission qualification](../../testing/coding-grading/submission-application-evidence.md)
adds both SUBMISSION cases and requires 15 cases in the complete oracle, with
unchanged academic state and valid recovery after 24 HTTP rejections.
The [worker extension](../../testing/coding-grading/worker-application-evidence.md)
adds both WORKER obligations to its recorded complete 17-case oracle, retaining
failed attempts and qualifying its actual source separately. The
[timeout extension](../../testing/coding-grading/timeout-application-evidence.md)
passes its recorded 19 official cases and the unchanged eight-case practice
oracle, with no-grade HTTP/UI errors, preserved academic state and corrected
new-intent recovery through review/release. The shared lab now owns all four
learners; no runner-owned enrollment or weaker architecture test is used.
The [cancellation extension](../../testing/coding-grading/cancellation-application-evidence.md)
passes all 21 official cases/eight flows and eight unchanged practice cases.
Both authenticated request aborts require owned worker/browser start/cleanup,
unchanged academic state and complete same-intent review/release recovery;
this adds no official Cancel button. Its first failed observer attempt and
retitled-renderer RED remain retained; no SDK/backend or deadline change.
The [feedback qualification](../../testing/coding-grading/feedback-application-evidence.md)
retains all 21 official/eight practice cases and adds both families' truthful
unchanged-starter/read-only observations and twelve theme/state contrasts.
The standalone fallback repair is qualified separately by final Chrome/practice
gates; no source report or canonical status is relabeled. The subsequent
[navigation/access qualification](../../testing/coding-grading/navigation-access-evidence.md)
preserves all 21 official/eight practice cases and B2 rows, adding four real
navigation rows per host, 28 same-tenant API denials and four supported-theme
rows. The reviewer back-link repair and three retained harness failures are
qualified separately. The subsequent [reviewer-selection qualification](../../testing/coding-grading/reviewer-selection-evidence.md)
repairs closed labels and stale submission queries, preserving both families/
locales' frozen source/score, keyboard and reload/return identity. The
[same-tenant UI qualification](../../testing/coding-grading/ui-access-evidence.md)
adds 36 actual denial views, retaining all previous official requirements and
API-403 observations. Failed/incomplete runs and minimal harness repairs remain
visible. The [inactive-enrollment qualification](../../testing/coding-grading/inactive-enrollment-evidence.md)
adds both families' 16 actual API-403 and 20 UI denials, then restores original
IDs/academic state before full review/release and fresh-session feedback.
Its stale-session harness repair uses the same real Member, without changing
auth policy or accepting 401 as a permission denial. The
[reviewer viewport qualification](../../testing/coding-grading/reviewer-viewport-evidence.md)
retains all complete oracles and adds four narrow family/locale contexts,
frozen identity/reload/return, reachable idle output/controls and restored wide
layout without academic mutations. Its 51/31 scoped hashes, 120/40 captures
and exact private candidates are independently audited after all regressions.
The [other-tenant API qualification](../../testing/coding-grading/other-tenant-evidence.md)
adds fourteen strict API denials with real original/foreign-tenant identity
contrasts, preserving both complete hosts and verified archive cleanup. It
also retains the observed `/learn` course/progress discrepancy at its recorded
source. CS-ADR-093's [follow-up ledger](../../testing/coding-grading/learner-aggregate-tenant-evidence.md)
traces direct API versus SSR and the separate own-progress/content path,
requires the existing Learn decision and extends those same complete hosts.
Its current qualification stays explicit in the paired state; neither slice
is whole tenant-UI acceptance or a phase-06 cosmetic waiver. CS-ADR-094's
[tenant release qualification](../../testing/coding-grading/other-tenant-release-evidence.md)
passes 32 protected API/40 UI denials before review/after actual release, with
both complete original hosts and normal identity controls. The failed first
source and minimal stored-course helper repair remain visible; its bounded
outcome stays explicit in the paired state. CS-ADR-095's
[reviewer execution qualification](../../testing/coding-grading/reviewer-local-execution-evidence.md)
adds eight actual family/route/response observations, full frozen tests,
real console input/output, clean selection and unchanged academic state.
Both complete original hosts and exact audits pass; the failed observer and
bounded presentation/capability limitations remain explicit. No product/SDK
repair is claimed. CS-ADR-096's
[stale-session slice](../../testing/coding-grading/reviewer-stale-session-evidence.md)
extends the strict whole oracle with four ordered conflicting-review
observations, not simultaneous requests or group acceptance. Its initial
learner-readiness failure and bounded diagnostics remain recorded separately;
consult the paired state for current qualification, not an inferred startup
repair. Essential authoring access, full 03-A3, failed-editor/boot, basic gradebook and
human/CI gates stay open in 03/04. Groups, wider simultaneous operations and
the full regrade/override/weighted matrix transfer to the shared program under
CS-ADR-103; their prior evidence and pending status remain unchanged.
CS-ADR-097 separately addresses the shared request-error hook's privacy blocker;
the [current evidence](../../testing/coding-grading/request-error-privacy-evidence.md)
owns its actual qualification. It is neither a waived C3 error nor an inferred
privacy audit of every logger, and does not relabel earlier failed sources.

E2E-00 has an early inspection/preflight and a final CI closure. Its final gate
consumes local 03-A/B and 03-C1/C2 evidence; it does not require 03-C3 to have
already passed the same CI gate. E2E-01 through E2E-05 scoped work and E2E-06
orchestration preparation may proceed to supply that evidence. Final acceptance
of parts 03/04 still requires the current essential scope, including C3 and
G-QUIZ-CORE; transferred matrix obligations retain separate pending gates.
This is not a restart or a waiver.

## Remaining subplans

Numbers and `CODE-E2E-*` IDs stay stable; they are ownership labels, not a
requirement to finish final CI before producing the evidence it needs.

| Subplan | Current delivery | Remaining work |
| --- | --- | --- |
| [4.0 Baseline and final CI](./04-end-to-end-validation/00-entry-baseline-and-part-3-closure.md) | scoped local preflight exists | fresh branch assessment, applicable provenance and official coding coverage; `CODE-E2E-00` / `CODE-UI-07` |
| [4.1 Catalog and oracles](./04-end-to-end-validation/01-capability-catalog-and-oracles.md) | catalog, strict delivery selection, summaries and bounded gradebook source locally qualified | final integrated evidence and reviewed outcomes; `CODE-E2E-01` |
| [4.2 Scenario lifecycle](./04-end-to-end-validation/02-scenario-lifecycle.md) | basic shared lifecycle implemented | essential ownership/partial-failure recovery; additional matrix checkpoints transfer; `CODE-E2E-02` |
| [4.3 Contracts, API and security](./04-end-to-end-validation/03-contract-api-and-security.md) | contracts plus bounded HTTP/privacy, technical/access, normal review and basic gradebook locally qualified | affected regressions and final integrated source qualification; `CODE-E2E-03` |
| [4.4 Browser personas](./04-end-to-end-validation/04-browser-personas.md) | complete bounded practice/official core proved | authoring/C3, startup disposition, human and source-matching acceptance; `CODE-E2E-04` |
| [4.5 Web lab](./04-end-to-end-validation/05-web-validation-lab.md) | basic lab and real shared replay proved | remaining lifecycle UI, diagnostic/recovery and human acceptance; `CODE-E2E-05` |
| [4.6 Acceptance and develop integration](./04-end-to-end-validation/06-acceptance-and-develop-integration.md) | open | root orchestration, reviewed evidence and integrated PR readiness; `CODE-E2E-06` / `CODE-E2E-07` |

For each remaining row execute **Specification -> Contract/schema -> Test ->
Minimal implementation -> Quality gate**. First record cases, expected results,
allowed files and applicable commands. Prove missing/wrong behavior independently;
repair only its cause. The Auditor then runs the unchanged oracle and affected
regressions. Existing correct behavior needs qualification, not a rewrite.

## Canonical identities and evidence

| Contract | Accepted value |
| --- | --- |
| assessment type / version | `code-assessment-type@1` |
| review handler / version | `code-wasm-review@1` |
| submission payload schema | `code-files` |
| exercise families | `function`, `standard-io` |

Use the [executable catalog](../../../apps/web/scripts/coding-validation-catalog.mts)
and [CS-REF matrix](./03-coding-surface/reference/ACCEPTANCE-MATRIX.md).
Only authorized API, real-persona UI, official result/audit contracts and trusted
execution evidence tied to submission/revision/handler/round close academic cases.
The old `RubricScoresPayload` database probe is diagnostic only.

Keep the old browser cycle until every required assertion has qualified
equivalent coverage, not merely a mapping. Preserve its observer, transport and
runtime regressions. Do not revive intermediate payload compatibility.

Candidates remain under `apps/web/test-results/coding-grading-validation/`.
Record commit/worktree, selected case IDs, source/artifact identity, command/exits
and sanitized observations. `expectedBinding` is a declared harness contract,
not newly observed API evidence. Report replay is not a fresh application run.
Tokens, cookies, credentials, private tests/solutions and raw payloads stay out.
Only human review promotes canonical capability status.

## Terminal gates and command availability

The [shared command recipes](./03-coding-surface/QUALITY-GATES.md) are the
single executable gate reference. Each subplan selects from:

| Work | Existing gates |
| --- | --- |
| catalog/report/selection | `G-CATALOG`, `G-DOC` |
| parity, identity and official API | `G-CONTRACT`, applicable `G-API` |
| real authoring / learner / official cycle | `G-AUTHOR-HOST`, `G-LEARNER-HOST`, `G-OFFICIAL-HOST` |
| shared lab and web consumers | `G-CORE-LAB`, `G-WEB` |
| independent consumers and final builds | `G-REGRESSION`, `G-FINAL`, applicable `G-API` |
| human acceptance | `G-HUMAN` plus relevant automated gates, never terminal success alone |

The package commands `typecheck:coding:validation` and
`test:coding:validation:catalog` already exist. Root
`coding:validation:contracts` is registered under D-04-30 with direct serial/
failure tests and separate actual qualification in its linked ledger. Root
`coding:validation:smoke` and `coding:validation:full` are registered under
D-04-39. The [profile ledger](../../testing/coding-grading/profile-entry-evidence.md)
records passing smoke and separately qualified isolated groups, but a failed
required full. E2E-06 now owns closure and official CI integration, not creation
of these commands. Preserve their selection, whole-source, provenance and
nonzero-failure controls. Fixed host groups do not support arbitrary per-case
execution merely because catalog selection exists.

Final full coverage includes coding, both adapters, surface, owned executor,
affected Courses/Assessments, applicable PostgreSQL/HTTP integration, observer/
transport/runtime, mandatory architecture/security suites, warning-clean API
build and web build. Missing/empty/required-skipped tests leave gates open.
Use one heavy run at a time, one browser worker, OS headroom and at least two
free CPU cores where practical. Do not change `dev:fast` or stop the user's stack.

## Final source and artifact acceptance

Inspect `develop` differences early; reconcile the integration branch before
final acceptance, with the actual source identity recorded. This planning edit
does not merge, push, dispatch or open a PR.

The recorded failed `PR Verify` run invokes the older driver. The local D-04-41
wiring instead invokes the complete `coding:validation:full` in both workflows;
the existing web cycle recipe also delegates to that profile after preflight.
Keep the historical driver and 39-assertion inventory for audit. Four unchanged-
score review acknowledgements map to normal frozen review, not unobserved
advanced override. Actual full and official same-source runs remain required;
green configuration tests or old/new local reports alone cannot close CI.

Schema-2 assets must match frozen executable/ABI/lock identity. Existing matching
published packages are valid when allowed by the classifier; exact HEAD/tree
producer provenance remains required for classified source changes. No fabricated
manifest, schema-1 substitute or unconditional IDE build/publication. An authorized
`workflow_dispatch` or draft PR can supply intermediate consumer evidence, not
replace the final integrated 01-04 PR.

## Completion and handoff

Close only when both families have reviewed official and human academic evidence,
required technical/access/basic-gradebook checks, preserved regressions, basic usable views,
affected-consumer regressions, source-matching builds and official CI. Preserve
the failed C3 gate if its owner repair has not passed the original oracle.
No required core failure can be accepted as an optional post-plan issue.

Use the [single findings register](./emception-independence/FINDINGS.md) for
upstream findings; keep owner, reproducer, technical result and repair gate.
Broader capability/UX work retains its 05/06 owner without a false pass.
A necessary generic SDK repair follows standing authorization; only a real
structural ambiguity, incompatible contract, undeclared library or unrelated/
destructive action needs another decision.

Read this coordinator, compact state, active subplan and relevant contracts/ADRs,
not the entire archive. Record Builder/Auditor results and one next action after
each slice. Archive extended chronology instead of appending conflicting
instructions. No new gate, canonical status or product behavior is introduced
by this alignment.
