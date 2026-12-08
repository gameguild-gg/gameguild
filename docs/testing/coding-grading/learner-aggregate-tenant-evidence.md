# Learner aggregate tenant evidence

Dates: 2026-12-07/08. Scope: CS-ADR-093, 03-B3 paired with E2E-03/04.
Status: bounded owning-domain repair locally qualified by both complete
application oracles and exact audits. Whole tenant UI/access and final 03/04
acceptance remain open. No canonical status promotion.

## Invariants and ownership

Reuse `ICourseAccessEvaluator` and its existing contextual Learn decision.
Dashboard, course workspace, course progress, search and learner do/review tasks must not treat
a stored enrollment as a substitute for current tenant/membership access.
Resolve the actor through the existing authenticated request, not client IDs.
Filter denied courses before dependent content, progress and gradebook reads,
and before search limits. Keep legitimate current-context courses visible.

The repair belongs to Learning.Workspaces queries, Courses' existing own-progress
read and the learner branch of Learning.Assessments' existing task projection. No permission/authentication
policy, controller authorization attribute, endpoint/DTO, platform module,
SDK/IDE, schema/migration, dependency, root/dev configuration or academic
score/release policy is changed. Staff task semantics remain unchanged and are
not new cross-tenant staff-task qualification.

## Source and first diagnostic

Source is commit `b4167db057d288047a07e6b2ab773ff9a710151a` plus the captured
worktree for each attempt. Preserve original source hashes; never relabel a
failed or historical report with a later commit or oracle.

The qualified owning-domain repair is committed in `2ecf11d9b2`; its strict
full-driver/evidence extension is `cb3d9d0b28`. These commits preserve the
captured source identity above rather than rewriting report provenance.

The first temporary `/tmp` diagnostic prepares the same protected web lab,
then incorrectly expects `role` to be a scalar. The real JWT has the valid
`Member`/`User` array. It fails before any projection comparison; this is a
diagnostic assumption failure, not a platform authentication failure. Owned
web reset and verified inactive/archived tenant cleanup both succeed.

- Private log: `/tmp/coding-tenant-aggregate-run-1379061-78dfa6bd.log`, exit 1,
  signal null; API project builds in 9m04.66s, zero warnings/errors.
- Diagnostic report: `/tmp/coding-tenant-aggregate-1379072/report.json`, SHA-256
  `2c7531fe25845dfbc3ea9ce12c3cad6f496ce2d4b2730774443d44cf85f1d609`.
- Zero completed projection rows, browser errors and cleanup errors. Do not
  count that report as a passing application or access proof.

## Confirmed API-versus-SSR cause

The corrected read-only diagnostic accepts the actual role list while still
requiring Member and rejecting administrative/Owner roles. It explicitly
selects each tenant, checks the same authenticated learner and its actual
tenant/JWT/browser session, and verifies the recorded independent membership.

`/tmp/coding-tenant-aggregate-run-1399429-157df080.log` completes with exit 0,
signal null. Its API project build takes 9.11s, zero warnings/errors. Report:
`/tmp/coding-tenant-aggregate-1399440/report.json`, SHA-256
`c4dd8ea617a4bfcb4a89e100a418ccdb9e58949fab75c94f127a3345e98d701a`.
Diagnostic completion is not product acceptance: its purpose is to record
the discrepancy below, not approve it.

| Read or navigation | Original tenant | Actual other tenant, same learner |
| --- | --- | --- |
| Dashboard API, explicit tenant header | HTTP 200; owned course and grade summary | HTTP 200; same original course and grade summary |
| Course workspace API, explicit tenant header | HTTP 200; owned course/content | HTTP 200; same original course/content |
| Search API, explicit tenant header | HTTP 200; owned matches | HTTP 200; original matches |
| Tasks API, explicit tenant header | HTTP 200; two owned tasks | HTTP 200; same two original tasks |
| Existing course capabilities API | HTTP 200; Learn allowed | HTTP 404; course inaccessible |
| Same five reads without explicit tenant header | Same respective results | Same respective results |
| Verified browser `/learn` and natural Continue learning | Original course and two course links | Same original course and two links; navigation opens original content without an enrollment/unavailable gate |

The inspected natural destination is the persisted Portuguese content route;
this diagnostic does not qualify both locales. A known course ID in a
not-found problem's request path is not evidence of academic data disclosure.
The corrected capability URL includes `/access/capabilities`; the initial
unused invalid diagnostic URL is not an authorization control.

