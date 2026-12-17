# Basic gradebook fixture qualification

Date: 2026-12-10. Initial source: `e48f606fa2` plus captured worktrees.
The final implementation is committed in `915b21805a`; each receipt below
retains its actual source identity rather than being relabeled to that commit.
Scope: the existing web-only `basic-coding` laboratory, before actual
`CG-FUNCTION-BASIC-GRADEBOOK-001` / `CG-STANDARD-IO-BASIC-GRADEBOOK-001`
API/browser qualification. Preparation is not an academic case pass.

## Invariants and atomic sequence

Use one owned assessment group with weight 10000 integer percent units
(100%), containing only the selected coding assessments. Preserve separate
function/input-output definitions, all existing official/practice oracles,
real Member personas and the protected web lifecycle. The owner uses the
existing authorized group/placement endpoints. No new policy, API endpoint,
schema/migration, Emception, executor or authentication change is needed.

Dependency direction: strict Code manifest -> owned lifecycle using its API
port -> existing course/assessment endpoints. Browser proofs consume the
laboratory; they must not create a competing unrecorded grade group.

1. Specify and strictly type the nullable owned group identity. No fixture
   migration, compatibility version or silent ownership adoption.
2. Add independent contract/lifecycle tests for creation, exact placement,
   verification, lost responses, ambiguity, foreign resources and safe reset.
   Record assertion REDs before implementing the lifecycle.
3. Implement the minimum owned preparation/verification/reset behavior.
   Persist recovered identity before placements; never modify a foreign group.
   A failed/partial reset retains the manifest and an actionable failure.
4. Run strict types, unsuppressed exact lint, the shared laboratory regressions
   and an actual prepare/verify/reset through its existing protected page.
   Preserve prior complete official/practice hosts when that shared fixture
   changes; audit source hashes, candidates and owned cleanup.

Forbidden: direct database writes, administrative academic personas, a new
scenario CLI, hidden reset/retry, untracked fixture resources, a relaxed score
or release oracle, or marking either gradebook case passed from preparation.

## State

The standalone contract passes strict installed TypeScript, including library
declarations. The first contract/storage attempt precedes adding the field to
the manifest constructor and fails during fixture construction; it is not a
behavioral RED. After aligning that constructor, 43 controls pass and seven
new lifecycle tests fail against the unchanged implementation. Six are
assertion counterexamples (missing group, missing create/placement/deletion
operations and missing ownership guards); the seventh cannot mutate a
nonexistent group and is only a dependent setup failure.

The minimum lifecycle implementation passes 88 shared Code/Quiz-laboratory
tests and complete web strict types. Its first run exposes an incomplete fake:
the existing real group-delete endpoint unassigns grouped assessments, but the
fake retains those links. Model that existing endpoint behavior rather than
relax the reset guard; all original cleanup assertions then pass. Additional
lost-create/reset and foreign/missing-placement controls precede actual replay.

The dated attempts below retain their original pending/failure statements.
The current-source receipts and final audit govern the final qualification.
The gradebook catalog IDs remain unmapped; broader weights/regrade permutations
retain their joint Code + Quiz owner. No gradebook outcome follows from a
prepared group.

## Retained execution attempts

The first proof-type check finds that the final report assignment drops the
new group identity. The initial edit targets the analogous practice assignment
instead of the official one; the unchanged strict check still rejects it.
Restore practice unchanged and preserve the official ownership record through
its existing final assignment. Strict driver types then pass. Neither failed
check is an application or gradebook defect.

The prematurely started stack in
`/tmp/coding-gradebook-fixture-official-X6nYpX` is deliberately interrupted
before scenario preparation and is **not qualifying evidence**. The synchronous
supervisor build delays its driver's signal handling; interrupt only the
identified owned child build too. It exits 130 after 1m16.24s, zero reported
warnings/errors, with no prepared scenario. Keep this cancellation distinct
from a product build failure or a successful gate.

