# Other-tenant protected UI and released-result evidence

Date: 2026-12-08. Owner: 03-B3 / E2E-03/04, CS-ADR-094.
Status: bounded domain repair, complete official/practice qualification and final audits pass.
Source: `51e4e6ade35bd37e04d31c09ddb841ecc6b81cc1` plus the recorded worktree.

## Scope and invariants

Extend the same protected web lab and actual Member used by
[the original tenant proof](./other-tenant-evidence.md) and
[the learner projection repair](./learner-aggregate-tenant-evidence.md).
There is no new scenario lifecycle, auth/tenant policy, platform/SDK/IDE,
schema/migration, dependency or dev-script change in this slice. The test
driver/evidence contracts and the confirmed Courses controller owner below
are the behavioral owners changed.

Both function and standard-io retain all original 21 official/eight practice
cases. Before review, and after the correct attempt is really reviewed and
released, require original-tenant runtime HTTP 200 for that same learner;
the second contrast requires its actual released result. A real second-tenant
login/JWT, active own-membership HTTP 200 and independently verified browser
session precede denials. Renew normal sessions at observation boundaries;
do not increase the platform session cap or treat HTTP 401 as authorization.

Each family/moment requires eight protected API-403 denials: learner definition
plus the seven retained private-definition/runtime/start/submit/queue/review/
release operations. Requests use actual enrollment, response, round and current
version. Owner/learner runtime and queue snapshots must remain unchanged.
Ten fresh browser contexts cover activity and four staff routes in both
locales. Require explicit enrollment/forbidden UI, actual document/RSC inspection,
no private controls or runtime startup; after release also inspect for the exact
official feedback marker. Public published enrollment metadata may remain.

The full current oracle rejects omitted, duplicate, false, wrongly scoped or
incomplete observations and requires verified owned tenant archival/reset.
Sanitized candidates retain only allowlisted observations; raw credentials,
tenant/user identifiers, payloads and feedback are never projected.
Historical reports retain their original identity and earlier oracle.

## Contract-first controls and failures retained

Before the validator change, this direct terminal control failed with one
assertion failure, `Missing expected exception`, no skip/cancellation:

```bash
node --test --test-isolation=none \
  --test-name-pattern='B3 other-tenant proof cannot omit' \
  apps/web/scripts/coding-navigation-contracts.test.mjs
```

It independently demonstrates that the previous oracle accepted an otherwise
valid observation without the new UI/definition/post-release requirements.
After the minimum typed validator change, navigation/core controls pass all
32 selected tests without skips. No browser acceptance is inferred.

The existing positive full-candidate mapping independently failed until its
allowlisted phase/UI parser was extended: zero mapped passes instead of the
21 expected original IDs. The unchanged mapping test and all 14 candidate tests
then pass, including incomplete post-release controls and nested secret removal.
These direct terminal REDs are not new application failure reports.

A first bare-pnpm strict-type attempt failed before TypeScript with exit 127
because the shell did not expose `node` to its child executable. The existing
local supervisor supplies the installed Node/pnpm PATH; no installation,
repository configuration or type-rule change is involved. Subsequent strict
type gates must pass normally before application qualification.

## Initial local gates

The sequential existing local gate supervisor records private logs under
`/tmp/coding-tenant-aggregate-*-1533842-*.log`. Completed gates:

- 93 Node/actual-Chrome contract and observer controls, zero failed, skipped,
  cancelled or todo assertions.
- Strict learner-proof and validation-proof types; full web `tsc --noEmit`.
- Six changed script/test paths linted without inline or stored suppressions,
  with zero warning tolerance.
- 358 affected web regressions in 35 files, one Vitest worker.
- `pnpm grading:validation:contracts`: 54 web/lab tests, 39 Node/MFA/lab
  controls, 16 Grading tests, 12 Quiz adapter tests and ten C# Quiz adapter
  contract tests. All pass without selected failure/skip.

These precede the actual course-resource failure/repair below, not final
qualification of its added controller provenance. Final strict web reruns,
complete official/practice replays and exact evidence/cleanup audit remain
required. A successful script edit is not their acceptance.

## First application failure and confirmed domain owner

The strict first run fails, not passes:

- Private log: `/tmp/coding-ui-denial-official-1543177-af553f24.log`;
  process exit 1, no signal. API build passes in 5m00.89s, zero warnings/errors.
- `host-official-vmg9ya` / `candidate-WSXhrh`, source `51e4e6ade3` plus that
  captured worktree, 65 source/built hashes and 74 captures. Raw report SHA-256:
  `84fab422312dbc2fded537f6cd1170189d09153c366830b057da32b7c04d6ac2`.
- The new learner-definition probe returns actual HTTP 200 after verified
  same-learner original HTTP 200 and foreign Member/JWT/own-membership/browser
  controls. Only the HTTP discrepancy is retained; no reference-solution,
  private-test, released-score or other-user disclosure is inferred from it.