The causal discrepancy is already present in direct API reads with the correct
tenant header, while the canonical course decision denies access in that same
context. It is not merely missing SSR header forwarding or a stale browser
card. Reusing the existing policy in these projection owners addresses the
observed cause without changing login or creating another policy. The owned
web reset, verified archive state and browser cleanup succeed, with zero
browser/cleanup errors. No released-score, another-user or reference-solution
exposure is inferred from this answer-free preparation.

Source trace of the inspected natural content route finds a second read owner:
`getCourseAccessData` calls Courses' `GetMyProgress`, not the Workspaces
aggregate. Its missing Learn check is independently reproduced by controller
tests; the first diagnostic did not directly probe this progress endpoint, so
do not invent an earlier captured HTTP status for it. The repair adds the
existing decision before its service read, keeping 401/404 and public published
course metadata unchanged. The full application proof must also open that known
content URL in a fresh foreign context, not merely assert a missing home link.

## Contract-first repair and independent controls

- The new strict aggregate/home observation counterfactual fails against the
  preceding oracle with `Missing expected exception`: one test, exit 1, no
  skip/cancellation. The candidate's full original-oracle mapping independently
  fails until its allowlisted projection is extended. These are assertion REDs,
  not dependency/bootstrap failures.
- Five Workspaces controls fail before the production repair: foreign/missing
  tenant, non-member, inactive access, and mixed allowed/denied courses before
  search limits. They use the real `CourseAccessEvaluator` through DI, not a
  copy of its tenant policy. Private log:
  `/tmp/coding-tenant-aggregate-red-workspaces-1404663-a5e515bb.log`.
- Four learner task controls fail before repair under the same denied
  contexts. Private log:
  `/tmp/coding-tenant-aggregate-red-tasks-1405418-e9ea4322.log`.
- The progress controller's four new controls initially produce three assertion
  failures and one pass, without skips/compiler errors. Denied access still
  reads progress, allowed access never consults its policy, and an access-port
  failure is ignored; the existing anonymous guard passes. Log:
  `/tmp/coding-tenant-aggregate-red-courses-1437298-683b8bbb.log`.
- Both RED commands build strictly and fail only their selected assertions;
  no selected skip, compiler error or relaxed build rule.
- The owning queries now require the existing capability port. Denied lists
  stop before dependent projection, denied workspace retains its existing
  not-found contract, and search filters access before applying `Take`.
  Task filtering affects only enrolled learner do/review sources. Positive DTO
  tests explicitly supply their unit fixture's allowed access; the new security
  controls continue to use the real evaluator.
- A separate counterfactual rejects omitted known-content-page gating. The
  first current learner type check also rejects TS7022 for a new response
  variable. Explicit `Response` annotation fixes it without `any`, suppression
  or relaxed types. Preserve the failed check:
  `/tmp/coding-tenant-aggregate-learner-types-1428222-0ad69b66.log`.

## Current local gates

Both complete affected domain suites pass with `--no-restore --nologo -m:1
-nr:false -p:UseSharedCompilation=false -p:TreatWarningsAsErrors=true`, four
configured .NET processors and no MSBuild node reuse. There are no selected
failures/skips or build warnings/errors.

| Gate | Actual result | Private log |
| --- | --- | --- |
| Workspaces full unit project | 27 pass | `/tmp/coding-tenant-aggregate-workspaces-1448368-19d354b8.log` |
| Assessments full unit project | 467 pass | `/tmp/coding-tenant-aggregate-assessments-1448965-7293c15e.log` |
| Courses full unit project, including the four progress controls | 1,243 pass | `/tmp/coding-tenant-aggregate-courses-1439682-8864ff62.log` |

The global-course positive control subsequently brings Workspaces to 27 passing
tests (`/tmp/coding-tenant-aggregate-workspaces-1427655-9c555a37.log`). The first
full-solution strict build passes with zero warnings/errors in 10m44.67s
(`/tmp/coding-tenant-aggregate-solution-1410540-027d47ea.log`); the final
own-progress guard is included in a second full-solution strict pass, 23.73s,
zero warnings/errors (`/tmp/coding-tenant-aggregate-solution-1441428-f25b6791.log`).