The valid replay starts only after the strict check passes. Its private log is
`/tmp/coding-gradebook-fixture-official-ntEBMG/host.log`; the normal API build
passes in 4m19.82s with zero warnings/errors, using four .NET processors and one
MSBuild worker. Two idle-compiler safety probes observe residual CPU activity
and refuse to terminate it; no process is signalled by either probe. Memory
returns to the system naturally before the runtime proofs. Do not claim an
idle-compiler cleanup occurred or increase any program/infrastructure budget.

Actual core preparation reaches unanswered learner-ready with both official
worker probes, one recorded 100% group and exact placements. The official
driver independently reads and asserts those identities before any academic
flow. Its full 21-case result, practice replay and final audit remain pending.

### Adversarial partial-reset check

Read-only source inspection finds a second fake/API discrepancy before final
qualification. The existing `CodeProgramContentDeleteParticipant` soft-deletes
the linked assessment inside the content-delete transaction; the course
assessment list excludes those deleted entries. The old fake removes only
content and retains the assessment in its active list. Model both actual
endpoint effects and retain the original reset/retry assertions. Add the
opposite control: a recorded assessment missing while its owned content is
still active must continue to refuse destructive cleanup. No backend change
or weaker ownership expectation follows from correcting the fake.

The aligned fake independently exposes three reset/retry assertion failures
with 34 passing controls. A fourth counterexample then proves that an
unlinked assessment (`contentId: null`) can be adopted by an uncreated target
whose content ID is also null: cleanup wrongly succeeds. With all new
counterexamples, 34 controls pass and four fail. The separate missing-
assessment/active-content refusal passes and must stay intact. Track these
as `CS-LAB-PARTIAL-RESET-ASSESSMENT` and `CS-LAB-NULL-CONTENT-OWNERSHIP` in the
[finding register](../../plans/coding-assessment-and-code-studio/emception-independence/FINDINGS.md).
The four failures are independent assertions, not fixture/bootstrap failures;
no unowned resource is created or deleted by these fake-port controls.

The minimum guard repair requires a non-null recorded content identity to own
an active assessment. It resumes a missing assessment only when the matching
owned content is also absent from the active list. Different live IDs,
missing-assessment/live-content, foreign groups and all other destructive
ownership refusals stay intact. All 92 shared laboratory controls pass after
this owning-layer repair. No API/backend behavior changes.

### First complete application replay: nonpassing

`host-official-EoeHFr` / `candidate-7NQaEZ`, source `e48f606fa2` plus its
pre-guard-repair worktree, exits 1. Four ordinary/four technical flows and all
eight recovery observations complete, with 101 hashes/226 captures. One
uncaught browser `An unexpected response was received from the server.`
invalidates the zero-error oracle; the final `1 !== 0` and missing cleanup-case
assertions are consequences. The report has 20 case rows, not a passing
21-case proof. The candidate's original source oracle is false and it has
zero passing cases. No academic row is promoted independently.

Owned web reset/archive succeeds: zero cleanup errors or runtime workers,
archived access tenant, no retained manifest/lock, API/web ports free. Preserve
the whole failed receipt. The installed Next reducer contains the same generic
non-RSC/missing-accepted-redirect message, but this does not establish which
action/response caused this occurrence. Track
`CS-HOST-SERVER-ACTION-RESPONSE` separately from the known lab guard defects;
never filter it, attribute it to Emception/C3 or claim a clean replay fixes it.
Final current-source host qualification and the practice proof remain pending.

- Failed raw SHA-256: `6a8333866af6fb670e9dbeaa811bae74978bf01a6067ac16a7fb57a73eeb1796`.
- Nonpassing candidate SHA-256: `ed08d85102a03b9bae621dd74bd71f47f3d7041ad18e08c65fcc95033515268a`.

### Final-gate resource calibration