- Earlier submissions/access/inactive observations complete, but review/release
  and this new full oracle do not. The resulting missing final cancellation
  observations are a consequence of stopping before review, not a newly proved
  cancellation failure. Candidate source oracle is false, zero passing cases,
  canonical status unchanged. Zero observed private markers/active workers/
  cleanup errors; the owned tenant is verified archived and reset completes.

Source diagnosis: `AuthorizeCourseContentAsync` fabricates `new Program { Id }`.
The existing rule calls the existing contextual evaluator with that supplied
resource. Its tenant/creator are absent, so the real tenant mismatch is lost
while the same learner's stored course enrollment still exists. Other required
API-403 observations must not be replaced by this HTTP-200 safe projection.

Independent `ProgramContentPolicyResourceTests` use the actual central scoped
rule factory and `CourseAccessEvaluator`, covering legitimate/global courses,
foreign/missing tenant, non-membership, inactive enrollment and missing course.
Separate read/submit/update caller controls require the exact stored resource;
missing-course denial and propagated source failure cannot invoke content reads
or writes. Before the repair, nine tests fail/five pass, no skip or build error:
`/tmp/coding-tenant-policy-red-1576470-3c4957d8.log`.

The minimum domain repair loads the real course through the existing service,
denies a missing course, then invokes the unchanged policy. It changes no
controller attribute, endpoint/DTO, authorization rule, schema or platform code.
Its common helper also serves legacy content submit and coding PUT; their
resource contract is regressed, but no actual write bypass is inferred from
the observed learner GET. The complete Courses suite passes all 1,257 tests,
zero failure/skip/warning, in
`/tmp/coding-tenant-policy-courses-1577522-d9f5e427.log`.
Official/candidate provenance now additionally requires the actual controller
source (66 hashes). This does not relabel the failed 65-hash report.

## Backend repair gates

The complete warning-clean solution build passes with exit 0/no signal in
5m49.33s: `/tmp/coding-tenant-aggregate-solution-1578703-81bc7874.log`.
It compiles the solution; it does not execute every project test suite.

All 480 mandatory/relevant selected security tests pass, zero failure, skip or
warning, through normal strict builds with one MSBuild worker/four logical
.NET processors. These are selections, not four complete project suites:

| Project | Selected tests | Private log |
| --- | --- | --- |
| Authorization | 157 | `/tmp/coding-ui-denial-security-GameGuild.Identity.Authorization.UnitTests-1590285-67f0e50c.log` |
| Authentication | 222 | `/tmp/coding-ui-denial-security-GameGuild.Identity.Authentication.UnitTests-1590285-7af387e2.log` |
| API architecture/security | 54 | `/tmp/coding-ui-denial-security-GameGuild.API.UnitTests-1590285-4e789dad.log` |
| Tenants preparation/ownership | 47 | `/tmp/coding-other-tenant-security-GameGuild.Identity.Tenants.UnitTests-1590285-0694d7aa.log` |

