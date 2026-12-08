# Distinct staff reviewer fixture evidence

Date: 2026-12-08. Scope: 03-B3 / CS-ADR-100, preparation and cleanup only.
Source: `d17ed36819` plus the captured implementation worktree.
Implementation is subsequently committed as `308c2557ac`; original report
commit/hash fields are preserved, not rewritten to that later identity.
Actual staff review/release, group submissions and whole 03/04 acceptance are
not established by this fixture slice. Canonical capability status is unchanged.

## Invariants and implementation

The existing protected web lab still owns `basic-coding`, both selected addition
families, the instructor, four learners and the outsider. A seventh independent
ordinary Member, `staffReviewer`, has no enrollment or course ownership and may
receive only `Program.{recordedCourseId}.Review`. Edit, Publish, Learn, wildcard
and global-default grants are prohibited. Nil resource IDs are rejected.

Dependency direction is the local protected web lab -> Code lifecycle/owned
grant intent -> current server-side SystemAdmin session -> existing guarded
Authorization endpoints. The existing command handlers retain authenticated
actor derivation, tenant security-version invalidation and permission auditing.
The required command DTO actor field comes from the current server session,
never from scenario input. No platform/authentication module, database schema,
SDK/IDE, runtime, dependency or dev command is modified.

Persist intent before grant, verify live Member capabilities and recover a lost
receipt without issuing a duplicate. Reject unrecorded preexisting grants and
extra staff capabilities. Reset first validates remote resource ownership,
revokes only the recorded Review permission and verifies live denial before
deleting owned course resources. Mutation/verification failures retain the
manifest and diagnostic; an authorization permission row is not deleted.
Older fixture records are rejected without migration or ownership deletion.

## Independent controls before implementation

- Pure strict manifest/port proof passes; 13 manifest/storage controls pass.
  The initial private `/tmp` type probe incorrectly included implementation
  files without Node/Next ambient resolution and exits 2. Its corrected pure
  contract scope passes; the final complete scenario proof is separate.
- Six lifecycle assertions fail against the unimplemented grant preparation/
  cleanup, while 16 preceding lifecycle controls pass. They cover missing grant,
  lost receipt, extra/unrecorded privilege, rejected mutation, ineffective revoke
  and lost revoke receipt. These are expected assertion failures, not bootstrap
  errors. Implement only that lifecycle and its server-side transport.
- A separate provenance counterexample fails when the candidate mapper accepts
  omitted staff/Authorization owners. Require all six named new source/built
  hashes without changing the original official case/flow oracle.
- Adversarial nil-ID and invalid-JSON receipt controls subsequently fail, then
  pass after rejecting nil scopes and replacing only parse-error diagnostics
  with a static invalid-receipt failure. HTTP permission/quota/server failures
  still surface their status; no fallback grant or hidden success is added.

## Actual host attempts

The bounded private Playwright diagnostic uses the same protected web lifecycle;
it is not a supported operational CLI or a replacement official case runner.
It performs no learner submission, review or release. Instructor-owned worker
test runs remain the existing preparation preflight, not academic grades.
The browser operates the SystemAdmin lab only; owner/staff capability and
authorization probes authenticate separate actual Member API identities.
This is not evidence of a staff browser session or a completed academic review.

### First attempt: wrong diagnostic expectation, preserved

`/tmp/coding-staff-fixture-host-qdnhbK/report.json`, log
`/tmp/coding-staff-fixture-2622064-593483c8.log`, exits 1. Preparation, the
distinct Member capability row and owned reset execute; no browser/cleanup
errors occur. The diagnostic then wrongly expects HTTP 200 on
`coding-assignment/full` and receives HTTP 403. That endpoint explicitly
requires Edit and serves live authoring content. The grader instead consumes
the immutable submission runtime. Preserve this denial and correct the
diagnostic, not the Courses controller or reviewer permissions. The incomplete
family row is not converted into passing evidence.

### Second attempt: operating-system runtime update, preserved

`/tmp/coding-staff-fixture-host-1cUB7i/report.json`, log
`/tmp/coding-staff-fixture-2639556-d35121f3.log`, exits 1 with zero completed
diagnostic rows. Preparation's existing access-tenant creation returns HTTP 500:
`System.Net.Mail` cannot load inside `EmailAddress.IsValidEmail`. Owned web reset
still completes with no browser/cleanup errors. No staff preparation is claimed.