The serial gate attempt in `/tmp/coding-gradebook-fixture-gates-oNHThg`
passes all 138 native/Chrome controls and 92 shared laboratory tests, then
stops at the strict scenario typecheck: V8 reaches its default approximately
4 GB heap and aborts. The remaining gates do not run and the summary is false.
This is not a TypeScript diagnostic, an OS OOM kill or a passing gate. The OS
still has about 18 GiB available afterwards. Repeat serially with a local
8192 MiB Node ceiling only for TypeScript children; this is a maximum, not a
forced allocation. No config, type, linter or compiler rule is relaxed.

The complete repeat in `/tmp/coding-gradebook-fixture-gates-SPDLoU` exits 0
for all twelve serial gates: 138 native/Chrome controls, 92 shared laboratory
tests, 440 web consumer tests, 19 executor consumer guards, scenario/driver/
catalog/full-web strict types, exact seven-path unsuppressed lint and the
warning-clean AGENTS selections (587 authorization, 833 authentication,
eight architecture; zero skips). This is 1428 selected .NET tests, not the
whole solution or its full suites. Exact commands and local heap ceilings
remain in the private summary.

Before another actual replay, the unchanged browser-error collector gains
only a private-log timestamp/static observer-mode line, never a URL,
credential, response body or new error filter. It still records the original
error verbatim and fails the same oracle. Recheck its affected contracts/types/
lint before committing the source; this diagnostic is not a product or
stream-error fix.

## Current-source official replay

The complete replay from implementation commit
`915b21805a94ed0acc6543ad82917008bae2e739` exits 0, private log
`/tmp/coding-gradebook-fixture-official-ihUjQk/host.log`. Its normal API build
passes in 4m23.37s with zero warnings/errors. No code changes during the run.

- `host-official-q5Bphk` / `candidate-qLNSjK`: all 21 original cases,
  four ordinary/four technical flows and eight family/fault/theme recovery
  observations pass. All preceding staff/revocation, session, tenant, privacy,
  exact-source and failure-category oracles remain required and pass.
- Actual owner reads independently require the one recorded 10000-unit group
  and exact assessment/content/group matches before academic flows. The normal
  protected-lab reset verifies group absence before removing the owned course.
- The report has 101 source/artifact hashes, 226 captures, zero reported errors,
  cleanup errors or surviving runtime workers. Its complete pure oracle is
  independently rerun successfully, and API/web ports are released afterwards.
- Raw SHA-256:
  `1abcc85b503f1d497a958201e0479e24d385e4e630bca6b7e88078bdea7d8d61`.
- Both families' actual released-result captures were inspected: exact frozen
  code, 100/100 result, matching feedback and disabled Submit remain visible.
  This is not human academic/UX acceptance or a gradebook-total observation.

The previous generic browser error does not recur in this replay. Its failed
source/candidate and `CS-HOST-SERVER-ACTION-RESPONSE` remain open/unattributed;
the lab ownership fixes are not claimed as its cause or repair. No error
collector, filter, execution/timeout/score oracle or case ID is weakened.
Practice, final selected .NET source checks and paired provenance audit remain
pending at this checkpoint. Neither BASIC-GRADEBOOK case is promoted.

## Current-source practice replay

The unchanged practice entry also exits 0 from implementation commit
`915b21805a94ed0acc6543ad82917008bae2e739`. Its private log is
`/tmp/coding-gradebook-fixture-practice-49i9Yv/host.log`; the normal incremental
API build passes in 8.51s with zero warnings/errors.

- `host-solving-osvRJS` / `candidate-34NWiR`: all eight original cases pass,
  retaining the real Member, exact code/output, navigation, privacy and
  no-academic-write practice oracles.
- The report contains 38 source/artifact hashes and 40 captures, with zero
  reported errors, cleanup errors or surviving runtime workers. The protected
  lab performs the owned reset; its stack releases the API/web ports.
- Raw SHA-256:
  `4155da6fbc78eb846304af777c013d9dc8798363a6876de57545ca39fceeaab7`.

