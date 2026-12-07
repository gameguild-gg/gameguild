# Inactive enrollment evidence

Recorded: 2026-12-07. Row: 03-B3 with E2E-04.
Latest qualification: both fully inactive families, all 21 official/eight
practice cases and final local gates pass. The failed first run remains below;
other-tenant, full 03/04 and human/CI acceptance are not inferred.

Source: `feature/coding-grading`,
`1741b0c22c40f275aca6c2a36c17bc95386803d6` plus the captured worktree.
This bounded slice does not establish other-tenant, reviewer-layout, human
or complete 03/04 acceptance. Canonical capability status is unchanged.

## Specification and boundaries

The existing protected web lab owns learner D, the two-family course and its
submissions. After all eight ordinary/technical submissions, the proof uses
that learner's normal status endpoint to pause the canonical enrollment and
the course owner's authorized Courses endpoint to remove course membership.
Both sources independently grant Learn; changing only one is not proof of
inactive enrollment.

Verify the same actual Member/tenant, original active enrollment and membership,
Paused retained enrollment, missing active course progress and explicit denied
Learn/workspace capabilities. Use known IDs and valid bodies for eight real
API-403 denials per family. The learner's own submitted work must be denied,
not merely somebody else's submission.

Each family also requires the activity enrollment gate and four private staff
destinations in both locales: 20 UI observations. Reuse fresh Member browser
contexts, visible explicit denial, document/RSC privacy inspection and zero
runtime workers. Streamed-200 forbidden boundaries still require noindex;
400/404/500, login or unavailable screens are not accepted as authorization.

Finally restore both enrollment sources through their existing APIs, even on
assertion failure. Require the original IDs and regained capability, unchanged
frozen runtime/queue and authorized learner access. Deliberate fixture
membership changes are separate from unauthorized academic mutations; queue
checks during denial use the inactive baseline, and recovery compares the
original active baseline. No response, grade or attempt counter is reset.

Keep all 21 original official cases/eight flows, 28 preceding API denials,
36 preceding UI denials and B2/B3 observations. Missing/incomplete inactive
rows invalidate the whole current official candidate; raw actors, enrollment
IDs, code, denial bodies and credentials are never projected.

Only the owned harness, strict contracts/tests and records change. No product,
authorization policy, backend, schema/migration, Emception/SDK/IDE, dependency,
dev script or human scenario lifecycle change is involved.

## Independent contract controls

Before adding the observation to the official oracle, an independent test
requires rejection of an otherwise complete report with no inactive rows.
The previous oracle fails that assertion: `Missing expected exception`.
This is a harness coverage RED, not a demonstrated authorization defect.

```bash
node --test --test-isolation=none --test-name-pattern='inactive fixture' apps/web/scripts/coding-cycle-core-contracts.test.mjs
```

The sandbox's default child-isolated invocation first exits 1 without exposing
an assertion. It is not the RED; the explicit no-child invocation above
reproduces the actual assertion. No rule is disabled by running the same pure
tests in one process. Later application/browser gates remain independent.

The strict contract requires both unique families, both enrollment-source
observations, eight exact API operations, ten exact locale/UI destinations
per family, same-identity recovery and unchanged academic state. Counterfactuals
reject missing/duplicate rows, false/missing flags, wrong boundary and
non-403 API status. Candidate tests reject incomplete/null nested evidence
and discard synthetic private fields at all three new nesting levels.

The first focused run passes 42 pure controls (26 navigation/core, six catalog,
ten candidate/privacy), zero failure/skip/cancel. Narrow learner and validation
strict types and seven-path unsuppressed lint pass. An initial negative test
used an explicitly undefined required field and failed strict types; it now
deletes the field on an isolated cloned fixture using Reflect, keeping the
same runtime negative without weakening production types or adding a cast.

## Runtime qualification

The first existing full official entry exits 1, signal null. Preserve
`host-official-5ZfXXE` / `candidate-fyXiiI` and private supervisor log
`/tmp/coding-ui-denial-official-873395-98ecfdbb.log`, mode 0600. Source remains
the commit/worktree above with 49 scoped hashes. Raw report SHA-256:
`432537e64e484e055b5dc5e4e4b49c9b132d32c5dc5298afd469c3a03912ffe7`.
Host API build: 8m41.05s, zero warnings/errors.

All eight submissions, 28 previous API and 36 UI denials, and the function
family's ten inactive UI observations complete. The next family's first API
probe returns 401 instead of required 403. Finally's two authenticated restore
commands succeed, but its verification reuses the retained old API session
and also returns 401. There are two case rows, 62 captures, three error rows
(including the consequential incomplete final oracle), zero observed fixture
leaks/workers/cleanup errors, and no promoted candidate case. Both owned ports
and the scenario manifest/lock are released. Successful restoration commands
alone are not a fully verified recovery pass.

