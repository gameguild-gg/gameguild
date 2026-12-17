# Other-tenant API evidence

Date: 2026-12-07. Scope: CS-ADR-092, 03-B3 paired with E2E-04.
Current bounded official/practice oracles and final local regressions: passing.
Whole tenant-UI/03/04 acceptance remains open. No canonical status promotion.

## Boundary

Use the existing protected `basic-coding` web lab. It records a marked,
non-default access tenant and learner A's Member membership, with the existing
instructor as its preparation-only Owner. Academic work remains in the original
tenant as ordinary Members. No platform policy, authentication, schema,
dependency, root/dev script, SDK/IDE or compiler source change is involved.

The sensitive contrast is the same originally authorized learner and known
submission: actual original-tenant runtime HTTP 200, actual other-tenant
own-membership HTTP 200, matching login/JWT/browser tenant and seven actual
API-403 denials per family. Original owner/learner/queue snapshots stay unchanged.
Merely denying an outsider with no original grant cannot prove this contrast.
Other-tenant protected UI and remaining catalog operations are separate.

Reset verifies marker, non-default tenant and original active Owner membership
before mutations. It uses the normal archive API and verifies archived/inactive
state. Archive records and accounts remain; physical deletion is not claimed.
Lost create/membership receipts recover exact identities, not replacement roles.
Missing ownership or failed cleanup retains the manifest and diagnostic.

## Source identity

Both attempts use commit `10b2ddbb1ab8a52cd7cb8091fb2525a38ae9ded6` plus their
different captured worktrees. Do not relabel them with subsequent commits or
apply the current oracle to promote an earlier incomplete report.

Before editing the current manifest contract, both `basic-coding/manifest.json`
and `operation.lock` were absent. An escalated, read-only probe confirmed idle
3000/8080 IPv4/IPv6 ports. No retained human scenario was migrated/deleted.

## Independent controls

- Initial fixture gate: 26 tests, 21 pass and five expected failures, exit 1.
  Contracts pass; missing real access-tenant sign-in, preparation, archive,
  lost-create recovery and foreign/default ownership checks expose the gaps.
- Core-oracle RED: `--test-isolation=none --test-name-pattern='other-tenant identity'`
  on `coding-cycle-core-contracts.test.mjs`, one failed assertion, no skips,
  `Missing expected exception`. The preceding oracle accepted missing evidence.
- Strict current observations/candidate counterfactuals reject missing/duplicate
  families, false identity/snapshot flags, invalid HTTP status, partial API rows
  and unverified archive cleanup. Unknown user/tenant/token/body metadata is
  discarded. The whole 21-case/eight-flow oracle remains mandatory.
- The initial isolated lab fixture used the wrong synthetic cookie name and
  failed before ownership assertions. This is a fixture bootstrap error, not
  an authentication product regression or a valid contract RED. Using the
  existing `gameguild.session-token` contract passes the one actual-Chrome
  control for retained-human versus failed-owned preparation/reset. It does
  not qualify real platform authentication.
- The first strict type run rejects an implicit array type in that new control.
  An explicit `string[]` fixes the owner; no compiler/linter rule is relaxed.

The temporary supervisors are local `/tmp` diagnostics, not a new supported
scenario CLI. Runtime fixture lifecycle remains exclusively in the web lab.

## First actual attempt

`host-official-EN5t1k` / `candidate-vVxVZO` exits 1, signal null.
Raw report SHA-256:
`f5063c2c2d1c8fc175f1ab2c8041e9e081276d0f960ad1e5e6429221986fb25d`.
Private log: `/tmp/coding-ui-denial-official-1152698-4a203c01.log`.

The API project builds in 8m44.80s, zero warnings/errors. Preparation then
receives actual HTTP 403 when its tenant Owner tries to read another user's
memberships. No exercise case or capture completes. The cancellation-oracle
message is a consequence of an incomplete report, not a cancellation defect.
Its candidate reports no passing case and `sourceOraclePassed: false`.

The Auditor matched all 56 source/built hashes against the then-current source
before the next repair. The raw report is mode 0600. Those earlier hashes are
not current-source qualification. The fixture remained after failed preparation;
zero reported cleanup errors must not be mistaken for successful owned teardown.

The separate existing web reset succeeds with exit 0/signal null:
`/tmp/coding-ui-denial-reset-1172591-13cab607.log`. It validates remote ownership,
archives the marked tenant and removes only the recorded course resources and
manifest, without clearing a database or changing platform permissions.

## Minimal owned repair

- Discover the membership through the learner's own original-tenant session,
  rather than relying on an operator read the current API denies.
  Only the membership command uses the preparation-only tenant Owner. Keep the
  platform's self-read policy unchanged.