The read-only `/var/log/dpkg.log` records the runtime/hostfxr upgrade from
10.0.15 to 10.0.16 at 20:09:52-53 local time and SDK 10.0.404 to 10.0.405 at
20:09:54-58, while that API process is already running. Configuration completes
by 20:11:19; the tenant request fails at 20:12:13. The replacement runtime
contains `System.Net.Mail.dll`; the removed old runtime directory is absent.
This is consistent with an old process resolving a not-yet-loaded framework
assembly after its runtime was replaced, not a new grading/tenant code change.
This task performs no package-manager update or platform repair.

Both preceding API-project builds are warning-clean: 9m05.44s and 11.07s,
zero warnings/errors. They are not new SDK-10.0.405 build qualification. A
read-only SDK help probe also fails because first-use wants an unwritable home
sentinel; it is not an application or acceptance gate. A metadata approval
timeout is retried once, without a security-policy bypass or environment write.

### Third attempt: restart the exact qualified build

`/tmp/coding-staff-fixture-host-kjH24g/report.json`, log
`/tmp/coding-staff-fixture-2659949-efa1b425.log`, exits 0/no signal with four
complete diagnostic rows, zero browser/cleanup errors and successful owned
web reset. The current source commit remains
`d17ed368199a119fc432d87d58641eb3a172cdad` plus its captured worktree, not a
later commit relabeling. Ten hashes identify six current lifecycle/grant files
and four built modules. The restart first matches all four recorded
API/Authorization/Courses/Assessments DLL hashes from the second report. The
framework-dependent runtime configuration requests net10.0/10.0.0, not a removed
patch path. Restart only the owned `dev:fast` process using its existing
no-build setting, Turbopack and matching worker configuration. This avoids an
unnecessary rebuild and claims no new compiler qualification. Preserve both
failed reports; no deadline, case oracle or product authorization is relaxed.

Observed: real Member identity, independent of the course owner, with Review
but no ownership/enrollment/Learn/Edit/Publish; HTTP 200 grading-queue reads
agree with the owner in both families; authoring full-definition/edit/publish
requests return HTTP 403 and preserve the owner's draft and queue; the protected
web **Verify** succeeds; the lab revokes/verifies the exact grant before deleting
owned resources. Empty queues do not qualify frozen-work review or a staff
academic write. No learner submission, staff review or release is performed.

## Gates and remaining work

Current local regressions: 66 shared web-lab tests, 40 original official/
navigation controls, 28 catalog/evidence controls, 19 executor consumer
boundaries, 39 existing MFA/Quiz lifecycle controls, 16 grading tests and
12 QuizAdapter tests pass. The complete scenario type proof first exceeds a
4-GB Node heap and exits 134; its isolated 8-GB repetition passes. This is a
local checker limit, not an application-memory or OS-OOM qualification.
Final strict scenario and catalog proof projects pass with an 8-GB Node ceiling;
the unchanged learner-proof project passes with 4 GB. These ceilings do not
reserve RAM, force swap or change project settings. Scoped lint on all 13
changed source/test files passes with `--max-warnings=0`; `git diff --check`
passes. No type/lint suppression, test skip or modified runtime limit is added.

`node /tmp/coding-staff-fixture-audit.mjs` exits 0: exactly 13 source/test files
and eight documents; 137 existing local file links; ten current source/built
hash matches; two retained failed diagnostics and two unchanged original full
report hashes; zero canonical, backend-source or SDK/IDE changes; private file/
directory modes; four own harness/build PIDs absent; owned scenario manifest
absent and bind/close probes pass on ports 3000/8080 for IPv4/IPv6. Link anchors
and all native worker descendants are not independently requalified by this
bounded audit. Its initial temporary-script syntax error is corrected before
the audit executes, without changing any measured assertion or product source.
After the implementation commit and final cross-links,
`node /tmp/coding-staff-postcommit-audit.mjs` also exits 0: exactly 13 committed
source/test files, only eight documentation changes, 139 existing local file
links and ten exact committed-source/built hash matches. Original diagnostic
metadata remains unchanged; neither audit promotes the whole phases.

Retain all 21 official cases/eight flows, eight practice cases and every
prior B2/B3 observation. This slice does not rerun or relabel those full host
reports, waive failed C3/readiness/editor/boot work or promote the broad access
catalog case. Next extend actual distinct-staff frozen review, conflict,
review/release/revoke behavior and real groups through the same lab; do not
use SystemAdmin for academic operations or treat authoring denial as a bug.