`CS-HARNESS-INACTIVE-SESSION-RETENTION` owns this harness fault. Initial diagnosis
considered expiration; the repository's default session limit is five, and
`SessionManagementService.EnforceMaxConcurrentSessionsAsync` terminates older
sessions during new sign-ins. Repeated independent browser logins invalidate a
retained API session. A 401 is not a permission denial and cannot be accepted
or hidden. The repair uses the existing real Member reauthentication/identity
checks for API operations and final verification; it changes no auth policy,
session limit, token expiry or product code. The whole original oracle must
be rerun unchanged, preserving this failed attempt.

A separate self-enrollment diagnostic retains a known initially accepted
session across the ten real UI contexts, then observes its status and JWT
expiry flag, followed by an actually observed fresh-session 200 for the same
Paused row/actor/tenant. It does not require eviction on environments with
another legitimate session limit, does not print/store tokens and is not one
of the required API-403 permission observations. Candidate projection ignores
these diagnostic fields. Final report, source/built hashes, candidate,
inspected captures, unchanged practice and cleanup remain required.

## Remaining acceptance

Keep `CS-HOST-REQUEST-ERROR-PRIVACY` open: a finite harness response collector
does not fix shared instrumentation logging/telemetry. Request-error counts
alone do not identify individual credential disclosures or prove their cause.
Keep the separate C3 offline-preference failure and exact unproved caller
attribution. Other-tenant access, remaining reviewer/failed-editor/public-boot
cases, override/regrade/gradebook, human walkthrough and integrated final gates
remain separate. No canonical promotion or entire catalog pass is inferred.

## Complete official replay

The unchanged existing entry exits 0, signal null. `host-official-J6G9vc` /
`candidate-47nOct` passes all 21 cases, four ordinary/four technical flows,
28 previous API denials, 36 previous UI denials and every prior B2/B3
navigation/theme/selection observation. Both inactive families add eight
actual API-403 and ten UI denials each. Original enrollment/membership IDs,
active capabilities, frozen academic snapshots and queue are restored; normal
staff review/release and fresh-session learner feedback then complete.

- Source: `1741b0c22c40f275aca6c2a36c17bc95386803d6` plus captured worktree,
  never relabeled as a later commit. Raw report SHA-256:
  `68211c1fba5afcd5e234b18473d23e546ef59d277f8deaf8072ef8c2934a914c`.
- Private log: `/tmp/coding-ui-denial-official-918084-bb2ffbb9.log`, mode 0600.
  Host API build: 9.73s, zero warnings/errors. This is not a new full-solution,
  native or production-web build result.
- The independent Auditor reruns the full oracle, checks all 49 scoped
  source/built hashes, 108 unique nonempty PNGs, the exact private sanitized
  candidate and owned scenario manifest/lock removal. Canonical status stays
  unchanged. All 20 new UI denials are streamed 200 with explicit boundaries;
  the sixteen permission API observations remain actual 403.
- Both independent session controls observe retained API 401 while its token
  is still unexpired, followed by actual fresh-session 200 for the same Paused
  row/Member/tenant. This rules out natural JWT expiry in those controls and
  corroborates the normal concurrent-session eviction path, rather than an
  enrollment policy failure. No 401 is treated as permission acceptance and
  no auth setting or platform module changes.
- Zero browser errors, observed fixture leaks, runtime workers or cleanup
  errors. Four server request-error entries retain the separate shared logging
  blocker; they are not four individually verified credential disclosures.
  No caller/stream-abort attribution or privacy repair is inferred.

Inspected the actual function English activity gate and I/O Portuguese
SpeedGrader denial captures. The former retains public joining controls with
no code/grading editor; the latter is the default 403 page, still without
contextual recovery or Portuguese copy (`CS-HOST-DENIAL-RECOVERY-UX`). This is
denial evidence, not full narrow-layout, translated UX or human approval.
This official result alone does not complete the entire slice/03/04.

## Unchanged practice replay

The existing supervised practice entry also exits 0, signal null.
`host-solving-hv3NOo` / `candidate-uZ46FN` passes all eight original cases,
four navigation rows and twelve diagnostic contrasts, without academic or
authoring mutations. Source remains the same commit plus captured worktree.

- Raw report SHA-256:
  `f6ebb409935b5d4373bf7c1a4e76a13ac58fc86a6442f14492e5bafe19f0baee`.
  Private log: `/tmp/coding-ui-denial-practice-950689-cd99f869.log`, mode 0600.
- Auditor matches all 31 scoped hashes, 40 unique nonempty PNGs and the exact
  private candidate. Zero browser errors, fixture leaks, workers or cleanup
  errors. Owned stack/course cleanup completes; no retained human scenario is
  replaced. Host API build: 8.37s, zero warnings/errors.
- Zero practice request-error entries do not waive the four official entries
  or the independently confirmed shared logging blocker. No canonical promotion.