- Use learner A, who actually has original course/runtime access, as Member of
  the second tenant. Assert original HTTP 200 and independent-tenant HTTP 403
  on that same known submission, not only unrelated-outsider denial.
- Browser credentials explicitly select the supported actual tenant. Assert
  returned actor/session and token tenant; never infer them from a header alone.
- Mark owned preparation only after rejecting a retained human scenario. An
  early preparation failure then attempts the same web reset, with verified
  archive state when its identity was recorded. An existing human fixture stays
  outside automatic teardown. No second seeder or lifecycle is introduced.

## Current terminal gates

All seven sequential gates below exit 0/signal null, under supervisor PID
`1183819`, with private mode-0600 logs. One heavy process runs at a time.

| Gate | Actual result | Private log |
| --- | --- | --- |
| Twelve existing Node/Chrome control files | 89 pass, zero fail/skip/cancel/todo | `/tmp/coding-other-tenant-controls-1183819-1131024a.log` |
| Strict learner proof types | pass | `/tmp/coding-other-tenant-learner-types-1183819-0fa24031.log` |
| Strict validation proof types | pass | `/tmp/coding-other-tenant-validation-types-1183819-99406a82.log` |
| Full-web `tsc --noEmit --pretty false` | pass | `/tmp/coding-other-tenant-web-types-1183819-39126e05.log` |
| All 18 changed code/test paths, no inline configuration, zero warnings, empty suppressions file | pass | `/tmp/coding-other-tenant-lint-1183819-f50ac4e8.log` |
| Lab, affected reviewer/learner/route web tests | 172 pass / 23 files | `/tmp/coding-other-tenant-web-1183819-12a1f366.log` |
| `pnpm grading:validation:contracts` | web 54/10, Node MFA/lab 39, Grading 16/8, QuizAdapter 12/2, C# Quiz 10; no required failure/skip | `/tmp/coding-other-tenant-neighbors-1183819-6c99d145.log` |

Types use an 8192-MiB ceiling only for the full-web check; other local Node
supervisors use 4096 MiB. These are ceilings, not memory reservations. .NET uses
one MSBuild worker, four configured processors, no shared compilation/node reuse
and warnings as errors. No global resource/dev settings change.

## Current official result

`host-official-MfuGef` / `candidate-ejXORm` exits 0, signal null, at the current
captured worktree. Private log:
`/tmp/coding-ui-denial-official-1188541-3a24fd61.log`.
Raw report SHA-256:
`17ea691bc6d11ab2edc38095f9a1a0526ede1bd25f12ed36156f13fd59638ebb`.

All 21 original cases and four ordinary/four technical complete flows pass,
retaining four wide/four narrow selection observations, B2 feedback/themes,
28 prior API denials, 36 prior UI denials and 16 inactive API/20 inactive UI
denials with original-identity recovery. Both same-learner tenant contrasts
observe original-runtime and foreign own-membership HTTP 200, matching real
Member/JWT/browser identity, seven actual HTTP-403 denials and unchanged
authorized snapshots/queue. Full staff review/release and fresh learner
feedback follow. Owned reset verifies archived/inactive tenant state and
removes its manifest/lock. Browser errors, observed private markers, surviving
runtime workers and cleanup errors are zero within this oracle's scope.

The independent initial audit matches all 56 source/built hashes, 122 unique
nonempty PNG filenames, the exact private sanitized candidate and removed
manifest/lock. The candidate has `canonicalStatusUpdated: false`. Four server
request-error log entries retain the separate shared logging privacy blocker;
they are not four newly verified credential leaks or a safety pass.

The API project builds in 8.38 seconds with zero warnings/errors. This is not
a new full-solution, native or production-web build.

## Practice and final regressions

The unchanged supervised practice entry completes `host-solving-wR57pE` /
`candidate-fjvyJK`, exit 0/signal null. Private log:
`/tmp/coding-ui-denial-practice-1220463-582c4f4f.log`.
Raw SHA-256:
`c15dd0ef9bede5b29df55092ae88514d1d317ff6fd8dc51c9567c2eeb1dffd50`.

All eight original cases, four navigation observations and twelve actual
theme/state contrasts pass. Its 31 source/built hashes, forty unique nonempty
captures, exact private candidate and owned cleanup pass independent audit.
Browser errors, private markers, surviving workers, cleanup errors and academic/
authoring mutations are zero. Zero request-error entries do not repair the
separate shared log privacy blocker. Its API project builds in 9.06 seconds,
zero warnings/errors. This is not new native or whole-Quiz browser acceptance.

The four focused .NET selections run sequentially with normal warning-clean
builds, `--no-restore --nologo -m:1 -p:UseSharedCompilation=false
-p:TreatWarningsAsErrors=true`, four configured .NET processors and no MSBuild
node reuse. Every selected test passes; failure/skip/warning counts are zero.
These are 480 selected tests, not four complete project suites.