These normal combined-family lifecycles complement the independent partial-
failure/lost-receipt/foreign-resource controls; they do not establish actual
crash recovery, all checkpoint permutations or academic gradebook agreement.
Neither current replay reproduces the earlier generic Server Action error;
its finding remains open/unattributed, with the failed candidate intact.

## Final gates and provenance audit

After the timestamp-only diagnostic, the supplementary serial gates in
`/tmp/coding-gradebook-fixture-gates-U5bd7E/summary.json` pass all 138 native/
Chrome controls, strict learner-driver/full-web types and exact seven-path
unsuppressed lint. These repeats do not add to the unique control counts.

After both current-source hosts exit, the final serial AGENTS selections in
`/tmp/coding-gradebook-fixture-gates-vGrydW/summary.json` pass again: 587
authorization, 833 authentication and eight architecture tests, warning-clean
with zero skips. Exact commands and exit codes are retained in the private
summary. This is selected security/architecture coverage, not the full API
solution/test suites, a production Next build, final CI or human acceptance.

The independent paired audit in
`/tmp/coding-gradebook-fixture-audit-qtXaAM/report.json` exits 0 after those
gates. It reruns each complete pure source oracle, compares all 139 source/
artifact hashes to the current files, verifies 266 distinct-within-report PNGs
and their digests/dimensions, and recomputes both exact sanitized candidates.
Both raw reports retain source commit `915b21805a`, rather than a later
documentation commit. The audit also requires the official owned group ID,
its exclusion from the candidate, both BASIC-GRADEBOOK rows still nonpassing,
no owned manifest/operation lock and free API/web ports.

- Audit SHA-256:
  `0122e15750a3440ed5a30163281755610c73d13a4d7b4dbe3be14a119e6ca8e5`.
- Current API, Emception/SDK, IDE, executor, catalog and canonical-status source
  trees are unchanged by this fixture slice. No `.env`, dev command, build
  configuration, dependency, permission policy or migration was changed.
- The owned fixture and reset guards are locally qualified within these
  controls and normal combined-family replays. The earlier failed source
  remains failed; its generic Server Action finding remains open/unattributed.
  No BASIC-GRADEBOOK, canonical, whole-03/04 or later matrix acceptance follows.

G-DOC passes for the eleven changed documents: the installed Markdown parser
checks 243 local links and five unique decision/finding headings; catalog
validation retains all 59 IDs and both nonpromoted BASIC-GRADEBOOK cases.
Referenced package commands exist, protected-source differences are empty
and `git diff --check` exits 0. The first wrapper is blocked by sandbox
`spawnSync git EPERM`, not a documentation failure or a passing gate; its
approved read-only repeat exits 0 and records
`/tmp/coding-gradebook-fixture-docs-5vvAsf/report.json`. No new executable
command or canonical promotion is introduced.

## Next academic proof, not qualified here

Keep both BASIC-GRADEBOOK IDs unmapped until the following actual observations
pass their own strict contract and independent rejection controls:

- Reuse the existing correct/incorrect ordinary flows in both families, with
  independently expected score/maxScore integers 10000/10000 and 0/10000.
  Preserve their frozen submission/revision/round, manual review and release.
- Compare authorized
  `GET /v1/assessments/course/{courseId}/gradebook/{enrollmentId}`,
  `GET /v1/learning/courses/{courseId}/workspace` and official runtime reads.
  Verify the actual enrollment identities: the fixture records the canonical
  enrollment and the activity obtains its membership through course progress.
  Never assume those IDs are interchangeable or accept an empty projection
  as a zero grade. Inspect the current finalization/projection/workspace owners
  before deciding whether any owning-domain repair is necessary.
- Observe actual `/learn/courses/{slug}/grades` and activity results before
  release and after refresh/fresh Member sign-in. Retained score/feedback must
  not leak. After the intended results are released, independently check
  each contribution and the simple course total; local practice must leave
  academic reads unchanged.
- Require exact known assessment/learner/submission/round correspondence,
  preserved original host oracles, privacy, source provenance and owned reset.
  No advanced weight/regrade/group combinations or canonical promotion.