Enrollment's whole unit project passes 58 tests; the existing course-access
selection passes 14, and the existing session-management selection passes 55,
including concurrent-session-limit controls. Each is built with one MSBuild
worker/four processors, warnings as errors and no skipped or failed tests.
These existing tests corroborate the policy contract; no auth source or option
was changed to accommodate the harness.

## Final terminal gates and source audit

Every selected command exits 0, signal null. The whole final sweep uses one
heavy process at a time, Node 24.16.0/pnpm 10.34.6, four .NET processors and one
MSBuild worker. The 8192 MiB full-web typecheck ceiling is not a RAM reservation;
no student/compiler/executor deadline or application dev command changes.

| Gate | Actual passing selection | Private log |
| --- | --- | --- |
| Node/Chrome controls | 81, zero failed/skipped/cancelled/todo; same twelve-file command as the preceding UI ledger, including new core/navigation/candidate counterfactuals | `/tmp/coding-inactive-controls-965425-fc0177da.log` |
| Strict learner proof types | `tsc -p scripts/coding-learner-proof.tsconfig.json --pretty false` | `/tmp/coding-inactive-learner-types-965425-0d44f008.log` |
| Strict validation types | `tsc -p scripts/coding-validation-proof.tsconfig.json --pretty false` | `/tmp/coding-inactive-validation-types-965425-64bd6b39.log` |
| Full-web strict types | `tsc --noEmit --pretty false` | `/tmp/coding-inactive-web-types-965425-687ae9f8.log` |
| Unsuppressed ESLint | exact seven changed script/source-test paths; `--no-inline-config --max-warnings=0`, verified empty suppression file | `/tmp/coding-inactive-lint-965425-c14cb223.log` |
| Affected web consumers | 117 tests/13 files, one Vitest worker | `/tmp/coding-inactive-web-965425-65792dfd.log` |
| Shared Quiz/Grading contracts | existing `pnpm grading:validation:contracts`: web 44/10 files, Node MFA/lab 39, Grading 16/8 files, QuizAdapter 12/2 files, C# Quiz contracts 10; no skipped controls | `/tmp/coding-inactive-neighbors-965425-6e9b9c3e.log` |
| Enrollment units | whole project, 58 | `/tmp/coding-inactive-domain-GameGuild.Learning.Enrollments.UnitTests-958161-e7e209b6.log` |
| Course access | `FullyQualifiedName~CourseAccessEvaluatorTests`, 14 | `/tmp/coding-inactive-domain-GameGuild.Learning.Courses.UnitTests-958161-c309af6d.log` |
| Session policy | `FullyQualifiedName~SessionManagementServiceTests`, 55 | `/tmp/coding-inactive-domain-GameGuild.Identity.Authentication.UnitTests-958161-bcb82c2a.log` |
| AGENTS Authorization | same explicit security/isolation/resource-filter selection as preceding UI ledger, 157 | `/tmp/coding-ui-denial-security-GameGuild.Identity.Authorization.UnitTests-959803-55f3f4ba.log` |
| AGENTS Authentication | same explicit security/permission lifecycle/read selection as preceding UI ledger, 222 | `/tmp/coding-ui-denial-security-GameGuild.Identity.Authentication.UnitTests-959803-c8f80ad1.log` |
| AGENTS API | same explicit controller/module/analyzer/permission-audit/tenant-role/keyring selection as preceding UI ledger, 54 | `/tmp/coding-ui-denial-security-GameGuild.API.UnitTests-959803-79770834.log` |

All .NET selections use their normal build, `--no-restore --nologo -m:1
-p:UseSharedCompilation=false -p:TreatWarningsAsErrors=true`, with zero failed/
skipped tests or build warnings. These are declared selections, not a claim
that every test in all projects or the whole solution was rerun. Web selection:
the SpeedGrader assessment directory, runtime-action tests, assessment grader,
course boundaries, coding-authoring route and activity directory. No new full
Quiz browser, native, production-web or remote CI result is claimed.

After every .NET and shared-neighbor build, both independent auditors still
match all 49 official and 31 practice hashes: 80 scoped comparisons, not eighty
unique files. They rerun complete current oracles, verify 108/40 unique PNGs,
exact private candidates, canonical flag false and owned cleanup. Source/report
commits remain their original `1741b0c22c` plus captured worktree. No artifact
or source identity is relabeled to hide the initial failure.

`git diff --check` passes. The local-link audit checks 12 selected documents
(changed documents plus the two evidence ledgers), 190 local file targets and
zero failures; anchors are explicitly not requalified. The guarded read-only
idle-stack probe passes with `E2E_RUN=1`, confirming 3000/8080 free on IPv4/IPv6
without terminating anything. The ownership diff confirms only seven owned
harness/test files and plan/protocol/evidence
records change. No API/platform, Emception/SDK/IDE, dependency, `.env`, root
scripts, canonical status or product behavior is changed. Human acceptance,
other-tenant/reviewer/failed-editor/public-boot obligations and shared log
privacy remain open exactly as declared above.