| Selection | Actual passed | Private log |
| --- | --- | --- |
| Authorization security, tenant command/query isolation and resource filter | 157 | `/tmp/coding-ui-denial-security-GameGuild.Identity.Authorization.UnitTests-1226707-9dc90a00.log` |
| Authentication security and permission command/lifecycle/read contracts | 222 | `/tmp/coding-ui-denial-security-GameGuild.Identity.Authentication.UnitTests-1226707-2f6beef6.log` |
| API controller/analyzer/module direction, permission audit/provider and keyring architecture/security | 54 | `/tmp/coding-ui-denial-security-GameGuild.API.UnitTests-1226707-bb433a7d.log` |
| Tenants administration guard, user-membership controller, create/archive handlers and role-permission provider | 47 | `/tmp/coding-other-tenant-security-GameGuild.Identity.Tenants.UnitTests-1226707-0c8fc8a4.log` |

Exact filters, paired with the same `dotnet test` options:

```text
Authorization: FullyQualifiedName~Security|FullyQualifiedName~TenantPermissionCommandIsolationTests|FullyQualifiedName~TenantPermissionQueryIsolationTests|FullyQualifiedName~ResourcePermissionAuthorizationFilterTests
Authentication: FullyQualifiedName~Security|FullyQualifiedName~PermissionCommandSecurityTests|FullyQualifiedName~PermissionLifecycleContractTests|FullyQualifiedName~PermissionReadContractTests
API: FullyQualifiedName~ControllerAuthorizationArchitectureTests|FullyQualifiedName~ModuleDependencyDirectionTests|FullyQualifiedName~GameGuildArchitectureAnalyzerTests|FullyQualifiedName~AuditingAuthorizationPermissionServiceTests|FullyQualifiedName~TenantMembershipRolePermissionProviderTests|FullyQualifiedName~DataProtectionKeyringSecurityTests
Tenants: FullyQualifiedName~TenantAdministrationGuardTests|FullyQualifiedName~UserMembershipsControllerTests|FullyQualifiedName~CreateTenantCommandHandlerTests|FullyQualifiedName~ArchiveTenantCommandHandlerTests|FullyQualifiedName~TenantMembershipRolePermissionProviderTests
```

After all web/contract/security gates, both complete oracles and exact candidate
projections still pass audit with 56/31 matching hashes: 87 scoped comparisons,
not 87 unique files. All 122/40 captures remain nonempty PNGs; the owned lab
manifest and lock are absent, and candidates/raw logs remain private. Protected
API/platform, SDK/IDE, product packages, dependencies, root/dev/config/auth/
instrumentation and canonical catalog/status sources have no diff.

Documentation gate: sixteen selected Markdown files, 213 local file-link targets,
zero missing destinations; anchors are not requalified by that file-target check.
No report is rewritten to imply a new source commit or remote CI execution.

## Observed learner aggregate scope discrepancy

Both actual `*-other-tenant-positive-control.png` captures are 1440x1000 and
show the same learner's original course, two task indicators and 0% progress
while the verified browser session belongs to the second tenant. Their equal
79070-byte images are expected for the same unchanged homepage; distinct files
do not prove different UI content. The session/actual API controls, not the
images alone, establish the tenant contrast. The existing narrow reviewer
selection capture was also inspected; no broader human UX approval is inferred.

Read-only source inspection finds user-based dashboard selection in
`GameGuild.Learning.Workspaces/Queries/GetLearnerDashboardQuery.cs` and a
learner client without an explicit tenant port in `src/lib/learner/courses.ts`.
This is an investigation lead, not proof of the exact SSR request-tenant
propagation or a single causal owner. Do not infer another user's work, private
solutions or released-score leakage from these pre-release home captures.

Track `CS-HOST-TENANT-LEARNER-AGGREGATE` in the shared finding register. Before
whole tenant-UI approval, compare direct same-token/tenant dashboard and
course-workspace reads against the SSR hop, then follow Continue learning.
Verify the intended tenant projection or an explicitly authorized account-global
overview/context transition. This is not a phase-06 cosmetic waiver and was
not hidden to make the bounded API proof pass. No ambiguous owner/policy is
silently changed during this slice. A user-only query is not authorization to
relax existing tenant-scoped academic permissions.

## Remaining acceptance

Other-tenant UI/edit/result coverage, actual local reviewer console/tests,
group/concurrent context, real editor/public boot failures and part-04 academic
operations remain open. C3 and `CS-HOST-REQUEST-ERROR-PRIVACY` are not waived.
No new production-web/full-solution/native build, remote CI or human acceptance
is inferred from these local controls.