The filters are the existing security/tenant-isolation/permission guards and
controller/module/analyzer architecture selections retained in
[the preceding ledger](./learner-aggregate-tenant-evidence.md#current-local-gates).
No policy, security version, grant/revoke command or platform invariant changed.

The Auditor strengthens the three-caller assertion to `ReferenceEquals` so an
ID-based entity equality cannot accept a replacement resource. The complete
Courses suite is rerun and again passes all 1,257 tests, zero failure/skip/
warning: `/tmp/coding-tenant-policy-courses-1599086-b5bc644c.log`.

## Final strict web gates

After the controller repair and mandatory controller-hash extension, the same
seven gates all pass, exit 0/no signal, one heavy job at a time:

| Gate | Result | Private log |
| --- | --- | --- |
| Node/actual-Chrome controls | 93 passed, no skip/cancel/todo | `/tmp/coding-tenant-aggregate-controls-1595106-61ba4fa0.log` |
| Learner-proof strict types | passed | `/tmp/coding-tenant-aggregate-learner-types-1595106-755fe2c9.log` |
| Validation-proof strict types | passed | `/tmp/coding-tenant-aggregate-validation-types-1595106-22104f24.log` |
| Full web strict types | passed | `/tmp/coding-tenant-aggregate-web-types-1595106-8b585f1d.log` |
| Six-path unsuppressed lint | zero warnings/errors | `/tmp/coding-tenant-aggregate-lint-1595106-655958c3.log` |
| Affected web regressions | 358 tests / 35 files | `/tmp/coding-tenant-aggregate-web-1595106-685571a8.log` |
| Quiz/Grading contracts | 54 web, 39 Node, 16 Grading, 12 Quiz adapter, ten C# tests | `/tmp/coding-tenant-aggregate-neighbors-1595106-1c3e954a.log` |

These gates still do not replace the complete original official/practice
application oracles or approve arbitrary live AI/browser Quiz capabilities.

## Complete official application proof

The unchanged complete entry `E2E_RUN=1 node
apps/web/scripts/coding-cycle-core-browser-e2e.mjs` passes with normal protected
web-lab preparation/reset and real Member instructor/learner sessions:

- Private log: `/tmp/coding-ui-denial-official-1599639-5558029b.log`;
  exit 0/no signal. API build: 7.58s, zero warnings/errors.
- `host-official-iZT1Sf` / `candidate-ji19yu`, actual source
  `51e4e6ade35bd37e04d31c09ddb841ecc6b81cc1` plus its captured worktree.
  Raw report SHA-256:
  `358548d5d88f378458091847c4cb4305f57f6577f2fa202fbf51f35cf58b838d`.
- All 21 original cases, four ordinary and four technical complete flows,
  frozen response/revision/round, withheld result, authorized review/release
  and fresh-session learner feedback pass. No reduced happy-path replacement.
- Prior observations remain: 28 same-tenant API denials, 36 same-tenant UI
  denials, 16 inactive API/20 inactive UI denials and original-ID recovery,
  four navigation/theme/wide-selection/narrow-viewport observations, ten
  scoped learner reads, two empty homes and two known-content gates.
- Both families have original-runtime HTTP 200 and matching foreign Member/
  JWT/own-membership/browser controls before review and after actual release.
  Twenty-eight retained protected operations plus four learner-definition
  probes return actual HTTP 403; 40 fresh locale/UI denials disclose no
  protected work/results or released feedback and start no runtime worker.
  Every probe/view preserves authorized owner/learner/queue snapshots.
- Final audit matches all 66 source/built hashes and the exact regenerated
  sanitized candidate; source oracle true, canonical status unchanged.
  All 164 unique named PNGs have valid nonempty bytes. Report/log/candidate
  files are private (0600). Owned course reset and verified access-tenant
  archival complete, with no retained manifest/lock, browser/cleanup error,
  private marker or active runtime worker in the declared oracle.

Four new captures are visually inspected across both families/moments/locales:

```text
function-other-tenant-before-release-en-US-activity-denied.png
standard-io-other-tenant-before-release-en-US-private-definition-denied.png
standard-io-other-tenant-after-release-en-US-activity-denied.png
function-other-tenant-after-release-pt-BR-speedgrader-denied.png
```

Activity shows only the existing public enrollment gate; protected staff views
show the explicit default 403 without an editor, score or feedback. The generic
Join/Enroll command and English default 403 wording are not newly approved
tenant-switch/recovery UX; no enrollment command is clicked. These inspections
are bounded security/presentation observations, not human workflow approval.

The log contains two `Request Error:` entries. This does not establish two
independently inspected credential disclosures or repair the confirmed shared
logging/telemetry privacy finding. Its safety gate remains open, separate from
the passing browser/academic oracle and C3's specific external deferral.

## Complete practice and final audits

The existing complete practice host passes through its isolated normal stack:

- Private log: `/tmp/coding-ui-denial-practice-1632945-8a7a51f3.log`;
  exit 0/no signal. API build: 8.08s, zero warnings/errors.
- `host-solving-khGFkM` / `candidate-qaJJkM`, same actual source commit plus
  its captured worktree. Raw report SHA-256:
  `da2527e0a5732bd8ff22117944dd9fbd8ea9183690d357f06e8803048411b594`.
- All eight original cases, four actual navigation observations and twelve
  theme/diagnostic observations pass. All 31 source/built hashes match;
  40 unique nonempty PNGs and the exact private sanitized candidate validate.
  No academic/authoring mutation, browser/cleanup error, private marker or
  active runtime worker is observed in the practice oracle. Zero request-error
  log entries do not repair the separate shared logging finding.

After practice, the complete official oracle and exact candidate are audited
again against current files: all 66 hashes and 164 captures still match. The
combined result is 97 scoped comparisons, not 97 unique files. Historical
failed and passing sources are not relabeled to the current source/oracle.
Both candidates preserve canonical status and human-review boundaries.

Final `git diff --check` and focused documentation-link audit pass after the
handoff updates: 16 selected documents, 234 local file targets, no missing
targets; all anchors are not broadly requalified. The source audit confines
the diff to 19 files (eight sources/tests, eleven documents), finds no added
loose types/suppressions/required skips or protected-owner changes, and records
no commit/push. Four real bind probes confirm 3000/8080 are free
on IPv4/IPv6, with no process killed. All test-owned stacks finish; unrelated
Docker/services are not stopped. No fresh native SDK/IDE or production web
build, complete unrelated project test suite, live AI qualification, human
academic/UX approval, remote CI or final 03/04 closure is claimed.

## Remaining acceptance

Even a bounded tenant qualification does not close the canonical access cases,
broader content-authoring mutation negatives, group/concurrent review context,
actual reviewer tests/console, failed-editor/public-boot transport, regrade,
override, weighted gradebook, human/CI or final 03/04 acceptance. C3's specifically
deferred global offline investigation and shared request-error logging privacy
remain separate nonpassing findings; neither is waived by this work.