The earlier Workspaces/Assessments passes (26/467 tests) remain in
`/tmp/coding-tenant-aggregate-workspaces-1407985-79c9f941.log` and
`/tmp/coding-tenant-aggregate-assessments-1409552-5adf431e.log`; do not relabel
them as execution of the subsequently added global-course control.

All seven final sequential web gates exit 0/signal null, supervisor `1443662`:

| Gate | Actual result | Private log |
| --- | --- | --- |
| Twelve Node/Chrome control files | 91 pass, no failure/skip/cancellation/todo | `/tmp/coding-tenant-aggregate-controls-1443662-62f76c23.log` |
| Strict learner proof types | pass | `/tmp/coding-tenant-aggregate-learner-types-1443662-1e8f8e30.log` |
| Strict validation proof types | pass | `/tmp/coding-tenant-aggregate-validation-types-1443662-492cab4e.log` |
| Full-web strict types | pass | `/tmp/coding-tenant-aggregate-web-types-1443662-4327ee4f.log` |
| Six changed scripts/tests, no inline config, zero warnings, empty suppressions file | pass | `/tmp/coding-tenant-aggregate-lint-1443662-36f54463.log` |
| Affected learner/reviewer/lab/routes and task query web tests | 358 pass / 35 files | `/tmp/coding-tenant-aggregate-web-1443662-c02302ad.log` |
| `pnpm grading:validation:contracts` | web 54/10, Node MFA/lab 39, Grading 16/8, QuizAdapter 12/2, C# Quiz 10; no required failure/skip | `/tmp/coding-tenant-aggregate-neighbors-1443662-53e28652.log` |

The preceding `1431058` seven-gate pass belongs to the earlier four-read
checkpoint; the final gates above include the progress/content extension.
The full-web check uses an 8192-MiB heap ceiling, other Node supervisors 4096
MiB, not reservations. No dev/global resource settings change. One heavy
process runs at a time. The preceding pure three-file oracle check also passes
44 actual assertions with `--test-isolation=none`; it is not another browser
or architecture qualification.

The four focused security/architecture selections run sequentially with normal
warning-clean builds, four configured processors, one MSBuild worker, no node
reuse/shared compilation and the same `--no-restore`/warnings-as-errors policy.
All 480 selected tests pass, without failure/skip/warning; these are not four
complete project suites or remote CI results.

| Selection | Actual passed | Private log |
| --- | --- | --- |
| Authorization security, tenant command/query isolation and resource filter | 157 | `/tmp/coding-ui-denial-security-GameGuild.Identity.Authorization.UnitTests-1450675-d7cb39ab.log` |
| Authentication security and permission command/lifecycle/read contracts | 222 | `/tmp/coding-ui-denial-security-GameGuild.Identity.Authentication.UnitTests-1450675-fc8973fe.log` |
| API controller/analyzer/module direction, permission audit/provider and keyring security | 54 | `/tmp/coding-ui-denial-security-GameGuild.API.UnitTests-1450675-f94aae7f.log` |
| Tenants administration guard, user membership controller, create/archive and role permission provider | 47 | `/tmp/coding-other-tenant-security-GameGuild.Identity.Tenants.UnitTests-1450675-a1a3aab2.log` |

Filters remain the exact recorded [other-tenant security selections](./other-tenant-evidence.md#practice-and-final-regressions).
The complete current application qualification and source audits follow.

## Complete official application proof

`host-official-BRCvNF` / `candidate-mqbeen` exits 0, signal null.
Private log: `/tmp/coding-ui-denial-official-1455677-dcbd2d6d.log`.
Raw report SHA-256:
`040cfa0e2de27eba28f50f7f8e8a5ead7d6791fa8aa8be55ed901a46783d4fb5`.
The API project builds in 10.49s, zero warnings/errors.

All 21 original cases and four ordinary/four technical complete flows pass,
including original submission/worker/timeout/cancellation recovery, withholding,
frozen review, release and fresh learner feedback. Four wide/four narrow
reviewer contexts, feedback/themes, 28 preceding API and 36 UI denials,
16 inactive API and 20 inactive UI denials with original-identity recovery,
and fourteen real other-tenant API-403 denials remain required and pass.

Each family's originally authorized learner has actual original-runtime and
foreign own-membership HTTP 200 and matching real Member/JWT/browser identity.
Its foreign dashboard/search/task reads return scoped HTTP-200 collections;
workspace and own-progress return HTTP 404 without academic DTO fields. These
are ten recorded read observations, not ten distinct endpoint shapes. Owner,
learner runtime and queue snapshots remain unchanged after each read and the
foreign home/content views.

Both inspected foreign homes show the actual empty learner state, no original
course link/title and no original course identity in observed successful
HTML/RSC responses. Each known content URL opens in a separate verified Member
context and displays the enrollment gate without the academic outline. The
four `*-other-tenant-*` captures are inspected independently of assertions and
compared with the diagnostic's formerly exposed home/content. Public published
course title and existing Join/Enroll wording remain visible in that gate;
the enrollment command and a new tenant-switch recovery experience are not
qualified. This is not broad human UX approval.

The Auditor matches all 65 source/built hashes, 124 unique nonempty PNGs, the
exact private candidate and verified owned cleanup. Reset verifies archived/
inactive tenant state and removes the owned manifest/lock. The candidate has
`sourceOraclePassed: true` and `canonicalStatusUpdated: false`. Browser errors,
observed private markers, surviving runtime workers and cleanup errors are
zero within this oracle's scope. Three server request-error entries do not
waive `CS-HOST-REQUEST-ERROR-PRIVACY`; they are not three individually verified
new leaks or a logging safety fix.

## Complete practice and final audits

`host-solving-iT58Bo` / `candidate-Er1HIz` exits 0, signal null.
Private log: `/tmp/coding-ui-denial-practice-1488430-c33c6ff3.log`.
Raw report SHA-256:
`5a6d4459b594aa4c129da9c55dc17b4525f9e0331035ac4184892cf7f7af9193`.
The API project builds in 9.55s, zero warnings/errors.

All eight original practice cases, four navigation and twelve actual
theme/state observations pass. Academic and authoring mutations, browser
errors, private markers, surviving runtime workers and cleanup errors are
zero. Its exact private candidate, 31 matching source/built hashes and forty
unique nonempty PNGs pass independent audit. Zero request-error entries do
not repair the separate shared logging blocker.

After practice, the whole official oracle and its exact candidate still pass
audit with all 65 matching hashes. Together these are 96 scoped comparisons,
not 96 unique files. Report identity remains `b4167db057` plus each captured
worktree, not a later commit or remote CI qualification. Owned test processes
finish; no retained human scenario or unrelated resource is reset.

Final Auditor checks: `git diff --check` passes; protected platform/authentication,
SDK/IDE, product surface/executor/adapter packages, dependencies, root/dev config
and canonical catalog/status have no diff. Added proof lines contain no loose
`any` casts, type/lint suppression or hidden test-only/skip. Fifteen selected
documents have 222 existing local file-link targets and no missing destination;
anchors are not requalified by that file-target check. The first sandboxed
link check stopped at `spawnSync git EPERM`; the permitted read-only rerun
completes without changing its assertions. All four 3000/8080 IPv4/IPv6 port
probes pass after teardown, without killing processes; shared Docker
infrastructure is deliberately not stopped.

## Required application oracle

Keep every preceding 21 official case/eight flow and eight practice case.
Each family's real foreign-tenant Member must additionally observe scoped
dashboard/search/task collections, inaccessible workspace/progress and an
inspected empty learner home without the original course identity in successful
HTML/RSC responses. The access tenant's own allowed name shares the fixture
marker, so the observer targets the original course ID, not that generic prefix.
A separate fresh context must gate the known course-content URL without an
academic content outline; public published-course enrollment metadata is not
private progress. Compare authorized
owner/learner runtime and queue snapshots after every read and home visit.
Require complete unique observations and actual statuses; no fabricated
headers, missing bodies, hidden card or 401/500 fallback qualifies.

The existing fourteen protected operations still require actual HTTP 403;
collection HTTP 200 and workspace/progress HTTP 404 never substitute for those denials.
The same web lab owns preparation/reset and verified tenant archival. Add
projection-owner/compiled-module provenance and discard all raw IDs, tokens,
response bodies and arbitrary metadata from the sanitized candidate.

Whole tenant UI/access, local reviewer console execution, group/concurrent
context, failed editor/public boot, C3, shared logging privacy, part-04 academic
operations, human/CI and final 03/04 approval remain separate.
