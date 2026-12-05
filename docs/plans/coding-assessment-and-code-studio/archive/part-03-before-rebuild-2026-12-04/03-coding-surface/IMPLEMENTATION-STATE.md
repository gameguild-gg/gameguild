# Coding surface implementation state

Last updated: 2026-12-04.

Only the first active continuation is current. Later continuation sections
retain historical evidence and do not authorize restarting earlier work.

## Active continuation: E2E-01 locally qualified; official negatives next - 2026-12-04

- D-04-12 implemented: 57 executable cases (54 core), preserving the original
  25 host IDs and all 22 CS-REF mappings. Named missing cases have actual
  statuses/owners/oracles; phase-05/06 transfers and the scalar limitation stay
  explicit. Canonical counts: 30 partial, 26 harness-gap, one scoped
  not-applicable, zero promoted pass.
- Contract-first gate: strict schema/type compilation passed before behavior;
  behavioral red then green covers catalog, selection, mapper and report I/O.
  The existing TypeScript parser independently inventories all 39 distinct
  legacy report assertions; direct DB inspection stays diagnostic, not a grade
  oracle. No required host assertion or test skip was removed.
- The three actual-host entrypoints emit `report.json` / `report.md` candidates
  under ignored `apps/web/test-results/coding-grading-validation/candidate-*`.
  Projection keeps only IDs/statuses, source outcome, commit/local origins,
  expected harness binding and allowlisted source/API-binary/artifact hashes.
  Failed/incomplete source proofs cannot promote their successful rows; writer
  failure propagates nonzero after preserving a nonpassing report.
- Source replay: `catalog-audit-20261204/audit.json` validates existing reports
  only. `host-solving-QrGu39` maps eight candidate passes, `host-official-7Dnuif`
  maps nine, and failed `host-authoring-AvKD2P` maps zero even with eight recorded
  rows. Older `host-authoring-S5Rmh9` lacks required API hashes and is rejected;
  do not weaken metadata or fabricate identities. Original commits/failures
  remain unchanged; canonical status bytes remain unchanged.
- Commands: `pnpm --filter @game-guild/web typecheck:coding:validation` and
  `test:coding:validation:catalog`. The latter passes 15 tests; the catalog plus
  adjacent original host-oracle contracts pass 30 in total, no skips. Strict
  catalog/learner typing and unsuppressed scoped lint pass. Product behavior,
  backend/SDK sources, migrations, authentication and dev-fast are unchanged.
- No API/WASM/browser cycle or build was rerun by this slice. Runtime proofs
  keep their recorded scope; human academic acceptance and full E2E-00/CI stay
  open. Root `coding:validation:*` and arbitrary per-case driver execution remain
  planned, not reported as working.
- Final documentation audit passes: 93 Markdown documents, 461 valid local
  links, 57 catalog cases and 12 unique part-04 decisions. `git diff --check`
  exits 0. No new lint/type suppression or unimplemented harness stub remains.
- Next: qualify the existing parity/identity tests as named E2E-03 cases, then
  implement the missing family-specific technical, direct-access and gradebook
  checks in the existing official host cycle. Use the shared web lifecycle and
  separate real personas; do not reimplement its preparation or reopen SDK
  investigations without contradictory evidence. Complete the full human
  grading walkthrough and scoped final entry/CI gates after those proofs.

## Previous continuation: core acceptance, then capabilities/UX/languages - 2026-12-04

- CS-ADR-084 records the user's sequence: finish the functional parts 03/04;
  part 05 integrates existing environments/additional capabilities, part 06
  improves UI/UX, part 07 expands languages, part 08 retains Code Studio discovery.
  The former polishing proposal stays archived; no old CODE-POL gate returns.
- The withdrawn coordinator and its eight supporting documents now live in
  [archive/](../../README.md), outside the active numbered sequence.
  Their content/gate IDs remain historical; contracts, findings and required
  core/consumer regressions stay active. This is organization, not gate closure.
- User-observed evidence: instructor and learner executed code successfully.
  Do not infer which complete grading scenarios, release or gradebook checks
  were performed. Their manual acceptance remains open.
- The previous actual-host/core and shared lab proofs remain qualified in scope.
  Do not rebuild the lab or repeat SDK investigations merely from old next-action
  text. Reuse source/artifact-matching evidence and rerun affected regressions.
- Closure scope: follow [CORE-DELIVERY.md](../../../CORE-DELIVERY.md) and the updated
  CS-REF matrix. Graphical capabilities transfer to 05; expanded UX to 06.
  Core security, exact submissions, correct/released results, persistence,
  truthful usable feedback and affected IDE regressions remain mandatory now.
- Next: map the existing core case IDs/evidence into E2E-01 and implement the
  named missing technical/access/gradebook checks in E2E-03/04, using the same
  web lifecycle. Record the full manual grading walkthrough separately; then
  finish scoped UX06/E2E entry, executable validation commands and applicable CI.
- This continuation changes plans only. No product/runtime tests rerun and no
  implementation gate or canonical capability status promoted.
- Roadmap revision audit: `git diff --check` exits 0. The read-only structured
  Markdown/Git audit exits 0: 86 documents, 434 valid local links, all 42 finding
  IDs and 22 acceptance IDs preserved, 97 unique decision IDs, 11 atomic slices
  and 18 declared command entries checked. Eight renamed plans retain scope;
  no old moved-path references or application-file changes remain.
- Archive follow-up audit: exit 0; all nine relocated documents match their
  pre-move contents after relative-link rebasing only. The full documentation
  check now covers 87 documents and 440 valid local links, preserving all 42
  finding IDs and 22 acceptance IDs. No retired path or CODE-POLISH row remains
  in the active sequence; no application files changed or product tests ran.

## Previous continuation: shared core web lab qualified - 2026-12-04

- Prior verified work is committed: `dd2820dfa3` immutable submission,
  `06104e239e` reviewer worker bootstrap, `5235df1732` actual official core,
  `0d98ac1df0` evidence. No push. The closing audit was repeated before commits.
- Scope: E2E-01/02/05 core only. Register Code beside Quiz in the existing lab;
  one addition course, individually selectable function/standard-I/O targets.
  Initial supported checkpoints are authoring-ready and learner-ready. Do not
  advertise automated review-ready/released until their separate contract passes.
- Contract-first: strict local ownership manifest, independent target selection,
  real Member identities/tenant, exact checkpoint verification, owned reset and
  recoverable partial progress. Reject remote URLs, malformed manifests, actor
  mismatch, unknown targets/checkpoints and concurrent lifecycle operations.
- Share fixture definitions with the existing actual-host core. Automation must
  call this lifecycle, not grow a second seeder. Source stays independent of
  scripts/e2e and Quiz internals. No CLI or new lab page.
- Learner-ready must publish and actively enroll without creating learner
  answers. Probe the existing official worker through an instructor test run;
  missing deployment configuration is an explicit failed check, never a grade
  of zero or an inferred healthy course. Do not modify dev.mjs or platform auth.
- Gates: strict contracts/types first, failing lifecycle/ownership controls,
  minimal adapter/storage/API implementation, scoped unsuppressed lint and
  existing lab/Quiz regressions. Real protected lab/browser proof and human
  acceptance remain explicit separate obligations until run.
- Contract gate: four strict selection/origin/checkpoint controls and full web
  types passed before behavior. An initial Zod import failed because web does
  not declare that dependency; use the local explicit-parser pattern instead,
  without adding a package. Storage/lifecycle RED precedes their implementation.
  Adversarial receipt-loss and foreign-assessment controls exposed real reset
  gaps; recovery now proves creator/marker/slug and remote content/assessment
  relationships before any destructive command. No direct DB cleanup.
- Preserve the failed consumer candidate: the initial fixture/asset preflight
  imported private executor metadata from app source. Existing
  EMC-CONSUMER-BROWSER rejects it (/tmp/coding-lab-boundary-red.log). Interrupt
  `host-official-JuopOR` rather than certify it. It reached learner-ready but
  is not an official grading pass. Switch to the existing public
  `@game-guild/coding/contracts` identity; all 19 unchanged consumer controls
  pass (/tmp/coding-lab-boundary-green.log). No exception or SDK change.
- Its owned run `48edb723-f32d-4d3c-b25c-faa3eef45152` was reset through the
  protected lab after verifying its exact local run ID. API cleanup succeeded,
  but the confirmation stayed open and hid the result from role queries.
  The owned recovery browser was closed so its finally stopped the owned
  stack; preserve /tmp/coding-lab-owned-recovery.log as a failed observer,
  not a cleanup pass. No shared compiler or unrelated process was stopped.
  A focused real-component RED reproduces the modal defect. The lab now owns
  its dialog state and closes on dispatch; no shared UI primitive changes.
- Closing replay: `host-official-7Dnuif/report.json` passes all nine official
  cases/four correct-wrong flows after preparation by the protected Code lab.
  The same fixture owner supplies the function and standard-I/O course.
  Capture/lost-ack/retry retains one attempt/round and exact files; review
  retains the old revision after teacher republication. Withholding, actual
  release, new learner login/reload and owned UI reset all pass. Scores agree
  at 10,000/10,000 or 0/10,000. Nineteen source/artifact hashes match the closing
  tree, 12 captures remain, and errors/leaks/workers/cleanup failures are zero.
  /tmp/coding-lab-runtime-audit.log independently rechecks the strict oracle
  and all 19 hashes. Test-owned ports 3000/8080 are free after teardown.
- Visual inspection of the actual function release capture shows the frozen
  sum source in a ready Monaco editor alongside 100/100 and instructor feedback.
  The incorrect I/O review shows starter 999, 0/100 and the withholding/release
  control. Its misleading empty-delta warning persists as already registered;
  these two captures do not certify all layouts, diagnostic contrast or human UX.
- Forty-two lab/component/access/architecture regressions pass, including
  23 Code-adapter controls. The 15 independent authoring/learner/core browser
  oracles pass. Full web, strict browser and strict scenario/test types and
  scoped unsuppressed lint exit 0. Logs:
  /tmp/coding-lab-{generic-regression,adapter-tests,browser-contracts,web-types,proof-types,contract-test-types,lint}.log.
- API host build passes with zero warnings/errors (first build 5m49s; later
  starts are incremental). Existing-bin Authorization 2,815, Authentication
  4,763, API architecture/security 394 and CodeAdapter 194 regressions pass
  without skips.
  `pnpm grading:validation:contracts` exits 0: web 42, Node 39, generic grading
  16, Quiz adapter 12 and backend Quiz contracts 10. Logs:
  /tmp/coding-lab-{authorization,authentication,api-security,code-adapter,quiz-contracts}.log.
  This is not a new whole-solution build or full Quiz browser qualification.
- The local root `.env` lacked the four existing CodeGradingWorker paths.
  Configure only this ignored checkout file for the already-built private
  executor/current public CDN. Do not commit personal paths or credentials.
  Normal dev-fast orchestration, auth/MFA, platform modules, SDK/IDE, tables
  and migrations are unchanged. Interactive execution remains client-side;
  only the existing authoritative grading worker runs on the server.
- Next: the [manual walkthrough](../../../../../testing/coding-grading/manual-core.md)
  on the same web lifecycle, then the named core technical/access negatives,
  gradebook and broader catalog/acceptance obligations. Normal interrupted
  locks fail closed; automatic stale-lock/local-environment recreation and
  review-ready/released preparation are not qualified. Retain the existing
  empty-delta wording and diagnostic contrast findings. No human approval,
  full UX05/06/EMC03/part-04 closure or canonical capability promotion is inferred.
- Closing independent audit: /tmp/coding-lab-closing-audit.mjs exits 0, checks
  all 31 changed/new files are in scope, matches all 19 report hashes, resolves
  108 links across 11 documents, retains all 38 prior finding IDs and records
  four additions. The owned manifest/lock are gone; ignored local deployment
  configuration is not staged. The actual runtime evidence remains distinct
  from the separately inspected visual captures and human acceptance.
- Delivery commits: `24eb36125c` core lab adapter/lifecycle, `f7f7a69036`
  accessible reset confirmation and `02c7ea0edc` shared actual-host driver.
  Planning/evidence/manual-guide updates follow separately. No push.

## Historical continuation: official core verified; shared human lab next - 2026-12-04

- Baseline: `2427b8b819`, clean worktree. Continue CORE-DELIVERY / UX05-B/C,
  CS-REF-07/15/16; do not reopen the qualified A3 or SDK investigations.
- Specification: one captured response/key per unconfirmed submission; synchronous
  double events and delayed capture cannot create another request. A transport
  failure retains the same response. A confirmed receipt must identify that
  attempt/revision and those exact files. Actor/tenant changes invalidate pending
  callbacks. A submitted attempt cannot restore/persist newer local drafts.
- Allowed files: host submission contract/helper under src/lib/coding-assignment,
  CodingActivityClient and its tests, existing surface recovery tests if needed,
  the existing coding-cycle harness/contracts and these planning trackers.
  No API/schema/SDK/authentication change is part of this slice.
- Contract before behavior: compile the immutable host intent against the existing
  CodeSubmissionEnvelope; then reproduce capture/retry/restore/actor failures in
  focused tests. Reuse the adapter's canonical response parser/serializer.
- Gates: affected strict types, unsuppressed changed-file lint, focused web/surface
  tests, then existing actual-host infrastructure for submission/review/release.
  Unit/component evidence alone cannot close CS-REF-15/16 or human acceptance.
- Contract compilation and focused contract test pass. Initial behavioral red:
  17 component failures / 15 passes expose the duplicate-capture, retry,
  receipt, actor and submitted-draft boundaries (log: /tmp/coding-submit-host-red.log).
- Auditor correction: do not infer non-commit from 400/422 alone; the API builds
  its read view after transaction commit. Preserve the same snapshot/key on every
  unconfirmed acknowledgement. Fresh mounting consults server truth; only a
  capture failure before dispatch permits a new capture in this mounted intent.
  The tighter status controls first fail (/tmp/coding-submit-status-red.log).
  Reset mock queues between cases so a red case cannot contaminate its neighbors.
- The prior protected-read qualification below is historical, not an active
  blocker. The official proof's closing result is recorded after its failed
  candidates below; neither failure is erased by that later pass.
- Browser contract: the coding-cycle infrastructure gains a named core-host
  test entry, reusing A3's real Member/auth/Monaco/fixture helpers and the lean
  Turbopack supervisor. Its historical isolated rubric cycle stays separate
  and unchanged; the core command does not invoke that production/Webpack build.
  New named UX05-B/C cases require both addition families, correct and incorrect
  learners, lost-ack replay after real backend commit, one attempt/round, frozen
  review after teacher publication changes, withheld results, actual UI release
  and a fresh learner session. No DB assertion/write or mock execution response.
  First compile/test this independent oracle; only then add its driver.
- Host regressions: 229 tests in 12 files pass, including the shared grading
  transport and frozen grader consumer. Full web strict types pass. The new
  independent browser oracle compiles; all 14 existing/new contract controls
  pass before runtime (fixture controls added subsequently). The initial Node
  observer import of the production TS barrel failed on extensionless imports;
  it now compares the structured action body directly with the typed independent
  expected envelope rather than changing production package exports/loaders.
- First real candidate: `host-official-eDDjNx` fails before official commit.
  Keyboard insertText adds Monaco auto-indentation; the strict outgoing-byte
  oracle correctly refuses that difference from the fixture. Use the ordinary
  DOM paste handler for the exact controlled source, without private editor
  APIs, OS clipboard access or normalizing the sent bytes. Preserve this failed
  candidate (/tmp/coding-official-core-browser.log); cleanup succeeds.
- The API host build passes with zero warnings/errors in 7m49s. Its shared
  compiler briefly retains about 12 GB, then naturally drops to about 3 GB.
  A requested shutdown was denied because the server is shared; no signal was
  sent. The OS recovered about 10 GB available before browser compilation.
  Keep heavy work sequential; no RAM-limit or SDK change is justified here.
- `host-official-orozFN` proves all four captures/replays and one complete
  correct standard-I/O review/release/new-session flow, then fails. Preserve
  browser errors: SpeedGrader does not install the existing Next Monaco worker
  bootstrap (only authoring does), so its default blob imports a root-relative
  editorWebWorkerMain URL. Expand the allowed host consumer scope to the grader
  and reuse that bootstrap; no SDK/IDE or asset fallback is needed.
- The same run's raw learner probe later returns 401. Source inspection finds
  the default five-concurrent-session limit: fresh browser sign-ins retire the
  harness's old API session. This is not evidence of a platform authentication
  defect or token expiry. Renew the test's own real Member API session at phase
  boundaries, verify actor/tenant/role again, and preserve genuine 401 failures;
  do not increase the session cap or automatically retry failed requests.
- Authorization 2,815, Authentication 4,763 and selected API architecture/security
  394 tests pass with no skips, using existing builds. No backend source changed.
- Closing official proof: `host-official-vuxUxn/report.json` passes all nine
  named UX05-B/C cases. One real Member owner, two independent enrolled Members
  and two exercises cover four correct/incorrect flows. Each loses its first
  acknowledgement after actual backend commit, retries identical bytes/key,
  and retains one attempt/round. Review uses the original revision after teacher
  republication; local draft injection cannot replace the submitted files.
  Scores are independently 10,000/10,000 or 0/10,000 in automated, final and
  released read models. Actual UI release, withheld data and fresh-session/
  reload feedback pass. Fourteen source/artifact hashes and 12 captures identify
  this proof; no browser errors, private leaks, surviving workers or cleanup errors.
- Production changes stay in the host: deep immutable canonical submission
  intent, conservative acknowledgement matching, synchronous capture latch,
  actor/context invalidation and submitted-draft isolation. Learner and grader
  use the existing Monaco worker bootstrap; no SDK/IDE, API, permission, schema
  or authentication code changed. Controlled fixture input uses public DOM paste.
- Final original A3 replay `host-solving-QrGu39/report.json` passes the same
  eight runtime cases and owner 200/learner 403 definition reads, with 24
  captures and 20 matched hashes. Practice causes no academic/authoring writes;
  browser errors, leaks, remaining workers and cleanup errors are zero.
  Both owned API/web stacks stop normally; signup-only accounts remain as declared.
- The expanded web regression passes 326 tests in 15 files. An old learner-route
  mock first fails because it expects relative paths and an empty success
  receipt; it now asserts the canonical absolute path and matching receipt,
  with an explicit incomplete-receipt rejection. Released feedback also stays
  visible in a component control when editor import fails; live failed-runtime
  acceptance remains separate. CodeAdapter passes all 194 existing tests.
- `pnpm grading:validation:contracts` exits 0: web 16, Node lifecycle/MFA 39,
  generic grading 16, quiz adapter 12 and backend quiz contracts 10 pass, no skips.
  This is adjacent-contract regression, not the full quiz browser suite or
  canonical capability promotion. Full web strict types, isolated strict proof
  types and scoped lint with the empty suppression map pass. Logs are
  `/tmp/coding-submit-{web-regression-final,web-types,browser-types,lint,quiz-contracts,browser-contracts}.log`;
  actual-host logs are `/tmp/coding-official-core-browser-qualified.log` and
  `/tmp/coding-submit-a3-regression.log`.
- Visual audit: released correct/incorrect feedback is readable while the editor
  is still loading; those captures prove feedback independence, not completed
  editor loading. Frozen reviewer code is visible. Preserve the newly observed
  empty-delta warning mismatch and prior light-theme diagnostic contrast in the
  single findings register; no full visual/human approval is inferred.
- Closing adversarial audit: `/tmp/coding-submit-closing-audit.mjs` exits 0,
  matches all 14 official and 20 A3 source/artifact hashes, resolves 100 local
  links across eight updated plans, retains all 34 prior finding rows and
  records four scoped additions. ADR-082 captures the immutable host boundary.
  All 15 independent browser-oracle/fixture controls pass. Full web and isolated
  proof typechecks, unsuppressed changed-file lint and `git diff --check` exit 0;
  test-owned listeners on ports 3000/8080 are absent. No SDK/API/schema change,
  source suppression, automatic canonical promotion, commit or push this turn.
- Next existing delivery: E2E-00/01/02/05 scoped core preparation and the shared
  web-lab adapter/lifecycle for this same two-exercise course. Define/compile its
  selection, ownership, checkpoint and reset contracts before behavior. Reuse
  these fixtures and oracles; do not create another human CLI or setup engine.
  Verify the human dev-fast official-worker configuration/artifacts before
  claiming learner-ready/review-ready. Human walkthrough, weighted gradebook,
  live infrastructure/access/concurrency negatives and full CODE-UX-05/06,
  EMC03 and part-04 gates remain open. No canonical capability status changed.

## Historical continuation: protected coding authoring read - 2026-12-04

- Prior work is committed separately: `3033d2a819` (membership observer and
  StrictMode control), `4ed6a74e53` (Turbopack worker COEP), `98eb36fc69`
  (mobile Learning header), `649e618af9` (evidence and remaining gaps).
  No push. Scope remains [CORE-DELIVERY.md](../../../CORE-DELIVERY.md).
- Confirmed cause: the full coding read used CourseContentManage, whose seed
  explicitly excludes creator access; the authoring draft uses contextual
  Edit. The full read now uses the existing RequireCourseCapability(Edit)
  filter. No platform policy, permission seed/mutation, schema or SDK changes.
- The client now forwards the session token and selected tenant together with
  no-store. Its full-read result distinguishes an absent published definition
  (404) from denied, unavailable or malformed data. A failed read displays an
  alert and cannot initialize an empty editor; published grading data remains
  available to the existing coordinator.
- RED: 11 endpoint/filter cases failed before the missing contextual guard
  was added; 16 client/page assertions exposed the old null-on-error behavior.
  GREEN: all 1,239 Courses tests, 276 affected web tests, 11 host contracts,
  scoped unsuppressed lint and complete web strict types pass. The full-web
  typecheck exposed the prior .mts value import; moving the unchanged
  membership validator into its driver fixes the cause without compiler changes.
- The A3 verifier now also requires each family's protected definition to
  return 200 for its real Member owner and 403 for its enrolled learner.
  The eight original runtime cases remain unchanged. Candidate evidence must
  include these reads, not infer access from successful local practice.
- The recorded public-estimate contrast defect has its minimal light/dark
  text-color repair. The actual light-theme 320 px and desktop captures are
  visibly legible; a separate dark-theme contrast measurement is not claimed.
- Full solution build passes with zero warnings/errors (7m13s). Authorization
  has 2,815 passing tests, Authentication 4,763, and the API host's selected
  architecture/security suites 394; no skipped cases in these runs. Logs:
  `/tmp/coding-protected-read-{solution-build,authorization,authentication,api-security}.log`.
- Auditor added and first reproduced two missing-context controls. Token and
  selected tenant are now required before the protected request is created;
  this does not rely on an implicit tenant fallback. Full web types and the
  affected 276-test consumer selection pass again after this correction.
- First actual-host candidate `host-solving-8znGPe/report.json` fails in the
  new observer, which read PascalCase rather than the API's actual camelCase.
  No runtime case was completed. The same strict assertions now use the real
  wire keys; product casing and guards are unchanged. Owned cleanup succeeds,
  and the failed candidate is retained.
- Closing actual-host replay: `host-solving-QGoLuh/report.json` passes all
  eight original cases, plus owner 200/learner 403 for each family's protected
  definition. It records 24 captures, 20 source/artifact identities, zero
  practice academic/authoring mutations, private leaks, remaining runtime
  workers, browser errors or cleanup errors. `officialGrading` stays false.
  API/web processes owned by the supervisor are stopped; ports 3000/8080 are
  free. Accounts remain signup-only, as the existing harness declares.
- Adversarial visual review records `CS-SURFACE-LIGHT-DIAGNOSTIC-CONTRAST`:
  passed/failed/stale practice-result colors in learner-solving.css remain
  hardcoded for dark backgrounds. Against the observed white background their
  contrast ratios are 1.74/1.90/1.53; normal 16 px labels need correction in
  the existing feedback/accessibility work before full UX acceptance. The
  host estimate repair does not qualify these separate surface diagnostics.
- Full CODE-UX-05/06, human acceptance and the canonical capability snapshot
  remain open/unchanged. Earlier host config/shell lint diagnostics also remain
  recorded; no compiler/linter suppression or weakened runtime oracle was used.
- Next after this bounded repair: UX05-B/C exact submission, frozen review
  and released learner feedback, then the same combined human course. Broader
  Emception/UX gaps remain in the single register; no phase-05 deferral returns.
- Next oracle boundary is concrete: the existing official cycle fixture is
  one function experience with mixed test channels, and its instructor journey
  stops at Ready to release. Extend that existing infrastructure for separate
  scalar-function and standard-I/O exercises, exact frozen submission/retry,
  official review, manual release and a fresh learner session. Source inspection
  is not a new official-cycle pass or evidence that release already occurred.
- Closing audit: `/tmp/coding-protected-read-audit.mjs` exits 0, verifies all
  20 recorded hashes against the closing tree and resolves 60 local plan links.
  All 33 prior finding rows remain; one visual diagnostic finding was added.
  Full web strict types and changed-file lint with an empty suppression file
  exit 0. The final client/page/redirect selection passes 50 tests, including
  complete PageProps rather than coercing test inputs. `git diff --check`
  passes. No full visual/dark-theme, human or official-result acceptance is
  inferred from these checks.
- Implementation commits: `237b0729f9` (contextual API guard), `72b13acc70`
  (tenant-bound reads, explicit errors and estimate contrast), `2ec0fe5025`
  (actual-host protected-read assertions and driver import correction). No push.

## Historical continuation: actual-host A3 repairs - 2026-12-03

- Scope remains CS-ADR-081 / [CORE-DELIVERY.md](../../../CORE-DELIVERY.md): the
  original eight actual-host cases, then exact submission/review/release and
  the combined human course. No new prerequisite phase or SDK redesign.
- The first replay (`host-solving-BQQ5Ir/report.json`) exposed a harness
  identity error: the activity uses the authenticated course-progress
  membership, while the observer queried the separate canonical enrollment.
  The typed driver now verifies actor/course and records both IDs. The existing
  one-baseline-attempt and no-academic-mutation assertions are unchanged.
- The next failures (`host-solving-09akAD`, `host-solving-z0HvL8`,
  `host-solving-1SSC5W`) reached the real learner but never finished worker boot.
  Temporary stage probes located acquisition after SDK/manifest loading, not
  React teardown or student execution. The actual Turbopack bootstrap returned
  HTTP 200 without COEP; only the old named-worker path had headers. The host
  now supplies credentialless COEP to `turbopack-worker-*` scripts. The same HTTP
  control confirms the header; probes were removed. No SDK/native/API changes.
- `host-solving-DiliWd/report.json` proves the worker repair advances through
  incorrect/correct public tests and personal output/comparison, then fails
  honestly at 320 px (349 px document). The Learning header brand now uses its
  compact icon with the full accessible name; navigation/search/notifications/
  account controls remain present. No overflow assertion or timeout was relaxed.
- Closing replay: `host-solving-RBdSya/report.json` passes all eight unchanged
  actual-host cases, with 24 screenshots at 1440/390/320 px, zero practice
  academic/authoring mutations, private leaks, remaining runtime workers or
  cleanup errors. All 15 recorded source/artifact hashes match. Owner and two
  independent enrolled Member sessions are real; `officialGrading` remains
  false. The existing supervisor ran the unchanged activity entry's driver and
  verifier, then stopped its owned API/web. Reports live under
  `apps/web/test-results/coding-surface-refoundation/`; retain the failed runs.
- Passed focused checks: driver and coding-surface strict types; 10 host
  contract tests; 449 coding-surface tests including StrictMode replay; 71
  routing/isolation tests; 19 Learning-shell/accessibility tests. Membership,
  missing headers and mobile brand regressions first failed; the StrictMode
  control passes without a runtime implementation change.
  Test/config imports were consolidated into the existing proxy suite after
  a native Parcel watcher failed in a second isolated thread; the default
  thread-pool rerun passes, without skips or changed assertions.
- Strict lint is NOT globally green: config has the same 23 diagnostics as
  HEAD; Learning shell has the same three diagnostics as HEAD (rule/message/
  column compared). Changed driver/tests and the surface test pass scoped lint.
  No suppression or unrelated hook/Webpack rewrite was added. A broader
  temporary proxy/config typecheck was stopped at about 4.2 GiB RSS to keep
  browser verification separate; this is not a full-web typecheck pass.
- The supervisor's actual API build (`dotnet build
  apps/api/Source/GameGuild.API/GameGuild.API.csproj --no-restore -m:1 -nr:false`)
  passes with zero warnings/errors. This is not the full solution/security
  suite or a production web build. No backend source changed.
- Required access gap is reproduced, not waived: the owner draft route uses
  `RequireCourseCapability(Edit)`, while `/coding-assignment/full` uses
  `AuthorizeCourseContentAsync(CourseContentManage)` and returns 403. Its web
  client collapses failure to null. Preserve `CS-HOST-PROTECTED-CODING-READ`;
  resolve the protected read and prove owner/collaborator/outsider/tenant access
  before closing the affected host gate. Do not substitute SystemAdmin or
  interpret null as an absent assignment.
- Additional observations are registered, not silently accepted: the public
  estimate banner has poor light-theme contrast; the missing-COEP failure also
  leaves failed-boot settlement/cancellation unqualified. Address the former
  with the next host feedback/access work and the latter through the existing
  technical-error negative gate, not a new SDK prerequisite/polishing phase.
- Next: repair the confirmed protected-read boundary and its error reporting,
  with independent owner/collaborator/outsider/cross-tenant regressions. The
  eight-case runtime proof passes; full host qualification does not. UX05-B/C
  and official part-04 acceptance remain pending. Canonical capability status and broader EMC03 gaps are
  unchanged; no official grading, whole-phase or human acceptance is claimed.
- Closing audit: 55 local links across the four updated planning files resolve;
  all 29 earlier finding IDs are retained, with four additional observations.
  `git diff --check` passes. Ports 3000/8080 have no remaining test listeners.

## Historical continuation: basic official flow - 2026-12-03

- User decision: CS-ADR-081 prioritizes one simple scalar function and one
  standard-I/O exercise through authoring, learner submission, official review,
  release and learner-visible results, with automated and human evidence.
  Delivery map: [CORE-DELIVERY.md](../../../CORE-DELIVERY.md). This changes sequencing,
  not architecture or full-program acceptance.
- Prior diagnosis committed: `554600adb1` adds the independent coordination
  diagnostic; `0948f72dcb` records contracts and evidence. All 16 closing audit
  hashes matched and diff checks passed before those commits. No push.
- Next action: run the existing A3 type/contract checks and unchanged eight-case
  actual-host harness listed in CORE-DELIVERY.md. Record the first causal
  failure, if any, and repair that owner before rerunning the same gate.
  Do not implement broader storage coordination before proving its necessity.
- Then: UX05-B/C exact submission, frozen review and released feedback; part-04
  official/security cases and the existing web lab with a combined two-exercise
  course. No extra prerequisite phases. Only the scoped core work may proceed
  before broader UX06/EMC03 closure; their full gates remain open.
- Remaining: directory B2-B/B3 unsupported/pending, retained SDL default and
  broader capability/artifact work still tracked. Shared IDE data is protected;
  scenario test data does not require speculative legacy migration. No storage
  redesign or blanket deletion is authorized by this scheduling decision.
- Validation of this revision is documentation-only. No fresh A3/runtime/API
  pass, full checkpoint closure or human acceptance is claimed. Canonical
  capability status is unchanged. The findings register retains all IDs.
- G-DOC audit: `git diff --check` exits 0. Node audit
  `/tmp/coding-core-plan-audit.mjs` checks 26 planning files, 244 local link
  targets, all 29 unchanged finding IDs/states, seven existing entry references,
  the unchanged eight A3 IDs and three atomic deliverables; exit 0, no failures.
  The first sandbox invocation could not spawn git (`EPERM`); the approved
  external retry passes. Local candidate report:
  `apps/web/test-results/coding-surface-refoundation/planning/core-delivery-audit.json`.
- Earlier continuation and its next-action/permission requests below are
  historical. The memory investigation remains closed in its bounded scope.

## Historical continuation: Emception independence checkpoint - 2026-12-01

- Decision: CS-ADR-054 and CS-ADR-062 replace the blanket upstream/retained-UI edit veto
  and automatic polishing schedule with SDK-first repairs, compatibility and
  public dependency boundaries. Necessary internal corrections are surgical
  in their architectural owner, with public-SDK and affected-consumer tests.
  Generic source/recipe/test changes do not require repeated permission.
  Complete extraction, then previously constrained work, then return to the
  paused phase. Plan:
  [Emception independence and reconciliation](../../../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md).
- Qualified prerequisites: CODE-EMC-00 passed. CODE-EMC-01 passed.
  EMC01-B is qualified; EMC01-C retirement and closing qualification are
  complete. The private executor owns the worker/build/mapper; launchers and
  CI select it. Archived locks/bundles retain their identities. Inventory:
  [INVENTORY.md](../../../emception-independence/INVENTORY.md). Authentication's
  former failure was corrected separately in `bfdb5c5115`.
- EMC02-A passed. EMC02-B passed. Finite/interactive input, native execution
  errors and local/official budget consumers retain their contract-first,
  real-runtime and backend proofs. Preserve all 12 extraction oracles unchanged.
- EMC02-C is partial. The first per-run repair remains qualified; the separate
  C2 shared-queue/subscription slice is qualified by 67 focused controls,
  37 public-SDK observations and nine actual standalone IDE observations,
  plus complete consumer/native/backend regressions. EMC02-C3 is qualified
  for bounded same-worker native execution, cancellation/replacement and
  measured resource ownership by 39 oracle controls and ten real observations.
  Do not repeat C2/C3 or infer C1 completion from them.
- Original EMC02-C1 failure: `graphics-gkGmUC/report.json` retains listeners
  18/21/24/27/30 and a 145,756,160-byte RSS increase beyond its 128 MiB bound.
  Zero workers do not waive either failure. Reconcile canonical SDL source/
  build prerequisites before selecting a proven artifact repair; do not patch
  retained bundles or fabricate compiler identity. This is distinct from the
  corrected observer-baseline error in the C3 test harness. CS-ADR-063's
  source/candidate proof now passes five cycles with 15 constant listeners;
  the default still fails at 18/21/24/27/30. Earlier RSS failures remain intact;
  `CS-EMCEPTION-RSS-OBSERVATION` now has a qualified, causally demonstrated
  test-observer repair below, not a claim of lower production RAM demand.
- Prior qualified C3 change scope: private SDK fixture/contracts/oracle/harness, its
  package script and documentation. No additional production SDK/IDE repair
  was needed. The preceding TTY/boot/shell and IDE input/state repairs remain
  committed and unchanged. Layout, compiler presets,
  toolchain binaries, product grading policy, API/auth/schema, routes/headers,
  dependencies and dev launchers are unchanged. The IDE still uses public
  SDK contracts; injected APIs and supplied terminals stay caller-owned.
- Prior C3 closing qualification: all 36 required commands exit 0. Exact commands are
  in [QUALITY-GATES.md](../../../emception-independence/QUALITY-GATES.md); current
  reports and unchanged-artifact audits are recorded immediately below.
  Existing opt-in smoke skips/advisories remain explicit. No full API solution
  build, production host cycle, whole-IDE or human acceptance is inferred.
  The prior real C2 SDK/IDE proofs are hash-verified, not claimed as fresh
  replays in this C3 batch.
- Ownership: generic testing remains in independent Emception. Official
  integration stays in private `grading-executor-code`; interactive execution
  stays in the client. `ui-emception` and its consumers remain preserved.
  Reconcile earlier accommodations in D and pass CODE-EMC-03 before resuming.
  Keep all dispositions in [the single findings register](../../../emception-independence/FINDINGS.md).
  Part 05 and its execution gates are archived proposals, not active
  prerequisites or a reason to defer necessary SDK/internal corrections.
- Resume point: UX05-A3 remains nonpassing, zero required cases completed in
  its last run. Its eight cases, UX05-B/C, UX06 and part-04 official/human gates
  remain required. CS-ADR-050 remains the specific nonpassing C3 exception.
- Routing: finite input repair required no new host route/headers. Interactive
  transport still declares isolation explicitly; the earlier Code-only route
  remains an unselected option. No blanket quiz/video COI change is authorized.
- Prior planning revision: planning Markdown only. No production repair, build, runtime
  test, artifact replacement or new passing capability is claimed. Preserve
  all 26 original finding IDs/states and original evidence; the old register path only
  redirects. Actual SDK work resumes at the next action after this review.
- Current user-directed investigation: causal memory diagnosis and bounded
  observer repair are qualified under [the investigative protocol](../../../emception-independence/MEMORY-INVESTIGATION.md).
  Paired observations plus an actual V8 execution trace and matched native-only
  clang control establish post-Worker optimization outside SDK ownership.
  The corrected test observer waits for bounded CPU quiescence, not a chosen
  RSS. Strict types, 178 focused controls and the real 512-MiB retained-memory
  negative pass. `compiler-preloaded/browser-KHSVt7` passes five exact frontend
  cycles at 484-496 MiB settled RSS, with 15 listeners, zero workers and
  28-36 ms cleanup; the same run preserves its failing early RSS comparison.
  Full compiler-only, canvas-only and actual coding graphics pass five cycles
  each. The retained default still fails its listener check, as required.
  Six public-package typechecks, full serial package regressions and 32
  consumer controls pass. No production SDK/IDE or native artifacts change.
- EMC02-D3-A and D3-B1 are qualified: the six public entry/dependency graphs
  and unsuppressed SDK lint inventory are recorded in
  [ENTRY-POINT-CONTRACT.md](../../../emception-independence/ENTRY-POINT-CONTRACT.md).
  Coding's workspace presets now consume the existing core public subpaths.
  Two actual Vite graph controls, ten preset/clone controls, all 448 surface
  tests, its strict typecheck and changed-file strict lint pass. No SDK entry,
  IDE implementation, runtime policy or native artifact changes are needed.
- EMC02-D3-B2 is qualified under
  [MODULE-LOADING-CONTRACT.md](../../../emception-independence/MODULE-LOADING-CONTRACT.md).
  Actual Turbopack RED rejects valid runtime-created modules; Vite RED retains
  their URLs. A minimal generic SDK import/lifetime repair passes all 28 actual
  page/Worker cases. Two redundant internal dynamic edges are removed; the
  actual authoring graph now passes its strict ineffective-import assertion.
  Nine real independent IDE cases, complete SDK regressions and affected
  coding/retained-UI regressions pass. No SDK/IDE public API is removed.
- EMC02-D3-C1 is qualified under
  [STRICT-SDK-CONTRACT.md](../../../emception-independence/STRICT-SDK-CONTRACT.md).
  Public type negatives first reject the old listener/filesystem contracts;
  explicit optional capabilities then replace the core overlay's casts without
  changing routing, fallbacks, errors or headless I/O. All 303 core tests,
  six public typechecks/builds, SDK regressions, nine fresh real IDE cases,
  14 actual public-SDK cases, 448 coding and 27 retained-UI tests pass.
- EMC02-D3-C2 is qualified: precise node/stream operations, signed/unsigned
  native byte views and the runner's type-only composition pass 26 public
  type assertions, 25 VFS controls, all public builds/typechecks and SDK/
  consumer regressions. Fresh independent IDE `browser-i5DWxD` passes nine
  cases; public SDK `vite-4uIJOa` passes 14. No native artifact/ABI changes.
- EMC02-D3-C3 is qualified: React acquisitions project the current generation,
  subscriptions follow committed props, terminals release their timers/input,
  and an unused dock ref/prop is removed. Thirteen independent browser controls,
  eight portable lint-policy controls, six public builds/typechecks, full SDK/
  consumer regressions and nine actual native IDE cases pass. The same 105-file
  lint inventory is now clean. General rule severities/options remain identical;
  framework-only rules no longer apply to this independent SDK.
- EMC02-D4-A is qualified under
  [DIRECTORY-REMOVAL-CONTRACT.md](../../../emception-independence/DIRECTORY-REMOVAL-CONTRACT.md).
  The unchanged volatile directory-removal oracle passes. Explicit metadata
  completeness and typed removal outcomes prevent partial-cache deletion and
  cache loss on refusal. Real cold IndexedDB preserves unseen child bytes;
  nine native IDE cases and all affected consumer regressions pass.
- EMC02-D4-B1 is qualified: the optional async backend capability checks and
  deletes in one real IndexedDB transaction, invalidates cache only on commit,
  propagates failures and guards overlapping local mutations. Seventeen real
  persistence cases, unchanged D4-A oracles, complete core/browser suites,
  six public typechecks and nine native IDE controls pass. CS-ADR-078 applies.
- EMC02-D4-B2-A is qualified: asynchronous overlay routing supports one mutable
  owner against an immutable, complete, absent counterpart, or an identical
  backend/path. LazyFS owns its namespace metadata. Twenty-one core controls,
  ten actual IndexedDB overlay cases, all retained B1/D4-A oracles and nine
  independent native IDE controls pass. CS-ADR-079 applies.
- Historical next action, superseded by CS-ADR-081: resolve the EMC02-D4-B2-B storage-ownership scope decision for
  `CS-EMCEPTION-VFS-DIRECTORY-REMOVAL`, then specify and qualify coordination of
  independently mutable namespaces. Eight real diagnostic controls now reject
  stale snapshots, cross-database rollback and removal-only cooperative locks;
  see [the investigation](../../../emception-independence/DIRECTORY-COORDINATION-INVESTIGATION.md).
  Proposed broader persistence ownership/preservation design awaits the user's
  scope answer. No production storage/mutation change is made. Follow with
  B3's actual syscall/ABI integration with a canonical local candidate. Ordinary
  cache-backed stat/readdir and sequential deletion are not an atomic protocol.
  Default `/tmp` and `/home` still explicitly refuse removal under the partial
  persistent write layer; their bytes/metadata are retained by required tests.
  Single-owner support does not close B2 or the whole removal finding.
  This work is mandatory before EMC03, not postponed to polishing. No lint
  suppression or weaker general rule is allowed. Preserve
  the deliberately conditional terminal boot boundary and its visible advisory
  in the standalone IDE composition; do not force a rewrite for a heuristic.
  Lint acceptance does not qualify all SDK behavior. Do not repeat the memory
  investigation without new contradictory evidence. Retain the bounded
  observation regression and real transient RAM cost; no universal memory or
  release acceptance is inferred. D1's archive repair still does not certify
  retained truncated archives; C1's candidate does not replace the default.
  Earlier ABI/filesystem accommodations remain owned reconciliation tasks.
  Complete D and CODE-EMC-03 before original A3/UX05; no part-05 gate is inserted.

### EMC02-D4-B2-B coordination diagnosis - 2026-12-03

- Committed B2-A in `43cb05200e` (SDK/tests) and `e8acb38cc9`
  (contracts/evidence), after all 35 recorded hashes matched. No push.
- New diagnostic only: eight actual browser observations pass in
  `directory-coordination/browser-CWiJ8R`; the same initial two observations in
  `browser-N1BjPH` were strengthened to prove continuously nonempty directories.
  Source-independent runner, isolated data, real IndexedDB/Worker/Web Locks;
  report explicitly sets `coordinationQualified: false`.
- Retained unchanged runtime gates: 31 results pass, no skips. Reports:
  `overlay-directory-removal/browser-fneKk8`,
  `persistent-directory-removal/browser-aXZL8W`,
  `directory-removal/browser-GfYISh`, and original `EMC-FS-RMDIR`.
- Strict lint and diff checks pass. No SDK production/interface/storage/layout,
  native asset, dependency, product or API changes. No fresh whole-IDE/native
  compile or consumer suite is inferred from this diagnostic-only slice.
- Closing hash/scope/report audit:
  `apps/web/test-results/emception-strict-sdk/d4b2b-closing-audit.json` passes.
- Historical stop-and-ask, superseded by CS-ADR-081: safe completion needs a broader storage/ownership contract or
  an explicit minimum-scope revision. Neither is implicitly authorized by
  passing diagnostic tests. No fake support or phase-05 deferral. New diagnostic
  and docs were subsequently committed in `554600adb1` and `0948f72dcb`;
  B2-B/B3 remain pending, but no longer impose the blanket pause above.

### EMC02-D4-B2-A single mutable overlay owner - 2026-12-03

- Prior work committed in `5578adb133` (persistent backend and tests) and
  `3d0914b69e` (B1 contracts/evidence). All 19 recorded source/report/artifact
  hashes matched before committing. No push performed. B2-A was subsequently
  committed in `43cb05200e` and `e8acb38cc9` after its 35 hashes were verified.
- Contract-first: three public-type RED diagnostics, then interface-only
  acceptance; actual browser RED `overlay-directory-removal/browser-hRxAL4`
  fails ten cases on the missing method. The first direct core invocation was
  sandbox-inconclusive; the isolated committed-source baseline confirms 21 RED.
  A retry mock initially reused its resolved first result; the fixture was
  corrected without relaxing the expected operation. Final same 21 controls pass.
- Source: optional generic metadata immutability, LazyFS namespace/type snapshot,
  single-owner async overlay routing and pending-removal/mount reservations.
  Existing sync routing remains non-yielding. No ordinary cache query authorizes
  a destructive operation, no backend error is swallowed, and no removal falls
  back to a second layer after failure. Two mutable namespaces remain refused.
- Real overlay proof `overlay-directory-removal/browser-EVjRPE` passes ten cases:
  both owner directions, mount-relative paths, cold child retention, abort/retry,
  caller manifest mutation, same backend, roots/mounts and explicit unsafe-pair
  refusals. B1 `persistent-directory-removal/browser-l3vEZV` passes all 17 cases;
  unchanged D4-A `directory-removal/browser-HJqZO9` and EMC-FS-RMDIR also pass.
- Regressions: 339 core tests and 243 browser tests pass, with one existing
  browser-unit opt-in skip. Six public typechecks, public types and strict
  seven-file lint pass. Real independent IDE `input/browser-6oQRT4` passes nine
  controls, no page errors, both contexts closed with zero workers; its bundled
  worker contains the new source. Existing standalone bundler advisories remain.
- Audit/evidence: `apps/web/test-results/emception-strict-sdk/d4b2-*`, including
  `d4b2-closing-audit.json`. Native manifests/executor hashes and original oracle
  assertions remain unchanged. No IDE UI, product policy, API/schema, dependency,
  dev launcher or native artifact change. No full host/API build, renewed memory
  qualification, native persistent rmdir or official grading acceptance claimed.
- Next B2-B must establish safe coordination for the actual default mixed
  composition, not declare a cache empty or ignore the write layer. Keep that
  gate before B3 and EMC03; do not defer it to the archived polishing plan.

### EMC02-D4-B1 persistent backend transactions - 2026-12-03

- Previous work committed separately: `09aef7f424` authoritative synchronous
  removal/tests and `93baeb732a` D4-A evidence/contract. The prior audit's 24
  hashes were verified. No push performed. B1 was subsequently committed in
  `5578adb133` and `3d0914b69e` before B2-A.
- Contract-first: DIRECTORY-REMOVAL-CONTRACT.md and CS-ADR-078. Public RED has
  four diagnostics; the optional contract passes before runtime implementation.
  Actual Chromium/IndexedDB RED `persistent-directory-removal/browser-Sv3VKX`
  fails all 15 initial cases on the missing method. Two additional adversarial
  request-error/guard-release cases are retained in the final 17-case suite.
- SDK change: IDBFS checks stored entry and descendant keys in one readwrite
  transaction; only completion invalidates its cached entry and resolves success.
  Abort after request success preserves both views. In-flight overlapping writes
  prevent removal; overlapping mutations during removal fail before mutation.
  Unrelated paths remain usable. No recursive removal or general write-method
  durability/cache-coherence guarantee is added.
- Actual persistence: `persistent-directory-removal/browser-mMxzW9/report.json`
  passes 17 cases: cold/reopened data, descendants/Unicode, root/file/missing,
  cached-only uncertainty, rollback, request failure, closed database, retry,
  local mutation/removal overlap, unrelated paths and external transaction order.
  All required cases run. The original D4-A controls also pass unchanged;
  `directory-removal/browser-K9zo9L` preserves its mixed-overlay refusal.
- Regressions: 318 core and 243 browser tests pass; the browser's one existing
  opt-in skip remains. Six public typechecks, public types, affected builds and
  strict changed-file lint pass. Native IDE `input/browser-tDjWyl` passes all
  nine controls in 200 seconds, no page errors and zero workers in both closed
  contexts. Existing standalone bundler advisories remain visible.
- Scope: only the independent filesystem interface/backend and tests change;
  generic usage/limits are documented in `tools/emception/docs/vfs.md`. No IDE
  layout/presets, frozen artifacts, private executor, product policy, API/schema,
  dependencies or dev launchers change. No full host/API build, renewed memory
  qualification or product end-to-end acceptance is inferred.
- Evidence: `apps/web/test-results/emception-strict-sdk/d4b-*` and the real
  reports above. Next B2 must not treat ordinary cache-backed stat/readdir as
  authoritative or assume cross-database atomicity. B3 must inspect the actual
  syscall ABI: shared ASYNCIFY_IMPORTS currently lacks directory removal. A JS
  promise callback cannot alone qualify native support. Preserve both original
  safety oracles, frozen artifacts and pending EMC03/A3/03/04 gates.

### EMC02-D4-A authoritative volatile removal and persistent safety - 2026-12-03

- Existing work committed separately: `820e56fc2b` React/IDE lifecycle,
  `49873220d8` portable lint, `0648128dc6` C3 qualification. No push performed.
- Contract/decision: DIRECTORY-REMOVAL-CONTRACT.md and CS-ADR-077. Public
  contract RED has six diagnostics; additive interfaces pass before runtime
  repair. The first behavioral run was sandbox-blocked, not a valid RED.
  An isolated copy of HEAD compiled afterward confirms 31 failing controls
  and 24 preserved passes; repository source/builds were not replaced by it.
- Minimum repair: optional complete-metadata declaration and typed synchronous
  directory operation; preserve file-only deletion. Overlay checks roots,
  mounts, both layers, visible type/children and overlap before dispatch.
  IDBFS only removes authoritatively in volatile mode; LazyFS remains readonly.
  Native VFSFS preserves cached children until confirmed removal and propagates
  errno/exceptions instead of swallowing failures. No async I/O is scheduled.
- Current tests: 55 focused controls, unchanged `EMC-FS-RMDIR`, six public
  builds/typechecks, public type tests, 260 script/318 core/243 browser/seven
  custom-element/47 IDE tests pass. Browser retains one existing opt-in skip.
  Strict lint covers 105 production plus five test files with zero diagnostics.
  Coding-surface typecheck and 448 tests pass; retained UI passes 27 tests.
- Real browser: `directory-removal/browser-AEOeP3/report.json` shows a cold
  persistent child absent from cache but present in IDB with byte 42, retained
  after refusal. Also proves volatile deletion and default mixed-layer refusal.
  This is persistence-safety evidence, not successful persistent deletion.
- Actual native IDE: `input/browser-ZhW51o/report.json` passes all nine unchanged
  cases in 190 seconds, no page errors, both contexts close with zero workers.
  Native artifacts/manifests/extracted executor retain their frozen hashes.
  Existing standalone directive/dynamic-import and jsdom canvas advisories
  stay visible; no release, full host, memory or official grading claim.
- Evidence: `apps/web/test-results/emception-strict-sdk/d4-*`, including
  `d4-original-directory-failure.json`, the baseline RED, final regressions,
  real browser/native reports and `d4-closing-audit.json`. The original oracle
  retains its output filename `c2-directory-removal.json` for its new pass.
- Remaining: D4-B must reconcile real persistent transactions, failures/races
  and async/native integration. The default mixed overlay currently returns
  unsupported even for `/tmp` rmdir; programs using that operation may receive
  ENOSYS. Do not claim basic IDE compatibility resolves this limitation.
  Other filesystem/ABI/artifact work, EMC03 and original A3/03/04 gates remain.

### EMC02-D3-C3 React/IDE lifecycle and portable lint - 2026-12-03

- Contract: [STRICT-SDK-CONTRACT.md](../../../emception-independence/STRICT-SDK-CONTRACT.md),
  CS-ADR-076. Four actual lifecycle RED cases precede repair; keep fixture-only
  resolution/getter/timer setup errors separately. Current React/IDE contracts
  typecheck before implementation. No public signature or peer floor changes.
- Minimum repair: generation-keyed hook state prevents stale API exposure and
  drops obsolete references; sync/async factory errors share the error result.
  Terminals retain current callbacks without rebooting and cancel owned fits/
  scratch subscriptions. Dock cleanup removes only unused internal data.
- Lint: captured TS/TSX/MJS general rules/options retain exact equality. Eight
  policy controls pass, including negative type/effect/ref/accessibility cases.
  Seven existing locked development resolutions replace the inherited Next
  preset. YAML audit confirms only the Emception importer changed; frozen
  offline installation succeeds. No snapshot, other importer or host lint change.
- Focused browser: `tools/emception/packages/ide/test-results/lifecycle/browser-MEngR1/report.json`
  passes all 13 stable cases; initial actual RED is `browser-N0sMzi`. Fresh
  native IDE: `tools/emception/packages/ide/test-results/input/browser-2UYoMO/report.json`
  passes nine unchanged scenarios with zero workers in both closed contexts.
  Desktop/mobile reviewed; preexisting narrow mobile clipping remains explicit.
- Gates pass: six public builds/typechecks, final React rebuild, 260 script,
  303 core, 228 browser (one existing opt-in skip), seven custom-element,
  47 IDE tests, coding strict types/448 tests, retained UI 27 tests and strict
  source/test lint. Full-source selection: 105 files, zero errors/warnings.
  Logs and closing audit: `apps/web/test-results/emception-strict-sdk/c3-*`.
- The first metadata-based offline install failed on an outdated cached registry
  version list; reuse of existing resolutions passes frozen installation.
  Preserve that log and the visible npm/Vite/conditional-boot advisories.
- Separate directory-removal oracle remains nonpassing and mandatory before
  EMC03. Frozen manifests/executor and native/compiler bytes are unchanged.
  No new memory, Turbopack, API build, original A3, host or official grading
  acceptance. Next: generic filesystem repair, remaining ABI/artifact work,
  then EMC03 and the paused A3/03/04 sequence. No part-05 deferral.

### EMC02-D3-C2 native filesystem contract and compatibility - 2026-12-02

- Earlier qualified C1 committed at user request: `fb88780d52` (core types,
  tests and API documentation), `441e408303` (specification/evidence/handoff).
  No push. The C1 closing source/distribution/frozen hash audit remains valid.
- Qualified C2 implementation/tests committed in `77ac0c7833`; includes the
  explicitly failing directory-removal source reproducer, not a fixed claim.
- Contract RED: 20 diagnostics against the old public FS parameter/tables.
  Actual retained clang glue (`6dedc42b...309c32`) confirms root creation,
  partial initial operation tables, node-valued mount return and signed
  `HEAP8` calls. Four additional signed-view type negatives precede that
  refinement; the final public fixture passes all 26 assertions.
- Type the existing eight node/seven stream operations and owner-specific
  metadata/attributes. The runner composes that type without changing its
  process methods. Remove obsolete casts/directives and explicitly discard
  the three already ignored mmap/msync arguments, retaining their arity.
  No new public entry/dependency, runtime protection or RAM limit is claimed.
- Contract-only normalized JS matches the previous owners exactly; final JS
  still matches after removing only the three parameter-discard statements.
  Reports: `c2-contract-equivalence.json` / `c2-runtime-equivalence.json`.
- All 24 initial behavior controls pass before cleanup; final suite adds
  actual signed read/write/msync views (25). Preserve initial fixture-only
  timestamp/buffer/mount setup failures, not classified as SDK behavior RED.
- Final gates: six public builds/typechecks, public type tests, serial SDK
  regressions (252 script, 303 core, 228 browser plus existing opt-in skip,
  seven custom-element, 47 IDE), strict five-file lint, coding typecheck/448
  tests and retained UI 27 tests all exit 0. No rule configuration changes.
- Fresh actual IDE:
  `tools/emception/packages/ide/test-results/input/browser-i5DWxD/report.json`:
  nine cases, both owned/injected contexts close with zero workers. Public
  SDK `apps/web/test-results/emception-module-loading/vite-4uIJOa/report.json`:
  14 page/Worker cases, no uncaught errors or remaining owned URLs/workers.
- Full-source lint still exits 1: 105 files, two errors/five warnings in four
  React/IDE owners. Preserve `emception-strict-sdk/c2-source-lint.json`, all
  `c2-*` gate logs and existing framework/npm/directive/boot/jsdom advisories.
  Closing audit verifies 22 current source/distribution/frozen hashes and the
  fresh IDE/SDK reports, with explicit false states for full lint and directory
  removal. Five changed code/test files lint clean; `git diff --check` passes.
- Separate confirmed defect, not a C2 pass: `EMC-FS-RMDIR` still exits 1.
  Its real mounted IDBFS directory survives after the local child is removed;
  `c2-directory-removal.json` records `passed:false`. The source reproducer is
  checked in, unskipped, with the expected backend-removal assertion intact.
  Specify safe generic directory removal and prove native/backend compatibility
  in mandatory EMC02-D filesystem work before EMC03; no polishing deferral.
- Frozen manifests/executor retain their hashes. No IDE layout, compiler,
  preset, artifact, host routing, auth/schema, grading policy or dev command
  change. No full API build, whole-SDK/filesystem, original host, official
  grading or native-memory acceptance is inferred. Resume D3-C3, then the
  remaining generic filesystem/ABI/artifact work and EMC03 before A3/03/04.

### EMC02-D3-C1 core types and capability ownership - 2026-12-02

- Contract-first specification and atomic C1/C2/C3 boundaries are in
  `STRICT-SDK-CONTRACT.md`. Public `tsd` initially fails with 19 diagnostics,
  including two missing expected errors for mismatched removal callbacks.
  Interface-only changes pass before runtime implementation changes.
- Add the existing optional sync/clear capabilities to `IFileSystem`, with
  explicit path/data/result types; async-only backends remain valid. Replace
  untyped dynamic method dispatch/casts with typed capability checks in
  `OverlayFS`, preserving receiver binding and every fallback. Mirror worker
  registration overloads in removal; native browser worker assignment passes.
  Headless echo explicitly discards its existing boolean parameter, with no
  terminal, input or output acquisition. No new dependency or product import.
- Twenty-two initial behavior controls pass before implementation; the final
  suite adds empty-file cache shadowing and strengthens clear assertions
  (23). Full closing core regression passes 303 tests with no skips. The
  public type negatives reject incorrect callbacks, paths, values and async
  clear results while accepting async-only/partial backends and native Worker.
- All six public typechecks/builds and serial SDK regressions exit 0. SDK
  script controls pass 252 tests, browser 203 plus its existing opt-in skip,
  custom element seven and IDE 47. The serial suite's earlier core run has
  302 tests; the final complete core run includes the additional test (303).
  Coding strict typecheck/448 tests and retained UI's 27 tests pass. All six
  changed/new code/test files lint clean with inline configuration disabled.
- Fresh real IDE report:
  `tools/emception/packages/ide/test-results/input/browser-SsyXIF/report.json`:
  nine cases pass, both owned/injected contexts close with zero workers.
  Fresh public SDK report:
  `apps/web/test-results/emception-module-loading/vite-885EsR/report.json`:
  14 exact page/Worker cases pass, restored globals, released URLs and zero
  remaining workers. No fixture or real-runtime oracle was weakened.
- Evidence logs are under `apps/web/test-results/emception-strict-sdk/c1-*`.
  `c1-closing-audit.json` verifies 13 source/distribution/frozen hashes, both
  fresh runtime results, no suppressions in the six changed code/test files
  and the exact remaining lint counts. `git diff --check` passes.
  Same full-source lint selection: 105 files, eight errors/eight warnings,
  exit 1. C1 removes 17 errors/one warning in the core; the five remaining
  browser/React/IDE owners are still required C2/C3 work. Existing framework,
  npm, standalone client-directive and conditional IDE boot advisories remain
  visible. No claim of whole-SDK lint, production host or full API build.
- Frozen manifest hashes remain `f4b9f794...581dd8`; executor remains
  `82c863ef...7c93d9`. No IDE layout, runtime/compiler/ABI preset, native
  artifact, host route, API/auth/schema, grading policy or dev command change.
  The earlier native-memory investigation is not rerun or reinterpreted.
  C2, C3, remaining filesystem/ABI work and EMC03 precede original A3/03/04.

### EMC02-D3-B2 generated module loading and compatibility - 2026-12-02

- Earlier qualified work committed at user request: `86efbea167` (pure preset
  consumption/tests), `ebdb1b5ff3` (inventory, contract and handoff). No push.
- Qualified SDK implementation commits: `743827d25d` (native module loading,
  owned URL cleanup and real public-consumer controls), `c271ca32d0` (two
  redundant internal dynamic edges and the stricter authoring graph oracle).
- Contract/schema precede implementation: strict observation types plus
  `MODULE-LOADING-CONTRACT.md`. Public built `ToolRunner`/VFS run small
  synthetic JavaScript modules on page and Worker. Native imports, top-level
  await, stdin, distinct output channels, process exit, throw/syntax/missing
  errors, repetition and exact URL/global ownership are independent oracles.
- Actual RED: `vite-YppNVG` revokes zero module URLs after correct execution;
  `turbopack-VW4J5C` returns exit 1 on both threads with `Cannot find module as
  expression is too dynamic`. Fixture-only alias/proxy/package/path setup
  failures remain preserved and are not counted as SDK defects.
- SDK repair: preserve native browser import using the glue loader's existing
  Vite/Webpack/Turbopack declarations; keep per-run module URLs and revoke
  dependency/builtin URLs in `finally`, including partially built graphs.
  Restore globals as before and release run-owned VFS/module references.
- Actual graph RED/GREEN: two already-static dependencies were redundantly
  imported dynamically. Direct `WorkerClient` and pure preset imports remove
  those warnings without moving coding's external runtime into its static
  entry graph. The original Node facade/phase/error/input controls still pass.
- Final proof: `vite-c0hrkJ` and `turbopack-MOLbA7`, Chrome 158.0.8127.88,
  each pass 14 exact cases with one real Worker, zero remaining Workers,
  restored globals and no remaining owned URLs. The external Next project
  stages byte-checked public distributions and existing dependencies, with no
  SDK source aliases, host proxy/auth, API, compiler or new package install.
- Compatibility: all six public builds and typechecks, public `tsd` tests and
  serial package regressions exit 0. Independent actual IDE report
  `tools/emception/packages/ide/test-results/input/browser-QJO88U/report.json`
  passes all nine unchanged cases, including injected API and owned cleanup.
  Coding passes 448 tests/typecheck; retained UI passes 27 tests. Strict lint
  on the three SDK owners and all new/changed test files passes without inline
  configuration. Existing opt-in SDK skips, jsdom/npm/framework advisories
  remain explicit.
- Remaining advisory: standalone IDE already statically consumes the main
  browser entry, so the facade's conditional terminal boot import cannot split
  that entry in this composition. It preserves the Node-loadable facade path;
  both Node and actual IDE controls pass. The warning stays visible and is not
  evidence of a broken native import or a payload reduction. No new entry or
  bootstrap rewrite is justified merely to silence it.
- Whole-SDK lint recheck still fails with the same 25 errors/9 warnings, in the
  same eight owners. D3-C remains mandatory. Frozen manifest hashes remain
  `f4b9f794...581dd8` and executor bundle `82c863ef...7c93d9`. No native
  recipe/ABI/preset/artifact, grading policy, API/auth/schema, host route or dev
  command changes. No production memory improvement or original host gate is
  inferred. This URL-lifetime repair does not reopen or explain the separately
  closed native compiler-memory investigation.
- Closing audit verifies 25 current distribution/fixture/harness hashes for
  the two module reports and real IDE proof. All new contracts compile
  strictly, all 12 changed/new source/test files lint without suppressions,
  and `git diff --check` passes. Each browser/server is owned and closed by
  its test, including the externally staged temporary Next consumer.

### EMC02-D3 public entry inventory and preset consumer repair - 2026-12-02

- Contract first: D3-A/B1/B2/C specifications, directory/import boundaries,
  prohibited shortcuts and terminal gates are in `ENTRY-POINT-CONTRACT.md`.
  Actual unsuppressed ESLint inventory covers 105 production source files and
  fails with 25 errors/9 warnings, preserved in the evidence directory. This
  successful inventory is not a passing lint gate.
- RED: real Vite 8.3.4 builds show that workspace data parses 123 modules,
  including 13 IDE and 25 browser modules. The actual authoring fixture also
  statically reaches those browser modules and reports three ineffective
  dynamic imports. Both new graph assertions fail before the consumer repair.
  Initial test-harness assumptions about Vite's array result were corrected
  before that behavioral RED; they are not counted as product defects.
- Minimum repair: `workspace.ts` imports `PRESETS` from
  `emception/workspace-presets` and `WorkspaceConfig` from
  `emception/workspace-config`. Both exports already exist. Remove the obsolete
  IDE preset mock so interface tests consume the real public core data.
- GREEN: workspace parses 12 modules, zero IDE/browser/UI modules and no
  diagnostics. The authoring fixture reaches zero IDE modules, and the browser
  runtime has no static path from its entry. Its runtime chunks stay separate.
  Workspace output remains 25,863 bytes; the authoring output is also unchanged
  in bytes. The repair reduces dependency traversal and removes one warning;
  it does not establish a smaller payload or faster application startup.
- Qualification: two graph tests and all 448 surface tests (33 files) pass;
  the latter includes ten new real preset/content/clone-isolation cases.
  Surface strict typecheck and unsuppressed changed-file ESLint pass. Lint is
  run separately in the root and web contexts: the initial mixed invocation
  exposes a parser `tsconfigRootDir` ambiguity and is retained as a tooling
  failure, not repaired by weakening configuration. jsdom's existing canvas
  advisory remains visible; no actual graphics execution is inferred.
- Evidence: `apps/web/test-results/coding-surface-refoundation/bundling/`
  contains `before/{workspace,authoring}.json`, current reports and
  `sdk-lint-before.json`. Vite client-directive advisories and two SDK-internal
  ineffective imports remain visible and recorded. No Next production bundle,
  generated-module runtime behavior, actual host acceptance or SDK-wide lint
  pass is claimed. All SDK/IDE production files and retained binaries stay
  unchanged. Resume D3-B2, then D3-C and the remaining D/EMC03 obligations.

### Systematic memory investigation closure - 2026-12-02

- CS-ADR-071 qualifies a test-only correction: owned Worker teardown is not
  completion of V8's native optimization. Matched actual-work tracing and
  native-only reproduction establish this independently of SDK ownership.
  Exact source/arguments/object identities and rejected hypotheses are in
  [MEMORY-INVESTIGATION.md](../../../emception-independence/MEMORY-INVESTIGATION.md).
- `resource-isolation/browser-polOoD` passes five full compilations at
  648-667 MiB and five canvas-only runs at 422-426 MiB. The consumer report
  `graphics-dbruwR` passes five cycles at 744-774 MiB, with desktop/mobile
  screenshots, moving pixels, input, output channels, 15 listeners and zero
  Workers. Teardown is 15-68 ms; the OS reserve stays intact.
- Real negative `leak-observer/browser-yZwLDd` retains/detects 512 MiB until
  roots are removed and refuses live Workers without killing their heartbeat.
  `graphics-szIK43` completes five cycles and exits 1 solely for the old SDL
  listener leak (18/21/24/27/30). This is expected negative calibration, not
  a hidden failure or a newly approved default artifact.
- All 178 focused controls, strict diagnostic TypeScript/checkJs, exact-file
  lint, six public typechecks and complete serial `test:packages` exit 0.
  All 32 consumer tests pass unchanged outside restricted subprocess capture;
  preserve the initial sandbox empty-stdout failure. Existing opt-in smoke
  skips and npm/framework advisories remain explicit. Four CPUs and serial
  heavy runs preserve OS headroom; no user services are stopped.
- No production SDK/IDE/core, compiler flags, native artifacts, host routes,
  API/auth/schema, dependencies or dev launcher changes. No transient RAM
  reduction, full API/Next build, fresh standalone IDE UI or whole-host
  acceptance is claimed. Keep EMC03 and the original UX05/part-04 gates.
- Closing audit: 66 report/source/build/frozen-artifact hashes match, including
  the actual harnesses and independent memory/listener negatives. Markdown
  parsing validates 74 documents, 351 local links and 115 tables. Whitespace
  validation (`git diff --check`) passes and no investigation test process remains.
- User-requested closure: commit the investigation and observer repair, without
  starting D3 or pushing. Transient RAM demand is not reduced or accepted for
  every learner machine; real-use validation must distinguish first startup,
  warm recompilation and reopening. This is not an unresolved SDK-leak claim.

### EMC02-D2-C5 offline native ownership - 2026-12-02

- Entry: clean `56200ac50d`, eleven local commits ahead of the remote. Only
  private offline diagnostic contracts/parser/controls and documentation change.
  No commit or push is requested in this continuation. No browser is launched.
- Contract-first: strict unknown-input types compile before implementation.
  The initial missing-parser control is RED, then 28 independent controls
  pass. The first actual offline inspection exposes valid zero-ID `swapper`
  system metadata; a dedicated RED/GREEN control permits it only in metadata,
  retaining positive identities for live events. With the zero compilation-ID
  control, 30 new tests plus the previous 101 pass, zero skipped. Strict types
  and exact-file lint pass; no suppression, new dependency or public API.
- The analyzer joins process plus compilation ID to the actual initiating
  thread, not the notification's pool thread or nearest worker closure. It
  distinguishes notifications from unidentified native execution scopes;
  malformed or missing origins/clocks, ambiguous lifetimes and conflicting
  identities fail closed. It does not observe or invent retained bytes.
- Actual derived evidence: `tools/emception/packages/browser/test-results/rss-trace-ownership/analysis-9ZmTYi/`.
  The one offline integration test passes and records current source hashes,
  the untouched 50,821,475-byte trace and both original report hashes. It
  explicitly retains the traced pass and the independent nontraced C4 failure;
  their clocks and allocations are never combined. All 317,242 events, five
  worker deletions, 20 origins and 39 notifications are accounted for.
- Fifteen origins are workers, five renderer-main. All 38 worker-origin
  notifications precede their respective deletion. The sole late marker is
  compilation ID 3, initiated on renderer-main thread 1 and emitted on pool
  thread 4, +1351.880 ms after the final deletion. None of 628 captured unowned
  native compilation scopes overlaps/follows that final deletion. V8's callback source can
  emit this marker for delayed caching; external semantic references are not
  version-matched allocator evidence for this Chromium binary.
- Correct CS-ADR-065's initial active-work interpretation without hiding its
  report or failure. This trace does not demonstrate compiler work after
  disposal, a native byte owner or universal reclamation. C2/C4's nontraced
  frontend RSS failures remain open. No safe production correction is proven.
- D2-C already allows an explicit nonpassing finding instead of an invented
  correction. Use that disposition, not a new recurring diagnostic subphase:
  inventory independent D3 entry/export/bundler/lint next. RSS remains an
  unresolved EMC03/affected-lifecycle obligation, not waived or routed to
  archived polishing. Preserve D/EMC03 and original UX05-A3/parts 03/04 gates.
- No SDK/IDE source, preset, engine flag, toolchain binary, frozen identity,
  host route/launcher, API/auth/schema or product code changes. Existing
  runtime proofs are audited as historical, not claimed as fresh replays.
- Closing: all six public-package typechecks and complete serial
  `test:packages` regressions exit 0, retaining existing opt-in smoke skips
  and npm/framework advisories. The read-only audit passes 73 documents, 344
  links, 12 anchors, 12 atomic tables/31 rows and 28 finding dispositions;
  current offline hashes, historical/runtime identities, the original RSS
  failures and frozen/default artifacts are verified. `git diff --check`
  passes. No full API/Next build, new live browser/host/IDE proof, release or
  canonical capability promotion is claimed. Changes remain uncommitted.

### EMC02-D2-C4 actual compilation after verified preload - 2026-12-02

- The requested C3 split is committed: `b2ab57d1d2` owns the independent
  preparation diagnostics; `fa25752f9f` owns evidence/handoff. No push.
- Contract-first continuation extends only the private preparation fixture
  and existing owner harness. The default C2 stages and C3 preparation modes
  stay intact. Explicit `preloaded-frontend` runs only the same verified six
  reads followed by one actual compilation with the original SDL source and
  public preset; no version-query warm-up, linker, canvas or extra wait.
- Strict contract compilation passes before implementation. The initial new
  controls are RED (22 prior pass, eight new fail because the owner is absent);
  the output-identity oracle is independently RED before its export exists.
  All nine new controls and the previous 92 then pass, with zero skips. They
  require exact read/write/compile order, source, command and object identity,
  and preserve tool/output/write/disposal failures. Strict implementation
  types and exact changed-file lint pass before the real browser begins.
- Actual evidence: `tools/emception/packages/browser/test-results/compiler-preloaded/browser-jrNiJk/`.
  Chromium 156.0.8078.4, same verified candidate, four CPUs, same document and
  five cycles. Every command matches C2 exactly and every object is 1,915
  bytes with SHA-256 `09e679a4d8cc361be8b2aa25582f5bbb1cb0fb9e3713aa77b275e0232854963b`.
  The original RSS gate fails at 1812.02/3890.98/3917.20/1849.29/1787.74 MiB;
  the overall command exits 1, one failed, zero passed/skipped. No favorable
  retry, hidden failure, higher baseline or changed threshold.
- Listeners remain at 15; all workers close in 6-36 ms. The OS reserve is
  intact, with 8631.84 MiB minimum available; no guard interruption. The exact
  six-bundle network set and absence of linker/canvas are verified. Renderer
  CPU/RSS continue changing after disposal, but correlation is not proof of
  an exact retaining allocator, engine task or safe SDK repair. All four
  recorded browser processes are confirmed gone; none unrelated is stopped.
- Compatibility: all six public-package typechecks and serial `test:packages`
  regressions exit 0, retaining existing opt-in skips/advisories. No production
  SDK/IDE source, compiler preset, engine flag, dependency, API/schema, host
  route/launcher or frozen/default artifact is changed. A Node-only exploration
  of the browser main export rejects its `.py` asset; the real fixture instead
  uses the existing browser bundler and public manifest subpath, not a runtime
  stub or a new Node-compatibility claim.
- C4 is bounded diagnosis, not a memory correction or full resource pass.
  Next C5 first analyzes existing native-task/trace evidence instead of
  repeating passing preparation controls. The exact native owner remains
  unproven. Keep all original RSS failures, remaining D/EMC03, UX05-A3 and
  parts 03/04 obligations; no archived part-05 deferral. The read-only closing
  audit passes 73 documents, 344 links, 12 anchors, 11 atomic tables/29 rows
  and 28 finding dispositions, including current and committed historical
  identities. `git diff --check` passes. C4 tooling is committed separately as
  `e73ea1cade`, followed by this evidence/handoff. No push is performed.

### EMC02-D2-C3 bounded frontend preparation - 2026-12-02

- Entry: clean `accd805ae3`, seven local commits ahead of the remote. No new
  commit or push was requested in that continuation. The typed contract and atomic
  resource sequence are specified before implementation; the initial control
  is RED because the preparation probe is absent.
- C3 uses only built public factory/preset/workspace/run/dispose APIs. A
  manifest-bound selector requires six actual frontend bundles, chooses one
  nonempty file per bundle (the real 115,139,913-byte clang WASM for clang),
  and verifies returned lengths/SHA-256. Only small metadata survives reads.
  The archive-only control never runs clang. The native control performs
  identical reads and then the actual clang version query with unchanged
  public SDL preload hints. It includes native preparation/FS prewarming, not
  actual source compilation and not an exact factory-only allocation proof.
- Twenty-two new independent controls pass; with the previous 70, all 92
  pass without skips. Missing bundles/URLs/identities, invalid files, wrong
  request sets, tool errors/timeouts/empty or fabricated version, owned
  disposal/errors and disposal during boot fail closed. Strict contracts and
  implementation typechecks pass without weakening types or suppressing lint.
- Actual evidence: `tools/emception/packages/browser/test-results/compiler-preparation/browser-z8BpXK/`.
  Chromium 156.0.8078.4, same verified candidate, four CPUs and original OS
  reserve. Both complete all five cycles: archives pass at
  453.10/452.21/450.81/450.86/450.92 MiB post-disposal RSS; native clang-info
  passes at 494.59/507.50/511.27/488.18/511.41 MiB. All have 15 listeners,
  zero disposed workers and 26-27 ms cleanup. Minimum OS headroom is
  14140.60 MiB; no interruption, skip, threshold change or favorable retry.
  The exact six-bundle request set agrees in both controls; no linker/canvas.
- Keep provenance explicit: a real diagnostic was started before the shared
  Next lint rule reported a forbidden local identifier `module`. The only
  post-start harness edit renames that local and its two references to
  `imported`, without changing an expression, branch or oracle. The executed
  source is preserved as `harness-before-lint.mjs` alongside the report;
  hashes and exact lexical-only transformation are checked independently.
  Current lint is clean. No heavy replay is used to obtain a better baseline.
  C2's older harness hash remains tied to committed `df76c6cac2`, not current
  code. Neither historical snapshot is claimed as a fresh current replay.
- Consequence: this batch does not reproduce C2's failure through archive
  loading or the native version path. It leaves actual frontend work and
  load/order/native scheduling interactions to isolate. V8's documented lazy
  and background optimizing compilation is a hypothesis, not established
  causation, and is not permission to change engine/compiler flags or waits.
- Closing: all six public-package typechecks and complete serial
  `test:packages` regressions exit 0, retaining the existing opt-in browser
  smoke skip and npm/framework advisories. The read-only audit passes 73
  documents, 344 links, 12 anchors, ten atomic tables/27 rows and 28 finding
  dispositions. It checks current probe/SDK identities, the exact lint-only
  harness rename, committed C2 history and original frozen/default artifacts
  and graphics assertions. All eight recorded browser processes are gone;
  no unrelated process is killed. `git diff --check` exits 0. No full API/Next
  build, host/whole-IDE browser replay, official grading acceptance, release
  or canonical capability promotion is inferred. The next requested commit
  split records diagnostics as `b2ab57d1d2`, then this evidence/handoff separately;
  all 92 controls and exact changed-code lint pass again before committing.
  No push is performed.
- D2-C3 is bounded diagnosis, not a memory repair or full resource acceptance.
  C4 must compare actual frontend work after the identical preload, preserving
  exact source/preset/object identity and original bounds. Do not rerun boot,
  linker or version controls merely for more passing reports. Keep all
  original RSS failures, default/frozen identities, D/EMC03 and UX05-A3 gates.

### EMC02-D2-C2 bounded compiler-stage isolation - 2026-12-02

- The requested C1 work is committed separately: `2d8df9a90a` owns independent
  compiler/canvas tooling; `13ab2643b7` preserves its evidence and handoff.
  No push, production SDK/IDE change or default artifact promotion.
- Contract-first continuation uses only built public `createEmception`,
  `TOOLCHAIN_PRESETS` and workspace/run/dispose APIs. Boot runs no tool;
  frontend compiles the unchanged SDL calibration source with the exact
  public arguments, but never links; linker consumes the exact object with
  the public linker arguments, but never loads clang. Each owns a separate
  browser, one document and five complete cycles. No canvas is instantiated.
- Twenty-one new independent controls pass, including exact object identity,
  malformed/missing transfer, nonzero exit/timeout/missing output, owned
  disposal/errors, simultaneous prepare, disposal during boot and tool-request
  isolation. With the previous controls, 70 tests pass without skips. Strict
  contracts compile before implementation; the initial test fails because its
  implementation does not yet exist. Strict implementation types and exact
  changed-file lint pass without suppression; one missing JSDoc parameter
  type was fixed, not waived.
- Actual evidence: `tools/emception/packages/browser/test-results/compiler-owner/browser-eBuL1N/`.
  Chromium 156.0.8078.4, same verified SDL candidate, four CPUs, serial
  browsers and unchanged OS reserve. Every control completes all five cycles.
  Boot passes at 358.07/360.21/360.67/360.82/359.42 MiB post-disposal RSS.
  Linker passes at 525.07/525.86/525.34/526.94/526.89 MiB.
  Frontend fails the original first-cycle RSS bound at
  1727.15/1686.66/3721.54/2420.80/1488.11 MiB; its late samples remain
  diagnostic and cannot replace that failure. The overall command exits 1
  with two passed/one failed, zero skipped; no favorable-baseline retry.
- All owners have 15 listeners, zero workers after disposal and 5-second
  cleanup compliance. The minimum OS headroom is 10461.04 MiB, with no guard
  interruption, so this is not the earlier environmental refusal. Request
  logs prove the intended native-stage separation. Some renderer CPU/RSS
  continues changing after frontend worker disposal; this does not identify
  the precise retaining native owner or distinguish decompression/cache work
  from native clang preparation/compilation by itself.
- Frontend object: 1,915 bytes, SHA-256
  `09e679a4d8cc361be8b2aa25582f5bbb1cb0fb9e3713aa77b275e0232854963b`.
  All five linker results are 5,201,213 bytes, SHA-256
  `da04d2b8df2f98292602d1defc2715db9f51dd288b0a3c41a5ffaac0a2148f05`,
  identical to C1's original producer/canvas executable. This is actual
  compilation/linking, not a version-query substitute or copied runtime.
- Closing: all six public-package typechecks and the complete serial
  `test:packages` suite exit 0; the existing opt-in browser smoke skip and
  npm/framework advisories remain visible. Probe snapshot: `df76c6cac2`.
  The read-only audit passes 73
  documents, 344 local links, 12 anchors, nine atomic tables/25 rows and all
  28 finding dispositions, including source/build/artifact identity and the
  unchanged original graphics assertions. All 12 recorded browser processes
  are confirmed gone. No unrelated process is stopped. No new production
  SDK/IDE change, host/API/Next build, official grading acceptance, full IDE
  browser replay, release or canonical capability promotion is claimed.
- D2-C2 is bounded diagnosis, not a production repair or full resource
  acceptance. C3 must isolate frontend bundle loading versus native compiler
  instantiation before deciding a safe owning correction. Preserve earlier
  failure reports, default/official artifacts, all remaining D/EMC03 and
  original UX05-A3/parts 03/04 obligations.

### EMC02-D2-C1 bounded owner isolation - 2026-12-01

- Entry: clean `46e2a04fda`, with the three requested D2 commits present.
  CS-ADR-066 and RESOURCE-OBSERVATION-CONTRACT specify compiler-only versus
  canvas-only observations before implementation. The private fixture imports
  built public Emception packages; no product module, private SDK import,
  runtime copy, global WebAssembly patch or production source change.
- Strict contracts compile first. Initial independent controls fail because
  the new oracle/observer are absent; after implementation all 49 focused
  controls pass: 22 resource/query, six weak-factory and 21 previous parser/
  trace controls. Strict implementation/type checking and changed-file lint
  exit 0 without suppression. The original consumer's SDL calibration source
  is byte-identical by TypeScript AST comparison, without importing it.
- First isolation evidence: `tools/emception/packages/browser/test-results/resource-isolation/browser-dhWwp1/`.
  `compiler.json` completes five cycles without creating a canvas. Only RSS
  fails: 644.73/2804.92/1305.66/1664.96/3830.41 MiB; listeners stay at 15,
  workers reach zero and cleanup takes 9-55 ms. No main-realm WASM memories
  are observed after disposal. In some cycles RSS drops substantially later
  while renderer CPU increases. This proves compiler-only preparation can
  reproduce the problem, not its precise native cause or a safe SDK repair.
- That batch's canvas starts, renders and responds to Space, then stops
  responding during a full-heap WASM query; its renderer disappears. The
  test also transferred millions of per-number automation arguments. Only
  its owned browser is terminated to complete cleanup. Keep the failed
  report; do not attribute this diagnostic failure to SDK canvas disposal.
  Replace the heavy transport with exact base64 bytes and the live full-heap
  scan with weak references at the public CanvasRuntimeDependencies boundary.
  Six independent controls protect factory context/result/arguments/errors
  and URL ownership. No production SDK or IDE behavior is replaced.
- Current evidence: `tools/emception/packages/browser/test-results/resource-isolation/browser-7oDWYP/`.
  `canvas.json` passes all five cycles in one fresh document on Chromium
  156.0.8078.4, using the exact producer artifact and no compiler/asset fetch.
  RSS: 421.81/424.52/424.69/425.77/426.36 MiB. Moving marker, exact background,
  Space/stdout separation, 15 listeners, zero workers and 2-7 ms cleanup pass.
  One 262,144-byte program memory remains weakly observable after each stop,
  without accumulating across five cycles. This is bounded observation, not
  proof that every graphics root/allocation is immediately reclaimed.
- The same batch's `compiler.json` records two completed cycles, then the
  unchanged OS-headroom guard closes the browser during the third build at
  4539.58 MiB available. Its exit remains 1, not a skip or a completed five-cycle
  pass. The canvas still runs independently using the already-verified exact
  artifact. Do not retry the heavy control for a favorable memory baseline.
- Artifact identity in both producer/consumer: WASM 5,201,213 bytes,
  SHA-256 `da04d2b8df2f98292602d1defc2715db9f51dd288b0a3c41a5ffaac0a2148f05`;
  glue 217,596 bytes,
  SHA-256 `a75cb4a96d148bb103b70f47ea421134c2866c2a648263654e28c8d0ca975185`.
  Current fixture/SDK/artifact hashes are checked; historical report hashes
  retain their original snapshots. Frozen manifests, locks, candidate and
  original product graphics harness/assertions remain unchanged.
- Current small real diagnostic control: `tools/emception/packages/browser/test-results/rss-diagnostics/browser-uyYNhX/report.json`.
  Four observations preserve reachable 512 MiB and the worker heartbeat,
  detect the exact 256-MiB WASM object, release its query roots and reclaim
  the dropped allocations. This Chrome 158 control is separate from the
  actual Chromium 156 canvas weak observer; do not conflate their scope.
- Closing checks: all six public-package typechecks and complete SDK
  `test:packages` regressions exit 0, with the existing opt-in smoke skip and
  npm/framework advisories visible. The read-only audit passes 73 documents,
  344 local links, 12 anchors, eight atomic tables/23 rows and all 28 finding
  dispositions; it checks current source/build/artifact hashes and historical
  report snapshots separately. `git diff --check` exits 0. No
  fresh product graphics replay, API/Next build, whole-IDE browser replay,
  official grading acceptance, release or canonical capability promotion.
  Execution is serial on CPUs 0-3; all 16 recorded browser processes from
  the isolation attempts are confirmed gone. No unrelated process is killed.
- D2-C1 provides bounded cause isolation, not full qualification or a memory
  repair. Next C2 must isolate compiler boot/frontend/linker native residency
  and establish a safe owning correction, or retain an explicit nonpassing
  resource guarantee with evidence. No extra wait, changed first baseline,
  browser/V8 flag, higher RSS allowance or fabricated disposal promise.
  Complete D and EMC03 before resuming original UX05-A3 and parts 03/04.

### EMC02-D2 bounded diagnostic qualification - 2026-12-01

- Entry: clean `3aff2c04d5`, synchronized with the tracked branch. No source,
  schema, compiler, toolchain, runtime preset, published artifact or database
  repair is inferred from instrumentation.
- [RESOURCE-OBSERVATION-CONTRACT.md](../../../emception-independence/RESOURCE-OBSERVATION-CONTRACT.md)
  specifies D2-A/B/C before implementation. Strict contracts compile first.
  New test-only Linux/CDP diagnostics have 21 independent Node controls,
  strict implementation/actual Playwright contract checking and exact changed-file lint, all exit 0.
  Missing/malformed metrics and access errors cannot become zero; tracing
  refuses incomplete streams/data loss, bounds completion and cleans observers.
- First real attempt `runtime/graphics-m6Uy3P/report.json` is interrupted by
  the unchanged OS-headroom guard, before a complete cycle; minimum available
  memory 4,806,107,136 bytes. Browser/context/server are closed. Preserve this
  environmental refusal; no unrelated user process is terminated.
- Diagnostic `runtime/graphics-ZFwMeW/report.json` completes all five cycles
  on bundled Chromium 156.0.8078.4. It fails only `postCleanupRssPlateau`:
  781.36/3614.03/3414.54/769.39/996.45 MiB. All pixels/input/channels,
  listeners, worker disposal, cleanup deadlines and OS headroom pass. The
  original raw page-GC samples remain in the report. No favorable-baseline
  retry or source repair is used to change that failure.
- Its post-disposal main-page heap is 3.7-5.0 MiB and backing storage about
  6.3 MiB, while renderer anonymous residency can exceed 2.7 GiB. In one cycle
  renderer CPU continues increasing and residency drops from 2933.60 to
  196.24 MiB by the later observation, without a new program. This distinguishes
  the measurements; it does not yet identify the retaining native owner.
- The first trace-selection attempt `runtime/graphics-I6y4kx/report.json`
  fails before a cycle because category enumeration is empty. Short actual
  Chrome controls demonstrate that declared-category tracing produces valid
  WASM events despite inconsistent enumeration. Unit RED/GREEN preserves this
  harness correction; no SDK/compiler/browser flag changes or fallback.
- Native trace replay: `runtime/graphics-ldrEYy/report.json`, exit 0. It uses the same
  candidate, document, five cycles, first RSS baseline and limits, plus bounded
  optional tracing and Linux permission-group accounting. RSS is
  821.74/811.52/824.16/839.75/846.12 MiB. The 50,821,475-byte trace contains
  317,242 events, all five dedicated workers and their scheduler deletions,
  plus native `wasm.CompilationChunkFinished` 1351.880 ms after the last
  worker's final event. This proves native WASM work can outlive that worker
  observation, not that it explains the nontraced peak. A passing traced run
  cannot certify reproducibility or erase the nontraced fail; tracing may
  perturb timing/collection. No SDK repair is justified by that comparison.
- Independent real control: `tools/emception/packages/browser/test-results/rss-diagnostics/browser-f7XQ5i/report.json`,
  four observations pass with actual Linux mappings and native tracing:
  reachable 512 MiB stays physically resident (551,927,808-byte RSS growth),
  values/lengths stay intact, dropping roots reclaims 536,535,040 bytes and a
  live worker keeps its heartbeat. The existing collector still refuses it.
  The trace contains actual WASM and worker events. Its predecessor
  `browser-dQ16lq` fails because allocating memory alone did not exercise a
  native WASM compilation event; preserve it. Add an actual empty-module
  compile, not a weaker event assertion, before the final pass.
- Critical measurement limit: in that reachable control `backingStorageSize`
  reports roughly 256 MiB although 512 MiB is physically touched. Main-page
  heap/backing metrics cannot rule out external WASM residency. Do not infer
  a causal native leak or exonerate canvas ownership from those numbers.
- D2-A's measurement controls are qualified; D2-B's actual diagnostic evidence
  is recorded. D2-C, full RSS reproducibility, remaining D and EMC03 remain
  open. Next control must separate compiler-only disposal from a canvas-only
  retained artifact, observing main-thread WASM ownership as well as native
  work, without copying a runtime, changing flags or increasing bounds. Only
  then select the actual owner for a minimum repair, if one is demonstrated.
- All tests/builds remain serial, affinity 0-3, with the existing OS guard.
  No API/Next stack, personas, migration, IDE release or canonical capability
  promotion is started. SDK/IDE production code is unchanged in this slice.
- Closing checks: all six public-package typechecks and the complete SDK
  `test:packages` command exit 0; the existing opt-in browser-facade smoke skip
  and npm/framework advisories remain visible. No fresh whole-IDE browser,
  original host A3, private-executor or API build is claimed by those Node tests.
  Strict lint covers all eight changed TS/JS files, with no suppression.
  The read-only plan audit passes 73 documents, 344 local links, 12 anchors,
  eight atomic tables/23 rows and all 28 finding dispositions. Its TypeScript
  AST comparison verifies that every original graphics assertion, five-cycle
  condition and final check is unchanged from `3aff2c04d5`; current traced
  hashes and historical C1 hashes are checked against their actual snapshots.
  Frozen manifests, old runtime, locks and candidate identities remain intact.
  Command: `node /tmp/coding-emception-sdk-first-plan-audit.mjs EMC02-D2`.
  `git diff --check` exits 0. Diagnostic tooling is committed as `7272540e59`
  and graphics instrumentation as `39cfe5588b`. The 21 controls, strict typecheck
  and exact changed-file lint pass again before commit. No push, merge or
  publication is performed. The RSS failure and D2-C handoff remain open.

### EMC02-D1 bounded archive qualification - 2026-12-01

- Commits requested before this continuation are complete: `26b40ba8d5`,
  `75b36b34c5`, `65c1a9031d` and documentation `778c696bd7`. Worktree was clean.
- CS-ADR-064 and ARCHIVE-CONTRACT specify the smallest writer/reader repair.
  Manifest inventory: 9,740 non-symlink paths, 16 longer than 100 bytes, none
  longer than 256 bytes, max 110. No PAX implementation or new dependency needed.
- Existing APIs compile before implementation. The canonical writer now uses
  UTF-8 USTAR name/prefix fields; paths that cannot be represented fail instead
  of being truncated. LazyFS validates headers, full paths and selected content
  before its IndexedDB batch and module URLs. Only the bundle recipe cache key
  advances, preventing old receipts from silently reusing the defective writer.
  RSS remains independently open; no repeated graphics run for a favorable
  first-memory baseline and no complete EMC02-D qualification inferred.
- Progress: contracts pass strict compilation before implementation. Original
  owners fail 28/32 controls (`archive/red.tap`). Writer/reader, independent
  parser/Python, candidate and selector controls now pass 63/63
  (`archive/green-final.tap`). Additional Unicode/cache-identity REDs were
  observed before their minimum repairs. Short archive bytes retain SHA-256
  `3ca3fd6d4d1cec061cbb2170b511df331a070963f62b36ed82b2d7251359ba09`.
- Current real archive proof: `tools/emception/packages/browser/test-results/archive/browser-FG9Xmq/report.json`.
  Seven observations use the public built SDK, 21 synthetic files (including
  all 16 retained long names), a manifest alias, actual IndexedDB and reloads
  refusing network archive requests. Historical truncated names, changed bytes
  and incomplete payloads fail without persisted files. This is explicitly a
  catalog fixture, not regeneration or certification of the retained release.
- Closing batch: `tools/emception/packages/browser/test-results/archive/qualification-PNIY8q/report.json`.
  All 14 commands exit 0, serially with CPU affinity 0-3: complete SDK tests
  (scripts 252, core 280, browser 203/one unchanged opt-in smoke skip,
  webcomponent seven, IDE 47), all public builds, coding 147, adapter 16,
  surface types/438, retained UI 27, full web types, affected host 89, actual
  archives, SDK/IDE browser replays and fresh official worker build/native 15.
  Additional complete host composition selection passes 227/227 across 12 files.
  SDK package typecheck, type tests and final strict archive/recipe/candidate
  compilation pass separately. The final command enables existing JS imports
  through `--allowJs`; an initial incomplete invocation without that flag
  fails at the already-declared glue module, not at a changed TS contract.
- Public SDK replay: `tools/emception/packages/browser/test-results/stdin/browser-Ls9WgO/report.json`,
  20 input, nine execution, seven run-lifetime and one shell-EOF observation;
  zero page errors. Standalone IDE: `tools/emception/packages/ide/test-results/input/browser-A3EJiP/report.json`,
  nine observations, preserved supplied API, and zero workers after both owned
  and injected contexts close. These are fresh affected-consumer controls,
  not a claim of every IDE feature or the original application A3/human flow.
- Fresh authoritative native evidence: `packages/features/grading-executor-code/test-results/execution/package-TvivLG/report.json`
  retains all three no-receipt refusals; `packages/features/grading-executor-code/test-results/extraction/package-mwAUnH/report.json`
  retains all 12 frozen controls. No fixture/expected outcome, official binding,
  artifact version, API/data/schema or migration changes.
- Strict lint passes for all 12 changed TS/JS implementation and test files
  without inline suppressions. Remove five pre-existing unused debug locals/
  parameters in the touched VFS owner; retain its public sync-read signature.
  Existing framework-detection advisories remain visible. CI contracts pass
  120 Node and 37 Python controls, including expected duplicate-ZIP warnings.
  No complete API build, C# probe or host E2E is claimed: backend/launch contracts
  are unchanged, and the paused original application proof remains required.
- Provenance: D1's reader/writer/entry/harness hashes match its fresh browser
  report. C1 receipt sources are verified at their qualified `778c696bd7`
  snapshot because D1 changes the bundle key in the same recipe file. Do not
  rewrite that historical receipt or label its graphics report a fresh D1 run.
  Retained manifests, compressed bundles, historical runtime and frozen locks
  stay unchanged. The old candidate still reports 16 lost paths; regenerating
  them needs actual canonical source bytes, never guessed suffixes/content.
- D1 is qualified only for this source and bounded consumer scope. Next D2
  distinguishes live SDK references, worker/native teardown, browser allocator/
  cache residency and timing. Preserve five cycles, the original first-sample
  baseline, 128 MiB RSS and five-second cleanup bounds and all failed reports.
  Do not repeat D1, broaden thresholds or promote CODE-EMC-02/03 by this result.
- Commits: `a83f703502` owns the source/Node controls; `c03665d159` owns the
  public browser proof, package test command and README. Closing read-only audit
  passes 72 documents, 338 local links, 12 anchors, seven atomic tables/20 rows
  and all 28 scheduled findings, preserving the original 26 IDs/states except
  the previously qualified EMC-GAP-003 advancement. Current source/build/proof
  hashes and historical C1/frozen identities are checked separately. Command:
  `env PATH=/home/miguel/.nvm/versions/node/v24.16.0/bin:/usr/bin:/bin node /tmp/coding-emception-sdk-first-plan-audit.mjs EMC02-D2`.
  `git diff --check` exits 0. No push, merge, release, database reset or
  publication is performed; the documentation handoff is committed separately.

### EMC02-C1 bounded candidate qualification - 2026-12-01

- CS-ADR-063's SDL source repair is verified in the canonical local candidate;
  this does not replace the deployed/default toolchain or certify general
  renderer memory stability. All previous reports remain. Technical builder
  and adversarial self-audit are not an independent human capability review.
- Contracts and implementation types pass in strict NodeNext checks, including
  the actual SDL build/recipe and canonical candidate helper. Exact changed-file
  ESLint passes without inline suppression. SDK `typecheck:packages`,
  `test:types:packages`, `test:packages` and `build:packages` all exit 0.
  Scripts include 231 tests; core 280, browser 182 passes/one existing opt-in
  smoke skip, webcomponent seven and IDE 47. Four new observer Node controls
  pass separately after that complete batch. No required native proof is skipped.
- Focused source/port 14, candidate/selector 24 and public manifest entry one
  pass. The new metadata-only public export avoids loading browser bootstrap
  Python from Node. Root exports, IDE UI and existing consumer APIs stay intact.
- The first proposed Chrome `Memory.prepareForLeakDetection` fails independently
  in `browser-j1Xybf`; it is not adopted or silently retried as success.
  The implemented test-only observer sends browser cache pressure and page GC,
  refusing live workers before any command. `browser-G3XKgX/report.json` proves
  554,037,248 bytes of growth while 512 MiB remains reachable, preserved values,
  536,551,424 bytes reclaimed after release, and a live worker whose heartbeat
  continues after observer refusal with zero cleanup calls. Four oracle unit
  controls and strict fixture types/lint pass. This cannot prove that the real
  graphics RSS variability is fixed; do not make that causal claim.
- Positive: `runtime/graphics-yDKHU4/report.json`, exit 0. All five compiled
  SDL cycles preserve exact colors, a moving 20-pixel marker, space-key stdout
  without stderr contamination, desktop/mobile framing and zero page errors.
  Every unmount has one document/22 nodes, 15 listeners and zero owned workers.
  Cleanup is 522/481/441/561/458 ms, under the original five-second bound.
  Qualified RSS is 4083.27/1238.88/1249.68/4169.69/3572.85 MiB, maximum growth
  86.42 MiB under the unchanged 128-MiB bound. Raw page-only samples also pass
  in this run. Minimum available OS memory is 8795.44 MiB. No RAM/heap cap.
- Negative: identical final harness with the unchanged default produces
  `runtime/graphics-LzReND/report.json`, exit 1 only for `eventListenerPlateau`:
  18/21/24/27/30 listeners. Pixels/input/channels, worker disposal, OS headroom
  and this run's RSS check pass. Browser collection does not erase live SDL
  callbacks. No fallback to this default is allowed for invalid candidates.
- Earlier candidate `graphics-gnnb4G` and diagnostic `graphics-ITatmP` fail RSS
  despite correct listener cleanup. The passing run starts with higher RSS;
  collection does not explain that difference. Record the open reproducibility
  finding in D before EMC03, preserve first-baseline comparison and all limits,
  and do not rerun merely to obtain a favorable baseline. Native/allocator/
  observer ownership needs independent evidence before another correction.
- G-EMC-CI passes 120 Node and 37 acquisition Python controls. Existing npm,
  framework/pages, dynamic-import and intentionally duplicated ZIP fixture
  advisories remain visible. There is no complete API build, new official
  native/backend acceptance, original A3, whole-IDE or human UX claim here.
- Additional `CS-EMCEPTION-ARCHIVE-CATALOG` records 16 retained TAR entries with
  truncated paths. C1's incremental candidate preserves them and every other
  unrelated archive entry, records the incomplete base catalog and verifies
  replacement deltas. D owns their actual canonical writer/reader repair.
- Closing audit passes: source/build/provenance hashes, candidate parent/recipe/
  profile/content and unchanged-entry deltas agree; both retained manifests,
  archived locks and the historical grading bundle keep their captured hashes.
  Actual positive/negative reports share the final harness hash and match
  current source/built SDK files. The independent observer's source hash also
  matches its real control. No source/receipt substitution or default promotion.
  Structured Markdown audit passes 71 documents, 332 local links, 12 anchors,
  six atomic tables/17 rows and 28 findings. All original 26 IDs remain; only
  EMC-GAP-003's result state advances to partial source/candidate verification.
  New archive/RSS findings stay open. Exact read-only audit command:
  `env PATH=/home/miguel/.nvm/versions/node/v24.16.0/bin:/usr/bin:/bin node /tmp/coding-emception-sdk-first-plan-audit.mjs EMC02-D`.
  `git diff --check` exits 0. This qualification did not publish or promote the
  candidate. The subsequent requested commits are recorded below.

### EMC02-C1 reviewed commit handoff - 2026-12-01

- User requested separate commits before continuing EMC02-D. Source repair:
  `26b40ba8d5`; public metadata and verified local candidate: `75b36b34c5`;
  graphics selection and independent memory controls: `65c1a9031d`.
- The focused source/port/candidate/selection/manifest/observer group is replayed
  against these changes: 43 controls pass, zero skips, exit 0. Historical real
  browser reports remain historical, not claimed as newly rerun by this check.
- No push, merge, release or replacement of retained assets. Next remains
  EMC02-D, contract-first: diagnose RSS reproducibility and repair the actual
  TAR writer/reader boundary, then the other assigned accommodations.

### EMC02-C1 source repair and local candidate - 2026-12-01

- CS-ADR-063 records the source cause, independent-tool repair, public metadata
  entry and candidate boundary. Contracts compile before implementation. The
  original pinned source reproduces three listeners surviving quit; source/
  port controls pass 14/14 and candidate/selection controls pass 24/24, plus
  the separate public-manifest Node entry control. Closing gates remain open.
- Canonical local SDK 5.0.7 and SDL source are available. The SDL recipe
  rebuilds all 181 port inputs, the native archive and matching runtime pair
  with four CPU cores. It emits an actual recipe receipt plus portable SDL
  descriptor/archive/source hashes. The first build attempts expose and fix
  two preparation assumptions: the derived lock hash identifies the SDK
  archive; its version file contains a JSON string. No lock is rewritten.
- Candidate: `tools/emception/artifacts/toolchain/candidates/sdl3-mouse-BCn5nA/cdn`.
  Parent manifest SHA-256 is
  `f4b9f7944f4def6678cafa7895bb0f766255683e60b0abcd306196a01a581dd8`;
  candidate manifest `13613011e5980fe158ffca5867a790ef8e77fa1c92c3b2fcce2d94bb376a3336`;
  receipt `a5bbf9ca8f3e4f5b8d43f2e3b387c9527379b8e4caacb825e916b0141df7353e`;
  fingerprint `68b805b4245881c40a82e7a95a583c053df8ffd18d5464fdd9c91301c16e3893`.
  Rebuild only selected SDL/cache/runtime entries, preserve every unrelated
  entry and keep source/parent/recipe/profile/content identities explicit.
- The first candidate assembly fails on 16 truncated/unmapped TAR paths in
  the retained base. The current incremental candidate preserves their raw
  entries and reports `fullBaseCatalogVerified: false`; independent delta
  checks forbid changing unrelated content. New finding
  `CS-EMCEPTION-ARCHIVE-CATALOG` is assigned to EMC02-D; this behavior does not
  claim those paths are available or that the packaging defect is corrected.
- Actual `runtime/graphics-gnnb4G/report.json` exits 1: all five cycles retain
  15 listeners, one document/22 nodes, correct pixels/movement/keyboard/channels
  and zero workers. Original post-cleanup RSS is 1248.88/4094.19/2184.13/3578.12/
  4074.07 MiB, exceeding the unchanged 128-MiB growth bound. Cleanup samples
  occur at 268/274/285/310/270 ms. Minimum OS headroom is 9731.55 MiB.
  Listener correctness is supported; that attempt remains nonpassing. The
  bounded qualification above supersedes scheduling, never its failed result.
- The diagnostic adds process IDs/types/RSS and 750/1500/3000-ms samples
  while retaining the original 200-ms sample and original acceptance formula.
  Determine memory ownership/lifetime before a source or oracle correction.
  No threshold increase, removed cycle, filtered browser error, renderer reset,
  IDE/official capability promotion or clean C1 claim is permitted.
- Current changes are uncommitted. No push, merge, release, API/data reset,
  schema/migration, auth or dev-launcher change. Interactive execution stays
  in the client. D, CODE-EMC-03 and original A3 remain required after C1.

### SDK-first planning reconciliation - 2026-12-01

- CS-ADR-062 records the user's clarification: improve the SDK first; allow
  necessary small internal repairs while preserving independent architecture
  and existing behavior. Keep product exercise/grading rules outside Emception.
- The architecture reference remains `tools/emception/docs/architecture.md`:
  core contracts, browser runtime, terminal adaptation, presentation and
  generated artifacts keep their separate ownership. No opportunistic redesign.
- Withdraw the former part-05 schedule and its dependent entry gates. Preserve
  archived proposal files and existing 06/07 numbering. Move the mutable
  register to `emception-independence/FINDINGS.md`, with a documentation redirect
  from its former path; no finding is deleted or reclassified as passed.
- Existing scalar-only, exercise-RAM and optional instructor-control scopes
  remain. CS-ADR-050's unrelated global preference follow-up keeps its owner,
  explicit deferral and nonpassing authoring C3 result, without a phase number.
- C1's failed listener/RSS evidence, qualified C2/C3 and remaining D/EMC03/A3
  gates are unchanged. Test/source selection may evolve with independent
  controls and canonical candidate provenance, without lowering acceptance.
- Required documentation gate: local link/anchor and atomic-row audit, stable
  finding IDs/result states compared with HEAD, current sequence/authority
  consistency, documentation-only diff and `git diff --check`. Runtime gates
  are not executed for this planning-only revision.
- Documentation audit passed: 71 Markdown documents, 332 local links,
  12 heading anchors, six atomic tables/17 rows and all 26 finding IDs with
  exactly the same result states as HEAD; zero failures. Exact command:
  `env PATH=/home/miguel/.nvm/versions/node/v24.16.0/bin:/usr/bin:/bin node /tmp/coding-emception-sdk-first-plan-audit.mjs EMC02-C1`.
  The helper is local read-only evidence, not a new committed CLI. Its first
  run stopped at sandbox `spawnSync git EPERM`; the permitted read-only rerun
  completed with exit 0. The audit verifies the retained C3 report without
  claiming a new runtime execution. `git diff --check` also exits 0.

### EMC02-C3 closing qualification - 2026-12-01

- EMC02-C3 is qualified only for its bounded independent public-SDK native
  lifetime proof. Contracts compile before fixture logic; deterministic
  mutated-observation negatives precede the real native proof. Builder then
  adversarial self-audit, not an independent auditor or human acceptance.
  CS-ADR-061 records the design and ownership correction.
- Final sequential qualification: all 36 required commands exit 0, on four
  CPU cores with OS headroom, no forced heap/RAM cap, dependency install,
  service/data reset, launcher/configuration or compiler/artifact change.
  The source proof is committed separately as `9fa922ea37`; this C3 slice
  adds no production SDK, IDE, product, API or schema implementation.
- Complete SDK types/tsd/tests/builds pass: scripts 199, core 280, browser
  181 plus its unchanged one opt-in smoke skip, webcomponent seven and IDE
  47. The focused C2 group passes 67/67. All three private C3 contracts and
  39 positive/negative oracle controls pass; exact 19 C2 plus five C3 code/
  test files pass unsuppressed strict lint. Required controls have no skips.
- Real C3 proof: all ten required observations pass in 146.26 seconds:
  `tools/emception/packages/browser/test-results/lifecycle/browser-7OfsgC/report.json`.
  One warm-up plus five actual C++ compile/link/run cycles use worker 1 in
  the same document with distinct executable hashes, exact output/channels/
  phases/start/exit, unchanged 120-second preparation/five-second program
  budgets and no cached-executable substitute.
- RSS is 4892.375 MiB at the first warmed baseline and at most 4761.258 MiB
  in the five subsequent samples; page-heap growth is at most 183,288 bytes.
  The original 128 MiB/8 MiB growth bounds pass. Listeners stay
  17/17/17/17/17/17 while that worker lives. Explicit page GC does not prove
  worker GC, low absolute memory, universal leak freedom or performance gains.
- Cancellation rejects the actual pending native run without a fabricated
  result; new sessions rerun/replace with their own outputs despite old late
  input. Three disposals leave zero workers and 16 initialized-host listeners;
  peak workers is one, final context/browser closure leaves zero, page errors
  are empty and minimum available OS memory is 9835.12 MiB.
- Preserve both nonpassing harness-baseline reports, `browser-Se3gpU/report.json`
  and `browser-lup5KE/report.json`. Read-only CDP ownership locates Playwright
  observers and xterm's module-global scheduler. The corrected independent
  host-only control retains all three raw setup stages, zero workers/CDN
  requests before SDK creation and unfiltered listener counts. Final handler
  identities match before boot; no SDK cleanup patch or relaxed limit was used.
- Complete consumer gates pass: executor 34 contracts/16 boundaries, 59 Vitest
  and 164 Node tests, migration 28 and consumers 19; coding 147, adapter 16,
  surface 438/32 files, retained UI 27/seven suites and web 227/12 files. Strict
  consumer types pass. CI Node 120, acquisition Python 37 and launcher 26 pass.
  Existing framework/React/pages, JSDOM canvas, dynamic-import/client-directive,
  npm configuration and deliberately duplicated ZIP fixture advisories remain
  visible, not suppressed or represented as warning-clean whole-platform gates.
- Official native controls pass 15/15 in 415.65 seconds:
  `packages/features/grading-executor-code/test-results/execution/package-FDODdw/report.json`
  and `packages/features/grading-executor-code/test-results/extraction/package-WHM5Bz/report.json`.
  Their complete observations exactly match the preceding qualified reports,
  including request/manifest identities, exits, receipts/refusals and teardown.
  The actual C# probe builds in 3m32.67s with zero warnings/errors and passes
  all four process-integration controls in 111.33 seconds. No HTTP/auth/DB or
  complete solution build is claimed.
- Original six local controls pass with identical prior states/output/failures,
  zero workers and no page errors:
  `apps/web/test-results/coding-surface-refoundation/runtime/program-DzZGtj/report.json`.
  They still declare cold contexts and no repeated-mount plateau; the distinct
  C3 same-context proof supplies that bounded native evidence, not graphics.
- Structured artifact audits pass: C3 fixture/oracle/harness, built SDK and
  manifest hashes agree with current source; current native and local outcomes
  match prior controls. Prior C2 SDK 37 and IDE nine were not rerun in this
  batch; their source/built-module/harness hashes remain identical. Both CDN
  manifests, historical grading bundle, archived v1/v2 locks and original
  graphics harness retain all six recorded identities.
- C1 remains nonpassing with its original 18/21/24/27/30 listeners and RSS
  failure; its three accumulating SDL handlers are not the static C3 host
  observers. D and CODE-EMC-03 remain mandatory. The original A3, complete IDE/
  official/human acceptance and CS-ADR-050 offline-preference exception retain
  their status. No canonical capability promotion, push, merge or release.
- Closing documentation gate passes: the structured temporary audit checks
  70 Markdown documents, 326 local links, nine anchors, six atomic tables/17
  complete rows, all 26 finding dispositions, unique CS-ADR-061, the actual
  passing C3 report and an explicit C1 handoff. It uses installed remark/GFM
  parsers; no product CLI or canonical capability update. `git diff --check`
  exits 0. These user-requested closing records form a separate documentation
  commit; no push, merge, release or MR is requested.

### EMC02-C3 contract and proof entry - 2026-12-01

Historical preparation below is superseded only by the bounded C3 closing
qualification above, not C1 graphics or original host acceptance.

- User requests scoped commits and C3 continuation. Previous C2 work is now
  committed as SDK `eed6166d16`, standalone IDE `f0aae66063` and qualification
  records `39a850ead5`; entry worktree is clean. No push/merge is requested.
- Specification and exact terminal arbiters are registered in the lifecycle
  contract/gates before implementation. Initial scope is private SDK proof
  contracts, mutated-observation negatives and a real same-context native
  fixture/harness. No production correction is assumed without evidence.
- Require all ten C3 IDs, five actual warm cycles on the same worker, exact
  native start/output/exit, bounded cancellation/restart/context replacement
  and unmount, measured RSS/page heap/listeners and OS headroom. C1 stays
  nonpassing; C3 cannot qualify it or resume A3/UX05 on its own.
- Contracts compile before fixture implementation. The first Node invocation
  fails because the new oracle has not yet been implemented; this is harness
  preparation, not a product RED. All 34 implemented independent positive/
  mutated-observation controls pass. Strict oracle/fixture types initially
  expose native TS import settings and async nullable EOF; use the official
  `allowImportingTsExtensions` option for the Node 24 proof and the existing
  public `Promise<number>` reader with `-1` EOF. No SDK type is widened.
- All private contract/oracle/fixture types and exact five-file unsuppressed
  lint pass. Fresh complete public SDK builds exit 0. The first real C3
  proof is running, with source/manifest hashes and raw measurements retained
  under the existing ignored SDK test-results tree. CS-ADR-061 records scope.
- First actual C3 replay fails, preserved at
  `tools/emception/packages/browser/test-results/lifecycle/browser-Se3gpU/report.json`:
  all five warmed builds, cancellation, rerun and replacement work; all three
  disposed workers end. Final listeners are 16 versus the initial one, so
  unmount is not accepted. This does not establish their owner or a memory-leak
  cause. Five warmed samples remain at four listeners on worker 1; the lowest
  recorded available OS memory is 9971.75 MiB. Diagnose by read-only CDP
  listener ownership and cleanup snapshots, not global EventTarget interception,
  threshold relaxation or an assumed SDK repair. C1 remains separate.
- Diagnostic replay `browser-lup5KE/report.json` reproduces the final 16
  listeners with zero workers. CDP handler locations identify Playwright's
  `_hitTargetInterceptor` / `__playwright_global_listeners_check__` and xterm's
  module-global `vscodeScheduleAsyncWork`; their actual installed sources
  contain the same handlers. The original baseline preceded both automation
  initialization and SDK module import. Correct this harness ownership error
  through an independent zero-worker/zero-CDN host-only control, retaining all
  three setup stages and unfiltered counters. No SDK repair is justified by
  this evidence. Both failed reports remain nonpassing; limits stay unchanged.
- Corrected same-source SDK proof passes all ten C3 controls in 146.26 seconds:
  `tools/emception/packages/browser/test-results/lifecycle/browser-7OfsgC/report.json`.
  Its independent host-only control records listeners 1 -> 14 -> 16 (bare
  page -> automation -> module import), zero workers in all three stages and
  zero CDN requests. No listener is filtered, subtracted or removed by a test
  patch; before/after CDP handler identities also agree.
- One warm-up and five full C++ compile/link/run cycles use worker 1 and unique
  real executable hashes. RSS in MiB: 4892.375 baseline, then 1969.422,
  4761.258, 1823.484, 4259.152 and 4272.453. Every warmed sample is below the
  baseline; page heap grows at most 183,288 bytes (bound 8 MiB), listeners
  stay 17/17/17/17/17/17. Page GC is explicit; worker GC is not claimed.
- Actual native input waits reject with CorrelatorDisposedError on disposal;
  rerun/replacement execute their own correct marker and resist an old late
  reader. All three disposals return to 16 host listeners with zero workers;
  peak ownership is one and context/browser close leaves zero. Minimum OS
  available memory is 9835.12 MiB. No SDK/IDE production change was necessary.
- Structured C3 artifact audit exits 0: all current SDK, fixture/oracle/harness
  and manifest hashes match the report; all ten IDs, five samples, unchanged
  before/after handler identities and unbooted-host ownership are verified.
  The complete 36-command SDK/consumer/native closing batch is still running;
  this scoped browser pass alone does not complete its closing qualification.
- The SDK-only proof, 39-control oracle, package script and README are
  committed as `9fa922ea37`. The implementation is test-only; the C2 production
  SDK/IDE source and historical artifact identities remain unchanged. Final
  qualification records will be committed separately after the batch settles.

### EMC02-C2 shared queue closing qualification - 2026-12-01

- Qualified scope: shared shell/program queue and terminal subscription/input
  lifetime, including main-thread shell EOF. Contracts compile before logic;
  independent bounded REDs and the actual stale-shell failure precede repair.
  Builder then adversarial self-audit, not an independent auditor or human
  approval. CS-ADR-060 records the generic ownership decision.
- Final sequential qualification: all 32 required commands exit 0, four CPU
  cores, no forced heap/RAM cap, dependency install, data/service reset or dev
  launcher change. The first eight gates ran against the identical final
  production source before an IDE-proof-only worker-classification correction;
  the IDE proof and all remaining 23 commands ran after that correction.
  No failed run is silently promoted or removed.
- Complete SDK tests/types/tsd/builds pass: scripts 199, core 280, browser 142
  plus the unchanged one opt-in smoke skip, webcomponent seven and IDE 47.
  The focused six-file lifecycle group passes 67/67 without skips. Strict
  lifecycle and TSX fixture contracts pass; exact 19-file lint passes with
  `--no-inline-config --max-warnings=0`, without suppressions.
- Actual public built SDK: all 37 observations pass in 170.09 seconds. The
  prior 20 input, nine native and seven lifecycle observations are identical;
  the additional main-thread EOF heartbeat passes. No page errors or owned
  SDK workers remain. Report:
  `tools/emception/packages/browser/test-results/stdin/browser-9XE0gX/report.json`.
- Actual built standalone IDE: nine required observations pass in 173.41
  seconds, with Monaco editing, native compilation, terminal/Enter, blank/
  repeated input, Stop/recovery, unmount, saved-draft reopening and injected
  caller API reuse. Report:
  `tools/emception/packages/ide/test-results/input/browser-gj0UBZ/report.json`.
  Seven worker snapshots identify the real SDK entry/name and actual installed
  Monaco bootstrap/module hashes. Own unmount leaves zero SDK workers; the
  injected worker survives only until caller disposal; both closed contexts
  leave zero total workers. Zero page errors. Desktop/mobile screenshots retain
  the existing layout, including narrow mobile explorer/tab clipping; they do
  not certify all responsive IDE UX or C3 warmed resource stability.
- Complete consumer gates: executor 34 contracts/16 boundaries, 59 Vitest and
  164 Node tests, migration 28, actual consumers 19; coding 147, adapter 16,
  surface 438 across 32 files, retained UI 27 across seven suites and web 227
  across 12 files. Their strict type checks pass. CI: 120 Node and 37 Python
  acquisition tests; launcher group 26. Existing npm/framework/dynamic-import,
  client-directive and test-fixture advisories remain visible, not suppressed.
- Official native: 15/15 in 449.87 seconds; reports
  `packages/features/grading-executor-code/test-results/execution/package-I1pJEi/report.json`
  and `packages/features/grading-executor-code/test-results/extraction/package-RGBLxb/report.json`.
  All observations match the preceding qualified reports, including request/
  manifest hashes, actual exits, receipts/refusals and clean teardown. Actual
  C# process integration: current probe build 6.31 seconds, zero warnings/errors;
  4/4 tests in 102.25 seconds. No HTTP/auth/DB or full solution build claim.
- Original local six pass with exact prior output/exit/failure outcomes, zero
  workers and no page errors:
  `apps/web/test-results/coding-surface-refoundation/runtime/program-odMAN6/report.json`.
  `coldContextPerControl: true` and `repeatedMountPlateau: false` remain explicit;
  this is not the warmed execution proof required next.
- Structured artifact audit passes: current SDK/IDE source, built-module,
  harness, entry and installed Monaco hashes match their reports; complete
  previous SDK/native observations and six local outcomes are unchanged. Both
  CDN manifests, the historical grading bundle, v1/v2 archived locks and the
  original graphics harness retain all six recorded identities.
- Closing document gate: the structured temporary audit exits 0 for 70
  Markdown documents, 326 local links, nine anchors, six atomic tables/17
  complete rows and all 26 finding dispositions. It additionally requires
  unique CS-ADR-060, the scoped C2 result and an explicit C3 handoff. Uses the
  installed remark/GFM parsers; no new product CLI or canonical capability
  update. `git diff --check` exits 0.
- Remaining: C1 still fails its unchanged listener/RSS oracle; C3, D and
  CODE-EMC-03 remain required. Original A3 and the named offline-preference
  exception keep their status. Existing unwired IDE options remain documented,
  not silently presented as implemented. No capability-status promotion,
  commit, push, merge, release or MR was requested/performed in this turn.
- Subsequent user-requested commit handoff: SDK correction `eed6166d16` and
  standalone IDE integration/proof `f0aae66063` are committed separately.
  The qualification documents form the next responsibility-scoped commit;
  no push/merge/release is requested. Continue EMC02-C3 from that clean scope.

### EMC02-C2 queue/subscription continuation - 2026-12-01

Historical implementation evidence below is superseded only by the bounded
C2 shared-queue closing qualification above, not by C1/C3 or full IDE acceptance.

- Entry: clean `e6f481fc8b`, six existing local commits; user requests plan
  continuation, not a push/merge/release. First C2 per-run repair stays qualified.
- New bounded scope and contracts are in the lifecycle specification. Reuse
  the shared boot TTY in the IDE, drain normal input once and release owned
  terminal subscriptions/readers on termination or failed startup. Injected
  APIs and supplied terminals stay caller-owned. Preserve the earlier paired
  shell-to-program failure; contracts and independent RED precede logic.
- C1's original graphics/listener/RSS failure and C3/D/EMC03 remain open. No
  original A3, release, official application or human acceptance is inferred.
- Contracts pass before behavior. Initial focused RED: all 23 existing input
  controls pass and five new lifetime controls fail; five additional startup/
  shell-queue controls independently fail. Actual unchanged IDE RED:
  `tools/emception/packages/ide/test-results/input/browser-JoiWYw/report.json`
  receives `IDE_GOT:echo SHELL_COMPATIBILITY` instead of the new answer, with
  the answer subsequently treated as a shell command. Preserve this report.
- Implementation: explicit bridge disposal and opt-in worker-owned IO cleanup,
  single normal-queue forwarding, shared IDE bridge and per-run line reader.
  Pending input settles on EOF; blank/whitespace lines are not discarded.
  Injected API lifetime remains the host's. No public wire/preset/toolchain,
  product grading, application route, auth/schema or layout changes.
- Harness preparation failures remain distinct: initial Monaco resolution
  used the wrong peer context and non-exported package metadata, then Vite
  library-mode React lacked NODE_ENV. Use the installed peer's public entry
  and a normal production build definition, without a dependency install.
  `browser-60xqb8` preserves the runtime preparation failure. The first fixed
  replay `browser-bSubZV` shows the correct answer but fails the display oracle
  because xterm logs CRLF; normalize CRLF only in that display assertion, not
  in SDK output, native program or expected answer. No deadline is increased.
- Strict lint initially fails with 14 errors/eight warnings in the touched
  pre-existing IDE owner. Root corrections move debug mutations out of render,
  use typed terminal output mirroring and restore validated existing draft
  state lazily. This also restores React's dependency analysis without changing
  memo dependencies or disabling rules. All 15 current code/test files pass
  strict `--no-inline-config --max-warnings=0`; framework config advisories
  remain visible. Focused input/lifecycle/storage group: 56/56, no skips.
- Full closing SDK/IDE/browser/consumer/native qualification was still in progress;
  CS-ADR-060 records scope, ownership and the necessary lint dependencies.
- First full pipeline exits 0 for all 29 commands. SDK: scripts 199, core 280,
  browser 132 plus unchanged one opt-in smoke skip, webcomponent seven, IDE 46.
  Real SDK 36 (`browser-zz3XOd`), real IDE nine (`browser-qssPx7`, 171.32s),
  official native 15 (`execution/package-kwYt1K`, `extraction/package-bpJIf1`,
  389.64s), actual C# four (build 3m15.95s, zero warnings/errors; tests 82.06s)
  and original local six (`program-LhX8m6`) pass. This is retained evidence
  before the final shell/LineBuffer audit repair, not that repair's closing gate.
- Final owner audit finds MiniShell's main-thread readLine ignores EOF and
  can poll a newly disposed bridge forever. Bounded independent negatives
  prove nine shell failures (including partial commands and escape sequences)
  without hanging the OS; the normal command control passes. Another negative
  proves the private copied line editor drops a valid tab. Reuse the existing
  public LineBuffer instead of repairing another copy. Both contracts compile
  before this minimal repair. A new real main-thread EOF heartbeat supplements
  the previous 36 observations; no prior case/oracle is removed.
- The bare TSX fixture check initially lacks CSS declarations. The same strict
  check passes using installed Vite's official `--types vite/client`, without
  a suppression, missing-module stub or dependency change. Final gates include
  that exact fixture type command.
- `browser-jiqMCv` preserves an intermediate harness failure: a total-worker
  count mistakenly combines the toolchain with the shared Monaco host worker.
  The final fixture records worker URL/name at every ownership transition,
  requires zero SDK workers after own unmount, retains an injected caller's
  runtime until caller disposal and requires zero total workers after each
  context closes. This is not permission to ignore an extra toolchain worker.
- `browser-eR7bZY` preserves another harness-only failure: the metadata checker
  guessed Monaco's worker filename, but the installed peer uses a hashed asset.
  Final checking parses the bootstrap with the existing TypeScript AST,
  resolves one actual installed Monaco module and verifies its hash. Unknown
  workers still fail. No dependency, SDK implementation or oracle was relaxed.

### EMC02-C first repair closing qualification - 2026-12-01

- Qualified scope: CS-ADR-059's per-run browser input lifetime, not the entire
  C2 row, C1/C3 or CODE-EMC-02. Contract-first types/tsd and five independent
  behavioral failures precede the minimum SDK-only correction. Builder then
  adversarial self-audit; no independent human acceptance is claimed.
- A terminal result/error or client termination closes the request's channel,
  cancels its SDK reader wait and releases only its terminal ownership. Late
  resolve/reject cannot feed a completed request or disable the next owner.
  Preserve caller promises, existing IO hooks and all public wire signatures.
  Per-read cancellation avoids retaining a pending handler for every byte.
- All 23 focused stdin/TTY controls pass, no skips. The final public built-SDK
  proof passes all 36 observations: 20 unchanged input, nine unchanged native
  execution and seven new lifecycle controls, in 197.54 seconds. Actual
  one-byte programs return with a prefetched reader pending, retain exact
  output/nonzero exits, refuse unavailable runtime features, recover and return
  shell input; terminating pending input cannot fabricate a result. Zero page
  errors and owned workers remain. Report:
  `tools/emception/packages/browser/test-results/stdin/browser-SUX5kO/report.json`.
- Complete SDK package tests, strict types, public tsd and all public builds
  exit 0. Browser: 119 passed plus its unchanged one opt-in smoke skip;
  webcomponent seven, IDE 26. Scripts/core/xterm chain passes; xterm's existing
  test builds it. This is not every standalone IDE workflow.
- Final serial batch: all 24 commands exit 0, four CPU cores, no forced heap/RAM
  cap, service/data reset, new dependency or dev-launcher change. Exact command
  groups are in the checkpoint gates. Executor contracts 34, boundaries 16,
  complete 59 Vitest / 164 Node and migration 28 pass. Coding 147, adapter 16,
  surface 438 across 32 files, retained UI 27 across seven suites and their
  strict types/web types pass. Exact three-file strict lint passes without
  suppression. Existing framework and dynamic-import advisories remain visible.
- Official native gate: 15/15, no skips, 410.45 seconds. Twelve frozen
  requests/outcomes and three genuine no-receipt failures remain identical to
  the B closing reports; no forced signal/cleanup. Reports:
  `packages/features/grading-executor-code/test-results/execution/package-py2dg8/report.json`
  and `packages/features/grading-executor-code/test-results/extraction/package-e65cyD/report.json`.
  Real C# process gate: warning/error-clean current probe build and 4/4 tests
  in 102.16 seconds. No HTTP/auth/DB or full solution build claim.
- Original six local-port controls pass with exact prior output/exit/failure
  states and zero owned workers/page errors:
  `apps/web/test-results/coding-surface-refoundation/runtime/program-SEYdNM/report.json`.
  Its cold-context-per-control and no repeated-mount plateau flags remain
  explicit; this does not qualify C3 warmed compiler memory.
- Additional exact 12-file G-WEB group: 227/227. CI policy: 120 Node and 37
  Python acquisition tests pass. Structured audit compares complete old/new
  frozen observations and the six local outcomes, verifies the 36 SDK
  observations/current built hashes and retains all artifact identities.
- Remaining failures: original C1 report `graphics-gkGmUC` fails both listener
  plateau (18/21/24/27/30) and its 128 MiB RSS bound. The final runtime pipeline
  does not substitute for that nonpassing graphics gate. No canonical SDL
  source/build, compiler/preset, retained artifact, IDE/UI implementation,
  production API/schema/auth or host route/header was modified here.
- Continue C2's separate queues/subscriptions, reconcile canonical C1 build
  prerequisites and prove C3 before D/EMC03. Original A3, named C3 offline
  exception, official/human part-04 gates and canonical capability review
  retain their prior status. No push, release or MR was requested/performed.
- Qualified SDK repair is committed as `9aae592382`; contracts/evidence are
  committed separately at the user's request. Final document audit exits 0:
  70 Markdown documents, 325 local links, nine anchors, six complete atomic
  tables/17 rows and all 26 finding dispositions. `git diff --check` exits 0.
  Final identity checks retain both CDN manifests, the historical grading
  bundle, archived v1/v2 locks and original graphics harness exactly.

### EMC02-C chronological entry and failure evidence - 2026-12-01

The closing qualification above supersedes only the first input-lifetime
repair's historical pending statements, not C1/C2 remainder/C3 obligations.

- User requested commits and continuation. Previous work is committed in four
  responsibility-scoped commits: `2cd2d66620`, `6b4455939e`, `0e9abee993` and
  `39217d2615`. Clean baseline for C: `39217d2615`; no push/merge requested.
- Specification: [LIFECYCLE-CONTRACT.md](../../../emception-independence/LIFECYCLE-CONTRACT.md)
  splits C into graphics cleanup, terminal handoff and actual repeated runs.
  Start C1 with strict SDK contracts and the unchanged original graphics oracle.
- Initial allowed files: this contract/state, browser canvas runtime and its
  existing tests, canonical `scripts/lib/glue-patches.mjs` and its tests if the
  actual generated shape requires it. Recipe/build/provenance dependencies must
  be recorded before expansion. No original harness edit, frozen CDN/lock
  overwrite, UI redesign, auth/schema or dev launcher changes.
- Local prerequisites: pinned CDN exists; local emsdk and staged/raw sysroot
  do not. Inspect canonical build paths before deciding how an independently
  identified candidate could be built. Missing prerequisites are not permission
  to patch a retained artifact or rebind official historical execution.
- C1 diagnosis reads the pinned SDL glue without modifying/extracting it:
  its mousemove/mousedown/mouseup handlers close over Module and are anonymous
  document registrations. The decoded application EM_ASM also comes from the
  pinned SDL native library; patching only the factory's baked-in table does
  not prove cleanup of separately linked programs. Canonical source/build
  prerequisites need reconciliation; C1 remains open, not falsely green.
- C2 first independent scope: `browser/src/worker-client.ts`, its existing
  `tests/stdin.test.mjs` and public `runtime-tests/stdin.test.mjs`, plus the
  existing contract/README/state. Validate current public types first (passed),
  then test result/error while a reader is pending, stale completion after
  another owner starts and terminate. Preserve existing raw/batch/terminal
  observations; no IDE layout/custom queue repair is inferred from this step.
- C1 original replay exits 1 after all five real render/input/cleanup cycles.
  `apps/web/test-results/coding-surface-refoundation/runtime/graphics-gkGmUC/report.json`
  retains listener counts 18/21/24/27/30, zero surviving workers and correct
  channels/pixels/animation/mobile framing. This run also fails the original
  128 MiB post-cleanup RSS plateau (first 3,725,979,648; max 3,871,735,808 bytes).
  The memory cause is not established; neither failure is waived. Original
  harness SHA-256 remains `a9e7de32a8253155573e2226a3f4bee42e988a6f5ff5579e821ce1b3d81ee5df`.
- C2 independent RED: five new controls fail, all 15 original stdin controls
  pass. Completed/error RPC leaves the SAB open; late resolved bytes enter a
  completed run; a late rejected reader disables the next owner's echo/input;
  terminate is followed by duplicate ownership release. Minimum repair binds
  input pumping to its RPC lifetime, closes that channel before returning and
  ignores late readers without modifying another owner's terminal state.
- First expanded public-browser replay retains a harness failure:
  `tools/emception/packages/browser/test-results/stdin/browser-3TwypO/report.json`.
  All nine execution controls and 19 input observations completed, but the new
  fixture tried to compile after the original interactive-dispose control had
  disposed that API. This is test preparation ordering, not a product failure.
  Move only that fixture preparation before disposal; retain all original
  cases/assertions. Do not remove or weaken the disposal control.
- Builder/Auditor review: cancellation must not retain one pending handler per
  interactive byte for the whole run. Allocate the cancellation race per
  asynchronous read and release its current resolver; preserve synchronous
  EOF/input behavior. Native browser replay and final regressions use the fresh
  SDK build, not the earlier intermediate output.
- Complete SDK package test command exits 0 after this final source change:
  browser 119 passed plus its unchanged one opt-in smoke skip; webcomponent
  seven and IDE 26 passed. The complete scripts/core/xterm chain also passes;
  xterm's existing test builds it. This is package compatibility, not an IDE
  interactive acceptance claim or a waiver of C1/C3. Runtime replay follows.

### EMC02-B closing qualification - 2026-12-01

- B1/B2/B3 passed after Builder implementation and adversarial self-audit, not
  independent human review. Contract and rationale are in
  [EXECUTION-CONTRACT.md](../../../emception-independence/EXECUTION-CONTRACT.md) and
  CS-ADR-058. The chronological evidence below retains every initial failure,
  the stronger capability-error oracle and the pre-correction grade receipts.
- Generic boundary: only declared native imports resolve. Missing entry and
  unsupported imports cannot fabricate success; constructor traps/exits stop
  correctly. Known C/WASI exits and valid C++ streams retain their results.
  Unsupported exceptions/timezone reject through the existing SDK error channel,
  including after entry, rather than producing a numeric student result.
- Owned clocks start at actual native entry, not the early run phase. Preparation
  stays bounded at 120 seconds; exercise allowances are unchanged. Preserve
  pending input at the transition, reject missing/duplicate/expired evidence,
  and check aggregate UTF-8 capture/streams without double counting per channel.
- Required focused group: 37/37 actual tiny-WASM/start/raw-input controls, no
  skips. Final public SDK native/browser proof: 29/29 observations (20 original
  input/terminal, nine execution), 159.52 seconds, zero page errors/owned workers.
  Report: `tools/emception/packages/browser/test-results/stdin/browser-BYYa1C/report.json`.
  This is not every IDE workflow or the original authenticated host A3.
- Serial final closing batch: all 25 exact commands exit 0, four CPU cores on
  the 12-core host, no forced heap/RAM ceiling, OS tuning or unrelated cleanup.
  Complete SDK types/tsd/tests/build pass: scripts 199, core 280, browser 114 plus
  the unchanged one opt-in smoke skip, webcomponent seven and IDE 26. Xterm's
  existing test script builds; no invented test count. Required native cases
  all run. The optional facade smoke is explicitly not executed.
- Executor: strict build/types, contracts 34, boundaries 16, complete 59 Vitest /
  164 Node and migration/consumer 28 pass. `test:runtime` passes 15/15 in 375.74
  seconds: three explicit no-receipt failures plus all 12 frozen requests with
  exact outcomes/hashes. No owned child requires forced cleanup. Reports under
  `packages/features/grading-executor-code`: `test-results/execution/package-BaQtJb/report.json`
  and `test-results/extraction/package-fQ5uve/report.json`.
- Actual backend gate passes 4/4 in 86.18 seconds, including unavailable
  capability after native entry. Current C# probe/dependency build: 5.14 seconds,
  zero warnings/errors. This is the real existing launcher, not an HTTP/API,
  DB/auth or full solution/application acceptance claim.
- Final actual local port passes all six original controls with unchanged
  stdout/stderr, real exits, input/EOF, cancellation, compile failure, program
  timeout and worker teardown. Zero page errors or workers remain. Report:
  `apps/web/test-results/coding-surface-refoundation/runtime/program-syxQVE/report.json`.
- Consumers: coding 147, adapter 16, surface 438 across 32 files, retained UI 27
  across seven suites and exact 12-file G-WEB 227 pass. Coding/adapter/executor/
  surface/UI/web strict types pass. Exact strict lint command is recorded in
  the checkpoint gates; no inline config/suppression or compiler relaxation.
  Existing JSDOM canvas and Next engine advisories remain visible.
- CI policy: four Node suites 120/120 and Python acquisition 37/37 pass.
  Existing ineffective dynamic-import warnings stay EMC02-D; no bundler downgrade
  or suppression. Artifact identity checks retain canonical CDN/archived hashes.
  No preset/compiler/recipe, IDE UI, production API/schema/migration/auth,
  host route/header, dev launcher, package release, push or MR changes.
- Closing structured audit verifies the exact frozen request/manifest hashes,
  three genuine no-receipt failures, ordered 29 SDK observations and six clean
  local cases. Documentation audit exits 0: 69 documents, 323 local links,
  nine anchors, five atomic tables/14 complete rows and all 26 finding
  dispositions; no failures. `git diff --check` exits 0. No dotnet/csc process
  remains from the probes. Historical CDN/bundle/archived-lock hashes are intact.
- Implementation commits: SDK `2cd2d66620`, local consumers `6b4455939e`,
  native/backend proofs `0e9abee993`, from clean `8c0b452c2f`. Documentation is
  committed separately at the user's request. CODE-EMC-02 C/D, CODE-EMC-03,
  original A3, the specific offline C3 exception and part-04 official/human gates
  remain open. Do not treat this bounded runtime qualification as those gates.

### EMC02-B chronological contract and failure evidence

- Baseline: clean `8c0b452c2f`, aligned with the local origin tracking ref.
  No fetch/merge/push or application/database reset is requested. Original A3
  and all later gates remain pending.
- Earlier active slice: B3/Auditor closing. These historical pending statements
  are superseded only by the closing qualification above. See
  [EXECUTION-CONTRACT.md](../../../emception-independence/EXECUTION-CONTRACT.md)
  for the B1/B2/B3 order, acceptance and allowed dependency direction.
- Allowed files: generic browser ToolRunner and its own tests/public contract
  assertions; owned surface program/preview consumers and tests in B2; existing
  browser/packaged-worker proof harnesses and scripts in B3; these records.
  Extend that set only for a demonstrated dependency. No API/schema/migration,
  authentication, host route/header, IDE layout, preset/compiler or dev-launcher
  changes are planned.
- Diagnosis: `runWasi` installs arbitrary zero-return unknown imports, treats
  absent entry as exit zero and swallows constructor traps/exits. Real prior
  C++ reports also import legitimate `env.emscripten_resize_heap`; preserve its
  existing failure-to-grow return, not a generic unknown-import fallback.
  The text program session still starts its student clock on `onPhase('run')`.
  Preserve the previous harness-only wait repair and its failed report.
- The sequence validates strict contract exports, independently reproduces B1
  with actual tiny WASM, then closes B2 consumer guards and B3 native proofs.
  Closing gates remain explicit below, not inferred from written source.
- Contract checks: complete SDK strict types and core tsd exit 0 before B1
  behavior changes; unchanged surface strict types exit 0 before B2 tests.
  Sandboxed pnpm/captured Node tests initially refuse access/capture; the same
  commands run with authorized local tool/cache access. These refusals are
  not behavioral RED or runtime evidence.
- B1 RED/GREEN: all 20 tiny WASM fixtures validate before executing. Initial
  13 failures include fabricated unknown imports, absent entry, swallowed
  constructor trap/exit; seven existing legitimate-import/exit controls pass.
  After the resolver/entry-only repair, all 29 execution/start/raw-stdin tests
  pass. Exact touched-file strict lint exits 0. No preset or toolchain changes.
- B2 independent RED: 33/37 program-session cases pass; four new controls
  reproduce early run-phase expiry, missing/duplicate acknowledgement and an
  expired preparation misclassified as execution timeout. Minimum consumer
  repair now uses the existing public native observer; qualification pending.
- B2 program group now passes 37/37 with the full unchanged exercise allowance
  starting at actual entry. Preview's independent phase/terminal/timeout group
  first fails 6/24; strict contracts remain valid. Minimum owned guard repair
  and accurate compile/link/run mock sequences pass all 97 focused program,
  preview and practice cases. Required full gates/native qualification follow.
- B3 allowed test-only dependency expansion: share the existing native worker
  harness in `grading-executor-code/tests/native-probe.mts` so both the unchanged
  12 frozen requests and new unresolved-import negatives retain identical
  receipt/hash/process ownership assertions. Do not duplicate or relax them.
  Extend the existing independent SDK input/browser proof with separate actual
  execution observations; all original 20 input observations remain required.
- B3 first native browser run fails explicitly at the legitimate C++ streams
  control after both compiled unresolved-import negatives pass. Preserve
  `tools/emception/packages/browser/test-results/stdin/browser-0Ybh36/report.json`.
  No start acknowledgement is observed. Capture the actual native diagnostic
  before selecting a repair; do not restore an arbitrary zero-return fallback,
  replace the streams control or claim original A2/A3 completion from this run.
- Follow-up diagnosis preserves `browser-QcnR1B` (`env.__cxa_throw`) and
  `browser-fYghjB` (`env._abort_js`, full descriptors include `_tzset_js`). Read
  the pinned Emscripten core/time sources from the existing Brotli tar without
  changing an artifact. Explicit used/unused tiny-WASM controls first fail
  2/2 and 4/4, then all 35 focused execution/start/input controls pass.
  Native abort terminates; exceptions/timezone stay explicitly unavailable on
  invocation. No fake zero implementation, blanket import allowlist or full
  exception/timezone capability is claimed.
- B2 audit: tool timeout flags independently fail 2/39 before repair, then the
  complete surface suite passes 432/432. A subsequent independent prefetch
  control fails 1/40: actual start cleared an already waiting stdin reader.
  Preserve the waiting state at the start transition; rerun full/native gates.
- Compiled constructor qualification next identifies legitimate `env.exit`;
  preserve `browser-FsH4YR`. Independent main/constructor controls first fail
  2/5. Route this declared alias to the existing exact process-exit operation.
  The final tiny-WASM/start/raw-input group passes 37/37, without required skips.
  The prefetch repair passes all 100 focused surface cases.
- First complete independent SDK browser proof exits 0 in 191.95 seconds: all 20 original
  input/terminal observations plus all nine execution observations, clean owned
  workers and zero page errors. Report:
  `tools/emception/packages/browser/test-results/stdin/browser-MQymQP/report.json`.
  Valid C++ streams produce exact `8\n`; constructor exit/trap, abort,
  unavailable timezone, compile/link and both unresolved imports retain their
  exact native oracles. Earlier failures are not replaced or relabeled.
- Complete SDK `typecheck:packages`, `test:types:packages`, `test:packages`
  and `build:packages` each exit 0. The existing optional browser facade smoke
  remains the one unexecuted opt-in, not a required native observation. Public
  package builds do not publish a standalone IDE/toolchain release.
- Fresh private executor `test` exits 0 (59 Vitest, 164 Node, strict current
  SDK/build). `test:runtime` exits 0, 14/14, 382.88 seconds: both actual C/C++
  unresolved-function-body controls produce the exact sanitized failure and
  no receipt; all 12 frozen requests retain their original hashes/outcomes.
  No owned process needs forced cleanup. Reports: `test-results/execution/
  package-MB7yVO/report.json` and `test-results/extraction/package-cKUobv/report.json`
  under `packages/features/grading-executor-code` (each is one path).
- Final Auditor identifies that unavailable capabilities after entry must be
  SDK errors, not program exit 1. This strengthens the initial timezone oracle;
  do not use the preceding 29-observation/14-case passes as final B closure.
  Before repair, two of six tiny-WASM used/unused controls fail the stronger
  rejection contract. Actual official timezone RED fails 1/1 in 35.47 seconds:
  `test-results/execution/package-XzBSf2/report.json` records an improper grade
  receipt instead of execution unavailability. Preserve it. Propagate the
  existing RuntimeFeatureUnavailableError through the existing runError channel,
  without changing wire types, while real abort/traps/exits remain ToolResults.
  The final gate now requires three no-receipt controls plus all 12 frozen cases.
- The real C# launcher independently reproduces the same wrong receipt before
  the package rebuild: `EMC-API-CAPABILITY-UNAVAILABLE` fails 1/1 in 23.33 seconds
  (exit 0 instead of refusal). Its new final oracle requires exit 1, empty
  stdout and the existing sanitized probe failure, without production API edits.
- Captured-output Audit independently fails 3/44 then 4/45 before minimum repair.
  Count missing capture bytes per channel/invocation without duplicating streams;
  aggregate across compile/link/run. All 105 focused consumer cases pass.
  The actual six-case port passes twice (`program-PAX01a`, then final consumer
  `program-xUss7C`, both below the existing web runtime evidence root), no page
  errors or remaining workers. Repeat with the final SDK capability repair.
- Initial actual backend gate passes 3/3 in 79.29 seconds; its current C# probe
  and dependencies build warning-clean in 3m13.81s. Repeat native/backend closing
  checks after the above SDK correction. No production API code is edited.

### EMC02-A early contract and RED/GREEN evidence

- Extraction is committed as `4f6008b9bc` (implementation/tests/retirement) and
  `b0579d3e3a` (qualification and handoff), at the user's request. No push or
  isolated authentication PR was requested; that PR remains deferred.
- Qualified input changes are committed as `93a7aada37` (generic SDK) and
  `500ae6dd8e` (owned batch consumer and typed proof-phase wait). Evidence below
  was executed before those commits against identical source contents. This
  documentation closes the handoff; no push, release or MR was performed.
- Contract first: the public additive wire options/error DTOs and tsd assertions
  pass before behavior changes. The typed byte payload belongs to the browser
  WorkerClient transport, not compiler configuration. ToolRunner is unchanged
  at this first payload stage; the later real binary failure requires its
  separately typed raw mode below. See
  [STDIN-CONTRACT.md](../../../emception-independence/STDIN-CONTRACT.md).
- Independent RED: 15/17 new facade/MessageChannel controls fail, including
  finite payload, no-SAB failure and correlated error delivery; existing
  interactive/disposal controls pass. A first test cleanup produced additional
  pending-rejection noise; the unchanged behavioral oracles repeat 15 failures
  after test-owned rejection handlers remove that noise, before implementation.
- Minimum repair: finite strings/bytes are copied per invocation, not silently
  appended with newline or converted to a shared-memory callback. The worker
  reads them synchronously to EOF without SAB. Interactive callbacks still use
  SAB and fail explicitly when absent; transport failures reject the correlated
  run instead of returning a program exit. No COI route/header/preset or
  toolchain change. Unsupported stream inputs are explicit, not discarded.
- Initial GREEN: 17/17 pass. A separate invalid callback reproducer then fails
  1/15; validate each byte, close its channel in finally and propagate reader
  failure. Together with the conflict control all 19 focused tests now pass,
  no skips/todos. Public core/browser builds exit 0.
- Strict lint first reports existing any/unused debt in the files considered.
  Keep stdinBytes at its transport owner; later type the Brotli/TTY module ABI,
  replace presets' any casts with typed calls, remove unused parameters and
  replace the lexical-this alias without changing its behavior. No rule or
  type configuration is relaxed. Final closing results follow below.
- Real-browser harness first fails before runtime from an incorrect relative
  CDN path (`tools/artifacts`); fix the test-owned path only. No input behavior
  is inferred from that infrastructure failure. Browser proof was still pending
  at this early stage; its initial failure and closing result follow below.

### EMC02-A closing qualification

- The next native report, `tools/emception/packages/browser/test-results/stdin/
  browser-dlOwgn/report.json` (one path), passes UTF-8 then fails binary CR:
  `13` becomes `10`. Preserve this as a real SDK defect. A 123-byte actual WASI
  control independently fails raw while terminal/default pass. Validate the
  additive mode contract, then preserve terminal normalization and use raw for
  finite bytes; 3/3 pass. Final focused transport/WASI group: 22/22, no skips.
- `pnpm --filter @gameguild/emception-browser test:stdin:browser` exits 0 in
  122.16 seconds, all 20 required observations, zero page errors/owned workers
  after disposal. UTF-8/binary/NUL/CR/LF/EOF/large input, exact wrong/correct
  `4 -> 0\n` / `4 -> 8\n`, interactive availability/bytes/disposal and public
  xterm/Enter pass in their specified document contexts. Report:
  `tools/emception/packages/browser/test-results/stdin/browser-eMKkvB/report.json`.
  This is not original host A3 or every standalone IDE workflow.
- Owned consumer: independent batch-port RED has 30/31 pass. Correct the new
  test's optional-argument typing and JSDOM cross-realm byte comparison without
  changing expected bytes, then repeat typed RED on the original callback.
  Pass captured finite bytes for batch only, retaining interactive readers.
  The complete 31-case file passes output/EOF/cancellation limits; no academic
  policy or private/public delivery shape changes.
- Additional actual-consumer regression initially times out at 20 seconds
  with last state `building`, before input: `program-4I7mpf/report.json` under
  `apps/web/test-results/coding-surface-refoundation/runtime`. Preparation is
  already bounded at 120 seconds. A typed harness helper and six independent
  RED/GREEN controls separate that wait from the original 20-second prompt
  deadline. Its isolated JS check uses existing Node declarations and a checked
  optional fixture guard, no any/global declaration/suppression. Real replay
  passes all six original controls, zero page errors/remaining workers:
  `program-VmXPMB/report.json` in the same directory. Prompt controls take
  25-27 seconds including compile, explaining the premature harness timeout.
  Program allowances/output oracles stay fixed; runtime timer repair stays B.
- G-EMC-SDK: `typecheck:packages`, `test:types:packages`, `test:packages` and
  `build:packages` each exit 0. Scripts 199/199, core 280/280, browser 86 pass
  plus the unchanged one opt-in smoke skip, webcomponent 7/7, IDE 26/26.
  Required new real-browser tests run separately without skips; the old
  optional smoke is explicitly not executed. SDK builds are not releases.
- Consumers: executor `test` passes fresh strict build, 59 Vitest/164 Node;
  migration/consumer 28/28. Coding 147/147, adapter 16/16, surface 418/418
  across 32 files, retained UI 27/27 plus strict tsc, exact 12-file G-WEB group
  227/227. Surface/web strict types pass. Existing JSDOM missing-canvas advisory
  remains visible; no new dependency is installed.
- Native replay after SDK rebuild: `test:runtime:extraction` exits 0, 12/12,
  349.42 seconds, zero skips/todos/forced owned-process cleanup. Report:
  `packages/features/grading-executor-code/test-results/extraction/package-g1Jmb4/report.json`.
  Structured audit verifies IDs/order, exact flags, request/manifest hashes,
  valid receipts, normal exits and cleanup against the unchanged fixtures.
- Real backend: `test:runtime:api` exits 0, 3/3, 102.53 seconds. The preceding
  current C# probe/dependency build exits 0, zero warnings/errors, 3m40.45s.
  Correct/wrong and missing-installation outcomes stay unchanged.
- Exact touched SDK/surface and harness ESLint selections pass with
  `--no-inline-config --max-warnings=0`. Existing Next engine directory/React
  advisories remain visible; whole unchanged-SDK lint stays EMC02-D. CI policy
  four Node suites pass 120/120; Python acquisition controls 37/37. No remote
  workflow is triggered. Structured closing audit exits 0: 68 documents,
  319 local links, nine anchors, four atomic tables/11 rows and all 26 finding
  dispositions, no failures. `git diff --check` exits 0.
- Canonical CDN manifests and historical grading bundle keep inventory hashes.
  No preset/compiler/recipe/CDN, UI implementation, API/schema/migration/auth,
  dev launcher or host route/header source changes. No full API solution or
  production web build/authenticated course cycle is claimed for this SDK edit.
  Original A3, offline C3 exception, CODE-EMC-02 B/C/D, CODE-EMC-03 and part-04
  official/human gates retain all requirements and prior failed evidence.

### EMC00 initial contract evidence

- Baseline gate: unchanged eight helper/worker files pass 162 tests, zero
  failures/skips/todos. Sandboxed subprocess capture first fails EPERM; the
  unchanged command passes with local subprocess access. No native/API/host
  runtime acceptance is inferred from these tests.
- Contract evidence: `pnpm --filter @game-guild/grading-executor-code
  test:contracts` exits 0 (33 cases); `test:boundaries` exits 0 (14 cases).
  Boundary RED: the import-equals fixture initially fails with 13/14 passing;
  fix the AST auditor and retain the unchanged fixture, then 14/14 pass.
  Guard fixtures cover UI/academic/private imports, re-exports, type imports,
  require/dynamic import, path escapes and reverse SDK dependencies.
- Type gates: `pnpm --filter @game-guild/{coding,grading-adapter-code,
  grading-executor-code} typecheck` were run as three separate commands,
  each exit 0. `pnpm --filter @game-guild/emception-ui exec tsc --noEmit
  --pretty false` exits 0. No relaxed type options or suppressions.
- Adjacent regression: coding 147/147; grading-adapter-code 16/16; existing
  `emception-ui` serial Jest 27/27 across seven suites, all exit 0.
- Lint: `pnpm exec eslint --no-inline-config --max-warnings=0` over new
  coding wire types, executor `src`/`tests`/Vitest config and UI type re-export
  exits 0. `git diff --check` exits 0.
- Install: the initial unlocked offline resolution cannot find cached registry
  metadata for std-env 4.3.0. Reuse the exact existing coding importer versions
  for the new package and add only the UI workspace link; then
  `pnpm install --offline --frozen-lockfile --ignore-scripts` exits 0 with
  resolution skipped and no downloaded/updated dependency version.
- Initial contract-stage documentation gate: structured remark/GFM audit exits 0 for
  67 documents, 316 local links, nine anchors, four atomic tables/11 rows and
  all 26 findings; no failures. `git diff --check` exits 0. The inventory also
  freezes 12 future native extraction IDs/outcomes without marking them run.
  At that stage only CODE-EMC-00 is delivered; executable extraction, SDK repairs,
  independent real consumers and original A3 remain open at their own gates.

### EMC01-A initial qualification evidence, before the accounting repair

- Contract first: typed public-SDK execution ports compile before mapper
  implementation. The independent nine-case mapper suite first fails because
  the module is absent, then passes unchanged. Private groups/overlays,
  standard expectations, scalar harness groups and all five existing native
  presets keep their technical mapping. No UI sample or engine is copied.
- Production sources/support/tests/archived locks are staged in the new
  package while old consumers stay live. Narrow public `coding/contracts` and
  `coding/native-function-support` replace deep imports. Full strict checking
  includes Node checked JavaScript, browser TypeScript, build and typed tests.
- The package build exits 0 from public built SDK outputs, without source
  aliases or SDK/IDE/toolchain/web rebuild. It emits `dist/node/worker.mjs`,
  `dist/runtime` and a hash receipt. The Node artifact imports only built-in
  modules, Playwright and Zod; deployments need no direct TypeScript loading.
- The complete package gate initially passes 56 Vitest assertions and 148
  Node assertions after a fresh build. Node tests preserve 136 old assertions,
  add 11 actual-process malformed/oversize/asset negatives and an integrity/
  public-import check for the emitted artifacts. No skips or todo cases.
- Boundary audit: two independent new import-type/JSDoc fixtures initially
  fail. Add cycle-safe AST/JSDoc traversal; all 16 boundary cases then pass.
  This does not waive the runtime gate. Final combined checks are recorded
  after any remaining edits, not inferred from this intermediate run.
- Baseline native command: `CODE_EXECUTOR_BASELINE=1 taskset -c 0-3 node
  --test --test-concurrency=1 packages/features/grading-executor-code/tests/
  runtime-extraction.test.mts` (the file path is one argument) exits 1:
  11/12 pass, `EMC-EX-FUNCTION-C-CORRECT` fails with sanitized execution error.
  The same baseline C fixture later passes a diagnostic replay; this is
  intermittent evidence, not proof that its first failure was fixed.
- First extracted browser comparison, before the final compiled Node entry
  replaces the staged source entry, exits 1: 9/12 pass. StdIO correct/wrong
  and C++ missing-target cases fail with infrastructure execution errors.
  Their expected receipts remain `[true,true]`, `[false,false]`, `[false,false]`.
  No receipt/zero grade is fabricated when execution is unavailable.
- A one-case temporary loader over unchanged source reports only a sanitized
  `runtime` budget category for the extracted StdIO-correct failure. It changes
  neither artifacts nor timing and is not acceptance evidence. The confirmed
  owned timing gap maps to `CS-RUNTIME-PROGRAM-START-BUDGET`; other first-run
  sanitized errors are not attributed solely by inference.
- Native controls stay serial, with four-core affinity and OS headroom checks.
  Every initial case drains the tracked worker/browser processes without
  harness cleanup. Improve subsequent ownership sampling to walk only owned
  descendants and check process start identity; no scans/kills of unrelated
  applications. New runs persist sanitized technical reports under the
  package's ignored `test-results/extraction`.
- Original browser source, original grading bundle, SDK public entry and CDN
  manifest hashes still match the EMC00 inventory exactly. No historical
  asset has been overwritten or rebound; no backend compatibility alias added.
- A whole-directory lint invocation mistakenly scans generated third-party
  bundles and exits 1. Correct the command to explicit source/test globs,
  without changing any lint rule. Subsequent strict lint also catches an
  unsafe cleanup rethrow; preserve failure evidence and fix error aggregation
  at the harness boundary rather than suppressing the rule.
- Final unaffected gates: executor `test` exits 0 with 58 Vitest / 148 Node
  assertions after a fresh strict build; zero failures/skips/todos. Coding
  and grading-adapter-code typechecks each exit 0. The original three
  coding-cycle helper suites exit 0 with 26/26 cases. Explicit root-source,
  `src` and `tests` ESLint selection with `--no-inline-config --max-warnings=0`
  exits 0. Structured document audit: 67 documents, 317 local links, nine
  anchors, four atomic tables/11 rows, 26 findings, no failures. The package's
  new imports use only existing locked versions; offline frozen install
  succeeds without downloads/upgrades. None of these results passes the
  still-pending native accounting gate or authorizes migration/deletion.

### Authorized EMC01-A program-start accounting repair

- User authorization: advance the consumer timer repair only, without waiting
  for EMC02-B. This is not SDK repair, live cutover or UX05 resumption.
- Contract: compile/link and WASM preparation share the existing infrastructure
  deadline. Only a single `onProgramStart` after `compile -> link -> run` may
  start the unchanged program deadline. Missing, premature or duplicate start
  signals fail closed; compile/link failures remain ordinary failed test cases.
- Scope: new executor budget port, browser callback forwarding and focused
  regression tests. Aggregate output, existing raw-tool guards, frozen native
  oracles and original artifacts are unchanged. Evidence follows actual runs.
- Contract-first gate: the new third callback port compiles strictly; all
  34 contract cases pass before behavioral implementation. The independent
  15-case program-start selection then exits 1 with 12 failures and three
  passes, including both early timeout and missing-ack false success.
- Repair: the phase observer no longer starts the program timer. The existing
  SDK callback is forwarded through the browser guard and starts it once only
  after `run`. Required start acknowledgement, malformed sequencing and aggregate
  output retain fail-closed behavior even when the test engine catches errors.
- Cheap gates: both budget/browser suites pass 103/103. The full executor
  command exits 0 after a fresh strict build: 59 Vitest and 164 Node assertions,
  no skips/todos. Explicit root-source, `src` and `tests` ESLint with
  `--no-inline-config --max-warnings=0` exits 0. These mocked checks do not
  substitute for the separate native evidence below.
- Native gate: `taskset -c 0-3 pnpm --filter
  @game-guild/grading-executor-code test:runtime:extraction` exits 0 in 350.18
  seconds, 12/12 controls, zero failures/skips/todos. Every frozen expected
  receipt matches: StdIO correct/wrong, compile/link failures, empty output,
  nonzero expected exit and correct/wrong/missing-target C/C++ functions. All
  request/manifest hashes match; all worker/browser descendants drain without
  forced signals or harness cleanup. Candidate evidence:
  `packages/features/grading-executor-code/test-results/extraction/package-pKNYTo/report.json`.
- Provenance: the tested entry is built JavaScript `dist/node/worker.mjs`,
  hash `07517f3f1c1d4f8a7de52acfa0a5af256bc3132b29766206c5db41fce95f57ed`;
  browser bundle hash is
  `9ed0132270dece171657ef00b23b9c9e1b0fc7a58083ad042950945ddedb7ecf`.
  Public SDK entries, original worker/browser source, retained runtime bundle
  and both CDN manifests still match EMC00's inventory. No SDK/IDE, historical
  asset, toolchain identity, backend configuration or academic policy changed.
- Adjacent gates: coding and grading-adapter-code strict typechecks each exit
  0; the three unchanged coding-cycle helper suites pass 26/26. EMC01-A is
  qualified, but no live consumer has switched. EMC01-B/C, remaining EMC02
  parity/error/input/cleanup work and CODE-EMC-03 remain pending; no canonical
  capability status or A3/C3 failure is promoted by this result.
- Final source lint command: `pnpm exec eslint --no-inline-config --max-warnings=0
  packages/features/grading-executor-code/*.mjs
  packages/features/grading-executor-code/*.ts
  packages/features/grading-executor-code/src
  packages/features/grading-executor-code/tests`, exit 0. Final structured doc
  audit exits 0: 67 documents, 317 local links, nine anchors, four atomic tables,
  11 rows and 26 finding dispositions. `git diff --check` and the additional
  whitespace check of all 21 untracked files pass. Independent report audit
  confirms all 12 unique receipts, expected outcomes, zero signals and clean
  teardown. No test process remains active from this qualification run.

### EMC01-B consumer cutover

- Entry: the user requested commits and continuation. Implementation was
  committed as `562c475716`; evidence/decisions as `00454fdfca`. Worktree clean
  before this slice. No push, merge or release requested.
- Specification: Node-only browser proofs import the package's public helpers.
  The coding cycle builds the package and supplies absolute `dist/node/worker.mjs`
  and `dist/runtime` paths to the existing backend launcher. The API retains
  deployment-owned configuration, credential-free child processes and frozen
  receipt validation; no new backend defaults, policy or database changes.
- Contract-first: existing package exports and API launcher options stay the
  contract. Compile them before independent consumer RED. Add a typed inventory
  test for the real script imports/configuration and a guard against executor
  imports from web/learner/surface/UI runtime sources. The web harness dependency
  is development-only; no server executor is bundled into an activity.
- B1: move declared helper imports and harness build/configuration paths;
  preserve preflight-before-data ordering and current UI behavior. B2: select
  owned grading checks for executor paths and build public SDK prerequisites
  before the independent executor in clean CI, without changing SDK source,
  producer provenance or creating a toolchain/IDE release. B3: run the specified
  consumer, host, backend-launch/security and CI gates, recording failures.
- Negative restrictions: do not remove `tools/emception/grading` or retained
  assets yet (EMC01-C), relax types/lint, add aliases or dependencies not already
  available in the workspace, skip required controls or claim actual-host A3.
- Gate commands: strict executor contracts and the new typed consumer inventory;
  G-EMC-CONSUMERS / affected G-WEB; G-EMC-API launcher and required domain/security
  projects; G-EMC-CI including classifier and exact-source negative controls.
  Do heavy groups serially and retain OS headroom. Evidence follows real runs.
- Independent RED: the initial 18 consumer controls have 11 failures; the five
  classifier additions and two workflow controls fail before the path/CI edits.
  The final browser-import negative exposes a JSDoc hole (five pass, one fails).
  Reuse the existing cycle-safe AST/JSDoc reader rather than another parser;
  all 19 final consumer controls pass, including type/import/require/re-export
  negatives. The 16 existing package boundary controls still pass unchanged.
- Implementation: eight Node-only helper imports use declared public package
  subpaths; the real cycle builds the independent package and configures
  absolute compiled-worker/private-runtime paths. The web dependency is dev-only.
  Existing API settings/launcher validation, public CDN, preflight-before-data,
  sandbox and frozen identities are unchanged. No SDK/IDE/API C# source changes.
- CI: repository policy builds only the public SDK prerequisites before the
  executor. The coding lane runs package, consumer and all 12 native controls,
  retaining technical artifacts. Executor/browser-proof changes select coding;
  worker-only changes do not require a Toolchain source release, but mixed
  SDK/recipe changes retain exact-source provenance. No producer exemption,
  full IDE release, remote workflow or deployment was introduced.
- Completed consumer checks (each exit 0, no required skips): coding 147/147,
  grading-adapter-code 16/16, coding-surface 417/417, retained UI 27/27. Surface,
  full web and typed learner-proof TypeScript commands pass. Affected G-WEB
  bridge/authoring tests pass 89/89. JSDOM's existing canvas-context warning is
  not hidden or treated as real canvas acceptance.
- Completed CI checks: the combined consumer/classifier/workflow/required-gate/
  toolchain-helper/producer-policy Node command passes 153/153, exit 0.
  `python3 -B -m unittest discover -s scripts/ci/tests -p
  acquire_emception_release_test.py` passes 37/37; duplicate-ZIP warnings belong
  to intentional negative fixtures. Offline frozen install with ignored lifecycle
  scripts exits 0, without registry downloads or version churn.
- Backend checks use `dotnet test <project> --no-restore --nologo -m:1
  -p:UseSharedCompilation=false --verbosity quiet --logger
  "console;verbosity=minimal"`, four-core affinity, sequential builds. CodeAdapter
  passes 194/194 (including launcher/configuration/receipt negatives), Courses
  1227/1227, Assessments 453/453 and Authorization 2815/2815; each exits 0,
  zero skips. The final quoted logger invocation is the counted CodeAdapter
  run; an earlier unquoted semicolon invocation is not exit-code evidence.
- API architecture/security exits 0, 459/459, zero skips, after rebuilding its
  host dependencies. Its explicit filter is
  `(FullyQualifiedName~Architecture|FullyQualifiedName~Security|FullyQualifiedName~Authorization)&FullyQualifiedName!~Database`.
  Unrelated Docker/PostgreSQL database tests and the full API suite were not
  run; this scope changes no backend/schema/migration source. This is the
  required selected architecture/security regression, not all API acceptance.
- External failure: Authentication exits 1 with 4752 passed, one failed, zero
  skips. `EmailCodeServiceTests.GenerateEmailCodeAsync_ThrottlesResendsWithinSixtySeconds`
  expects an immediate resend to be refused but receives a new code. Its isolated
  normal-environment replay also fails; the same unchanged test with child-only
  `TZ=UTC` passes. No generated code/credential is retained in this record.
  Read-only inspection finds `EmailCodeService.cs` parses a stored UTC timestamp
  with default `DateTime.TryParse`, then subtracts that local-clock value from
  `SystemClock.UtcNow`. This timezone-sensitive arithmetic is the indicated
  cause, not an executor regression. No Authentication/SharedKernel/test file,
  timezone configuration or CI workaround was changed. G-EMC-API stays nonpassing;
  the owner must resolve/review this failure before complete B acceptance.
- Runtime scope: public core/xterm/browser SDK prerequisite builds exit 0 and
  reproduce the accepted native report's SDK/worker/browser hashes exactly.
  The earlier 12/12 real native report remains valid for those bytes; no new
  native or full host/browser-cycle run is claimed in B. No full solution/web
  build was needed for these Node-only configuration changes; no backend source,
  schema, migration, credentials or developer service was changed. Required A3,
  SDK repairs, CODE-EMC-03 and part-04 acceptance remain pending.
- Final executor verification after the AST reader extraction: `pnpm --filter
  @game-guild/grading-executor-code test` exits 0 with 59 Vitest and 164 Node
  assertions, zero skips/todos, including a fresh strict build and actual
  compiled-process protocol negatives. Its build receipt still matches the
  previously qualified worker/browser/SDK hashes; no new runtime acceptance
  was inferred from the unit rerun.
- Final strict root ESLint exits 0 over `consumer-contracts.test.mts`,
  `import-boundary.ts`, the classifier and its/workflow tests, using
  `--no-inline-config --max-warnings=0`. The nine changed web scripts pass the
  same strict command from `apps/web`; a first mixed-workspace invocation failed
  parser-root discovery and was corrected without any config/rule suppression.
  YAML parses successfully. A Prettier check exits 1 for the workflow, but
  structured comparison shows both HEAD and the current file already differ
  from its formatting; no unrelated workflow reformat was added. That advisory
  is not reported as a passed formatting check.
- G-EMC-DOC structured audit exits 0: 67 documents, 317 valid local links,
  nine anchors, four atomic tables/11 complete rows and 26 finding dispositions.
  `git diff --check` and the new consumer file's whitespace check pass. No
  Authentication defect was added to the Emception findings register, and no
  canonical capability status was changed. B's external API failure remains
  visible rather than being recategorized as a passing extraction/CI gate.
- Review boundaries: consumer/configuration/test changes are committed as
  `cf734e3138`; CI/classification/provenance controls as `3946270c12`.
  Documentation records qualification limits separately. No push, old-source
  removal, source-release publication or next-phase implementation was performed.

### EMC01-B qualification continuation

- Entry: clean `feature/coding-grading` at `bfdb5c5115`; the user deferred the
  isolated Authentication MR and requested continuation of this plan. No merge,
  push, release or unrelated service shutdown is part of this continuation.
- Superseding Authentication evidence: the authorized UTC parsing correction
  reproduces nine failures before the fix in Sao Paulo and passes all 21
  email-code cases afterwards in Sao Paulo, UTC and Tokyo. The complete normal-
  environment Authentication suite passes 4763/4763, Authorization 2815/2815,
  selected non-database API architecture/security 459/459. Full solution strict
  build passes with zero warnings/errors. Those results belong to the preceding
  focused correction, not a new coding application/browser run.
- Atomic specification: `test:runtime:api` builds a test-only C# console probe
  against the real CodeAdapter and uses the compiled package/private runtime.
  Its contract accepts a frozen request on stdin and deployment-owned paths on
  argv, returning only technical pass flags and the backend receipt hash.
  Required cases are `EMC-API-STDIO-CORRECT`, `EMC-API-STDIO-WRONG`, and
  `EMC-API-MISSING-ASSETS`. Preserve the extraction fixtures' expected values;
  no production C#, schema, route, credential or academic-policy edit is needed.
- Allowed edits: package test probe/runner/scripts and shared checkpoint docs;
  later EMC01-C adds migration tests before source removal. No native execution
  gate is inferred from contracts or the previously accepted direct-Node proof.
  Evidence follows terminal execution, with heavy groups serial and CPU/OS
  headroom preserved.
- Contract gate: executor strict TypeScript exits 0 before implementation. The
  first probe restore fails NU1902 because the external test project lacks the
  API's shared ASP.NET Core framework. Import its existing central dependency
  file and declare that same framework, matching the repository's offline-tool
  pattern; restore then succeeds without the obsolete Cbor package. No version
  pin, audit rule or production API project is changed. Initial strict C# build
  passes with zero warnings/errors, then all three behavioral tests fail against
  the deliberately unimplemented probe. Bootstrap failures are not the RED.
- Minimum implementation: deserialize using public API contracts, invoke the
  actual `CodeGradingWorker`, and emit only its technical receipt. The StdIO
  fixtures add the API-required explicit `ExerciseType` discriminator; sources,
  input/output expectations and extraction fixtures are unchanged. No fallback
  deserializer or duplicate launcher is introduced.
- Runtime gate: `taskset -c 0-3 pnpm --filter
  @game-guild/grading-executor-code test:runtime:api` exits 0, three passed,
  zero skipped/todo, 113.73 seconds after an 8.90-second strict incremental
  build (zero warnings/errors). Correct/wrong receipts match the frozen flags;
  an absent private runtime fails without output/receipt. This is actual backend
  process integration, not a database, persona or full application cycle.
- Closing B checks: strict executor typecheck exits 0; `test:consumers` passes
  19/19; exact new-runner ESLint with `--no-inline-config --max-warnings=0`
  exits 0. Earlier B adjacent/CI gates remain as recorded above, supplemented
  by the separately qualified Authentication fix. EMC01-B is qualified.

### EMC01-C retirement and closing qualification

- Contract: the new package is the sole executable owner. No current launcher,
  helper, workflow or runtime proof resolves the old grading source/output.
  Keep actual historical runtime bytes in place and copied archived locks at
  their captured SHA-256 identities; remove no migration or frozen submission.
- Independent migration oracle: old source directory absent, current production
  consumers and extraction runner free of retired paths/baseline switches,
  archived lock hashes unchanged. Deliberate legacy-path fixtures must fail the
  auditor; current package paths must pass. Compile tests and record RED before
  deleting any source. Required case IDs start `EMC-MIGRATION-`.
- Allowed implementation: retire the 16 superseded grading source/test/build/
  lock-copy files, remove the temporary baseline switch, activate the migration
  check in owned CI, and update current ownership/docs. Generic SDK/runtime/IDE
  source and canonical toolchain artifacts remain unchanged in this slice.
- RED: strict TypeScript passes before edits; `test:migration` exits 1 with
  26/28 passing. The two failures are the still-present source directory and
  native runner's old baseline selector. Four deliberate legacy-path fixtures
  validate the auditor, including Windows spelling. The strengthened CI oracle
  separately fails 1/15 because the migration command is absent. A preceding
  sandbox subprocess-capture failure is not counted as that RED.
- Implementation: remove only the inventoried 16 sources/copy files; remove
  their now-empty directories with `rmdir`, not recursive artifact cleanup.
  Native extraction always selects `dist/node/worker.mjs` and `dist/runtime`.
  The workflow requires migration in addition to its existing package,
  consumers and native commands. Negative tests may retain retired spellings;
  historical documents/failed reports keep their original evidence.
- Initial GREEN: `test:migration` passes 28/28, zero skips/todos; strengthened
  CI artifact-policy tests pass 15/15. Package `test` passes 59 Vitest and 164
  Node cases after a fresh strict build, zero skips/todos. SDK package
  typechecks, public type tests and builds all exit 0, without changing source
  or publishing an IDE/toolchain release. Current native results follow below.
- SDK suite detail: scripts 199/199, core 276/276, browser 68/69 with one
  existing opt-in `facade.smoke.test.mjs` not executed (`EMCEPTION_SMOKE` is not
  enabled), webcomponent 7/7 and IDE 26/26, zero failures. Xterm's existing test
  command is a build, not an additional counted test suite. Preserve npm's
  existing unknown-pnpm-env warnings as advisory output. Do not count the
  opt-in smoke as a pass or infer standalone/interactive acceptance from these
  Node results; the original EMC03 obligations remain distinct.
- Final native GREEN after removal and public SDK rebuild: `taskset -c 0-3
  pnpm --filter @game-guild/grading-executor-code test:runtime:extraction`
  exits 0, all 12 frozen IDs pass, zero skips/todos, 454.66 seconds. Candidate
  report: `packages/features/grading-executor-code/test-results/extraction/
  package-RuQEdB/report.json` (one path). The independent report audit confirms
  exact case order/outcomes, request/manifest integrity, zero signals and clean
  owned child/browser teardown for every case, without forced cleanup.
- Actual backend proof repeated after retirement: `test:runtime:api` exits 0,
  all three required IDs pass, zero skips/todos, 93.03 seconds; its preceding
  strict build takes 6.72 seconds with zero warnings/errors. This closes the
  path cutover, not academic score/review/release or authenticated host A3.
- Preserved identities: emitted Node worker and browser hashes remain
  `07517f3f1c1d4f8a7de52acfa0a5af256bc3132b29766206c5db41fce95f57ed`
  and `9ed0132270dece171657ef00b23b9c9e1b0fc7a58083ad042950945ddedb7ecf`.
  Both CDN manifests retain `f4b9f7944f4def6678cafa7895bb0f766255683e60b0abcd306196a01a581dd8`.
  The retained historical grading bundle still hashes to
  `82c863ef812bf933d0b13aa7c8b5aa48556ed1b5c0949d1c71d1ae5e907c93d9`;
  both moved lock hashes match the inventory. No fallback, historical identity
  rebinding, SDK/IDE/UI source or canonical recipe edit is introduced.
- Closing contracts/consumer gates: coding and grading-adapter-code typechecks
  each exit 0; retained `emception-ui` strict compilation exits 0 and serial
  Jest passes 27/27 in seven suites. Final migration rerun passes 28/28. Exact
  changed-source ESLint command exits 0 with `--no-inline-config --max-warnings=0`
  over `tests/{runtime-api.test.mts,migration.test.mts,runtime-extraction.test.mts}`
  in the executor and `scripts/ci/tests/emception-web-artifacts.test.mjs`.
  No lint rule, type constraint or test expectation was relaxed.
- Final G-EMC-CI: the four registered Node suites (classification, required gate,
  web artifacts and producer policy) pass 120/120; acquisition/provenance Python
  suite passes 37/37. Intentional duplicate-ZIP negative warnings stay visible.
  No remote CI run, PR, merge, deployment or package publication was triggered.
- Documentation: structured audit passes 67 documents, 317 local links, nine
  anchors, four atomic tables/11 rows and all 26 finding dispositions. Its first
  replay catches a temporary checker still expecting the old B handoff; require
  the expected current stage explicitly and validate C/02 handoff instead,
  preserving link/finding/authority checks and original phase evidence.
  `git diff --check` passes. CODE-EMC-01 is qualified; no canonical capability
  promotion or claim that the earlier A3/C3 failures are fixed follows.

## Previous continuation: UX05-A3 host failure diagnosis - 2026-11-25

- Entry: user authorized the proposed diagnosis/correction and unchanged A3
  rerun. HEAD is `9d5a500b0b`; worktree clean at entry. This continues A3, not
  UX05-B/C or a phase-05 deferral. No commit/push is requested in this turn.
- Specification: use a bounded read-only navigation/HMR/server-render capture
  to identify the root of `CS-HOST-FAST-REFRESH-SUSPENSE` before choosing any
  product fix. Distinguish source changes, HMR protocol, SSR/hydration and
  infrastructure failures. Preserve the existing failed reports and oracles.
  Reconcile only the specifically owned leftover test course through reviewed
  authorized APIs; do not reset data or mutate permissions/credentials.
- Initial boundary: temporary diagnostic fixtures and the owned harness plus
  this ledger/ADRs/findings. No speculative SDK/IDE, auth/platform, launcher,
  global preference, dependency or framework patch is authorized. Once the
  responsible source is established, record its narrow repair contract and
  independent RED before implementation. A protected-owner structural change
  requires a separate decision, not an unreviewed local workaround.
- Gates: strict contracts, negative tests, exact unsuppressed lint, full web
  types, documentation audit and unchanged real-host A3 acceptance as
  applicable. Use one browser/native compiler, OS headroom and CPUs 0-3.
  Stop test-owned processes; report cleanup and interrupted checks separately.
- Stage: isolated navigation controls do not reproduce the historical reload.
  The unchanged full A3 now reaches an independent confirmed stdin failure.
  A3 remains nonpassing. A Code-only routing/isolation decision was requested
  from the user; no production repair is implemented pending that choice.
- Read-only reproduction: `/tmp/coding-a3-hmr-UhaTDQ/events.json` observes the
  anonymous route, `/tmp/coding-a3-host-reload-fShJAi/report.json` observes
  current owner authoring, and `/tmp/coding-a3-host-reload-KzfBjx/report.json`
  observes published-course Validate exercise/learner preview, visible Monaco,
  native startup and a bounded Stop. They record no page errors/reloads and
  successful owned fixture cleanup. The native control stops at 20 seconds;
  it is not a complete program/verdict or A3 pass. HMR carries ordinary built
  notifications, not reloadPage/serverComponentChanges in these controls.
  The intermediate preview diagnostic's hidden-Monaco timeout is an oracle
  mistake: select Code before requiring visibility in the adaptive layout.
  The first diagnostic also incorrectly expected a scalar Member JWT role;
  the actual Member/User list is normalized while rejecting any admin role.
  Neither mistake is a product defect or a relaxation of the existing A3 test.
- Unchanged full proof: `host-solving-aFYhHO/report.json` exits 1 with zero
  required A3 cases complete. Unlike the historical run, no browser page error
  or reload is recorded. The first teacher stdio personal case supplies 4 but
  receives empty stdout instead of the independently expected `0\n` from the
  intentionally incorrect starter. The result is an observation, not a grade;
  expected output was not weakened to empty. Owned content/course cleanup and
  final worker drainage pass. Resource report
  `ux05-a3-diagnosis-unchanged-full-resources.json` records 5536-MiB browser peak,
  minimum 6959 MiB available versus the 4772-MiB reserve, no PSI/OOM or stop.
- Confirmed owned integration gap: current generic canonical authoring URLs
  have no COI headers, whereas the old coding-definition URL and learner
  activity URLs do. At the failing run the worker explicitly warns
  `SharedArrayBuffer unavailable; interactive WASI stdin will be degraded`
  (`ux05-a3-diagnosis-dev.log`, original line 6637). Read-only public SDK
  inspection finds the missing-SAB branch returns EOF for requested stdin;
  the owned practice runner passes the selected input to the public API.
  This is `CS-HOST-AUTHORING-STDIN-COI`, not proof that Emception should be
  patched. A3 cannot close on an EOF-degraded preview. The historical
  `CS-HOST-FAST-REFRESH-SUSPENSE` remains separately unresolved/not reproduced;
  no cache, warning, framework or auth fix is claimed.
- Structural decision requested: isolate only a dedicated Code authoring
  route, reusing the existing authoring composition/services and redirecting
  generic Code lesson links, or document/pause A3. The canonical content route
  is shared by quiz/video/other formats; blanket COI can affect their external
  embeds. Do not invent a new lesson type, restore the retired editor, alter
  the SDK/IDE, patch auth/proxy, or apply broad headers before the decision.
  After approval, specify/compile the route/header contract and independent
  negatives before the smallest owned integration repair and unchanged A3.
- Interrupted fixture reconciliation: actual admin sign-in/MFA (no seed,
  credential, policy or grant mutation) verified the exact old course, creator
  and two expected content IDs. API revision unpublish/content delete/course
  unpublish/delete commands succeeded. The initial post-delete GET returned
  403, not the diagnostic's expected 404; preserve that verification error,
  do not weaken access checks. Read-side/controller inspection explains why
  absence must be checked through an authorized listing, not presumed from 403.
  `ux05-a3-owned-interrupted-cleanup.json` independently confirms absence from
  the exact creator's active administrative catalog and the public catalog.
  Original command acknowledgements remain in `ux05-a3-diagnosis-dev.log`.
  The old cleanup-pending disposition is now reconciled; accounts and normal
  soft-delete history are intentionally retained. No DB reset or hard delete.
- No product/SDK/IDE/auth/dependency/launcher source changed in this diagnosis.
  The stack is stopped while the routing decision is pending. Existing
  terminal acceptance is historical until any approved source change repeats
  its required gates; passing diagnostics do not approve A3 or UX05-B/C.

## Previous continuation: UX05-A3 actual-host solving acceptance - 2026-11-24

- Entry: user requested commits and continuation. A2 is delivered as
  `8f5bf4f9c3`, `56453ea6ca` and `1e21fc5912`; the worktree is clean at A3
  entry. No push requested. CS-ADR-050 remains the specific global offline
  investigation deferral, not a passing C3 result or general waiver.
- Specification: prove the shared solving composition with a real non-admin
  course owner and independent actively enrolled Member sessions on local
  Next/API. Both families use simple doubling exercises. Observe public and
  personal execution, explicit wrong expectations, incomplete-input errors,
  stale/cancelled results, redacted independent teacher preview, actor/lesson
  separation, actual surrounding layouts and native-worker teardown.
- Academic boundary: the existing learner host may open its ordinary frozen
  attempt when an activity mounts. Record that baseline separately. Personal
  execution must not create another attempt, submit a response, grade, review,
  release or mutate authoring. Compare authorized API state before/after local
  work. Exact official submission/recovery and released review stay UX05-B/C;
  A3 cannot alone close the full CS-REF-03/04/14 or human acceptance.
- Allowed files: typed `coding-learner-browser-contracts.mts`, its independent
  Node contract tests, `coding-learner-browser-proof.mts` and strict proof
  tsconfig under the existing `apps/web/scripts` harness; replace only the
  stale mocked `coding-activity-browser-e2e.mjs` test entry with the real proof;
  relevant quality-gate/consumer/state/ADR documents. Its historical optional
  clicks/mocked workers are not current runtime coverage. Reuse public auth/API
  routes, current toolchain preflight and existing browser/editor helpers.
  No product, SDK/IDE/UI, API/schema/auth, dependency, launcher or global
  preference changes are authorized by this test slice.
- Auditor contract correction: full web types reject a new runtime `.mts`
  cross-import (TS5097), despite the isolated proof config passing. Extract
  only the existing consent/loopback environment resolver into the typed
  `coding-host-environment.mjs` helper shared by both proof contracts, with
  independent consent/origin negatives and unchanged C3/A3 tests. This narrowly
  adds that helper and the C3 import/delegation to the allowed files; do not
  change the application tsconfig, add a runtime loader or weaken checks.
- Sequence: define/strictly compile the evidence ports and fixtures; record
  independent RED for missing acceptance validation; implement the minimum
  verifier/browser driver; run contract tests, exact unsuppressed web lint,
  full web types, preflight, G-DOC and the real local browser proof, sequentially
  with one compiler/browser and OS headroom. Keep actual errors and owned
  cleanup failures; no mocks, forced verdict, required skip or broadened timer.
- API startup may reuse existing local Debug output only after its
  informational commit, DLL hashes and managed-source/PDB parity pass. A
  changed backend requires a real rebuild. Reuse the supported
  dev-fast no-build/no-watch mode, leave its source unchanged and stop only
  test-owned processes. No remote access or database reset.
- Stage: typed driver and scoped terminal gates are implemented/passing.
  **A3 actual-host acceptance is nonpassing**, not completed or waived. No
  required A3 browser case completed. Keep UX05-A, B/C, CS-REF-03/04/14 and
  human acceptance open; do not infer learner-runtime success from API setup.
- Delivery: `4ed855e3c1` commits the seven harness/helper files separately
  from this documentation checkpoint. No product acceptance or push is implied.
- Contract-first evidence: strict contracts compiled before the initial
  behavioral RED (`ux05-a3-contract-red.xml`). The verifier rejects missing,
  duplicate or failed cases, mock/admin provenance, mutations, private leaks,
  surviving workers, browser errors and failed cleanup. Fixture and real-auth
  scope corrections have their own negative reports. The shared resolver
  extraction compiled first and then failed exactly three environment tests
  (`ux05-a3-shared-environment-red.xml`, six pass); its final green has all nine
  C3/A3 contracts passing, no skips. A full-web TS5097 failure is retained in
  `ux05-a3-web-types-closing-resources.json`; no application type option changed.
- Implementation: the existing activity E2E entry now calls a typed real-host
  proof, not its old optional/mock flow. It provisions unique non-admin owner
  and enrolled Member identities, both current frozen families through the
  revisioned authoring/publication API, and real CSRF/browser credential
  sessions checked against the exact user/tenant. It specifies actual shared
  preview/learner execution, independent scratch state, unchanged academic and
  authoring baselines, protected response-marker checks, layouts and native
  worker drainage. Credentials stay in memory; reports retain owned IDs and
  source/DLL/manifest hashes. CS-ADR-053 records the boundary. The driver being
  implemented is not evidence that its real-browser assertions passed.
- API provenance correction: current API and CodeAdapter DLL hashes are
  `06c95236289ace5fa2b54202a59969943cdeedef00b6aa9ad30aed065f9a5407` and
  `7fd6ea1ded5ea04c6eeb9c82ab439b081f9e0353c2296ba33affe2a6fb54b0c5`.
  These are **not** the old strict-build report's hashes. Their informational
  version identifies `3278efdda2649f23b71b340a595d063a0a92b265`; managed source
  and root build-input diff to current HEAD is empty. Embedded PDB checks find
  no differing physical source for either module; the API's four generated
  virtual documents are unavailable on disk, not fabricated matches. This is
  source-verified reuse of a later local build, not a newly executed full API
  build or proof of byte identity with the historical report.
- Closing terminal evidence, under ignored
  `apps/web/test-results/coding-surface-refoundation/`:

| Gate | Actual result | Evidence |
| --- | --- | --- |
| Strict proof contracts/driver | exit 0, including typed helper and Node contract tests | `ux05-a3-final-proof-types-resources.json` |
| Complete current C3/A3 contract group | exit 0; nine tests, zero failures/skips | `ux05-a3-shared-environment-green.xml` |
| Full strict web types | exit 0 after correcting the owned cross-import; no config waiver | `ux05-a3-web-types-final-resources.json` |
| Exact web lint without historical suppressions | exit 0; six touched source/test files, zero diagnostics | `ux05-a3-final-lint-resources.json` |
| Existing preflight controls | exit 0; 26 tests, zero failures/skips | `ux05-a3-preflight-unit-closing.xml` |
| Current release/served manifest binding | both pass `verifyCodingCycleToolchain`; no artifact rewrite | terminal G-PREFLIGHT check |
| G-DOC and whitespace | exit 0; 59 documents, 264 links, 12 atomic tables/36 rows; no diff whitespace errors | final terminal audit |

- Retained actual failures: `host-solving-Iv55zn` failed the initial fixture's
  discriminator ordering (HTTP 500), not the current editor workflow;
  `host-solving-V4YMP5` failed missing function symbol (HTTP 400) and incomplete
  cleanup concurrency/idempotency fields. Corrected fixtures retain kind-first
  wire order, symbol and all current unpublish preconditions. That earlier
  cleanup failure remains recorded; subsequent success cannot rewrite it.
  `host-solving-YdAd79` failed interactive sign-in during repeated reloads.
  The real credential-route setup then authenticated successfully, but
  `host-solving-FzoJLp` records Suspense errors/reloading in canonical authoring
  and times out opening preview. Do not call this a proven credential defect
  or an auth fix; interactive sign-in acceptance remains separate.
- Cache/resource controls: the old ignored E2E cache was preserved at
  `/tmp/coding-a3-grading-turbo-cache-20261125T0200`. A fresh cache's short
  anonymous control has no reload/page error (`ux05-a3-fresh-navigation-*`),
  but this does **not** prove a durable correction: canonical authoring
  reloads again in the final run. `host-solving-7bAXcr` reaches actual preview
  runtime initialization, then both owned guards stop below OS headroom:
  available 3896 MiB versus a 4772-MiB reserve, zero new OOM kills. Browser
  peak 3765 MiB and stack peak 7588 MiB are separate concurrent measurements,
  not an approved total-memory target. API shutdown caused three cleanup
  failures. The published test course `cs-a284038c`, ID
  `d650a1da-4c37-4281-88fb-032cb314bcf0`, remains unconfirmed for cleanup and
  requires administrative reconciliation; no DB reset or credential bypass
  was performed. Test accounts are intentionally not deleted.
- Final actual-host control: with the same checks and a command-only
  2048-MiB Next heap (ordinary test profile used 4096),
  `host-solving-yCHX3G/report.json` again records Suspense failures and repeated
  canonical-authoring navigation; Validate exercise cannot stabilize. Exit 1,
  no required A3 case passed, 31 error entries, zero final runtime workers,
  successful owned course/content cleanup. Its failure capture is not a
  usable product-layout proof. The browser guard was not resource-stopped:
  1879-MiB peak owned RSS, minimum 6711 MiB available, zero new OOM kills.
  The separate stack peaked at 7314 MiB and was deliberately stopped after
  cleanup. Neither a smaller heap nor a fresh cache is claimed as a fix.
- Runtime warnings/protected reads remain visible: the public browser barrel
  still emits the tracked dynamic-import warning, and owner legacy/full reads
  return 403 while the current authoring API succeeds. No root-cause link to
  Suspense/reload is established. Preserve their existing phase-05 findings;
  do not relax permissions, use private imports, downgrade Turbopack or
  suppress page errors to advance. The new
  `CS-HOST-FAST-REFRESH-SUSPENSE` entry blocks A3 now; recording it in part 05
  is not permission to defer a required core acceptance failure.
- Execution/handoff: reports identify parent commit `1e21fc5912` plus the
  then-uncommitted A3 source hashes; they do not claim that the driver was
  already present in that clean parent commit. All heavy checks ran
  sequentially on CPUs 0-3, leaving
  eight CPUs outside affinity. Strict web types' corrected incremental run
  peaked at 1706 MiB; final lint at 1945 MiB. Test-owned API/Next/Chromium
  processes were stopped; existing Docker data/services were not reset. No
  product/Emception/IDE/API/auth/schema/dependency/launcher source changed,
  no canonical capability status was promoted and no push was made.
- Next: diagnose the actual host reload with a bounded independent navigation/
  HMR/server-render reproducer and identify the responsible source before any
  repair. Re-run the unchanged eight-case A3 proof after an owner-scoped fix;
  require both families and successful cleanup, then inspect all actual-host
  captures and seek human approval. Do not begin claiming UX05-B/C acceptance
  or repeat native attempts under insufficient OS headroom.

## Previous continuation: UX05-A2 shared solving and practice execution - 2026-11-24

- Entry: A1 is committed as `3682f1b2b1`; the user requested continuation.
  The worktree was clean at entry. The later user-requested delivery commits
  are `8f5bf4f9c3` (native observation) and `56453ea6ca` (shared solving and
  bounded practice); this documentation checkpoint records their evidence.
  CS-ADR-050 remains an explicit scheduling exception,
  not a passing C3 result. No upstream, API, dependency or launcher repair.
- Specification: install the controlled cases in the actual learner and shared
  instructor-preview composition. Personal runs capture current files once,
  use the existing exclusive workbench owner and public compiler APIs, and
  compare only explicit expectations. No oracle means observation, not a pass.
  Invalid typed inputs remain editable and must fail before runtime acquisition.
  Cancel/drain and actor/revision/attempt identity reject late results.
- Contract-first boundary: pure scalar call/return source composition may be
  extended in the owned coding package, following CS-ADR-036. Return observation
  is not another test engine or official judge. Reuse the existing preview's
  bounded runtime lifecycle for public compiler calls; preserve its engine,
  preparation/program limits, cancellation and teardown oracles.
- Allowed files: scoped practice execution/result contracts, model/runner/tests,
  native-function observation contracts/source/tests in `coding`; shared local
  runtime lifecycle extracted from `preview-runner`; `workbench-session` and
  its tests; owned learner layout/result views, `CodingSurface`,
  `CodingWorkbench`, relevant consumer/architecture tests and exports/styles;
  these trackers/ADRs/consumer map. Existing author/grader behavior stays intact.
  No edits to `tools/emception`, `emception-ui`, API, migrations, auth, global
  preferences or generated clients. No persistence of personal cases in A2.
- Required terminal gates: compile the new contracts/fixtures before behavior;
  record independent RED; close G-CONTRACT for changed coding contracts,
  G-SURFACE, the six existing web consumers and full strict web types, exact
  unsuppressed lint and G-DOC. Browser layout proof is distinct from A3 real
  runtime/persona/human acceptance. Do not close UX05-A or CODE-UX-05 from A2.
- Stage: A2 implementation and scoped closing gates pass. CS-ADR-052 records
  the local observation boundary. This does not close A3, UX05-A/B/C, C3,
  CODE-UX-05 or official/human acceptance.
- Contract-first evidence: new ports and fixtures compiled before behavioral
  implementation (`ux05-a2-contract-types-final-resources.json` and
  `ux05-a2-domain-contract-types-final-resources.json`). Independent behavioral
  RED is retained in `ux05-a2-owner-corrected-red.json` (11 missing behaviors),
  `ux05-a2-runner-red.json` (17), `ux05-a2-views-red.json` (11) and
  `ux05-a2-composition-red.json` (7). The later console correction repeats that
  sequence in `ux05-a2-console-contract-red.json` (16) and
  `ux05-a2-console-runner-red.json` (27). Initial fixture/import, browser-driver
  polling and test-oracle mistakes are not behavioral RED or product passes.
- Implementation: one shared learner/instructor-preview Problem/Code/Cases/
  Results composition retains actual Monaco, file tabs and buffers. Wide
  containers keep the problem beside the editor; narrow containers show the
  selected region. The existing owner captures current code once and resolves
  public cases by identity, or runs validated personal inputs. Missing
  expectations yield observation; only explicit expectations yield comparison.
  Incomplete inputs stay editable and fail before acquiring a compiler.
  Practice never persists a personal case or invokes an academic command.
- Native correction: the initial file-return design failed the real WASI
  proof (`ux05-a2-browser-WTwIH5`); `ux05-a2-browser-Nl5vrB` confirms no file
  bytes, and read-only inspection finds `path_open` explicitly returns ENOENT.
  Compiler workspace access is not student filesystem support. The owned
  composer now emits one nonce-framed typed return through the supported
  console channel, preserving unrelated logs and the existing output budget.
  Missing/malformed/duplicate records remain errors. No file-return fallback
  or Emception patch remains. Keep these failed reports and the part-05 entry.
- Final auditor negative: intentional cancellation originally hid a failed
  teardown behind a cancelled state. `ux05-a2-cancel-state-red.json` fails that
  exact assertion (11 pass/1 fail). The correction exposes the cleanup error,
  retains its AggregateError cause, propagates it through stop and blocks a
  replacement run; `ux05-a2-cancel-state-green.json` passes all 12. Earlier
  cleanup-test fixture/oracle errors are retained, not counted as valid RED.
- Final evidence under ignored
  `apps/web/test-results/coding-surface-refoundation/`:

| Gate | Actual result | Evidence |
| --- | --- | --- |
| Strict types for coding, adapter and surface | exit 0 for all three, including contracts/tests | `ux05-a2-*-types-audited-resources.json` |
| Complete surface suite | exit 0; 417 tests/32 files, zero failures/skips | `ux05-a2-surface-audited.json` |
| Complete coding and adapter suites | exit 0; 147/10 files and 16/2 files, zero failures/skips | `ux05-a2-coding-closing.json`, `ux05-a2-grading-adapter-code-closing.json` |
| Existing six web consumer suites | exit 0; 118 tests/6 files, zero failures/skips; collaborators mocked | `ux05-a2-web-closing.json` |
| Full strict web types | exit 0; existing command-only 6144-MiB maximum heap, no source/config waiver | `ux05-a2-web-types-audited-resources.json` |
| Three-package unsuppressed lint | exit 0; zero diagnostics | `ux05-a2-lint-audited-resources.json` |
| Trusted official worker build | exit 0; strict types, 136 contracts and browser bundle | `ux05-a2-worker-closing-resources.json` |
| Actual isolated surface/Monaco/WASI | exit 0; four UI flows, 18 desktop/mobile layouts and five scalar controls; zero browser errors/API requests | `ux05-a2-browser-cr11Bq/report.json`, 18 PNGs, `ux05-a2-browser-audited-resources.json` |
| Formatting and documentation | Prettier passes exact changed source/style files; G-DOC and `git diff --check` pass | final terminal audit |

- Exact commands: `pnpm --filter @game-guild/coding typecheck`,
  `pnpm --filter @game-guild/grading-adapter-code typecheck`,
  `pnpm --filter @game-guild/coding-surface typecheck`; each package's complete
  `test --maxWorkers=1`; `pnpm exec eslint --no-inline-config --max-warnings=0
  packages/features/coding-surface/src packages/features/coding/src
  packages/features/grading-adapter-code/src`; `NODE_OPTIONS=--max-old-space-size=6144
  pnpm --filter @game-guild/web exec tsc --noEmit --pretty false`;
  `node tools/emception/grading/build.mjs`; and
  `node /tmp/coding-ux02c-doc-audit.mjs`.
  The six web test paths/command are unchanged from the A1 evidence below.
- Native proof: `/tmp/coding-ux05-a2-browser.mjs` uses the current production
  surface, actual local Monaco and public SDK/artifacts, not editor/runtime
  mocks. Run with `E2E_RUN=1 node /tmp/coding-ux05-a2-browser.mjs` under the
  existing OS guard and CPU affinity. Each family proves no-oracle observation
  and an intentionally wrong explicit expectation. Layouts cover Results/Cases/
  Code at 1440/390/320 px; representative desktop/mobile captures were inspected.
  C integer, boolean, float, string and C++ empty-string returns are observed
  without an oracle. Invalid integer input starts no runtime; public samples
  stay read-only/unchanged. Owned workers drain and all browser/server processes
  close. All 22 recorded surface/composer/manifest/SDK source-and-dist hashes
  match current files. These local ignored fixtures/reports are diagnostics,
  not a portable CI acceptance harness or the supported human lab.
- Resource observations: checks ran sequentially on CPUs 0-3, leaving eight
  CPUs outside affinity. Final native proof: 5248 MiB peak owned RSS, 11058 MiB
  minimum available versus the 4772-MiB reserve, zero PSI stalls/new OOM kills
  and 1 MiB measured system paging. Full web types peak at 1789 MiB; the
  command's maximum heap is not memory allocated in advance. No launcher,
  execution limit or OS reserve was relaxed.
- Visible limitations: existing jsdom canvas tests print four unsupported
  `getContext()` notices. The isolated Vite bundle emits four client-directive
  and three ineffective-dynamic-import warnings; its approximately 5.97-MB
  unminified fixture is not a measured Next production payload. These are not
  suppressed or promoted to warning-free canvas/RSC/performance acceptance.
  WASI file access and public IDE barrel investigation are tracked in part 05.
- Audit boundary: no Emception/IDE/UI, API, auth, schema/migration, dependency,
  generated-client, launcher or global-preference source change. No API/full
  Next production build was run for this package-only slice; the trusted
  worker build above is a different gate. No canonical capability status was
  changed. The delivery commits were explicitly requested; no push was made.
- Next: UX05-A3 must bring both families into the existing authenticated
  Next/API/persona harness and preserve CS-REF-03/04/14 plus human approval as
  separate requirements. UX05-B exact recovery/submission and UX05-C frozen
  review/released feedback remain open. Carry the CS-ADR-050 exception without
  treating the global offline failure as fixed.

## Previous continuation: UX05-A1 offline learner cases - 2026-11-24

- Entry: user requested a commit and continuation; `75354c301e` commits the
  explicit part-05 offline-investigation deferral. No push is requested.
  CS-ADR-050 remains a named scheduling exception, not a clean C3 result.
- Stage: UX05-A1 preparation is implemented and its scoped terminal gates
  pass. This is not all of UX05-A, product cutover or runtime acceptance.
  CS-ADR-051 records the contract/execution/grade separation. Next is A2.
- Specification: immutable public cases may be copied into personal cases;
  personal inputs retain incomplete scalar text; missing expected output is
  distinct from intentional empty output. Add, rename, edit, duplicate and
  confirmed delete operate only on the current in-memory practice context.
  No runtime, storage, host, submission, grade or protected authoring data is
  available to this panel. No fabricated pass or expected value is generated.
- Allowed production files: new `learner-practice-types.ts`,
  `learner-practice.ts`, `learner-cases.tsx`, `learner-practice.css` and their
  public package exports and the narrowly named CSS module declaration.
  Tests: new contract/model/component cases plus
  existing architecture negatives. Do not change API, schema, dependency,
  launcher, global preferences or any Emception/IDE/UI source.
- The controlled panel will be installed in the shared learner/preview solving
  composition with execution ports in UX05-A2. Native custom-call observation,
  cancellation/stale-result behavior and real runtime/persona acceptance remain
  UX05-A2/A3 obligations. Do not enable an unimplemented run action now.
- Contract-first evidence: strict compilation and all three contract fixtures
  passed before behavioral implementation. The independent RED report
  `ux05-a1-red.json` has 32 expected missing-behavior failures and four passes,
  not import/bootstrap failures. An additional audit negative independently
  failed when incoherent public families/signatures were accepted; the model
  now rejects them before preparing fields. Do not treat the filtered RED
  invocation as a closing suite.
- Implementation: `codingLearnerPractice` validates strict public delivery,
  clones/freezes public samples/signature, flattens public function value
  cases and creates scoped personal text buffers. It preserves incomplete
  input and null versus empty stdout/stderr/exit/return expectations. It
  rejects duplicate/invalid identities, wrong arity/types, academic fields
  and oversized buffers instead of truncating or inventing an expected result.
  `CodingLearnerCases` adds controlled read-only sample inspection and personal
  copy/add/rename/edit/duplicate/confirmed-delete, keyboard tabs, deletion
  focus restoration/trapping, disabled editing and visible operation errors.
- Final terminal evidence (ignored artifacts under
  `apps/web/test-results/coding-surface-refoundation/`):

| Gate | Actual result | Evidence |
| --- | --- | --- |
| Strict package types | exit 0; includes all versioned source and fixtures | `ux05-a1-types-final-resources.json` |
| Complete coding-surface suite, one worker | exit 0; 342 tests/26 files, zero failures/skips; 47 new contract/model/component cases and one new architecture case | `ux05-a1-surface-final.json` |
| Existing six-file web consumer group | exit 0; 118 tests, zero failures/skips; dependencies mocked, no actual-host claim | `ux05-a1-web.json` |
| Full strict web types | exit 0 with the existing 6144-MiB maximum Node heap; no source/config waiver | `ux05-a1-web-types-6g-resources.json` |
| Full package unsuppressed ESLint | exit 0, zero diagnostics; `--no-inline-config --max-warnings=0` | `ux05-a1-lint-final-resources.json` |
| Real isolated component browser diagnostic | both families, six layouts at 1440/390/320 px, no horizontal overflow, no uncaught errors or workers; only HTML/JS/CSS requests | `ux05-a1-browser/report.json` and six PNGs |
| Documentation/patch hygiene | exit 0; 59 Markdown files, 264 local links, 12 complete atomic tables/36 rows; `git diff --check` clean | current G-DOC audit |

- Exact terminal commands: `pnpm --filter @game-guild/coding-surface
  typecheck`; `pnpm --filter @game-guild/coding-surface test --maxWorkers=1`;
  `pnpm exec eslint --no-inline-config --max-warnings=0
  packages/features/coding-surface/src`; and `NODE_OPTIONS=--max-old-space-size=6144
  pnpm --filter @game-guild/web exec tsc --noEmit --pretty false`.
  The six-file web Vitest selection is:
  `src/components/learning/authoring/lesson-authoring-workspace.test.tsx`,
  `src/components/learning/authoring/lesson-authoring-workspace-picker.test.tsx`,
  `src/lib/coding-assignment/coding-surface-bridge.test.ts`,
  `src/components/learning/coding-activity-client.test.tsx`,
  `src/app/[locale]/learn/courses/[slug]/activities/[activityId]/coding-activity.test.tsx`
  and `src/components/learning/assessment-grading/assessment-grader.test.tsx`,
  using `pnpm --filter @game-guild/web exec vitest run` and `--maxWorkers=1`.
  New model/panel/contract/test/style files and the CSS declaration also pass
  the existing Prettier configuration. G-DOC uses
  `node /tmp/coding-ux02c-doc-audit.mjs`.
- Resource observations: the existing OS-pressure supervisor and CPUs 0-3
  were used sequentially, leaving eight CPUs outside affinity. Peak owned RSS:
  package tests 747 MiB, package types 698 MiB, strict lint 707 MiB, web tests
  1220 MiB, full web types 6246 MiB and isolated browser 615 MiB. Minimum
  available memory across the final checks was 11489 MiB versus a 4772-MiB
  reserve, with zero measured PSI stalls/new kernel OOM kills. The first web
  types invocation exhausted Node's default approximately 4-GiB heap and
  exited nonzero (`ux05-a1-web-types-resources.json`); the supported command
  maximum was increased for the retry, not allocated in advance or committed
  as a launcher/config change. Initial local type/lint diagnostics were fixed
  at their causes without suppressions or relaxed types.
- Browser diagnostic: temporary fixture/driver use the production component
  and current source hashes, checked against the final files. Public data is
  unchanged after personal edits; no-oracle defaults remain null; real
  keyboard deletion cancellation/confirmation and tab movement pass. Screenshots
  were inspected. This is an isolated component proof, not Next/API, Monaco,
  native execution, persona, official grading or human acceptance. The temporary
  driver is `/tmp/coding-ux05-a1-browser.mjs`; its source fixture and output
  are ignored test evidence, not a new public CLI. Browser/server were closed.
- Visible diagnostic limitations: the existing jsdom canvas cases still print
  four unsupported `getContext()` notices without failing their assertions;
  no native canvas claim follows. The isolated Vite fixture emits two Lucide
  `use client` directive warnings; it is not an RSC/production web build.
  Neither observation was suppressed or converted into a claim of warning-free
  runtime acceptance. Protected Emception/IDE/UI, API, dependency and launcher
  diffs are empty; no DB migration or canonical capability status changed.
- Next: UX05-A2 must specify and compile the shared solving/execution ports
  before implementation, then prove comparison versus observation without a
  hidden oracle or fabricated expected value. Scope practice state and run
  identity to actor/revision/attempt, reuse one existing execution owner,
  preserve invalid input for correction, and prove cancellation/stale-result
  behavior. Install the panel only with the working shared learner/preview
  composition; no second executor or academic command. A3 actual host/runtime/
  persona and human acceptance, UX05-B/C, and the named C3 exception remain open.

## Previous continuation: UX04-C / C3 actual-host acceptance - 2026-11-24

- Entry: user requested separate commits, then continuation. C1 document
  adapters are `4b032f019f`; C2 Learning composition, authorized route
  consolidation and owned-form retirement are `48689823d1`. Documentation
  commit `38325ea554` records that checkpoint. No push or merge is requested.
- Current continuation checkpoints: `15666e64ab` commits the minimum Code
  publication correction and its 15 regression cases; `f7ff6b0d92` commits
  harness provenance and the strict full-build evidence. No push was made.
- Stage: the user-authorized minimum backend correction is implemented after
  independent RED; all 194 CodeAdapter cases pass. The strict complete Debug
  solution build and all 302 selected current-host architecture/security cases
  now pass. Real publication/reopen proves matching persisted versions for both
  families. C3 remains nonpassing: all eight functional cases complete, but
  offline testing records uncaught browser Server Action fetch failures.
  The user explicitly deferred investigation of this external/global finding
  to part 05 (CS-ADR-050). Preserve the failed technical result while continuing
  independent core work in parts 03/04; neither eight completed cases nor
  passing API tests substitutes for a clean browser gate or human acceptance.
  Acceptance IDs
  `CS-REF-01/02/08` require both exercise families on the actual Next/API host:
  edit incomplete fields, save/reopen exact content, preserve local work on a
  real revision conflict, explicitly recover, navigate task/panel controls and
  inspect desktop/mobile layouts. Existing native reference/wrong/preview proof
  remains separate; form editing must start no compiler or academic command.
- Scope: the owned historical `coding-definition-authoring-browser-e2e.mjs`,
  narrowly scoped typed browser contracts/support/tests, any demonstrated owned
  host defect and its failing regression, current gates/state/ADRs. Reuse
  existing public API, declared Playwright/Node tooling and local stack support.
  No schema/migration, platform/auth change, SDK/IDE/UI, dependency, launcher,
  generated client, old-data adoption or second persistence loop.
- Persona: isolated non-admin Member who owns the test course. Administrative
  preparation, if required, does not replace instructor assertions. Use only
  unique owned synthetic resources; no database/reset of existing scenarios.
  Preserve sanitized evidence without credentials, cookies or private solutions.
- Resources: sequential checks, one browser/compiler owner, at least two CPUs
  free, available-memory/PSI guard and OS reserve. Explicit exception on
  2026-11-24: the user authorized this full API solution build without a RAM
  ceiling, memory-pressure cancellation or reserve enforcement, leaving memory
  management to the OS. Retain serial compilation, CPU affinity and every
  configured analyzer/type/warning check. This changes no launcher, kernel
  setting or default policy for other test runs. Do not start the historical
  all-in-one official coding cycle as a substitute for this focused gate.
- Contracts/support: `apps/web/scripts/coding-authoring-browser-contracts.mts`,
  its Node test, `coding-authoring-browser-proof.mts`, the existing
  `coding-definition-authoring-browser-e2e.mjs` entry and a strictly typed
  `coding-authoring-proof.tsconfig.json`. No production import of this harness.
  Native Node TypeScript is used only for these test tools; the general web
  tsconfig and dependency manifests remain unchanged.
- Contract evidence: strict compilation preceded four independent missing-
  behavior failures (`c3-contract-red.xml`), then four passing Node tests
  (`c3-contract-green.xml`). Explicit E2E consent, local-only origins, every
  required named case, zero compiler/academic calls and successful owned
  cleanup are mandatory. The entry verifies the final evidence; mocks cannot
  promote actual-host, human or official grading status.
- Harness diagnosis: importing the generated client's complete namespace into
  the isolated no-incremental typecheck exhausted the default Node heap. No
  application/kernel OOM or product failure is inferred. Reusing native fetch
  for this narrow existing HTTP test boundary with `unknown`/real narrowing
  reduced the check to 591 MiB, 2.5 s, minimum available 14551 MiB, no PSI/OOM
  (`c3-driver-final-types-resources.json`). No unsafe cast, compiler waiver,
  additional library or broad heap reservation was introduced.
- Stack attempt: the unchanged `scripts/e2e-stack.mjs` started the five
  previously inactive containers, then rebuilt the API. The OS guard stopped
  only that owned build at the RAM-reserve boundary: `c3-stack-resources.json`,
  peak RSS 11087 MiB, minimum available 4531 MiB, reserve 4772 MiB, no new kernel
  OOM. This is an interrupted build, not a pass. The existing successful API
  binary identifies `d087071dcca643c3d7ae373b88aebb7cf24ee7a6`; both commit-range
  and working-tree `apps/api` diffs were empty. The browser proof therefore
  reuses that identical-managed-source binary through the already supported
  `DEV_FAST_API_NO_BUILD=1`, `DEV_FAST_API_WATCH=0` and
  `DEV_FAST_SKIP_COMPOSE=1` path, with Turbopack, four CPUs and the OS guard.
  No launcher, dependency, Next config, service-owned data or API source change.
  Account cleanup is deliberately not automated through a
  platform-admin path: the synthetic account is an unprivileged signup; owned
  course/content cleanup is mandatory and failures keep the gate nonzero.
- C3 first actual-host report `host-authoring-n4cj6r` passed function draft/
  reopen but failed publication acknowledgement. Diagnostic rerun
  `host-authoring-mhQqat` reproduced publication base 1 -> 3. The host had
  incorrectly assumed one content-version increment; the existing API's
  publication participants may persist the content during preparation. The
  correction is owned web-only: validate the actual published content's
  identity, advanced version and slug, and match the draft's scope, exact next
  revision and frozen payload against that authoritative version. Do not
  weaken the ordinary save guard or change API/platform versioning. Contract
  compilation and independent negatives precede the minimal fix.
- The stronger gate then exposed the backend inconsistency in
  `host-authoring-3XbDH9`: published content version **2**, returned draft base
  **3**. This is not an accepted two-write version jump. Source trace:
  `CodeProgramContentPublicationParticipant.PreparePublishAsync` calls
  `AssessmentGradingSync.SyncAsync`, which persists tracked content before
  `ProgramContentAuthoringService.Publish` computes its next version. The
  resulting draft base does not describe the actual published content. The
  UI must refuse that response; accepting it would leave the next publication
  subject to a real version conflict.
- Authorized minimum backend scope (user: "realize a correção"): prepare Code
  assessment changes without an intermediate save, following the existing Quiz
  participant's staging pattern, plus independent transaction/version regression
  tests and neighboring API/security gates. Do not change platform versioning,
  schema/migrations, authentication, the Emception SDK or IDE/UI. This is a
  blocking core defect, not post-04 polish or a reason to skip publication.
- Current atomic correction: specification -> compile the unchanged participant
  contract with new CodeAdapter tests -> independent RED -> minimal staged
  creation/update -> CodeAdapter/Courses and architecture/security gates ->
  changed-source API build -> the existing eight-case C3 browser proof.
  Allowed production edit: `CodeProgramContentPublicationParticipant.cs` only.
  Its new tests cover no preparation save, consistent first/republication,
  persisted immutable revisions, retained policy and actor/tenant negatives.
  Preserve `AssessmentGradingSync` and Courses/platform versioning; no schema,
  migration, dependency, SDK/IDE/UI or launcher change is authorized by this fix.
- Correction evidence: strict CodeAdapter test-project build passed with zero
  warnings before changing production. The first test compile exposed a nullable
  revision ID in the new fixture; explicit required-ID extraction fixed it.
  That compile error is harness preparation, not behavioral RED. The real
  `c3-code-publication-red.trx` then records 13 intended failures and one passing
  invalid-document control, no skips. Both families reproduce base 3 versus
  published version 2; actor/scope negatives expose the premature write.
- Minimal production change now stages new assessments with `Add`, updates
  existing assessments without saving, and checks actor/content/assessment scope
  before mutation. It preserves existing score validation, review/release/group
  settings, shared sync service and the host transaction. Whole CodeAdapter
  suite passes: `c3-code-publication-green.trx`, 193 cases, no failures/skips,
  peak RSS 585 MiB, minimum available 15340 MiB, no PSI/OOM. At that checkpoint,
  the full API build, adjacent/security tests and real-browser gate remained
  in progress; closing evidence follows below.
- Changed-source build attempts are not green: the four-CPU full Debug solution
  was stopped at the OS reserve (12115 MiB peak, 4600 MiB minimum available),
  and the two-CPU `DOTNET_GCConserveMemory=9` continuation also reached that
  reserve (12023 MiB peak, 4623 MiB minimum available). Neither emitted a C#
  error before termination; both recorded zero new kernel OOMs. Child exit 0
  during cancellation does not pass the build. Reports are
  `c3-code-publication-solution-build-resources.json` and
  `c3-code-publication-solution-conserve-resources.json`.
  A later targeted strict Debug API attempt added process-local
  `DOTNET_GCHighMemPercent=0x4B` (75%) to the same economical profile, so GC
  can compact before the supervisor's reserve boundary. This is a documented
  [GC pressure threshold](https://learn.microsoft.com/en-us/dotnet/core/runtime-config/garbage-collector#high-memory-percent),
  not a heap ceiling, compiler/analyzer waiver or repository setting change.
  That attempt was also stopped at the reserve: peak 11706 MiB, minimum
  available 4537 MiB, zero new OOMs, no successful host build
  (`c3-code-publication-api-pressure-resources.json`). It did not solve the
  build constraint and is not a new launcher/default configuration. No more
  equivalent guarded retries are planned until resource availability changes.
  The earlier identical-source API reuse is historical only and is not valid
  after this backend edit. The user was asked whether approximately 4 GiB can
  be freed; no user process was stopped. No stack/browser was started for this
  correction, and no existing course or database was reset.
- User-authorized OS-managed continuation: strict complete Debug
  `dotnet build apps/api/GameGuild.sln --no-restore --disable-build-servers
  -m:1 -nr:false -p:UseSharedCompilation=false -p:TreatWarningsAsErrors=true`,
  CPUs 0-1, `DOTNET_PROCESSOR_COUNT=2`, no guard/heap ceiling or experimental
  GC settings. Start: 2026-11-24 16:57 -03:00, available RAM approximately
  16 GiB; kernel `oom_kill=0`, memory PSI 0/0. Result: exit 0, **Build succeeded,
  0 warnings, 0 errors, 00:25:33.25**, including the changed API, CodeAdapter
  and solution test assemblies. The minimal project log is
  `c3-full-solution-os-managed.log`; the terminal completion record is
  `c3-full-solution-os-managed-result.json`. All configured analyzers,
  source generators and projects remained enabled. This run continued below
  the former reserve without a new kernel OOM; no precise peak is claimed from
  sparse memory observations. Final `oom_kill=0`, PSI averages 0/0 and no
  remaining solution build/compiler process. Keep the earlier stopped reports
  as failures, not retroactive passes. No browser/stack, test-suite execution
  or database operation was part of this build request.
- Build provenance: SHA-256 of `GameGuild.API.dll` is
  `167719f28a609207f8bd045fb546c6737c5ef9257083976d3606a5c6229b9128`;
  CodeAdapter is
  `bc3b15c12dff9bd0497269e90cd1449efc1f48e60f345c21f6fe17a2943d7234`.
  The API test output's host DLL matches the API output; CodeAdapter copies
  in both outputs match its freshly built module DLL. This confirms binary
  consistency, not executed architecture/security tests or browser acceptance.
- Auditor correction: the former synchronization call also implicitly refused
  to create an assessment for non-Code content. The new participant must retain
  that restriction explicitly. Strict test-contract compilation preceded
  `c3-code-publication-type-red.trx`: the new content-type control failed
  because no exception was thrown; seven actor/scope controls passed. The
  minimal first guard now rejects a non-Code type before any mutation.
  Final strict CodeAdapter build: zero warnings/errors, peak 554 MiB, no stop.
  `c3-code-publication-closing.trx`: 194 passed, zero failures/skips, including
  all 15 new publication cases; peak 444 MiB, minimum available 16001 MiB,
  no PSI/paging/OOM. In-memory transaction/version proof is not a relational
  rollback or actual-host acceptance claim.
- Neighbor/security closing selections all pass with strict project compilation
  and no required skips. Exact scope and TRX files:

  | Project | Selection | Passed | Evidence |
  | --- | --- | --- | --- |
  | CodeAdapter | entire test project | 194 | `c3-code-publication-closing.trx` |
  | Courses | `.Authoring.`, `CodingAssignmentContentTests`, `CourseContentAuthorizationPipelineTests` | 189 | `c3-code-publication-courses.trx` |
  | Assessments | `QuizProgramContentPublicationParticipantTests`, `QuizGradingAdapterContractTests`, `QuizProgramContentBoundarySecurityTests` | 26 | `c3-code-publication-quiz.trx` |
  | Identity.Authorization | `Security`, `TenantPermissionQueryIsolationTests`, `TenantPermissionCommandIsolationTests` | 151 | `c3-code-publication-authorization.trx` |
  | Identity.Authentication | `Security`, `ApiKeyCrossTenantAccessTests`, `ApiKeyHardeningTests` | 175 | `c3-code-publication-authentication.trx` |

  Total: 735 cases, zero failures/skips in those selections. Each neighboring
  command uses `dotnet test` on its named project with `--no-restore`,
  `--disable-build-servers -m:1 -nr:false -p:UseSharedCompilation=false
  -p:TreatWarningsAsErrors=true` and the table's `FullyQualifiedName~` OR filter.
  The final CodeAdapter run uses `--no-build --no-restore` only after the
  successful final strict build with the same flags. Resource reports share
  the TRX prefixes. No Authentication/Authorization source change was needed.
  Current-host `GameGuild.API.UnitTests` architecture/security execution was
  pending at that checkpoint. Its subsequent 302-case pass and the separate
  actual-host browser results are recorded below; compilation alone did not
  run those tests.
- Harness closing checks: strict isolated browser-driver TypeScript and the
  existing unsuppressed ESLint pass. Four named Node contract cases pass in
  `c3-code-publication-browser-contracts-final.xml`; a sandbox attempt exposed
  only its parent-file wrapper, so that one-case count is not accepted as
  contract evidence. The real-host report now fingerprints the Code participant
  source and both API/CodeAdapter DLLs as well as the existing web sources.
- Current-host continuation: `c3-current-api-security.trx` passes all 302
  selected API cases (`FullyQualifiedName~.Architecture.|FullyQualifiedName~.Security.`),
  zero failures/skips, using the freshly built Debug output with `--no-build
  --no-restore`. Resource report `c3-current-api-security-resources.json`:
  peak 2890 MiB, minimum available 13831 MiB, no PSI/new OOM, 94.5 s,
  CPUs 0-1. The four Node completion-contract tests and strict driver types
  also pass; the latter peaks at 584 MiB with no PSI/OOM.
- Fresh C3 report `host-authoring-xex2im` proves both-family draft/reopen and
  publication/reopen, plus real conflict recovery and offline save/retry. The
  fixed API versions agree. It remains failed: the context selector expected
  an exact title-only accessible name, but the curriculum button also includes
  its published-status icon. Minimal harness correction selects the real
  curriculum button by its exact child title; no product or oracle change.
  A separate `Browser TypeError: Failed to fetch` during offline testing is not
  ignored: the driver now preserves its stack for root-cause diagnosis.
  No layout/context success is claimed yet; six of eight cases, zero compiler/
  academic requests and successful fixture cleanup do not close this gate.
- Corrected-selector rerun `host-authoring-AvKD2P` completes all eight named
  functional cases, including context replacement and desktop/mobile framing,
  but correctly exits 1 for three uncaught `TypeError: Failed to fetch`
  observations from Next's `fetchServerAction` during the offline exercise.
  It retains the full error stacks, zero compiler/academic requests and zero
  cleanup failures. No error filter, timeout increase, required skip or relaxed
  completion contract was added. Eight screenshots were inspected: controls
  fit the 1920/390-pixel viewports; mobile tasks stack and remain scrollable.
  This is an agent framing audit, not human approval or a complete visual audit
  of every internal scroll position.
- Offline boundary: the owned save handler catches rejected actions, retains
  edits and explicitly retries successfully. Source audit additionally finds
  unhandled initializations in the global theme/accessibility/editor preference
  synchronizers, outside the owned coding scope. Their missing rejection paths
  are a candidate cause, not a proven mapping of each anonymous browser stack
  to one initializer. The user subsequently chose to defer investigation to
  part 05, not to alter these components now (CS-ADR-050). Triage belongs to
  `CODE-POL-00`; any confirmed owner-approved consumer repair and C3 regression
  belong to `CODE-POL-03`. The finding remains open and C3 remains nonpassing;
  this explicit scheduling exception permits independent core work in parts
  03/04, not a filtered error, fabricated pass or waived safety requirement.
  The scoped context-selector correction has real RED and subsequent passing
  context evidence. No further global-code approval is needed merely to record
  or honor the deferral; a later repair still needs its actual owner's scope.
- Other observations remain visible in the
  [findings register](../../../emception-independence/FINDINGS.md): repeated
  pre-existing dynamic-import warnings from the Emception browser's
  `node-tool.js` (`CS-EMCEPTION-DYNAMIC-IMPORT`) and server-side requests to the
  protected coding full-definition endpoint returning 403 for this Member
  (`CS-HOST-PROTECTED-CODING-READ`). Neither was repaired or declared harmless;
  their scope/consumer impact needs diagnosis. No permission was relaxed and
  no protected response was exposed to make authoring pass.
- Current proof resources: `c3-context-browser-resources.json`, exit 1,
  peak 2729 MiB, minimum available 11127 MiB, no OOM/resource stop, 50.5 s.
  The first six-case failed attempt remains `c3-current-browser-resources.json`.
  `c3-current-dev-resources.json` records the explicitly terminated owned
  supervisor: child exit 0, guard disposition `terminated`, peak 5284 MiB,
  minimum available 10518 MiB, no new OOM. This intentional service shutdown
  is not a passing browser result. The five previously stopped containers were
  restored to stopped without removing volumes. No API/web/compiler or browser
  from these proofs is intentionally left running.
- Current closing hygiene: strict isolated driver types, all four Node
  completion-contract cases, exact-file ESLint with `--no-inline-config`, an
  explicitly empty suppression map and `--max-warnings=0`, and exact-file
  Prettier all pass. G-DOC checks 59 documents, 263 local links and 12 atomic
  tables/36 rows without failures; `git diff --check` passes. The harness still
  rejects the eight-case report because browser errors remain; none of these
  lightweight passes reclassifies it. No global settings, authorization,
  Emception, launcher or production source changed in this continuation.
- Final hygiene: both changed C# files pass `dotnet format whitespace` in their
  own projects with exact relative `--include`, `--no-restore` and
  `--verify-no-changes`. Referenced projects are not silently counted as checked.
  Initial fixture line-break and existing namespace-spacing findings were
  fixed; an absolute-path no-op selection is not accepted as formatting proof.
  The browser driver passes the existing Prettier configuration. Closing G-DOC
  checks 59 documents, 262 local links and 12 atomic tables/36 rows without a
  failure; `git diff --check` passes. No commit/push or service startup was made
  for this backend correction.
- Web proof for CS-ADR-049: strict full web compilation passed before behavior;
  `c3-publication-red.json` retains two expected failures (positive pure guard
  and actual host success), 124 controls passing. The adversarial invalid-base
  controls also failed before their guard (`c3-publication-audit-red.json`).
  Final focused host selection: `c3-final-host-tests.json`, 12 files, 227 passing
  cases, zero failures/skips, peak RSS 1239 MiB, minimum available 12142 MiB,
  no PSI/OOM. The unchanged ordinary save guard and publication-race controls
  remain mandatory. Closing full web types pass: peak RSS 1757 MiB, minimum
  available 11699 MiB, 9.0 s, no PSI/OOM. Isolated driver types pass at 594 MiB,
  2.5 s, no paging/PSI/OOM. Nine changed/new files pass existing unsuppressed
  ESLint with `--no-inline-config --max-warnings=0`; Node's four final contract
  cases pass (`c3-contract-final.xml`). No broad compiler/lint waiver.
  The owned web fix and its ADR are committed separately as `2149cb7024`.
- Final real-host evidence `host-authoring-S5Rmh9` passes function and standard
  I/O draft/reopen, including incomplete numeric text, actual Monaco edits and
  public/private cases. It then fails the mandatory publication invariant
  (draft base 3 versus published content 2). Zero compiler/academic browser
  calls, no cleanup errors; peak browser RSS 1701 MiB, minimum available
  11359 MiB, no PSI/OOM. Later conflict/offline/context/layout cases are not
  reached and are not claimed as passing. Only the failure capture is available;
  it is not desktop/mobile UX acceptance.
- Harness correction: `host-authoring-PgAfBZ` retains an initial-selection
  timeout. The driver had navigated immediately after the auth cookie appeared,
  before the login redirect finished. It now awaits the actual workspace
  navigation and page load before authoring; no sleeps, retries or timeout
  increase. The subsequent two-family draft proof passes. Required case
  count/oracles remain unchanged and the terminal prints sanitized root errors.
- Cleanup: the owned dev-fast guard was explicitly terminated after the proof;
  the launcher and API shut down, with no remaining owned browser/compiler.
  Its final resource report records peak RSS 8285 MiB, minimum available
  6015 MiB versus reserve 4772 MiB, no new kernel OOM. Only the five containers
  created by this proof were stopped; no volumes/data were removed. Synthetic
  Member signups remain intentionally unprivileged; all owned courses/content
  were removed through their ordinary authorized endpoints.
- Closing plan audit: 59 documents, 262 local links, 12 atomic tables/36 rows,
  no failures. Prettier passes for all ten exact changed source/config/test
  files, respecting the two host files' existing style; `git diff --check`
  passes. The browser proof remains nonzero for the recorded core defect.
- Next: continue the independent core sequence in parts 03/04 with the explicit
  CS-ADR-050 exception attached, rather than waiting for or repairing global
  preference synchronization now. Carry `CS-HOST-OFFLINE-PREFERENCES` into
  part 05's triage and preserved-consumer proof. After an owner-approved
  correction, rerun the unchanged eight-case/error-free C3 gate and retain
  both failed reports. Human acceptance, all other entry requirements and
  core grading/security gates remain independently required. No whole-phase,
  clean C3 or official grading acceptance is claimed by this deferral.

## Previous continuation: UX04-C Learning integration - 2026-11-24

- Entry: requested checkpoint `b20894e38b`, committed without push. The unchanged
  default six-case native proof now passes in `runtime/exercise-check-6gYJ2l`:
  both families accept their reference, detect the incorrect solution and run
  public-only learner preview. Cancellation, broken compilation, stale checks,
  focus, private-canary exclusion and desktop/mobile layout controls pass.
  Required IDs/counts and zero academic requests were independently checked.
- Resources: `exercise-native-checkpoint-resources.json`, exit 0, peak owned
  RSS 6897 MiB, minimum available 10429 MiB versus reserve 4772 MiB, no PSI/OOM,
  83 MiB system paging, 262.5 s, CPUs 0-3. One compiler at a time, none retained.
  Inspected both-family desktop and mobile captures. This closes the scoped
  UX04-B native obligation, not host persistence, human or official grading.
  Earlier failed reports and upstream strict-lint debt remain recorded below.
- Specification: install the controlled teacher tasks in Learning, retaining
  the lesson coordinator as the only writer. Save incomplete author-only JSON
  with its revision; require the exact body/revision acknowledgement. Compile
  a complete candidate into the existing coding wire contract only for the
  existing authorized publication path. Never publish author-only JSON.
- Allowed files: owned Learning coding document adapters/components and their
  tests, the lesson coordinator and affected tests, scoped browser fixtures,
  current plans/state/ADRs. No API/schema/migration, platform, SDK/IDE/UI,
  dependency, launcher or generated-client change in this continuation.
- Atomic order: C1 document/publication and ack contracts -> independent RED
  -> pure adapters; C2 real controlled host composition and sole save loop ->
  regression/negative tests; C3 actual-host save/reopen/conflict/layout proof.
  Every step runs strict applicable types/lint/tests. No local fixture claims
  real persona/API acceptance. Migrate both owned definition routes before
  retiring their forms; do not claim whole CODE-UX-04 acceptance.
- Preview has one owner: use the surface's isolated learner-preview action,
  not an additional full-definition editor mounted in the host split view.
  Unsupported/malformed stored assignments fail visibly without overwrite,
  silent defaulting, destructive reset or compatibility schema.
- Current stage: C1 adapters and C2 controlled Learning composition implemented.
  The user explicitly
  resolved the Stop & Ask: the earlier screenshot/configuration was disposable
  implementation testing, not a compatibility requirement. Do not build a
  legacy adoption/review flow, decoder, V2 contract or old-editor fallback.
  Accept current draft/current explicitly configured published documents only;
  unsupported test data stays a visible error, without automatic deletion or
  reinterpretation. This does not authorize deleting migrations or history.
  The production lesson coordinator now mounts `CodingAuthoringSurface`; both
  assessment definition routes redirect to that canonical editor after their
  existing authorized queries. Superseded owned forms are removed; the
  preserved Emception UI and SDK are unchanged. C2's closing terminal audit
  passes; C3 actual-host browser/API and human acceptance remain pending.
  Standalone Run program and official timing/parity remain part 03/04
  obligations; the UX04-B pass does not certify those consumers.

### C2 surgical consumer boundary

- Implementation: controlled tasks in `lesson-authoring-workspace.tsx` with its
  existing server actions and incomplete-draft compiler. Contract compilation
  preceded nine independent host RED controls. The actual host now owns the
  single save queue, exact acknowledgements, conflict lock, latest local backup,
  guarded reload and complete-candidate publication. Draft buffers do not need
  to be executable to save. Code uses only the surface's redacted learner
  preview, not the host's old full-definition split/preview composition.
- Both owned definition routes, console and workspace, now share
  `coding-authoring-route.ts`. Existing authorized assessment/content queries
  precede a locale-aware redirect to the canonical content editor. Negative
  controls cover absent/inaccessible records, absent link, wrong format, error
  propagation, route encoding, locale and retired-form source consumers.
  No new endpoint, auth decision, compatibility branch or upstream source.
- Allowed extension: those two route files, the shared owned redirect and its
  contract/behavior tests, obsolete owned form removal after zero-consumer
  proof, affected regression selections and consumer/state records. Retiring
  presentation tests requires explicit replacement mapping; do not hide failing
  current-model requirements or remove unrelated tests.
- Retirement: four obsolete owned components and their three presentation test
  files (35 historical cases) are removed only after their production consumers
  move. The [consumer map](./CONSUMER-MAP.md#ux04-c-consumer-cutover-and-test-retirement---2026-11-24)
  records replacement coverage and deliberately changed behavior, including
  the fact that historical Allegro/binary-editor controls are not proof of
  current graphics acceptance. No data, migration, IDE or upstream UI is removed.
- Auditor reproduced two publication races: a pending official acknowledgement
  overwrote a newer title, and Ctrl+S could issue a concurrent draft write.
  Independent RED artifacts are `ux04c-late-publication-red.json` and
  `ux04c-publication-save-race-red.json`. The coordinator now retains later
  edits as Unsaved, advances only the exact acknowledged revision, and excludes
  other save intents while preparing/publishing. Whole coordinator suite:
  `ux04c-publication-races-green.json`, 84 passing cases, no skips/failures.
- The final current-contract negative also attempts Ctrl+S on a Code item whose
  incompatible test draft declares Lesson. The visible error alone was not
  enough: `ux04c-obsolete-draft-save-red.json` proved an unintended write. The
  same current-type requirement now guards the writer before assets/API work;
  it refuses that write without adopting, resetting or deleting the document.
- Closing terminal evidence, all exit 0 with no required skips:
  `ux04c-current-contract-final-host.json`, 12 files/208 cases; unchanged surface
  `ux04c-installed-surface-regressions.json`, 23/294; domain
  `ux04c-installed-domain-regressions.json`, 9/130; adapter
  `ux04c-installed-adapter-regressions.json`, 2/16. Exact web selection is in
  G-WEB. Preserved `@game-guild/emception-ui test`: 7 suites/27 cases. The 35
  retired historical form cases are not included or claimed as executed.
- Strict full web types pass with the OS guard, CPUs 0-3, 6144-MiB V8 maximum
  (not a reservation): `ux04c-current-contract-types-resources.json`, peak owned
  RSS 1740 MiB, minimum available 13744 MiB versus 4772 MiB reserve, no PSI/OOM,
  1 MiB paging, 8.0 s. All three owned package typechecks and unsuppressed
  package lint pass. The eleven changed/new web files pass the existing web
  ESLint configuration with `--no-inline-config --max-warnings=0` and the
  explicitly empty evidence suppression ledger; no new waiver. Its one
  redundant `unknown | null` diagnostic was corrected to `unknown`, preserving
  behavior. The previously recorded upstream SDK lint debt is unchanged.
- Prettier uses the existing double-quote/80-column style for the three host
  files and route reexports, and the configured style for the six new adapter/
  route files. Formatting and `git diff --check` pass. G-DOC checks 59 documents,
  262 local links, 12 atomic tables/36 rows, with no failures.
- Current actual-host preflight: no listener on 3000/8080 and no Docker
  containers running. No app/database reset or alternate authentication was
  used. Do not call C3 passed using collaborator mocks, the old historical
  browser script or UX04-B's isolated native proof. Next: C3 specification and
  contract/test for current UI save/reopen/recovery/layout on the
  authenticated local host, preserving the existing runtime/human gates.

### UX04-C / C1 evidence and handoff

- Preparation paths: `apps/web/src/lib/coding-assignment/learning-authoring-document.ts`
  and its contract/behavior tests. C1 originally introduced only pure
  preparation; C2 now imports them in the existing production lesson coordinator.
  There is still no second save loop, endpoint or store.
- Contracts passed the full strict web typecheck and two type fixtures before
  behavior. `ux04c-documents-red.json` retains eight intended missing-behavior
  failures with twelve negative controls passing. The sandbox's earlier pnpm
  cache refusal is infrastructure, not product RED.
- The adapter clones incomplete buffers, creates an empty non-demo exercise,
  reads explicitly configured published data without writing it and compiles
  only complete candidates into the existing wire contract. Private solutions
  remain author-only. Host metadata and academic MaxScore are not invented.
  Missing versus intentional empty I/O expectations remain distinct.
- The exact save guard requires matching course/content, next revision,
  unchanged publication base and sent JSON content, independent of property
  insertion order. Wrong-body, wrong-scope and malformed acknowledgements are
  not Saved. The lesson coordinator must freeze its sent payload when adopting
  this guard; these pure functions do not enforce a host writer by themselves.
- Auditor independently reproduced a valid-but-stale publication candidate:
  `ux04c-stale-publication-red.json`, one intended failure. Preparation now
  requires the source document to match the surrounding payload before it can
  compile; do not publish a stale document with newer lesson metadata.
- Closing `ux04c-host-regressions.json`: exactly ten files, 211 passing tests,
  no failures/skips, including 24 new contract/behavior cases, the prior six
  consumer files, publication and draft persistence. These use existing API
  collaborators; they are not real-host/persona/API acceptance.
- Changed-file ESLint passes with `--no-inline-config --max-warnings=0`, the
  existing web configuration and explicitly empty suppression ledger. Prettier
  and `git diff --check` pass. Full web strict types pass under the OS guard
  (`ux04c-final-types.json`): peak 1727 MiB, minimum available 14683 MiB,
  reserve 4772 MiB, no PSI/OOM, 1 MiB paging, 7.5 s, CPUs 0-3.
- Full unchanged surface regressions pass again: 23 files/294 tests, no
  failures/skips (`ux04c-surface-regressions.json`), strict package types/lint.
  Existing jsdom canvas notices remain visible; they are not native evidence.
  G-DOC: 59 documents, 259 local links, 12 atomic tables/36 rows, no failures.
- Commit `b20894e38b` records the requested prior block. C1 is now committed as
  `4b032f019f` and C2 as `48689823d1`, without push. The later user
  decision rejects the unnecessary older-data adoption proposal. C2 now installs
  the current task surface; C3 must still prove real save/reopen/conflict/layout.

## Previous continuation: UX04-B exercise checks and learner preview - 2026-11-23

- Entry: `d087071dcc`, clean tree. UX04-A is committed; no push. Continue only
  UX04-B, not host persistence cutover or whole phase acceptance.
- Specification (`CS-REF-05/19`): author-only reference/incorrect replacements
  are edited separately from starter files. Check immutable copies against all
  current cases, sequentially through the existing public preview runner.
  Reference passes only if every case passes; an incorrect solution is detected
  only by an executed failed expectation, never by compilation, transport or
  teardown failure. Missing solutions/oracles remain explicit, not fabricated.
- Contract stage: candidate-bound observable coordinator, cancellation/drain
  barrier, per-solution diagnostics and strict redacted preview projection.
  Any draft edit invalidates success and cancels older work. Preview consumes
  only learner delivery and the same solving component, with independent
  scratch, no browser persistence and no official command callback. Opening,
  closing, navigation and context replacement cannot overlap owned runtimes.
- Allowed files: owned surface contracts/coordinator/validation preparation and
  task UI, existing preview runner's opt-in successful-build guard, shared
  solving composition's lifecycle callback/barrier and structured problem,
  focused tests, actual-component fixture/harness and current plan/ADR records.
  No dependency, host writer, API/schema/migration, SDK/IDE/UI or launcher edit.
  The later explicit CS-ADR-046 approval adds only its named SDK extension;
  it does not remove the other boundaries or authorize an IDE/UI edit.
- Stage order: specify, compile type contracts, retain independent behavioral
  RED, minimally implement, then G-SURFACE/G-CONTRACT, affected six-file web
  baseline, real sequential reference/wrong/preview proof and Auditor audit.
  No local checks count as academic results or full Next/persona E2E.
- Status: contracts compiled before behavior; independent RED retained.
  Implementation, 294 surface tests, strict package types/lint, full web types,
  all six web files/133 tests and extended offline Monaco checks pass in scope.
  The authorized optional program-start correction passes SDK compatibility
  tests and the real I/O reference. The complete native proof is still failed:
  the OS guard stopped it for insufficient RAM headroom while checking the I/O
  incorrect solution. UX04-B is partial, not accepted. CS-ADR-045/046 and the
  evidence below distinguish correction from full acceptance. UX04-C is next,
  not started; do not migrate persistence or remove host forms.
- Current continuation: the user requested committing this partial checkpoint
  and continuing. Read-only preflight now reports about 16 GiB available RAM,
  sufficient to repeat the unchanged six-case native proof under the same OS
  reserve. Do not stop the user's applications, reduce the reserve, run another
  compiler concurrently or retry blindly. The optional SDK contract/test cycle
  is already implemented and validated; do not restart it. Preserve the failed
  gate and five-second program limit until fresh complete evidence passes.
  No core obligation is transferred to the post-04 polishing backlog.
- Approved extension boundary: core RunOptions/worker protocol/orchestrator,
  browser facade/worker-client/worker-entry/native WASI ToolRunner, their type
  and Node tests, and the owned preview consumer/tests. One optional start
  notification after WASM preparation, before constructors/entry. Default
  callers send no new notification request; preserve IDE/UI, presets, output,
  toolchain artifacts, official worker and all existing commands. Build only
  changed local SDK TypeScript consumers, not the toolchain or IDE. CS-ADR-046
  records this scope; it is not general upstream repair authorization.

### UX04-B intermediate evidence (not final acceptance)

- `exercise-validation-red.json`: 18 behavioral failures at missing preparation,
  coordinator and build-guard behavior; 13 controls already pass. The separate
  `exercise-authoring-red.json` retains seven absent task/preview workflows.
  Contract tests and the full package typecheck passed before UI behavior.
- Promise rejection `toThrow` in this installed test environment reported an
  empty matcher message for actual typed errors. Use exact structural
  name/message assertions, matching the established runner test pattern;
  retained error identities and cancellation/coverage assertions stay required.
  Initial Testing Library/formatter syntax mistakes were corrected as harness
  bootstrap errors, never counted as product RED or gate success.
- `exercise-preview-auditor-red.json` catches lost focus after returning from
  scratch; its cancellation/navigation controls pass. The additional StrictMode
  oracle in `exercise-strictmode-red.json` exposes replay subscription to a
  disposed coordinator. Create/dispose the coordinator within each effect
  ownership cycle, not as a permanently disposed state initializer. The
  focused rerun passes; its intentional selection is not a whole-suite gate.
- Real attempt `runtime/exercise-check-gTdpeh/report.json` proves the function
  reference/incorrect pair and public preview execution but fails the retained
  return-focus assertion. Real Monaco needs focus restoration after editor
  readiness; unit mocks alone were insufficient. This report remains failed.
  Its OS report shows zero pressure/OOM and no resource stop, not a RAM fault.
- `authoring-EhgTbI` fails to load newly emitted MJS chunks: the older offline
  fixture server lacked their JavaScript Content-Type. Correct only that MIME
  mapping. `authoring-uTZTQ5` then passes all five named controls, including
  both-family real-Monaco preview return focus, with zero compiler requests/
  workers/storage entries. Peak owned RSS 1803 MiB, minimum available 8014 MiB
  against 4772 MiB reserve, zero PSI/swap/OOM, about five seconds, CPUs 0-3.
  These offline checks cannot substitute for the still-running native proof.
- `runtime/exercise-check-nN5LH4` passes the function reference/incorrect pair,
  public solving preview, real-Monaco return focus and cancel/drain controls.
  It then fails the harness's exact invalid-source capture: Monaco completed
  the intentionally unmatched delimiters. Use an explicit `#error` fixture
  without delimiter ambiguity; retain exact captured bytes and the same
  compilation-error/non-detection assertions. No application workaround,
  disabled editor assistance or weakened verdict oracle. Final native rerun
  remains in progress. Domain 130/adapter 16 tests and strict types pass.
- `runtime/exercise-check-grX9Dc` passes function, compilation-error and actual
  cancellation controls, then fails I/O incorrect detection: the application
  correctly shows `Coding preview execution-timeout`, not a caught incorrect
  answer. Resource evidence: peak owned RSS 6314 MiB, minimum available 4716
  MiB, transient swap 554 MiB, zero PSI/OOM and no sustained guard stop. This
  does not prove an SDK defect or a passing I/O run. Remove retained earlier
  family/browser buffers from the test environment: close each browser before
  the next family and stream static assets rather than buffering whole bundles.
  Keep the program's five-second limit, preparation budget, pinned SDK and
  expected verdicts unchanged. Observe any terminal solution status before
  asserting its exact value, so an error fails promptly rather than waiting
  for an impossible success element. Do not retry a failed operation in place.
- Closing terminal checks already complete: `exercise-surface-final.json`
  independently confirms 23 files/290 passes/zero failures or required skips;
  `exercise-web-regressions.json` confirms the six exact files/133 passes/zero
  failures/skips. Domain 130/adapter 16 tests and package/domain/adapter strict
  types/lint pass. Preserved Emception UI 27, CI classifier/required gate 95
  and preflight helpers 26 tests pass. No backend or SDK code changed.
- Full web TypeScript check passes under the OS guard, CPUs 0-3, 6 GiB maximum
  Node heap (not a reservation): peak owned RSS 1797 MiB, minimum available
  8277 MiB versus 4772 MiB reserve, zero PSI/OOM, 1 MiB paging, about 11.5 s.
  `exercise-web-types-resources.json` retains the metrics. No compiler/source
  check was disabled and no generated-client, API or optimized-web build ran.
- `runtime/exercise-check-ZKjA1K` again proves the function/cancel/build controls,
  but the OS guard stops I/O preparation after sustained headroom below reserve:
  6177 MiB owned peak, 4624 MiB minimum available versus 4772 MiB reserve,
  zero PSI/OOM and 1 MiB paging. The selected light budget test was also
  running briefly; subsequent native verification is fully sequential, with
  no other test process alongside it. Keep this resource refusal nonpassing.
- The harness still held its Vite dependency/build graph in the browser/server
  process. `fixture-build-red.tap` proves the parent-import failure (three
  contract passes, one architecture RED). A small test-only builder now runs
  in a child and must exit before browser acquisition; both fixtures share
  that configuration. Four focused builder tests pass, including unknown kind
  and outside-evidence rejection. No new human CLI or execution engine.
- A separate Auditor oracle proves a real owned budget defect: restoration of
  private overlays after the program returned was still charged to the student
  timer. The first fake workspace always read null, so it never attempted the
  delayed deletion; `exercise-budget-auditor-red.json` is a harness timeout,
  not behavioral RED. The realistic fake in `exercise-budget-auditor-red-2.json`
  reaches restoration and demonstrates premature runtime disposal. Return to
  the unchanged bounded preparation budget after compileAndRun settles, never
  extend the active student-program limit. All 15 runner tests then pass.
  This is owned preview composition only, not an Emception or worker edit;
  it does not retrospectively prove the cause of the earlier native timeout.
- `runtime/exercise-check-ryCsvQ` retains a further failed full attempt after
  child-builder separation and owned overlay-budget correction: function,
  cancellation and broken-compilation controls pass; the correct I/O solution
  times out. `exercise-browser-resources-final.json` is not passing despite
  its name: exit 1, peak 5791 MiB, minimum available 4925 MiB versus reserve
  4772 MiB, zero PSI/OOM, 78 MiB paging, 189.5 s. No required case was waived.
- A second independent runner oracle proves that the public `exit` event
  arrives before native scratch restoration inside compileAndRun returns.
  The owned consumer now returns to the unchanged preparation budget on this
  exclusive run-phase exit and unsubscribes during cleanup. The 16 runner
  tests pass, including both cleanup boundaries and actual active-program
  deadline enforcement. This uses a public event, not an SDK edit or a claim
  about when the program starts.
- `runtime/exercise-check-IkD8Fk` is an explicitly partial I/O diagnosis,
  not the required default six-case proof. It still fails incorrect detection
  with an execution timeout: peak 5999 MiB, minimum available 4751 MiB,
  reserve 4772 MiB, PSI some/full 1.26/1.08, 263 MiB paging, no OOM or
  sustained guard stop. `exercise-stdio-exit-resources.json` retains that
  failed attempt. No heavy validation ran concurrently.
- `runtime/exercise-check-DA2oLK` adds bounded timestamped browser-console
  observation without changing the executor, fixtures, assertions or limits.
  In the correct I/O solution's first case, the public run stage includes
  about 1.1 s of artifact loading and 656 ms of WebAssembly compilation before
  `main()` executes and completes. In its second case, the last worker event
  is `Compiling WASM module`; no program-entry event occurs before the same
  five-second execution deadline cancels it. Thus that stage is too early to
  distinguish infrastructure preparation from student execution. This is not
  evidence that scanf, the answer or the comparison failed. Report: 816 console
  entries, zero omitted; peak 5699 MiB, minimum available 4881 MiB, reserve
  4772 MiB, zero PSI/OOM, 8 MiB paging, 58 s. The proof remains failed.
- Structural Stop & Ask: user explicitly authorized an optional public
  browser-SDK acknowledgement after WASM preparation and before program entry,
  with unchanged IDE/default behavior and compatibility tests. This approval
  is separate from earlier narrow authorizations; no broader edit is implied.
  Do not raise the student deadline, replace scanf, parse console text as a
  production signal, retry until green or promote a diagnostic-only selection.
- Closing package evidence `exercise-surface-accepted-terminal.json` proves
  exactly 23 files/292 passes/zero failures/skips; the name means terminal
  checks only, not native/phase acceptance. Full package TypeScript and strict
  lint also pass. Existing jsdom canvas notices remain visible without waivers.
  Offline `authoring-tNPw5C` proves all five controls, including redacted
  real-Monaco preview and focus: 1340 MiB peak, minimum available 9228 MiB,
  zero PSI/OOM, 1 MiB paging, about 4.5 s. No host cutover or official grading
  command occurred.
- CS-ADR-046 contract stage passes: core `test:types` and browser strict
  typecheck precede behavior. `program-start-sdk-red.tap` preserves five
  failing start/forwarding controls with four passing legacy/negative controls;
  `program-start-preview-red.json` preserves two independent premature-clock/
  missing-acknowledgement failures with 16 controls passing. No assertion,
  program limit, fixture or expected answer was relaxed.
- The optional typed callback now reaches the native worker through an opt-in
  correlated notification after WASM preparation and before constructors/entry.
  Existing callers request no new message. All nine focused SDK controls and
  18 owned runner controls pass, including real-WASM constructor ordering,
  completed/unknown/duplicate IDs, original default results and failed
  preparation. Core Node regressions pass 276/276; browser 68 pass/one existing
  optional remote smoke skipped; unchanged UI 27/27 passes. Local core/browser
  TypeScript outputs were built, not the IDE, compiler or binary toolchain.
- Exact upstream lint audit remains nonzero: seven errors and seven warnings
  across the touched SDK files/type fixture. `program-start-sdk-lint-baseline.json`
  uses the same unsuppressed ESLint configuration against HEAD/current content
  and proves identical rule/message/severity diagnostics; both new tests have
  zero findings. No waiver, rule relaxation or unrelated upstream repair. This
  is no-regression evidence, not a warning-clean whole-SDK gate. Record the
  additional baseline errors in part 05, preserving its prior warnings too.
- Full web TypeScript after the owned exit correction passes again:
  `exercise-web-types-terminal.json`, exit 0, peak 1785 MiB, minimum available
  8134 MiB versus 4772 MiB reserve, zero PSI/swap/OOM, 9.5 s, CPUs 0-3.
  The post-start-extension final package/web/native checks remain the closing
  evidence; do not certify them from this earlier pass.
- `runtime/exercise-check-sQbj1J` uses the authorized start correction and
  unchanged five-second limit. Function reference/incorrect/public-preview,
  cancel and broken-compilation controls pass. The real I/O reference also
  passes both current cases, with total preparation/check durations about
  32.6 s and 13.9 s rather than falsely charging that time to the program.
  Before the incorrect I/O solution settles, the OS guard stops only owned
  work for sustained headroom below reserve. Keep the entire report nonpassing:
  exit 1, peak 7537 MiB, minimum available 4574 MiB versus 4772 MiB reserve,
  PSI some/full 0.18/0.18, 816 MiB paging, no OOM, 228.5 s, CPUs 0-3.
  `exercise-program-start-native-resources.json` records the resource refusal.
  No student/expected answer was changed; this is not another execution timeout
  or proof of an SDK memory leak. Full I/O wrong/preview acceptance is missing.
- A read-only process audit after the refusal found no retained proof browser
  or memory-heavy dev:fast stack to stop. Other desktop applications own the
  existing workload; none was closed. The proof journal now retains each
  completed solution observation immediately and a bounded tail of console
  events, without promoting observations to required-case success. Earlier
  failed reports and omitted-entry counts remain intact.
- Final post-start package evidence `program-start-surface-final.json` proves
  exactly 23 files/294 passes/no required failures or skips; package strict
  TypeScript and lint pass. Full web TypeScript passes under the OS guard in
  `program-start-web-types-final.json`: peak 1795 MiB, minimum available 9288
  MiB, reserve 4772 MiB, zero PSI/OOM, 1 MiB paging, 11 s. The six-file host
  regression rerun is retained in `program-start-web-final.json`.
- The new signal is consumed by local exercise tests only in this slice.
  The standalone `program-session.ts` run budget and official worker still
  consume the earlier stage notification. Preserve their separate part 03/04
  timing/parity obligation in `CS-RUNTIME-PROGRAM-START-BUDGET`; do not claim
  all execution paths corrected from this local reference pass.
- Final offline actual-component rerun `authoring-3EkBTG/report.json` passes
  all five required task/preview controls with the current SDK and real Monaco,
  zero compiler requests/workers and no draft-storage entries. Resource report
  `program-start-authoring-offline-final.json`: exit 0, peak 1336 MiB, minimum
  available 9657 MiB versus 4772 MiB reserve, zero PSI/OOM, 1 MiB paging,
  about 5 s, CPUs 0-3. This does not replace the incomplete native proof.
- Closing Node harness/CI/preflight/builder regression selection passes all
  125 tests; exact-source artifact-policy tests pass 36/36, with their existing
  intentional duplicate-archive warnings visible. The exact six web report
  entries independently confirm 133 passes/zero failures/skips. Prettier
  checks all new owned code/harnesses and SDK tests. G-DOC checks 59 documents,
  259 local links and 12 atomic tables/36 complete rows with zero failures.
- Requested baseline commit is `d087071dcc`. The user has now requested a
  separate UX04-B/CS-ADR-046 checkpoint commit despite the incomplete native
  gate; committing does not approve the phase. No
  push, user-application shutdown, API/schema/migration, IDE/UI, preset,
  official-worker, launcher or compiler-artifact change occurred.

## Previous continuation: UX04-A authoring task views - 2026-11-23

- Entry: `0243e5b812`, clean tree. The requested part 05 planning commit is
  complete; no push. Continue the independent UX04-A row already named below,
  not part 05 repair execution or whole CODE-UX-04 acceptance.
- Specification: controlled Problem/Environment/Starter/Tests views over the
  accepted incomplete authoring draft. Preserve edits, selected cases/files and
  signature buffers across navigation. Use typed function values or exact I/O
  fields, distinct missing/empty expectations, duplicate/delete operations and
  lossless change review. No compiler starts during authoring.
- Allowed files: new owned authoring types, draft-view helpers, React task
  components/styles and focused tests; public exports/architecture checks;
  an isolated actual-component browser fixture and web test harness; current
  state/ADR/consumer/duplication records. Existing declared Lucide icons may be
  added as a direct package dependency with only its necessary lock entry.
  No new library/version, SDK/IDE/UI, API/schema, launcher or compiler edit.
- Stage order: type contracts first, then independent behavioral RED, minimum
  implementation, strict G-SURFACE/G-CONTRACT and the affected host baseline,
  then actual component desktop/mobile/offline task proof and Auditor review.
  Actual reference/incorrect execution and host save/reopen/conflict wiring
  remain UX04-B/C. Do not remove the host forms before their consumers migrate.
- Result: committed as `d087071dcc`; independent UX04-A task views implemented;
  scoped terminal
  and actual-component gates pass. Whole CODE-UX-03/04, host persistence cutover,
  official grading and human acceptance remain open. CS-ADR-044 records scope.

### UX04-A results and retained evidence

- Contract first: the distinct controlled authoring props compiled and three
  contract tests passed before behavior. They consume the existing
  `CodingAuthoringDraft`; the host supplies context, IDs and change callbacks.
  No second schema, execution port, academic command or author-browser storage.
- Independent first RED: 17 behavioral failures at the empty component;
  `authoring-red.json` is retained in ignored refoundation evidence. Actual
  views now cover Problem/Environment/Starter/Tests, typed scalar/function and
  exact-I/O editing, nullable versus empty expectations, case groups, file
  policies, offline Monaco and explicit family/signature/environment review.
  Draft numeric buffers remain text, not Number/NaN coercions. Unsupported
  graphical/RAM options are not promoted.
- A later Auditor regression exposed a real stale protected-path binding on
  file rename. `authoring-auditor-red.json` records 24 passes and that failure.
  Rename now updates linked replacement paths by stable file ID, preserving
  protected source bytes and keeping publication validation coherent. The
  original blanket metadata-equality assertion was corrected: code bytes are
  preserved, but matching path metadata must follow the identified file.
- The actual-browser focus oracle then exposed loss of focus when confirming
  a signature collapses its fields. `authoring-ZAOEgY/report.json` remains
  failed. Restore focus to the disclosure summary when the original control
  becomes hidden; otherwise retain ordinary trigger restoration. New unit
  and real-browser controls pass without relaxing the focus assertion.
- Final G-SURFACE: strict typecheck, 257 tests in 19 files, zero failures/skips,
  full package `--no-inline-config --max-warnings=0` lint. G-CONTRACT: coding
  130 tests and adapter 16 tests plus strict types/lint pass. Two existing jsdom
  canvas notices remain visible; no canvas package/mock suppression was added.
- G-WEB baseline: six actual files/133 tests, zero failures/skips, in
  `authoring-host-regressions.json`. Exact paths are the learner client,
  learner activity route, definition editor, lesson workspace, grader and wire
  bridge. The initial command matched only five files/116 tests because of an
  incorrect client path; it did not close the six-file gate. Corrected paths
  and the report's actual testResults list prove the final selection. Vitest's
  describe-suite count is not a file count. Harness lint passes under the
  existing web config with the already documented empty suppression map.
- Real actual-component proof: `authoring-flUZal/report.json`, all four named
  required cases pass (function, standard I/O, keyboard and layout), actual
  installed Monaco and eight desktop/wide/mobile captures. Zero compiler
  requests/workers, zero browser draft-storage entries and zero page errors.
  Inspected the final mobile source, wide function tests and mobile I/O tests.
  Primary tabs fit narrow screens; completed signature fields collapse without
  losing buffers; metadata and case configuration are outside execution output.
- Preserve `authoring-fk6M7h/report.json`: the initial fixture waited for a tab
  shared by the old/new contexts, letting the next workflow type before React
  mounted the requested context. The harness now waits for the exact returned
  context key and asserts the initial statement acknowledgement. This was a
  fixture synchronization correction, not a passing earlier run.
  `authoring-YLQF2a` passed before the additional focus oracle; final source and
  harness hashes are recorded in `authoring-flUZal`.
- Resource report `authoring-browser-resources-accepted.json`: exit 0, peak
  owned-group RSS 1731 MiB, minimum available 9460 MiB versus 4772 MiB reserve,
  zero memory PSI/OOM, 1 MiB paging, about four seconds, CPUs 0-3. No fixed RAM
  allocation, WASM compiler or API stack. All owned browsers/servers closed.
  Vite's visible use-client notices belong to the isolated CSR bundle and do
  not establish a Next-host build/SSR pass.
- Existing Lucide 1.59.0 is declared directly for the owned controls. Offline
  metadata resolution could not find that already installed locked version;
  reuse the exact existing web lock resolution, with only the three-line new
  importer entry. Frozen offline install exits 0 without script execution or
  new versions. The earlier pnpm sandbox cache failure was retried with access,
  not classified as behavioral RED. Preserve normal manifest/lock CI impact
  classification and conditional exact-source producer requirements.
- G-REGRESSION: preserved Emception UI 27 tests, CI classifier/required gate 95
  tests and preflight helpers 26 tests pass. No SDK/IDE/UI/compiler/preset,
  API/platform/schema/migration, launcher or generated-client edit. No new
  human scenario CLI, runtime publication, API/full-web build or canonical
  capability promotion. No whole-phase/human acceptance is implied.

Exact gate commands are in `06-refoundation/QUALITY-GATES.md`; the focused
authoring command ran sequentially under the existing OS guard. Final G-DOC:
58 documents, 254 local links and 12 atomic tables/36 complete rows pass with
zero failures; `git diff --check` passes. Independently verified all ten source
hashes and the harness hash in the accepted browser report against the final
checkout; both consumers resolve the exact same installed Lucide directory.
Protected runtime/IDE/UI/API/launcher paths have no task diff. All command
sessions needed by the slice are complete, with no owned browser/server left.
The requested planning and UX04-A implementation were recorded separately;
authoring was committed as `d087071dcc` before UX04-B. No push occurred.

Historical handoff: UX04-B is now governed by the active continuation at the
top of this ledger. UX04-C still owns host save/reopen, conflict/recovery,
panel/file-tab fidelity and migration of the existing console form consumer.
Required runtime stress/graphics, official part 04 E2E and human gates stay open;
their Emception debt remains linked to the formal part 05 register.

## Active continuation: production text workbench - 2026-11-23

- Entry: `2bfbdd63a5`, clean tree. The requested documentation commit is done.
  Scoped UX03-B/C owned editor/execution composition is implemented and its
  focused gates pass. This is not UX04 authoring redesign or whole-phase
  acceptance. CS-ADR-042 records ownership and the current consumer boundary.
- Contract first: an editor-only file port is ready without a runtime; each
  local operation captures immutable file/definition bytes. Program and tests
  share one owner, cancellation/drain barrier and stale-result invalidation.
  Submission capture stays offline and has no academic side effects. Only the
  host invokes official commands. Program input and test input stay distinct.
- Allowed paths: owned surface contracts, editor state, workbench/session/UI,
  focused unit/type/browser fixtures and harness, and the four existing web
  compositions if context keys or editor-only callback types require them.
  Update exports/architecture tests and current state/ADR/evidence records.
  No SDK, retained IDE/UI, compiler/preset, API/schema, launcher or dependency
  change. No private/reference material in learner buffers or local storage.
- Terminal gates: strict contracts before behavior; independent behavioral RED;
  G-SURFACE types/tests/strict lint, focused host regressions, real production
  workbench exercise under G-RUNTIME with OS headroom, and G-DOC/diff checks.
  Unsupported operations remain explicitly unavailable. Five-cycle and real
  terminal evidence must be reported separately; no promotion by mocked UI.

- Additional allowed host configuration: exclude generated `apps/web/test-results`
  from the web tsconfig's broad input glob. The full web check reproduced
  unresolved imports in ignored standalone repro entries, not application
  sources. Retain those artifacts/evidence; do not weaken source checking or
  omit the versioned package browser fixtures. Verify the parsed input graph
  and rerun the complete web check after this scope correction.

### Scoped workbench result and evidence

- Implementation commits: `2953dfcef9` (owned execution contracts/coordinator),
  `fcac79341a` (offline editor, terminal/UI/host integration and real proof),
  `ac940065c0` (generated report input scope). The documentation is committed
  separately; no push, PR or release was requested/performed.
- Contract types compiled before behavior. Independent first RED: 12 tests
  failed at the deliberately unimplemented owned coordinator; retained
  `runtime/20261123-workbench-red.json`. Later independent Auditor negatives
  caught early cancellation-state capture, loss of a pending barrier through
  an editor-only intermediate context, late submission capture and missing
  run-start budget acknowledgement. Root causes were corrected in owned code.
- `CodingEditorController` is ready offline, without an SDK `api` property.
  `CodingWorkbenchSession` snapshots exact editor bytes, owns one program/test
  operation, drains actual teardown, propagates cleanup failure, blocks stale
  callbacks and invalidates results after edits. Host submission remains a
  separate official intent. No replacement compiler, judge or grading policy.
- Tests use the existing public engine/native mapper with strict identity,
  phase and output/time checks. Infrastructure exceptions/missing phase cannot
  become numeric wrong-answer estimates. The proven scalar WASI function path
  is wired; the independently preserved graphics/RAM limitations stay visible.
- The actual package UI uses Monaco file tabs and xterm with independent
  stdout/stderr, finite batch input versus interactive input/EOF, separate run
  program/test/stop commands, real cancellation acknowledgement and stale
  result indication. Four host consumers now carry content/attempt/inspection
  identity or preview generation. Learner diagnostic summaries invalidate on
  edits. Private author buffers are not persisted or exposed to other modes;
  scoped local recovery uses strict canonical submission deltas, not a legacy
  decoder. Failed local recovery/save is visibly reported.
- Final G-SURFACE: strict package types, full strict lint and 227 tests, zero
  failures/skips. G-WEB: six explicit suites/133 tests pass (coding activity,
  route, definition editor, grader, bridge and lesson workspace). The complete
  web typecheck passes. No source checking, library rule or test was disabled.
- Web typecheck investigation: the first Node run exhausted its default 4 GiB
  heap; the second completed and exposed ignored standalone reproduction TS
  files incorrectly included by the broad application glob. Excluded only
  generated `test-results`, retaining the evidence and all versioned fixtures.
  Parsed input verification removes exactly six generated repro roots, zero
  application roots, retaining 1495 web inputs and all four host consumers.
  Final full check with a 6 GiB *maximum* Node heap (not reserved RAM), CPUs 0-3
  and OS guard: exit 0, peak owned RSS 6009 MiB, minimum available 4963 MiB
  versus 4772 MiB reserve, zero PSI/swap/OOM, about 66 seconds. Report:
  `runtime/20261123-workbench-web-types-resources-3.json`.
- Lint was run separately with package and existing web configurations; mixing
  their parser projects in one invocation was rejected, not counted as a pass.
  The web audit used an explicit empty bulk-suppression map to expose all
  applicable diagnostics, without adding/changing any repository suppression.
  Final map: `coding-surface-refoundation/empty-eslint-suppressions.json` in
  ignored web test evidence. No unpruned-suppression bypass was used.
  Removed one existing inline mount-effect waiver by using explicit guarded
  seed dependencies. Final host/harness lint is strict and suppression-free.
- Final actual-component proof: `runtime/workbench-90ZCGr/report.json`, eight
  required controls pass: interactive native I/O, stop awaiting input, executing
  context replacement followed by a correct function run, correct/wrong stdio,
  correct/wrong scalar function and compilation failure. Each observes at most
  one compiler worker and zero retained compiler workers. No uncaught page
  exceptions. Tests and program execution remain observably different, with
  no official-grade calls. Exact current owned/composer/SDK/harness/manifest
  hashes were independently verified after the final run.
- Five offline edit/capture/unmount cycles fetch no compiler assets and start
  no compiler workers. After warmup, DOM nodes/listeners remain at 47/182;
  observed heap increase is about 1.5 MiB, within the focused 8 MiB allowance.
  Inspected actual Monaco desktop/mobile and xterm/results captures; no page
  horizontal overflow. This is not a five-execution compiler-memory plateau.
- Runtime resource report `runtime/20261123-workbench-final-resources.json`:
  exit 0, 6860 MiB peak owned RSS, 5018 MiB minimum available versus 4772 MiB
  reserve, zero PSI/OOM and 1 MiB swap, about 132 seconds on CPUs 0-7. Exactly
  one compiler at a time, including the same-context replacement control.
- Preserve nonpassing attempts: `workbench-g1thNN` exposed the CSR fixture's
  missing React NODE_ENV definition; `workbench-E4wzxG` used Playwright's 5 s
  default while native compilation was still active; `workbench-I34EfZ` exposed
  the real cancellation acknowledgement race. `workbench-BtrGmz` then passed
  seven controls; the final run includes adversarial context replacement and
  the final budget/source changes. No failed report was overwritten/relaxed.
- G-REGRESSION: preserved Emception UI 27 tests, CI classifier/required gate 95
  tests and preflight helpers 26 tests pass, no required skips. Initial pnpm/
  subprocess/loopback restrictions were retried with appropriate execution
  access; bootstrap failures are not product RED. No API, platform, schema,
  client generation, SDK/IDE/UI, presets/compiler, launchers or dependencies
  changed in this slice. No full API/optimized-web build or canonical promotion.
- Still open: UX04 teacher task views, the final learner/review refoundation,
  actual Next-host/persona/publication/official-grade/release E2E, the separate
  repeated-execution plateau and full graphics acceptance. The isolated proof
  uses installed local Monaco assets; it does not certify a host's loader or
  private preview/official workflow. Recorded debt remains assigned to the
  formal [part 05 (archived)](../../emception-stabilization-and-polish/README.md); its
  [finding register](../../../emception-independence/FINDINGS.md) owns dispositions.
- Final G-DOC: 49 documents, 197 local links, seven atomic tables/25 complete
  rows, zero failures; whitespace audit passes. Every task-required command
  session is complete and all owned browser/fixture servers are closed.

Prior workbench handoff: UX04-A teacher task views, now implemented in the scoped
checkpoint above. Follow its current UX04-B next action, not this historical
handoff. This does not complete part 03/04 or waive their runtime/official gates.

## Current priority and post-plan findings - 2026-11-23

Current scheduling clarification (CS-ADR-043): the previously unnumbered
post-04 repair checkpoint is now [part 05 (archived)](../../emception-stabilization-and-polish/README.md).
Language expansion is part 06 and Code Studio is part 07. All Emception-related
findings, including later discoveries, link to the single
[post-04 register](../../../emception-independence/FINDINGS.md). That register
owns future dispositions; this ledger retains part 03 execution and original
evidence. The table below is the preserved scheduling snapshot, not a second
mutable backlog. No repair or phase gate is completed by this documentation.

- User requested commits before continuing, and explicitly prioritizes finishing
  parts 03 and 04 over correcting deferrable runtime/enhancement findings.
  CS-ADR-039 records this execution-order decision. The prior pending SDL
  repair/iframe question is superseded: neither approach is being implemented.
- Clarified by the user in CS-ADR-041: by the end of part 04, real simple
  function and standard-I/O exercises must prove the entire official grading
  journey, including wrong-answer/error negatives and released learner results.
  Local ports or the preserved working IDE are not substitutes. Then perform
  owner-reviewed stabilization of recorded defects in part 05 before languages
  in part 06 (numbering formalized by CS-ADR-043).
  This does not waive required core/UX, privacy, execution-ownership or
  academic-integrity acceptance.
- Committed the preceding work separately: `2ebdabd6ae` (authorized SDK fixes),
  `9a44da314b` (owned graphical port and proof), `92df896f3a` (evidence/decisions).
  Pre-commit surface regression: 157 tests pass. No push or remote publication.
- Prior row: independent UX03-B text execution/input, scoped gate passed.
  Allowed paths: owned program-session contracts/implementation/tests, package
  exports/architecture, an isolated public-API browser fixture/harness, and
  current plan/decision/state records. Preserve SDK/IDE/UI/compiler/presets.
- Contract: immutable public candidate/files; separate batch and interactive
  input/output; no academic effects; bounded preparation/program/output;
  cancellation and actual disposal before restart. Use public orchestration,
  not copied compiler flags or a replacement executor. Gates: strict types,
  independent behavioral RED, G-SURFACE/lint and focused real-artifact input
  proof under the existing OS-headroom policy. No full stack needed for this row.
- Deferral is not a green test or approval of an unsupported capability. Continue
  independent textual/authoring/learner/E2E work; retain actual failed reports.
  Part 4 must carry these findings in its handoff and exclude no failing core
  workflow silently. Security, private projection, immutable attempts, official
  scores/release, cancellation and worker ownership remain mandatory.

| Finding / owner | Original post-04 disposition, now assigned to part 05 | Reopening oracle / current limitation |
| --- | --- | --- |
| `EMC-GAP-003` / Emception SDL artifact owner | defer artifact disposal fix; no global event interception or iframe redesign now | rerun the unchanged five-cycle graphics proof; document-listener plateau must pass; local graphics is not promoted as leak-free production support |
| `CS-RUNTIME-UNRESOLVED-IMPORT` / Emception toolchain owner | defer general undefined-import policy investigation | reproduce undefined target and require a genuine failure without changing legitimate programs; core grading fixtures retain negative controls; any discovered false academic pass blocks that flow |
| `EMC-GAP-001` / coding + Emception owners | retain accepted simple-type function scope; compound values later | typed arrays/matrices and actual browser/official parity; no string-encoding workaround |
| `EMC-GAP-002` / runtime owner | retain explicitly deferred per-program RAM control | real enforceable runtime memory control; UI cannot publish an unenforced limit |
| instructor preparation/file/assistance proposals / coding owner | optional expansion after core authoring and both plans | specify defaults, contracts and enforcement first; see the existing deferred-controls section, not new assumed product settings |

### UX03-B text execution result

- Implementation commit: `04374fe181`; the following documentation commit
  records this scoped result and the accepted post-plan priority. No push.
- Public contract compiled and three type-contract tests passed before behavior.
  Independent RED: 23 failures among 27 behavioral tests, at the deliberately
  unimplemented owned factory. Four validation tests already failed closed.
  Kept `runtime/20261123-program-red.json`; no infrastructure failure is counted
  as a behavioral oracle. Three later Auditor controls add split UTF-8 channel
  decoding, delayed timer dispatch and pending execution ownership.
- Implemented `createCodingProgramSession()`: immutable strictly parsed public
  delivery/candidate, lazy boot, separate bounded preparation/program timers,
  finite batch bytes/EOF versus interactive stdin, separate stdout/stderr,
  bounded visible output/input and actual disposal acknowledgement. No academic
  command, test verdict, reference solution or score is emitted.
- It adapts process I/O around the existing public browser `compileAndRun`
  helper, without compiler flags or another pipeline. The public browser
  callback's numeric EOF is -1, including asynchronous EOF; the strict type
  check caught the incompatible Promise<number|null> form before release.
  `waitingForInput` describes the SDK's prefetch bridge, not proof that native
  code has blocked in fd_read. No SDK source or retained UI change was needed.
- Bound of this new proof: C++/WASI, one native source plus public headers/assets.
  Unsupported source shapes/environments are rejected before boot, never
  silently truncated. Existing multi-source test/official mappers are unchanged.
  Input is capped at 64 KiB per local run; visible logs at 100000 characters;
  actual output/time follow the published definition. RAM remains unavailable.
- Actual local-asset proof: `runtime/program-ljMk66/report.json` passes six
  independent controls: finite batch, user input after a real prompt, empty
  batch/EOF with exit 3, stop while awaiting input, compiler error and an
  infinite student's-program timeout. All finish with zero owned workers;
  no uncaught page exceptions. Source, SDK-build, harness and manifest hashes
  are recorded. This is port calibration, not the production xterm/editor UI,
  persona grading flow, repeated-mount plateau or whole CODE-UX-03 acceptance.
- Preserve earlier evidence: `program-8lQE6G` failed because its test checked
  output immediately after the SDK prefetched stdin; the native prompt/output
  oracle remains required. `program-8GqP4D` was stopped by the OS guard during
  repeated compiler sessions in one context; it is not a passing runtime run.
  The final command isolates cold controls sequentially and explicitly records
  `repeatedMountPlateau: false`; it does not hide that separate open oracle.
- Final resource report `runtime/20261123-program-cold-resources.json`: exit 0,
  4757 MiB peak owned RSS, 6946 MiB minimum available versus 4772 MiB reserve,
  zero memory PSI/OOM, 1 MiB swap, about 69 seconds, CPUs 0-7. Exactly one
  browser/context/compiler at a time; all owned jobs/servers are closed.
- G-SURFACE: strict types, 191 tests/zero failures/zero skips and full strict
  lint pass; web harness strict lint passes. No API/platform/schema/client,
  dependencies, launchers, compiler/preset/harness, SDK or preserved UI delta
  after the preceding commits. No full API/web build or canonical promotion.
- Auditor verified every recorded owned-source, built SDK, harness and manifest
  hash against the final checkout. G-DOC passes 49 documents, 190 local links,
  seven atomic tables/25 complete rows; git diff --check passes. All command
  sessions needed by this slice are complete; no owned browser/server remains.

The text-port composition is now covered by the current workbench result above.
Continue at its exact UX04-A handoff. Required repeated-execution/graphics and
Next-host/persona evidence stays open. Continue the core user journeys, not
optional SDL artifact repair, new assistance settings or unrelated platform work.
Part 04 must produce its separate official-grading core report before any
claim that basic coding grading works. The formal part 05 repair checkpoint is
then mandatory before part 06; do not start language expansion to avoid known debt.

The CS-ADR-041 scheduling clarification was committed as `2bfbdd63a5`, after its
documentation-only audit (49 documents, 197 local links, seven atomic tables/
25 rows). The subsequent product/runtime evidence is recorded separately above;
the clarification alone did not close any execution gate. No push was requested.

## Active continuation: UX03-B graphical execution port - 2026-11-23

- Entry: `b07338ce46`, clean worktree; user requests continuation of part 3.
  Stage: runtime audit. Preserve all earlier runtime evidence and decisions.
- Implemented the owned local canvas execution port using the existing lazy
  runtime and public `canvas.build/start/stop` APIs. Bind it to an immutable,
  strictly parsed learner projection and explicit candidate key. No private
  tests/reference solutions, official commands or numeric grading results.
- First supported proof is C++/SDL3 with one native translation unit plus
  headers/assets. Reject unsupported source shapes before boot, rather than
  omitting source files or changing the meaning of the initial editor file.
  This bounded proof does not promote the whole environment/capability matrix.
- Contract first: typed states, separate bounded stdout/stderr, explicit stop,
  timeout/failure and teardown acknowledgement. Extended the owned lazy port
  with observable disposal completion so a late boot cannot overlap a restart.
  Types/contracts passed before behavioral RED/implementation. Real rendering,
  input/resize/cleanup remain separate oracles.
- Allowed paths: `coding-surface/src/graphics-session*`, existing owned
  runtime-session/types/tests, package exports/architecture tests, focused
  public-API browser evidence harness and these plan/state/ADR records.
  CS-ADR-038 additionally records the user's two explicit canvas-wasi/runtime
  forwarding/cleanup authorizations and focused tests. No retained UI,
  IDE/preset/compiler/harness, API/platform, dependencies, launcher or data edit.
- Gates: G-SURFACE; focused G-PREFLIGHT/G-RUNTIME with real published assets,
  one browser/compiler and OS-headroom guard; preserved UI regression and
  G-DOC. No full API/web build for this independent package/runtime slice.
  Production authoring/learner cutover and whole-phase acceptance remain open.
- Contract stage passed strict types and seven selected contract checks before
  behavior. The first RED retained 24 failures among 52 tests; two new fixture
  assumptions were invalid (initial file must remain a native source, and an
  incompatible explicit identity is rejected at parsing). Those are test
  corrections, not product defects. Corrected message checks avoid the existing
  cross-realm Error matcher issue. Three additional independent Auditor RED
  cover factory failure, late teardown failure and delayed timer dispatch.
  All 55 focused lifecycle/graphics tests then passed before real execution.
- Real proof ran through the isolated companion
  `apps/web/scripts/coding-surface-graphics-e2e.mjs`, with its strict typed
  `src/testing/graphics-browser.ts` calibration. It reuses installed public SDK
  exports and verified local 4.5.2 assets; no SDK source alias or toolchain build.
  The initial two blank-target failures are preserved. The SDL artifact requires
  its connected unique `#canvas` selector; the owned port now rejects a missing,
  detached or ambiguous target before boot instead of mutating another target.
- Authorized SDK correction: fd 1/2 use their correct callbacks; the optional
  second sink preserves the existing single-sink call. Invalid descriptors
  fail closed. Stopping the SDL callback lifecycle now calls SDL_AppQuit once;
  pause/owned-URL teardown still run if native/module cleanup throws. Four
  independent RED among 14 selected tests precede the minimal change.
- Current real evidence: ignored runtime/graphics-QKjfCF/report.json, desktop.png
  and mobile.png. Five cycles render the expected pixels, animate, respond to
  keyboard input and resize without overflow. Captures were inspected. Worker
  teardown completes within 301 ms including observation; the RSS plateau and
  stdout oracle pass. This is an isolated graphics port, not the production UI,
  an interactive text terminal, official graphics grading or human acceptance.
- Remaining failure: event listeners after cleanup are 18/21/24/27/30. The
  native cleanup removes 26 of the original 29 additions per cycle, but three
  anonymous document mouse listeners remain in the published SDL glue. No
  public removal hook exists for those anonymous callbacks. G-RUNTIME exits 1
  for eventListenerPlateau; CS-REF-12 and full CODE-UX-03 stay open. A structural
  choice is pending: coordinate an artifact fix with the Emception owner, or
  authorize investigation of a disposable frame. Do not patch global event
  methods, delete unrelated listeners or pretend disposal is complete.
- Original failed observations remain in graphics-yNyt28/iVVFLu (blank target),
  graphics-EZx93H (stdout on stderr), graphics-gn3BMF (original five cycles),
  and sibling 20261123-canvas-*-red.json / graphics-upstream-red.tap. The first
  suite-wide attempt also caught a lexical architecture guard: a local helper
  named release was renamed disposeOwnedRuntime; the guard was not weakened.
- Static/regression gates: surface strict types, 157/157 tests, complete strict
  lint; browser local build/types and 62 tests (one existing opt-in Node smoke
  skip), IDE 26, webcomponent seven, preserved UI 27, preflight/CI 121 and
  artifact-policy 36 tests pass. Total 436 passing non-duplicated tests; real
  graphics lifecycle still fails as above. Root lint prints existing React/
  pages notices; npm prints existing pnpm-environment notices. No suppression.
- Both actual local manifest preflights pass. G-DOC checks 49 documents,
  187 local links, seven atomic tables and 25 complete rows without failures;
  git diff --check passes. Only the two authorized upstream runtime source
  files changed, with their focused tests; protected IDE/UI/compiler/presets,
  API/platform, dependencies and launchers have no diff from the entry commit.
- Resources: one browser/compiler, CPUs 0-7, 4772 MiB available-RAM reserve.
  Corrected five-cycle peak 7376 MiB, minimum available 5546 MiB, zero PSI/OOM
  or resource stops; report 20261123-graphics-fixed-resources.json. No fixed
  RSS/heap ceiling, forced OS/swap allocation or unrelated process kill.
  All owned browser/server/process groups are closed. No full API/web build,
  persona flow, SDK/IDE publication, commit, push or canonical promotion.
- Next: resolve EMC-GAP-003 before declaring cleanup/capability acceptance;
  continue other UX03 obligations only within their independent atomic scope.
  Production cutover remains UX04/05/06 work, not implied by this local port.

## Native function support through owned composition - 2026-11-23

- Entry: `c733a556c3`; preserve all earlier uncommitted UX03-A capability work.
  CS-ADR-036 records the user's explicit choice of owned support/templates,
  superseding the upstream-harness proposal, not upstream preservation.
- Current stage: typed/template and phase-budget integration implemented and
  audited; real scalar/runtime proof passes. Full G-RUNTIME and
  CODE-UX-02/03 remain open for their separate acceptance obligations.
  Do not promote function eligibility, canonical status or human acceptance.
- Ownership: coding owns a pure source composer and C++ public-harness factory
  port; surface owns public/full preview mapping; the product-specific worker
  regenerates official support from the frozen definition. Only that exact
  pure module crosses its import guard, with positive/negative boundary tests.
  The current-checkout worker build remains mandatory. SDK acquisition and
  its classifier/provenance are separate and unchanged.
- Preserved: Emception harness/IDE, retained UI, presets/flags,
  dependencies, API/platform/schema, historical migrations, launchers and
  actual submitted bytes. The only core/browser change is the explicitly
  authorized optional phase-start contract/forwarding (CS-ADR-037). No new
  package or compiler/judge. No account reset,
  unrelated service stop, upstream SDK publication or whole-toolchain build.
- Source contract: ordinary functions need no main/extern-C boilerplate.
  C uses int/double/_Bool/const-char-pointer; C++ retains the public scalar
  harness and ordinary-function ABI bridge. Weak presence checks reject absent
  targets expecting zero; supplied weak startup preserves existing main.
  Temporary support stays outside /home/user and is restored/removed by the
  public overlay. Headers are not separate translation units. Cases, group
  order/weights and receipt shape remain unchanged. Historical definitions
  without explicit execution configuration retain their original mapper.
- Input validation rejects unsafe/nonrepresentable native literals explicitly:
  int32 bounds, finite decimal syntax, embedded NUL/unpaired surrogates and
  C++ strings the existing serializer cannot represent. No silent coercion,
  truncation, invented compound transport or reinterpretation of C as C++.
  Unknown/mismatched language identities and graphics function execution fail
  before composition. Generic unresolved imports inside a student's function
  remain a separate finding; checking target presence does not resolve them.
- Contract-first record: strict composer port before behavior; corrected
  independent RED 33/33; four official integration RED with the historical
  mapper control already passing; two additional identity RED. Surface RED
  includes four intended mapper failures, a corrected invalid fixture and
  JS-realm assertion correction, not six new product defects. Assert original
  error identity and restored byte values; preserve projection/overlay code.
- Feasibility: twelve fixed real-WASM C/C++ controls pass, including correct,
  wrong, compile failure, absent-zero, present-zero and retained-main sources.
  Peak 5579 MiB; minimum available 9064 MiB; no OOM/resource stop.
- Initial production parity: ten public previews and seven scalar official
  controls pass; C++ string preparation fails before comparison. Preserve that
  failed report, its actual bundle hash and the three independent negative/
  historical controls. Checkout hashes are not a producer/build receipt.
- Root cause: independent private-scratch and fixed-output controls both hit
  the unchanged combined 30-second budget. First C++ string group completes in
  about 26 seconds. The second spends about 23 seconds in two successful
  compilation steps, then is cancelled during linking. Output-path reuse is
  not the cause; no wrong-answer comparison has run. This diagnostic's exit 0
  means observations were captured, not that either product control passed.
- Budget rule explicitly approved: the published exercise time limit applies
  only to student execution. Compilation/linking need a separate bounded
  infrastructure budget (CS-ADR-037). Do not merely increase the existing
  combined timeout or remove cancellation. The public low-level helper has
  onPhase, but the native multi-source facade did not expose that contract.
  The user subsequently explicitly authorized the narrow optional facade
  callback. CompileOptions.onPhase and the typed preparation port passed
  contract checks before behavior. The infrastructure policy is 120000 ms
  total preparation; aggregate output and global watchdog stay. The facade
  adds six callback-forwarding lines, never another native pipeline. The
  worker avoids a second student timer around fallback raw compiler calls.
  Independent RED: 28 failures among 110 selected tests (23 lifecycle/budget
  and five worker integration failures); old controls remained green. The
  initial timer-test diagnostic had an asynchronous assertion cleanup issue,
  corrected before that second RED run without changing expected behavior.
- Current new gates: 136 worker contracts and strict bundle build; 273 core,
  57 browser, 26 IDE, seven webcomponent and 27 retained-UI tests pass. The
  browser suite's existing opt-in Node smoke remains skipped; actual
  sandboxed-browser/WASM controls supply the required runtime layer. Feature
  gates rechecked: coding 130, adapter 16, surface 123, all strict types.
  Total: 795 passing unit/contract/regression tests. Unsuppressed strict lint
  passes all owned feature sources, worker/budget, public type and new facade
  tests. Whole-file facade/type-fixture lint has seven pre-existing unused
  declarations, independently reproduced from HEAD via ESLint stdin. Do not
  suppress them or report the whole-file lint as warning-clean. Root ESLint
  also prints its existing React-detection/pages configuration notices.
- Adversarial audit found a cancellation edge: the fallback's compilation
  scope could remain pending after termination, allowing a later raw tool
  to bypass protect. An independent RED records one unwanted raw call;
  the minimal failed-state check now rejects it before the compilation
  bypass. All 87 budget/worker tests pass. The first complete matrix uses
  its fixed pre-audit bundle: ten previews and ten official controls pass.
  The final guarded bundle was rebuilt and all ten official controls were
  repeated successfully. Preserve both producer hashes, never mixed results.
- Final real proof: C/C++ integer, float, boolean and string public previews
  return [true], their deliberately partial implementations return [true,false]
  officially, and absent-zero targets return [false]. All preview source bytes
  remain unchanged and transient files are removed. Final worker SHA-256:
  bbba59817b176d4617ec0a896c1ab302d43d60303c4ad7aa6638a6b317383948.
  Manifest SHA-256 remains f4b9f7944f4def6678cafa7895bb0f766255683e60b0abcd306196a01a581dd8.
  Three further final-bundle controls pass: retained C++ extern-C/main returns
  [true,true]; a normal C program with a frozen 3000-ms limit passes despite
  10775 ms of total preparation/worker startup; the paired infinite program
  stops in 13145 ms total, with exit 1, sanitized execution-failed diagnostic
  and NO grade receipt. The 3/3 gate exits 0 because that failure is expected.
- Scope: scalar composition and separate budget findings have real proof.
  This does not settle generic undefined imports, graphics/interactive work,
  workbench integration, persona flows or human acceptance.
  Capability eligibility/canonical status are not promoted automatically.
- Resources: one compiler/browser at a time; latest proofs use CPUs 0-7,
  leaving four logical CPUs free. Keep the 4772 MiB available-memory reserve,
  PSI/paging/OOM guard, separate 120-second preparation and frozen student
  limits (at most 30 seconds/2 MB). Final official matrix: peak 8848 MiB,
  minimum available 6573 MiB, 21 MiB global swap activity, zero PSI/OOM/stops;
  safety controls: peak 4705 MiB, minimum available 10861 MiB, no OOM/stop. No fixed
  total-RSS cap, forced allocation of host RAM/swap or unrelated process kill.
- Evidence under ignored apps/web/test-results/coding-surface-refoundation/
  runtime/: 20261123-function-composition-presence-events has passing
  feasibility, all original failed exploratory attempts remain in sibling
  probe/instrumented/presence directories; composer-red-types.json,
  surface-typed-red.json, worker-red.tap and identity-red.json preserve RED.
  20261123-function-production-parity preserves incomplete parity and hashes;
  20261123-function-full-string-diagnostic preserves the paired budget failure;
  20261123-function-official-negatives has three fresh verified receipts.
  Current proof: 20261123-phase-budget-full-matrix (ten current-preview and
  ten pre-audit official controls), 20261123-phase-budget-final-official (all
  ten rebuilt final-worker controls), and 20261123-phase-budget-final-safety
  (three final controls). Sibling *-resources.json and static-gates.json retain
  commands, resources, RED counts and baseline lint debt. The earlier focused
  string proof is retained as 20261123-phase-budget-string-control.
  Reproduction archive: 20261123-phase-budget-repro.tgz; SHA-256
  f51c6a66065cc838303fc0cfecc67c036a383026b05fb11aab31c87b303ef53c.
  It contains diagnostic sources/guard, not another human scenario CLI or
  compiler assets. Rebuild the worker from the tested checkout; adapt local
  paths and use fresh evidence directories, never overwrite old receipts.
- Documentation gate: 49 documents, 187 local links, seven atomic tables and
  25 complete rows pass; git diff --check passes. Static gate logs are in the
  phase-budget-static-gates.json. No full API/web build applies to this
  package/worker slice. SDK/component builds are local consumer checks, not
  a standalone IDE/toolchain build or publication. All owned jobs closed.
- Next action: resume UX03 workbench/runtime-capability integration from the
  updated finding matrix. Preserve unverified combinations as unavailable;
  investigate undefined imports and graphics through their declared boundaries.
  Full-phase closure still needs all applicable gates, including the visible
  upstream lint debt, independent UI/runtime and human acceptance.
- Commit handoff: the user requested separate local commits after validation.
  `3d9aec305e` records capability eligibility; `9f43ccc413` records pure native
  composition and preview integration; `86ff793c62` records the authorized
  optional public phase observer; `fa757f0791` records official native grading
  and separate preparation/student budgets. The synchronized plan, rationale
  and evidence ledger are a separate documentation commit. Committing does
  not change the tested source bytes or close the remaining gates. No push
  was requested or performed; generated ignored evidence is not committed.

## UX03-A capability resolution preparation - 2026-11-22

- Entry: `c733a556c3`; preserve the existing uncommitted continuation notes.
  The user requested continuation of part 3.6. The separate harness question
  has not been answered explicitly; do not infer a new protected-source grant.
- Active slice/stage: independent UX03-A capability resolver / audited foundation.
  No production UI cutover or broader CODE-UX-02/03 closure. Supported
  operations and acknowledged gaps must remain distinguishable without
  launching a runtime or imposing academic policy.
- Allowed files: new runtime capability contracts/resolver and focused tests
  under packages/features/coding-surface/src, index/architecture tests and this
  ledger/ADR/UX03 documentation. Closing synchronization includes the coordinator,
  consumer map and existing identity-duplication entry, not a new ownership rule.
  No Emception/retained UI, API/schema, dependency,
  asset, preset/compiler, dev launcher or existing execution-path change.
- Specification: resolve local operation eligibility from explicit family,
  frozen environment/toolchain, authorized surface mode and the existing
  allowLearnerCreatedFiles assignment flag and host readOnly restriction.
  Authoring forms cannot execute;
  learner tests use public scope only; reviewer diagnostics remain local and
  file creation is unavailable in inspection/validation modes. File creation
  during ordinary authoring does not require a bootable runtime.
- Canvas: target requirement derives from runtime, never family or panel
  visibility. Minimizing graphics cannot remove a required target. Program
  execution is not a function-test verdict. Current function-ABI and official
  graphics findings stay explicit; unverified combinations remain unavailable,
  not a successful result or an academic zero.
- Contract gate precedes behavior: strict G-SURFACE typecheck and the focused
  type-contract suite, then independent behavioral RED. Closing gate is full
  G-SURFACE plus G-DOC and an unchanged protected-source diff. This pure
  foundation needs no API/Next/compiler build, service or account; existing
  real runtime observations bound the declared support and are not rerun or
  promoted by resolver unit tests. Use one process group, CPUs 0-3 and the
  OS-headroom/PSI guard.
- Contract stage: strict package typecheck and all three new type-contract
  tests exit 0 before resolver behavior. No bootstrap failure counted as RED.
  Next: independently assert availability, projection scope, retained canvas
  requirements, frozen identity rejection, file policy and zero runtime boot.
- Behavioral RED: all 27 new cases fail against the typed stub for missing
  resolution, after strict typecheck passes. The raw nonzero result is retained
  in ignored runtime/20261122-ux03a-capabilities/red-tests.json below the
  refoundation evidence directory. No import or infrastructure failure counted.
  Builder now implements only the pure resolver; Auditor/closing gates follow.
- First full suite: 112/112 pass, no skips. Auditor returns to contract stage
  for the existing host readOnly restriction: it must override author/learner
  file creation without disabling permitted diagnostic execution. Add that
  explicit input and independent negative cases before its minimal correction.
- Auditor refinement: the new strict contract compiles; all three selected
  readOnly cases then fail for the missing restriction/validation, with 27
  deliberately unselected cases (not gate closure). The minimal override and
  strict boolean check are now implemented; rerun the complete suite with no
  selection or required skips. Preserve readonly-red.json as failed evidence.
- Closing G-SURFACE: strict typecheck, all 115 tests across eight files and
  unsuppressed strict package ESLint exit 0; no required skips. Preserved
  emception-ui regression passes 27/27 in seven suites. This supplies contract
  preparation for CS-REF-10/11/12/21, not their required browser/runtime/human
  acceptance. No full API/web build applies to this package-only pure port.
- Resources: all tasks sequential on CPUs 0-3 under the OS guard; peak observed
  682 MiB and minimum available 15322 MiB, above the 4772 MiB reserve. No new
  OOM, resource stop or surviving owned job. No runtime/browser boot was needed.
- Auditor: same-agent adversarial review, not independent/human acceptance.
  Sources import only owned types/domain constants; no academic commands,
  storage, network, dynamic import or worker. There is no diff from entry in
  Emception/retained UI, API/platform, presets, dependencies or dev launchers.
  Availability is technical eligibility, not artifact readiness or a result;
  the unchanged production workbench is not cut over by this helper.
- Evidence: ignored apps/web/test-results/coding-surface-refoundation/runtime/
  20261122-ux03a-capabilities contains original RED, read-only refinement RED,
  the complete final Vitest report, command resource reports and verification.json
  with the six source/test hashes and protected-path checks. The read-only
  verifier first failed to spawn git inside the sandbox (EPERM); its identical
  unrestricted rerun passes. That environment failure is not a product RED.
  G-DOC checks 49 documents, 187 links, seven atomic tables and 25 complete
  rows with no failures; git diff --check passes. No canonical status promoted.
- Historical next action, superseded by CS-ADR-036: obtain the separate function-harness authorization before
  changing that protected generator or its dependent function execution path.
  No explicit additional harness grant is recorded; this slice remains owned
  coding-surface-only preparation.
  Preserve explicit function/graphics limitations; do not impose extern-C/main
  boilerplate, invent a host harness or substitute a WASI run for canvas.
  Independent work may proceed under its own atomic specification. Whole
  CODE-UX-02/03 and the broader refoundation remain open.

## Commit and continuation checkpoint - 2026-11-22

- User approved committing the validated changes and continuing part 3.6.
  Preserve the runtime findings and upstream ownership boundaries; no push
  or independent IDE refactor was requested.
- Commits: `33b62e2b4f` records the minimum execution-phase correction and its
  rationale; `18103947ff` records the independently tested lazy runtime port.
  `c733a556c3` groups initial-file semantics with the reconciled plan,
  decisions, evidence and handoff. Generated assets/evidence remain ignored.
- Closing documentation audit: 49 parsed documents, 187 local links, seven
  atomic tables and 25 complete rows; no failures. `git diff --check` passes.
  The source/evidence hashes match the audited worktree. Existing upstream
  lint warnings and the paired pre-existing IDE input defect remain visible.
- Next active slice: UX02-C/UX03 runtime-fidelity investigation, specification
  stage. Read only the public functional-test contracts, existing owned
  assessment mapper/worker integration and the recorded synthetic evidence to
  determine whether supported composition can fix function ABI/startup. Then
  distinguish diagnostic canvas support from official graphics execution.
  No broader upstream change, private import, parallel harness, schema change
  or capability promotion is authorized. If composition cannot meet the
  declared contract, record the exact gap and apply EMCEPTION-GATE before
  dependent implementation. CODE-UX-02/03 remain open.
- Investigation result at `c733a556c3`: the public functional generator accepts
  only index/name options, always emits C++ with an extern-C declaration and
  constructor-run assertions, and supplies no main. The selected C preset
  forces every source to C; the C++ preset forces every source to C++.
  The high-level native facade forwards source/output but not native flags
  into preset compilation. Relabeling the generated file or passing a build
  flag cannot repair the existing language/linkage/startup contract. Prior
  real-worker failures in CS-RUNTIME-FUNCTION-ABI remain the execution evidence;
  this continuation adds source-level confirmation, not a new browser pass.
- Structural stop: CS-ADR-034 explicitly excludes the harness. A new user
  question requests a narrowly scoped public C/C++ functional-harness option
  and explicit function-exercise runner, preserving the current default, IDE,
  presets and compiler flags, with compatibility tests. No protected edit or
  substitute host harness was made. Wait for that answer before designing the
  dependent contract; independently supported work remains permissible.
- Post-commit G-SURFACE rerun: strict typecheck, all 80 tests and unsuppressed
  strict ESLint exit 0. One command at a time on CPUs 0-3 under the OS guard;
  peak owned RSS 631 MiB, minimum available RAM 15081 MiB against 4772 MiB
  reserve, no new OOM or resource stop. No API/Next build, developer service,
  account, database, asset or upstream source change during this continuation.
- Next exact action: resolve the pending harness authorization; if accepted,
  specify and compile its language/startup/scalar contracts before writing
  behavioral tests or implementation. If declined, record the unavailable
  function capability rather than imposing boilerplate or a false fallback.

## IDE compatibility and change rationale audit - 2026-11-22

- User request: justify the authorized Emception changes, verify that the
  extension does not regress the IDE, then write the supporting document only
  after the evidence supports that conclusion. Baseline remains 4a212cd7ff;
  preserve all existing uncommitted changes. No commit or push requested.
- Scope: read the exact public types/facade/engine/worker diff and IDE/UI
  consumers; run their existing builds/types/tests. Use temporary diagnostic
  harnesses and ignored synthetic evidence for paired browser observations.
  No protected production source, compiler flags, dependencies, manifests,
  migrations, dev launchers, real accounts or services may change in this audit.
- Contract first: optional phase preserves old ToolResult assignability;
  api.run and CanvasSession/build discriminants are distinct and unchanged.
  The IDE's terminal path uses runTool/api.run, its graphics path uses
  api.canvas, and assessment extensions may consume runTests. Correctly
  rejecting a tagged build failure in runTests is intentional, not an IDE
  execution-policy change. Current-source SDK types must compile before
  interpreting any browser result.
- Oracles: existing SDK/IDE/retained UI tests; inspect unchanged IDE source;
  paired baseline/current SDK with the same actual IDE component, pinned local
  WASM assets and browser. Check real editing/tabs, terminal stdin/output,
  compilation-error recovery, SDL canvas pixels/cleanup and editor focus.
  Report each observation at its actual evidence layer; mock/type/DOM evidence
  cannot stand in for real compilation or pixels.
- Resources: one heavy job/browser at a time, CPUs 0-3 and the established
  OS-headroom/PSI guard, not a forced all-RAM heap or full runtime rebuild.
  Preserve failed probes and classify baseline/harness/product failures.
- Quality gates: relevant official SDK and IDE tests/builds/types, retained
  emception-ui regression, browser controls and source/hash preservation;
  existing strict upstream lint debt remains visible. A supporting document
  may state scoped non-regression only after those observations, not universal
  compatibility or completed CODE-UX-02/03/release/human acceptance.
- Result: all 13 package commands exit 0: core 273, browser 47 with its one
  existing opt-in skip, webcomponent 7, IDE 26, retained UI 27, public tsd and
  browser/xterm/React/webcomponent/IDE types/builds. Current public interface
  signatures and old ToolResult fields are AST-identical; phase alone is added
  optionally. Raw run is unchanged. IDE/UI, compiler/presets, canvas/runtime,
  worker protocol, functional harness, API and dev launchers have no new diff.
- Paired real-IDE result: eight normal controls pass across baseline/current
  (editing/tabs, independent shell, stdin/error recovery and actual SDL3
  pixels/animation/editor focus/Stop). Two public-engine controls reproduce the
  baseline's invalid-source false approval and verify the candidate rejection.
  No accepted control has page/unexpected console errors; all contexts close
  with zero remaining workers. Worker bundles have equal normalized JS AST
  hashes, not equal raw bytes or waived producer provenance.
- Important retained failure: shell input followed by a program in the same
  IDE session feeds the old shell line to fgets. Both baseline and candidate
  fail the same assertion and exit 1. These are two pre-existing product
  failures, not green/skipped acceptance or an authorized unrelated IDE fix.
  Source API/run/terminal/worker preservation and paired reproduction support
  non-regression classification, not a claim that all IDE flows work.
- Resources for all 12 browser observations: peak 5708 MiB, minimum available
  11045 MiB against the 4772 MiB reserve; no new OOM or resource stop. SDK gates
  peak 775 MiB. One heavy task/browser, CPUs 0-3, no full toolchain/Next/API
  build, service/data reset, publication or commit. Both local asset trees'
  29 bundle hashes pass; strict upstream lint still has seven unchanged warnings.
- Evidence: ignored apps/web/test-results/coding-surface-refoundation/ide/
  20261122-phase-compatibility/{report.json,source-audit.json,gates.json}, individual
  reports/logs/screenshots/resources and repro.tgz. Archive SHA-256:
  `339520b52e99b058ed01f2f73f4d08ab352b3dc81db173b0dde85295d71460fb`.
  Preparation failures (CJS/ESM fixture resolution, missing generated snapshot
  module and Monaco autoindentation) remain distinct from product observations;
  no product rule or compiler option was weakened to close the comparisons.
- Supporting explanation written only after compatibility evidence:
  [Emception phase extension rationale](../../../03-coding-surface/EMCEPTION-PHASE-EXTENSION-RATIONALE.md).
  It details necessity, alternatives, every production responsibility, IDE
  impact, intentional engine behavior change, the pre-existing input defect,
  compatibility limits and normal release requirements. No canonical status
  or broader phase gate is promoted by this audit.

## Authorized execution phase and initial-file semantics - 2026-11-22

- Entry: `4a212cd7ff`; preserve the uncommitted UX03-A lazy-port/assets/docs
  preparation recorded below. The user explicitly authorized (1) the minimum
  public execution-phase extension and (2) initial-file semantics, allowing
  main in another translation unit. These answers resolve the two pending
  questions; they do not authorize a general Emception refactor.
- Active row/stage: CS-RUNTIME-COMPILE-FAILURE correction and
  CS-RUNTIME-NATIVE-ENTRY disposition / audited implementation. CODE-UX-02/03 remain open
  for function ABI, graphics and the broader acceptance requirements.
- Allowed source: core ToolResult types/runtime validation/type tests; browser
  createEmception facade and focused tests; the existing public test engine's
  consumption of that metadata and its tests; the grading worker's phase guard
  and composition tests; coding entry-path documentation and owned surface
  Initial file labels/tests. Update the shared governance/ADRs/gap/consumer and
  duplication records. No platform/API/schema, IDE/UI, compiler flags, harness,
  dependency/version/lock change, dev launcher or new executor.
- Contract: additive optional phase = compile | link | run. Existing raw-tool
  results without metadata remain assignable; every browser compileAndRun
  outcome supplies its actual terminal phase. Optional omission is not proof
  of execution: official grading rejects missing/unknown phase as unavailable.
  Compile/link failures cannot satisfy stdio/stdio-file/doctest assertions;
  completed runs retain their existing output/exit semantics, including an
  explicitly expected nonzero program exit. No diagnostic-text guessing.
- Initial-file contract: entryPoint.path keeps its serialized name and public
  source-file validation; it selects the first editor file, not main ownership.
  Compile/link all source translation units, preserve valid multi-file work
  and existing source ordering. No mandatory boilerplate, symbol regex check,
  database rewrite or new teacher restriction. Function symbols keep their
  separate signature contract; the function ABI finding is not fixed here.
- Atomic cycle: compile the additive types and legacy assignability first;
  add independent failing phase/comparator/worker tests; implement only this
  behavior; build the current TS SDK and run its complete suites/type tests;
  then exercise the real worker with the verified published 4.5.2 WASM assets.
- Oracles: compile/link failure with empty expected output (even matching exit)
  yields false, valid empty output passes, expected exit 1 remains valid,
  missing phase is infrastructure failure, main in another source passes,
  renamed main/helpers pass, duplicate/no main fails linking. Retain historical
  audit evidence; replace only the previously provisional entry oracle with
  the explicitly approved behavior.
- Gates: core build:ts/test/test:types, browser build/typecheck/test, complete
  worker Node selection plus strict tsc, G-SURFACE and affected host tests/types,
  real-artifact worker controls, G-DOC and unchanged CI artifact-policy tests.
  Exact-source producer requirements remain required; local diagnostics are
  not a release/provenance waiver. One heavy task/browser at a time, CPUs 0-3,
  OS-headroom/PSI guard; no fixed 14 GB ceiling or unrelated process cleanup.
- Contract gate passed before behavioral changes: official core build:ts/tsd
  validates the optional field, old result-shape assignability and invalid
  phase rejection at type level. Behavioral RED selected 27 cases: 20 failures
  (missing facade metadata, false build approval and missing runtime validation)
  and seven existing positive controls. No bootstrap error counted as RED.
  Core implementation now passes its complete 273-case suite; browser SDK
  build and 47 tests pass with its pre-existing opt-in smoke left skipped.
  Actual browser/worker evidence remains required, not inferred from that skip.
- Additional RED: four official-worker unknown/missing-phase cases failed to
  reject before the guard (two valid-stage controls passed). The owned surface
  Initial file case failed on the old Entry point label while its selected
  helper/other-main workspace rendered normally. Minimal guard/label changes
  pass the closing regressions and real-artifact controls below.
- Closing gates: core 273/273 plus build:ts/tsd; browser build/typecheck and
  47 passes, with its one pre-existing opt-in smoke still skipped; worker
  selection 110/110 plus strict tsc; surface 80/80 plus strict types/lint.
  Coding 96/96 and adapter 16/16 plus both strict typechecks; retained
  emception-ui 27/27; affected authoring/learner/review web selection 135/135.
  Full web tsc exits 0 under the OS guard, peak 1874 MiB and minimum available
  14351 MiB; no new OOM, resource stop, Next/API build or full-stack startup.
  Preflight contracts 26/26, both actual manifest checks and unchanged artifact
  acquisition-policy tests 36/36 pass. Expected duplicate-ZIP fixture warnings
  remain visible; no exact-source producer acceptance is inferred.
- Real proof: current-source SDK/worker bundle, published 4.5.2 WASM assets,
  official worker.mjs and sandboxed local Chrome, one request at a time.
  All 12 receipts match their request/manifest hashes and declared booleans:
  valid C/C++ empty output, expected/unexpected nonzero exit, compile/link
  failures with empty stdout or matching exit, main in either translation
  unit, duplicate main and absent main. Peak owned RSS 3698 MiB; minimum
  available 13047 MiB against the 4772 MiB reserve; no new OOM or resource stop.
  Candidate evidence: ignored apps/web/test-results/coding-surface-refoundation/
  runtime/20261122-phase-and-initial-file-audited/{report.json,verification.json}.
  Repro archive SHA-256:
  `24af4437d585b08bb17963b2d3aaecbe40fbe66f79ed6770a2870441a67d7fca`.
  report.json/verification.json record exact changed-source and bundle hashes.
- Preserve the first attempt in sibling 20261122-phase-and-initial-file:
  an undefined-function fixture was incorrectly assumed to fail linking; a
  header/printf multi-file control exceeded the unchanged 30-second budget.
  Neither is counted as a pass. A separate public-API probe proves that this
  preset permits undefined imports and reports run/exit 0 for that fixture,
  while duplicate/absent main reports link/exit 1. Final controls use those
  confirmed linker failures and header-free helpers with explicit exit 7;
  no compiler flag, budget or assertion was weakened. The import behavior
  remains CS-RUNTIME-UNRESOLVED-IMPORT for owner review, not fixed or promoted.
- Auditor: same-agent adversarial review, not independent/human acceptance.
  Strict upstream whole-file ESLint remains NONZERO: six existing unused-variable
  warnings in createEmception.ts and one in core/test-d/index.test-d.ts.
  Running the identical unsuppressed linter on HEAD/current stdin proves the
  same seven diagnostics, zero introduced. Baseline report is preserved beside
  the candidate evidence; no cleanup outside the authorized scope or lint waiver.
  SDK methods/wire names, source ordering, time/output limits, compiler flags,
  harness, IDE/UI, platform/API, migrations, dependencies and dev launchers
  remain unchanged. G-SURFACE lint passes; this is not an all-green upstream gate.
- G-DOC passes: 48 parsed documents, 174 local links, seven atomic tables,
  25 complete rows and no failures; git diff --check passes. The preserved
  upstream lint comparison is a debt classification, not a replacement gate.
- Next: continue the explicit function-ABI/graphics investigation and capability
  disposition before the production workbench cutover. The two user questions
  are answered (CS-ADR-034); do not ask them again or redo OOM diagnosis.
  CODE-UX-02/03, broader runtime/resource/human acceptance and upstream lint
  debt remain open. No canonical capability status, commit or push was changed.

## Refoundation resume: UX03-A preparation - 2026-11-22

- Baseline: `4a212cd7ff`, clean and synchronized feature/coding-grading.
  The user requested continuation of part 3.6 after the develop merge. This
  entry supersedes the historical merge-only task scope below, not its evidence.
- Active row/stage: UX03-A independent preparation / specification. UX02-C's
  official-runtime acceptance remains open. Do not cut over the production UI
  or claim CODE-UX-02/03 closed while the reviewed runtime findings remain.
- Allowed files: new `runtime-types.ts`, `runtime-session.ts` and focused
  contract/behavior tests in `packages/features/coding-surface/src/`, its
  `index.ts`/architecture tests, this ledger and the affected coordinator,
  UX02/UX03 status/ADR entries. Existing generated local release/CDN assets may
  be refreshed only after a verified backup, using the existing sync helper.
  Isolated synthetic acquisition/build/browser probes may live under /tmp;
  sanitized outputs/backups belong in the ignored refoundation test directory.
  Closing documentation also updates CONSUMER-MAP.md, PRODUCT-MODEL.md,
  EMCEPTION-CAPABILITY-GAPS.md and the root DUPLICATION-REGISTER.md to reconcile
  the observed asset/preparation state, not change product requirements.
  No dependency, API, database, dev launcher or protected upstream source edit.
- Specification: creating/inspecting a runtime session loads no browser module,
  fetches no manifest and creates no worker. Only explicit acquire may boot.
  Reject an unsupported/mismatched frozen identity before runtime creation;
  share one pending acquisition; reuse only this session's runtime; dispose
  idempotently, abort metadata loading and dispose a late-created instance.
  Failures are explicit and cannot become ready. This port has no academic
  command, compiler implementation or case/answer payload.
- Contract: typed session state, injected public-module/manifest ports and
  factory, compiled before behavior. Public Emception parser validates manifest
  structure; owned checks compare its release/ABI/lock/receipt to the requested
  coding identity. Metadata compatibility is not binary provenance or a run.
- Oracles: CS-REF-12/21 preparation; lazy/no-worker, identity mismatch, schema-1
  rejection, shared acquisition, explicit retry, boot failure, disposal during
  fetch/boot and no late ready state. Behavioral RED must precede implementation.
- Gates: G-SURFACE typecheck, full tests with one worker and strict ESLint;
  G-PREFLIGHT-UNIT plus both actual local manifest checks and byte hashes after
  backed-up synchronization; G-DOC. No API/Next build or full-stack startup.
  Use the OS-headroom/PSI policy, sequential work and CPUs 0-3, not a fixed
  14 GB ceiling. Existing services/data remain untouched.
- Historical structural questions sent to the user: whether to extend the public result
  minimally with execution phase, and whether native entry means initial editor
  file or mandatory main owner. Dependent runtime fixes remain stopped; do not
  infer approval or replace the public compiler/test engine. Both answers were
  subsequently authorized and implemented under CS-ADR-034 above.
- Contract evidence: coding-surface strict typecheck and the three new port
  contract cases pass. The first pnpm invocation lacked Node on PATH and is
  classified as bootstrap failure; the unchanged command with the installed
  Node 24.16.0/pnpm 10.34.6 passed. Next: behavioral RED, then implementation.
- Behavioral RED: the capture/identity acquisition case failed because the
  typed stub rejected acquisition as unimplemented; no import/bootstrap failure
  was counted as RED. Minimal implementation now passes 22 lifecycle cases.
  The real public parser runs in Node for these non-DOM tests. Vitest's regex
  rejection matcher reported an empty message; exact rejected-object message
  assertions pass and retain the stronger disposed-error oracle. No assertion,
  dependency or production rule was relaxed.
- Asset precondition RED: both actual local manifests fail the existing
  frozen-toolchain check (schema 1). Backup/refresh remains necessary; no file
  has been overwritten by this check.
- Builder result: the public `createCodingRuntimeSession()` port is available
  but deliberately not wired into the old production workbench. It performs a
  public-parser metadata preflight, lazy boot, single pending acquisition,
  explicit retry and cancellation/disposal of only its own runtime. No program
  compiler, test engine, new worker implementation or academic command exists
  in this port. CS-ADR-033 records the boundary and proof limits.
- Asset result: the previously verified published emception@4.5.2 archive was
  rechecked against SHA-512 SRI; all 29 bundle hashes passed before copying.
  The existing sync helper refreshed canonical and served generated assets;
  both current manifests and all copied bundle hashes pass. Old schema-1
  copies remain byte-preserved under ignored
  `apps/web/test-results/coding-surface-refoundation/assets/20261122-4a212cd7ff/`,
  with metadata. No manifest hand-edit, download fallback or source build.
- Real-browser diagnostic: isolated current-source consumer bundle with the
  same public entry aliases as the official build, existing Chrome and exact
  published assets. Zero workers or asset fetches before acquire; concurrent
  acquire returns the same promise/API; one real worker boots; disposal leaves
  zero workers; wrong release is refused without a second worker. No page
  errors, program compilation, case verdict, API/Next/database or persona.
  Final report: ignored
  `coding-surface-refoundation/runtime/20261122-ux03a-audited/report.json`
  below apps/web/test-results. This is boot-only evidence, not G-RUNTIME closure.
  Current source SHA-256 is
  `ae350c7919844b168ad19539dc59d1480f69874e1757924317a162702b52fc01`.
  Its sibling repro.tgz preserves the scratch scripts/OS guard; SHA-256
  `1e782349e99edc96c1bd1735615e4841738dd633cdd85b92cfe3b5ae572f4009`.
  Fresh scratch/output paths are required when replaying; do not overwrite
  previous evidence. No real account, answer or token is included.
- Resources: asset refresh/build/browser peaked at 101/219/1178 MiB owned RSS;
  minimum available RAM 18042/18234/18047 MiB, above the 4772 MiB reserve.
  No new OOM, resource stop or sustained memory pressure. Four CPUs, one task
  at a time, no fixed 14 GB ceiling. Existing swap occupancy was not treated
  as failure. All owned browser/server processes closed.
- Final audited-source rerun: diagnostic build/browser peak 252/1003 MiB,
  minimum available 17587/17507 MiB, no stop/new OOM. Metadata identity,
  lazy/single worker and real disposal controls all pass again. Vite's two
  existing upstream static/dynamic-import warnings remain visible; no
  warning-clean production build is claimed from this diagnostic bundle.
- Auditor (same-agent self-review, not independent/human acceptance): fixed
  loss of the original boot error by preserving Error.cause without exposing
  raw detail in UI state. The independent cause assertion failed before this
  correction; final full suite passes 79/79, zero skips. Public imports, no
  worker at construction, protected paths, late disposal and no academic
  commands were reviewed. No types, assertions or rules were weakened.
- Closing commands: `pnpm --filter @game-guild/coding-surface typecheck`,
  `pnpm --filter @game-guild/coding-surface test --maxWorkers=1` and
  `pnpm exec eslint --no-inline-config --max-warnings=0 packages/features/coding-surface/src`
  all exit 0. The unchanged G-PREFLIGHT-UNIT selection passes 26/26 outside
  sandbox subprocess restrictions; both actual local manifest checks pass.
  `pnpm --filter @game-guild/emception-ui test` passes 27/27 in seven suites.
  G-ARTIFACT-POLICY passes 36/36; its intentional duplicate-ZIP warnings were
  not suppressed. These are tests, not exact-source producer acceptance.
- G-DOC: 48 parsed documents, 173 local links, seven specification tables and
  25 complete atomic rows; no failures. git diff --check passes. Protected
  upstream, UI, platform/API, dev launchers and dependency manifests have no
  task diff. No backend/full-web build is needed for this package-only port.
- Handoff superseded by CS-ADR-034 above: both scope questions are answered;
  only the explicitly approved phase/initial-file correction was implemented.
  CODE-UX-02/03 remain open; no instructor/learner UI cutover or human runtime
  acceptance is claimed by this independent preparation.

## Develop integration - 2026-11-22

- User committed the audit/deferrals as 094764ffb1 and authorized proceeding
  with develop integration. Clean entry, feature/coding-grading; fetched
  origin/develop e0567d4224, 25 local and 197 incoming commits. No push requested.
- Active task: merge only, preserving both branches' functionality and migration
  history. Runtime corrections and instructor controls below remain deferred;
  no phase/capability gate is closed by this merge.
- Manual scope: combine coding and mandatory API-security CI gates/tests;
  remove duplicate dependency keys while preserving develop's locked 3.1.0;
  regenerate client output from current integrated OpenAPI using official tools;
  maintain this ledger and the user-revised resource policy. Accept incoming
  platform/Emception changes without
  opportunistic modifications. No dev launcher, IDE, compiler or data reset.
- Verification: strict YAML/JSON and lockfile consistency, fail-closed required
  gate tests, CI/artifact contracts, coding/adapter/surface and affected host/
  client tests and types. Run the required API security suites and current host
  build under measured limits; classify external/resource failures explicitly.
- Resources (user revision, 2026-11-22): 14 GB is not a fixed ceiling. Use
  sequential heavy checks and CPUs 0-3, preserving at least two CPU cores.
  Preserve OS headroom and stop owned work on sustained memory pressure or
  swap thrashing; existing swap occupancy alone is not pressure. No forced
  heap/RSS ceiling, swap/cache tuning, unrelated process termination or full
  runtime/stack startup. This supersedes earlier local build budgets, not the
  separately deferred exercise-memory feature.
- Status: integration resolved and verified for the authorized merge commit.
  Host/full-solution builds, current-host API selection and final OpenAPI/client
  provenance pass. No unmerged paths. The external Authentication failure
  below remains visible; no claim that every CI suite is green. No push.
- Early checks: frozen install with scripts disabled passed on pnpm 10.34.6
  (1160 MiB peak, 12526 MiB minimum available). Combined required-gate tests
  pass 63/63; nine changed JSON manifests have no duplicate keys, workspace
  overrides match the parsed lockfile, and all 17 workflow jobs have valid
  dependencies. Sandbox subprocess failures were rerun with the same tests
  outside that restriction; they are not product failures or waived tests.
- Preservation checks: incoming Authentication/Authorization/Ledgers, upstream
  core/browser/IDE/UI and the migration tree match develop exactly. Our coding
  packages, owned Courses/CodeAdapter source, grading worker and dev launchers
  match the pre-merge branch. Five incoming migrations plus their designers
  and snapshot are retained; no local database was opened or upgraded.
- First current-host build stopped at its 600-second command budget after
  rebuilding the incoming references. Guard exit 1, sampled peak 3938 MiB and
  minimum available 12353 MiB; no OOM or reported C# error. The child's exit 0
  during termination is not a successful build. This was a historical attempt,
  not the resource profile authorized by the subsequent user revision.
- Warm-reference retry failed with managed OutOfMemoryException in Csc after
  387020 ms, sampled peak 6834 MiB and minimum available 8443 MiB. This invocation
  forced workstation GC and a 6 GiB managed heap: an already documented
  insufficient profile, not a new C# defect or kernel OOM. Repeating that profile
  was an execution mistake. No owned dotnet/csc process remains. Do not repeat
  the old heap-tuning investigation or treat stale host output as current.
- The subsequent user reply replaces the proposed fixed 14 GB retry with an
  OS-friendly policy. The next host build uses SDK-default server GC without
  inherited artificial heap caps, one MSBuild worker and a temporary owned-
  process monitor. Preflight checks and sampled available RAM, memory PSI,
  swap-in/out and OOM counters must remain observable; a resource stop is
  never a successful gate. Validate the monitor's decision rules before use.
- OS-friendly monitor: 8/8 synthetic pressure-policy tests and explicit owned-
  child success/deadline-cleanup controls pass. Documentation/link gate passes.
  The uncapped four-CPU host attempt was correctly stopped for sustained low
  headroom after 261018 ms: 14037 MiB peak owned RSS, 4632 MiB minimum available
  against a 4772 MiB reserve, 547 MiB aggregate paging and no new kernel OOM.
  Child exit 0 during cancellation is not success; no owned compiler survives.
  Report: /tmp/coding-merge-develop-host-20261122-resources.json.
- Next measured profile: two CPUs and process-local GCConserveMemory=9, with
  SDK server GC, no heap/RSS ceiling, the same strict source/analyzer set and
  the same pressure monitor/deadline. This is a deliberate concurrency/GC
  reduction after reviewing the stop, not an automatic identical retry or
  increased memory grant. It changes no repository build/runtime setting.
  The SDK documents the memory/collection-frequency tradeoff in
  [Conserve memory](https://learn.microsoft.com/en-us/dotnet/core/runtime-config/garbage-collector#conserve-memory).
- Current integrated host PASS with that economical profile: strict Release
  build, all project references/analyzers/generators retained, 0 warnings and
  0 errors, 412027 ms. Peak owned RSS 13679 MiB, minimum available 5025 MiB
  against a 4772 MiB reserve, maximum memory PSI 0/0, 9 MiB aggregate paging,
  no resource stop or new OOM. No fixed 14 GB ceiling or heap cap was used.
  Report: /tmp/coding-merge-develop-host-conserve-20261122-resources.json.
  This proves the integrated host build, not the pending API test selection,
  OpenAPI capture, full solution, live startup or runtime acceptance.
- OpenAPI reconciliation PASS: existing exporter built strict Release, 0
  warnings/errors; its host DLL/XML and Courses DLL hashes match the fresh
  binaries. Offline v1 capture contains 1803 paths and 2376 schemas, including
  all four coding execution schemas. All 2181 currently integrated method/path
  operations match exactly; no additions/removals. No application/database or
  hosted-service startup. Artifact: /tmp/coding-merge-develop-20261122-v1.json.
- Official client generation PASS: 38513 ms, 2278 MiB peak, no resource stop.
  SHA-256 comparison of all 233 generated files against the pre-generation
  merged tree proves only .metadata.json changed. All generated TypeScript
  remains byte-identical to the 1794-test/type/build-validated merged source;
  its incoming request-body/MFA and our coding contracts are preserved.
  Metadata hash a7d0cf66b79d997701a6606e52c0a4c4408faf6dd446978d5aeffe0886884a83.
  Metadata was staged; the index has no unmerged paths and passes diff --check.
- Broader solution attempt reached its 1200000-ms command deadline while
  compiling Identity.Provisioning.UnitTests near the solution's tail. The csc
  exit 143 follows our SIGTERM, not a preceding C# diagnostic. Guard exit 1;
  peak 14050 MiB, minimum available 4696 MiB (only transiently below reserve),
  maximum memory PSI some/full 3.21/2.64, 1970 MiB aggregate system paging,
  no new OOM. This attempt is incomplete, not green. The final host and API
  test assembly compiled before the stop and have matching host DLL hashes.
  Resume the exact strict solution incrementally under the same OS safeguards;
  do not exclude projects or inflate a test timeout. No compiler survives.
- Full solution PASS on the explicit incremental continuation: exact strict
  Release solution, 0 warnings/errors, no excluded projects/analyzers, 38513 ms,
  1192 MiB peak, 18812 MiB minimum available, no pressure/stop/OOM. The earlier
  time stop remains recorded, not retroactively green. All current solution
  output is built; API tests use --no-build only after this successful build
  and explicit equality of the host DLL in the test output and final API bin.
- Current-host API architecture/security/OpenAPI/coding-migration selection
  PASS: 526/526, zero skips, 172514 ms, 3946 MiB peak, no stop/OOM. Covers the
  incoming required-body and step-up protocol tests as well as endpoint guards,
  dependency boundaries and historical coding migration assertions. Evidence:
  artifacts/test-results/merge-develop-20261122/api/api-architecture-security-openapi.trx.
- The solution rebuild changed the host binary hash. The first offline
  capture remains a valid earlier build record, but renew exporter/capture
  against the final solution output before closing metadata provenance.
- Final provenance PASS: exporter refreshed against already-built solution
  references, strict warnings, without another host compilation. Its API DLL/
  XML and Courses DLL match the final originals; API test output also matches
  final host b9e235bea1e85e9ec121c646e2f4fe9c79ccbc533c51076dffd6912f61f2a75e.
  /tmp/coding-merge-develop-final-20261122-v1.json passes the same complete
  endpoint/schema preflight and is byte-identical to the official generator's
  earlier input (raw SHA-256 ae450ceda56d37c22e28c0970564f939a547c66aabfd92047696a60350f5cf4c).
  No second generation or manual metadata edit is necessary for identical
  input bytes. Normalized generator hash remains a7d0cf66b79d997701a6606e52c0a4c4408faf6dd446978d5aeffe0886884a83.
- Package regression: coding 96/96, code adapter 16/16 and surface 46/46;
  all three strict typechecks pass. No skips; sampled test peak 768 MiB.
- Environment repair: the first wider Node selection found five browser-hook
  failures because the pinned headless shell was absent, stale unreferenced
  Next 16.4.2 cache content, and a mismatched installed picomatch patch. Frozen
  forced install repaired both patch hashes without changing the lockfile.
  All seven Next consumers resolve 16.4.5, and 16.4.2 is absent from the lock;
  its two orphan directories were archived under /tmp, not source-deleted.
  Installed only the already-declared Playwright headless shell. No assertions,
  security versions or test selection were relaxed. The identical selection
  now passes 284/284, zero skips (557 MiB peak); the count excludes the obsolete
  Next instance after its removal from the derived workspace cache.
- Authentication current-source Release suite: 4752/4753, zero skips; only the
  known GenerateEmailCodeAsync_ThrottlesResendsWithinSixtySeconds failure remains.
  The module is unchanged from develop and is not patched here. Guard exit 1,
  1250 MiB peak. Its default TestResults TRX preserves the full result; a shell
  quoting mistake affected the requested report destination after the test
  finished, not the independently reported failing assertion/count. Later test
  logger arguments are quoted explicitly. No green Authentication claim.
- Authorization current-source Release suite: 2815/2815, zero skips; strict
  build/test exit 0, 867 MiB peak. Evidence is in the ignored
  artifacts/test-results/merge-develop-20261122/authorization/authorization.trx.
- Client: current merged output passes all 1794 tests in 116 files, strict
  source types, full ESM/CJS/DTS build and public API declaration contracts.
  Peaks: 1352/5046/3308/690 MiB respectively. Existing DTS notices about private
  NetworkError/Transport exports remain visible. Final official generation
  changed only metadata, with byte-identical TypeScript and final-capture
  provenance verified above; no gate was waived. Post-reconciliation MFA and
  mandatory-mutation-body HTTP contracts also pass 6/6, zero skips.
- Final solution-output domain regression: Courses 1227/1227, CodeAdapter
  179/179 and Assessments 453/453, zero skips. All three use the freshly built
  Release binaries; peaks 489/430/505 MiB. TRX evidence is in the corresponding
  courses/code-adapter/assessments subdirectories of the ignored merge report.
- Web: all 17 requested filters exist; 325/325 tests in 22 files pass, covering
  coding consumers and incoming sign-in/MFA/session changes. Full configured
  web tsc passes (6249 MiB peak, 9927 MiB minimum available). No web build,
  application startup, real-user login or academic runtime acceptance is claimed.
- Final terminal/self-review checks: strict selected root lint exits 0 with no ESLint
  diagnostics; existing root React-detection/pages-path notices remain visible.
  Worker strict types and 104/104 Node contracts pass, zero skips. Documentation
  audit remains 48 documents, 173 local links and 25 complete atomic rows. No
  CI, type or test rules were weakened; runtime bugs below remain open.
- Handoff: conclude the authorized non-interactive merge commit after the
  final staged diff/link/marker audit. No push is authorized. Keep the external
  Authentication failure separate and preserve its failed evidence; do not
  opportunistically patch the platform. Further work starts from the deferred
  follow-ups below, not a new claim of native execution or academic acceptance.
  Apply PRODUCT-MODEL.md's OS-friendly policy to future checks, not historical
  fixed 10/14 GB ceilings or the failed 6 GiB workstation profile. No runtime
  correction, instructor-control implementation or developer service change
  was part of this merge. No owned compiler/browser is left running.

## Deferred corrections and instructor controls - 2026-11-22

Historical proposals and evidence follow. Their post-04 disposition now lives
in [part 05 FINDINGS.md](../../../emception-independence/FINDINGS.md), including
`CS-INSTRUCTOR-OPTIONAL-CONTROLS`. Reconcile new findings there, preserving the
source evidence here. Later native phase/ABI/budget and channel corrections
are regression obligations, not all still-open bugs (CS-ADR-043).

The user originally requested recording these follow-ups for later implementation.
CS-ADR-034 subsequently authorizes the minimum phase extension and initial-file
policy; their implementation/proof is at the top of this ledger. Remaining
items and instructor controls are still deferred, not newly authorized by this
handoff. The existing runtime
[audit](../../../03-coding-surface/RUNTIME-RISK-VALIDATION-2026-11-22.md) retains the reproductions and
qualifications. No new capability status or completed gate is inferred.

### Runtime corrections

Resume within [UX03-A/B](./06-refoundation/03-workbench-runtime-and-capabilities.md)
after its prerequisites. The phase correction and initial-file policy now have
scoped real-worker proof. Resolve function ABI and graphics before advertising
their combinations. Independent work may proceed,
but an affected capability cannot be advertised as ready while its oracle fails.

| Finding | Deferred action | Acceptance requirement |
| --- | --- | --- |
| `CS-RUNTIME-COMPILE-FAILURE` | corrected under CS-ADR-034; retain public phase and official missing-phase guard | current-source real-worker controls reject compile/link failures, including matching exit; valid empty/nonzero-exit controls pass; no broader gate promotion |
| `CS-RUNTIME-NATIVE-ENTRY` | initial editor file explicitly approved; no mandatory main location or serialized rename | real-worker controls pass main in either source and reject duplicate/absent main; owned Initial file label and selection test pass |
| `CS-RUNTIME-FUNCTION-ABI` | compose language, harness linkage and startup through supported public APIs | an ordinary C/C++ function-only solution works without incidental main/extern-C boilerplate; helper files work when allowed; intentionally wrong solutions fail |
| `CS-RUNTIME-GRAPHICS` | use the public canvas lifecycle for graphical diagnostics and define official execution support separately | real supported-artifact rendering/input/resize/cleanup; unsupported official execution is unavailable, not a passing WASI fallback, zero grade or invented visual judge |
| `CS-RUNTIME-UNRESOLVED-IMPORT` | investigate the observed undefined-import policy with the Emception owner before changing linking/runtime behavior | an undefined-function fixture returned run/exit 0; phase metadata must not be misrepresented as proof that external symbols are implemented |

These corrections do not authorize upstream edits beyond CS-ADR-028/034.
Preserve the compiler, harness, IDE/UI and remaining core/browser source; use
EMCEPTION-GATE for an additional genuine public gap. Preserve
published attempts/revisions and the distinction between compiler failure,
learner error and unavailable infrastructure.

### Instructor configuration proposals

Revisit [UX04-A](./06-refoundation/04-instructor-authoring-and-validation.md)
with the relevant UX02 contracts before adding controls. These are proposed
enhancements, not confirmed defects or a newly accepted persistence model.

- Preparation: let the instructor choose how much code is supplied versus
  written by the learner. Function implementation, completing starter code and
  writing a whole program are teaching choices; completion need not become a
  third exercise family. Specify who supplies the driver/main, imports and
  helpers instead of allowing a runtime defect to impose those requirements.
- File freedom: reuse mutable/read-only files and allowLearnerCreatedFiles;
  evaluate required files or narrower editable regions only if the teaching
  task needs them. Do not claim those additional restrictions already exist.
- Assistance: consider completion, snippets, formatting, static diagnostics,
  correction suggestions, authored hints and optional AI assistance as separate
  controls. Editor assistance is not AIReview or academic review policy.
  Offer only capabilities proven for the selected language/environment.
- Interaction: use a selector for mutually exclusive preparation choices and
  switches/checkboxes for independent options. Reject contradictory settings;
  do not expose every combination merely because it fits a boolean model.
- Enforcement: future settings must roundtrip through draft/API/delivery and
  remain bound to the published revision. The trusted submission/execution
  boundary validates file rules; hiding or disabling controls is insufficient.
  Disabling assistance must not hide actual execution/compiler errors. Editor
  restrictions do not prevent use of tools outside the application.
- Scope: defaults, precise option granularity and entry semantics remain open
  until specification/ADR review. Reuse declared Monaco/public Emception APIs;
  no library installation, platform change or speculative table/migration is
  implied. A proven storage change still requires SCHEMA-GATE and its migration.

### Resume and verification

Before implementation, select one follow-up and record its allowed paths,
contract, independent failing oracle and exact terminal gate in this ledger.
Follow Specification -> Contract/schema -> Test -> Minimal implementation ->
Quality gate. Apply G-CONTRACT/G-SURFACE and affected G-WEB/G-API for persisted
settings; runtime fixes also need real-artifact G-RUNTIME controls, not mocks
alone. Human UX acceptance and canonical capability review remain separate.

Current edit scope: this ledger and links in the UX03/UX04 plans only. G-DOC
requires parsed local-link/atomic-table checks and git diff --check. No product
test, application build, runtime execution, merge or automatic commit is part
of this documentation task.

G-DOC passed: installed remark/GFM parsed 48 documents and checked 173 local
links, both new heading anchors and all 25 atomic rows across seven specification
tables. git diff --check also exited 0. The audit distinguishes specification
tables from the existing three-column review checklist; no table was weakened.

## Runtime-risk validation entry - 2026-11-22

- User request: independently validate the four CS-RUNTIME findings, not fix
  them or merge develop. Entry HEAD `e3402737304571e3c92e5b9a11bb3f2b26ec471c`,
  clean worktree. No application/API/database startup or real personas needed;
  this is an isolated executor audit, not an end-to-end academic grade/release.
- Invariants: preserve production source, upstream IDE/UI/runtime, existing
  generated assets and frozen identities. Do not replace an unavailable
  compiler with a simulator and claim runtime evidence. Public API mocks can
  establish composition only. No canonical capability status promotion.
- Contract/oracles: CS-RUNTIME-COMPILE-FAILURE compares a valid empty-output
  program with an invalid program under the same empty expectation; failed
  compilation must not pass. CS-RUNTIME-NATIVE-ENTRY tests a renamed valid
  main with helpers, a selected source without main plus another main, and
  duplicate mains; distinguish observed linking from unspecified entry policy.
  CS-RUNTIME-FUNCTION-ABI tests ordinary C/C++ functions with and without a
  startup main and a compatible-linkage positive control. CS-RUNTIME-GRAPHICS
  distinguishes the official WASI path from the public canvas lifecycle; a
  preset label, error or blank canvas alone is not graphical runtime proof.
- Sequence: verify current strict worker contracts; cheapest real-comparator
  reproduction; frozen asset acquisition/preflight; actual current-source
  worker tests with independent controls; adversarial classification/report.
  Preparation/bootstrap failures are blockers, never behavioral red evidence.
- Allowed edits: this ledger and the existing capability-gap record; isolated
  synthetic audit fixtures/build/probes under /tmp. Add a compact report with
  exact commands if findings are reproducible. No product implementation,
  package/lockfile/CI changes, source release dispatch or automatic commit.
- Resources: one browser/compiler at a time, four CPUs (0-3), ordinary <=10 GB
  total owned RSS, >=4 GiB system headroom and bounded command deadlines.
  Use the existing owned-process guard; stop no unrelated development service.
  Published 4.5.2 metadata/manifest matches the frozen identity, but both
  existing local manifests are schema 1. Acquire into scratch only; do not
  overwrite them or infer asset readiness from the registry metadata.
- Completed evidence: [runtime-risk report](../../../03-coding-surface/RUNTIME-RISK-VALIDATION-2026-11-22.md).
  Three candidate bugs and one entry-policy decision, not four unquestioned
  product defects. Thirteen real-worker probes plus two public-canvas controls;
  explicit exit-0 C/C++ and compatible-linkage controls pass. Invalid source
  is approved under an empty expectation, ordinary/function-only solutions
  fail, and the entry file does not own main. Public canvas renders exact
  pixels, whereas native compile/link/run exits 0 without running SDL callbacks.
  The generic whole-worker graphics failure does not independently prove its
  cause. The initial mismatched SDL fixture is discarded as harness evidence.
- Publication assets: isolated exact 4.5.2 archive SRI and all 29 bundle hashes
  pass; original local manifests remain untouched. Temporary bundles use
  current public sources without changing them. Source hashes, receipts and
  captures are retained in the ignored archive identified by the report.
- Resource outcome: maximum sampled owned worker/browser RSS 5727 MiB,
  minimum system available 12817 MiB; no OOM or guard stop. Four CPUs, one
  browser/compiler at a time, no API/Next/database boot. Strict current worker
  and fixture tsc pass. Desired-behavior red remains red; no rules were waived.
- Next: review the entry-policy decision and correction scope. No product fix,
  upstream edit, phase advancement, canonical status promotion, merge or
  automatic commit is authorized or implied by validation.
- Closing checks: unchanged worker Node suite 104/104, zero skips; strict
  worker/fixture types and documentation audit pass (48 documents, 168 links,
  seven atomic tables, 25 rows). Both canvas captures were visually inspected.
  The desired native oracles still fail; existing unit green does not waive them.

## User-requested commit checkpoint - 2026-11-22

The user requested separate reviewable commits before evaluating whether to
merge develop. Preserve the completed validation evidence below; committing
partial work does not close WB-B or authorize its four runtime corrections.

| Commit | Responsibility |
| --- | --- |
| `511e10d26c` | coding execution contracts, draft compilation, projections and tests |
| `0cbc7889cc` | owned backend DTOs/validation, response limits, revision and parity tests |
| `0ef558955b` | web wire/publication bridge, tests and officially generated coding client schemas |
| `921e844947` | targeted worker configuration/budget forwarding and import-boundary tests |
| `852ddedd79` | historical toolchain tests bound to their retained locks/manifests |

The sixth commit records this checkpoint, ADRs, duplication/consumer maps,
validation results and the unresolved execution risks. No existing commit is
rewritten, no push or merge is included, and no IDE/public runtime or migration
change is introduced. Compare freshly fetched develop after this checkpoint;
do not infer upstream fixes from branch names or an old tracking reference.

## Execution record: UX02-C / WB-B configuration publication - 2026-11-21

- Entry: `6d90892224`, clean `feature/coding-grading`, one local documentation
  commit ahead of its tracking branch. The strict Release host build passed
  at the preceding source revision with all 36 analyzer/generator inputs;
  architecture/runtime/client gates were not thereby passed.
- Active stage: specification, then contracts/schema, independent red tests,
  minimal implementation and adversarial audit. Acceptance: CS-REF-06/07/09/22
  and WB-B time/output/entry/environment/toolchain fidelity, not UI cutover.
- Contract: optional additive `Execution` in existing coding JSON freezes
  limits, entry point and toolchain; `Environment.Runtime` separates runtime
  from language. Presence is all-or-nothing and validates the exact supported
  environment/tools/identity. Legacy content without these fields retains its
  historical interpretation; no automatic rewrite, version/alias or new table.
  New explicit drafts may not silently fall back to defaults/current identity.
- Memory: export an explicitly unavailable capability. Preserve any historical
  configured canonical value and incomplete draft buffer; reject it on new
  publication/execution rather than silently dropping it. A new draft uses an
  empty RAM buffer and publishes no configured RAM value. Supported positive
  time/output maxima remain 30,000 ms / 2,000,000 bytes; max files remains 100.
- Allowed files: coding contracts/schemas/projection/draft compiler and focused
  tests/fixtures; owned web coding types/bridge and focused tests; Courses
  coding DTO/validator and CodeAdapter projection/response checks and tests;
  the authorized grading worker entry/budget tests/build selection; official
  generated client files only through its generator; these plan/state/ADR files.
  Expand only for a demonstrated dependency. Preserve platform, migrations,
  Emception IDE/UI/public runtime, CI policy, dev scripts and existing data.
- Gates: strict coding/adapter/surface types; contract/publication and wire
  roundtrip tests; Courses/CodeAdapter persistence/revision tests; strict worker
  tsc/lint and bounded Node suites; G-WEB and affected G-API/architecture; official
  current OpenAPI/client generation; documentation/import/privacy audit.
  Existing Authentication failure stays owned externally; reconcile historical
  worker assertions without removing historical fixtures or weakening policy.
- Resources: sequential heavy commands, one test worker, four CPUs, >=4 GiB
  system headroom. Ordinary checks use <=10 GB owned RSS; a required current
  host build uses the demonstrated monitored <=14 GB profile, never an unbounded
  command or IDE build. Record actual outcomes; no full-stack/browser start
  is needed for contract-only evidence.
- Contract gates passed: coding strict types + 13 execution-schema cases;
  actual Courses Release build, warnings as errors, exit 0, no warnings/errors.
  Web strict types passed with an 8 GiB managed Node heap, peak 6600 MiB RSS.
- Behavioral red: domain publication 12 failures; web publication 5 failures;
  backend Courses 97/120 and CodeAdapter 68/86 failures for the intended missing
  validation/file-limit behavior. Worker 14/20 fail for ignored frozen values.
  A first fake-clock harness run was interrupted after its cleanup hung; its
  corrected complete red run has no cancelled/skipped cases and is the evidence.
- In-scope implementation evidence so far: coding 96/96; web coding-assignment
  103/103; worker composition 20/20 and strict tsc; domain/adapter strict lint.
  Extra independent web red cases exposed weight clamping and scalar coercion;
  fixed only for explicit configuration, preserving legacy interpretation.
- Historical worker gate: record CS-ADR-031 before correcting its two stale
  source-text assertions. Its subsequent complete selection passes 78/78.
  Expand allowed files only to that existing test, the consumer/duplication map
  and capability-gap/UX03 entry notes to record the necessary boundary trace.
  No upstream implementation or runtime capability is authorized/inferred.
- Independent read-only Auditor identified real-runtime risks: source ordering
  alone does not prove native entry ownership; the C/C++ function harness has
  language/linkage/startup prerequisites; the native WASI run path is not the
  graphics canvas path; a nonzero compile result can pass an empty-output stdio
  case if no exit expectation exists. Preserve these as blocking UX03 oracles,
  not successful execution evidence or permission to edit upstream code.
- Structural stop: WB-B execution-fidelity acceptance and CODE-UX-02 stay open.
  The user was asked whether to expand only the grading worker's public-API
  composition or defer execution acceptance to UX03. Pending that answer, do
  not implement a parallel harness, modify upstream or silently reduce support.
  Independent contract/build/client checks may continue; no UI cutover occurs.
- Backend green: complete Courses 1145/1145 and CodeAdapter 179/179; actual
  Release strict builds and tests, no skipped cases. Includes four revision
  persistence tests, explicit limits/identity/path/merged-file bounds, scalar
  parity, legacy absence and unknown-field negatives. The additional validation
  red was 101/122 failed before fixing its causes, not a bootstrap failure.
- Full solution attempt: strict `dotnet build apps/api/GameGuild.sln -c Release
  --no-restore -m:1 -nr:false -p:UseSharedCompilation=false
  -p:TreatWarningsAsErrors=true` was stopped at the 600000-ms command budget;
  sampled peak 9694 MiB RSS, minimum available 8076 MiB, no OOM. The child CLI
  returned 0 during termination, but the guard correctly returned 1. This is
  NOT a successful build or permission to use an unfinished host capture.
  No broader gate is waived. Finish the final owned parity tests, then attempt
  the actual current host with warmed references and the same bounded profile.
- Final Auditor parity red: 40/82 cases fail for lossy explicit weights,
  invalid/duplicate/overlong parameter identifiers and null stdout, with
  positive/legacy controls retained. Fix those causes only in new explicit
  configuration, then rerun both complete affected backend suites.
- Final affected backend green: Courses 1227/1227 and CodeAdapter 179/179,
  zero skips, strict Release builds. Parent-owned sequential execution; sampled
  peaks 856/588 MiB, elapsed 54377/16829 ms. This supersedes the earlier counts
  only for the current implementation; no official native runtime was invoked.
- Current host PASS: actual GameGuild.API Release + project references built
  with all analyzers/generators and warnings as errors, zero warnings/errors.
  No stale host or frozen generator substitute: source edits were finished
  before the command. Elapsed 00:09:57.97 / guard 598285 ms; peak 13046 MiB RSS,
  minimum available 5461 MiB, no stop/OOM. Four CPUs and 13.8 GB sampled ceiling.
  This is not a passed full solution, architecture test, startup or native run.
  Use the existing offline metadata exporter and official client generator
  only after current v1 endpoint-coverage/config-schema checks; no worker boot.
- OpenAPI/client source: existing offline exporter built strict Release, exit 0;
  captured 1802 paths / 2371 schemas from the current host metadata. Host DLL,
  Courses DLL and host XML hashes match the freshly built originals exactly.
  The v1 selector excludes unversioned shell minimal endpoints; root is excluded
  from description. All 2180 committed method/path operations match the capture,
  no additions/removals, all four new execution schemas present. This is default
  v1 metadata evidence, not live-host startup or deployment-env override proof.
  Official generator exited 0 (52.8 s, 2186 MiB peak), changing only owned coding
  types/schemas and generator metadata, including previously deferred metadata.
  No manual generated edit, endpoint/module churn, API, database or worker boot.
- API architecture initial invocation stopped at compiler CS0006 for the absent
  Release test-support Finance assembly. No test executed; this is a build
  prerequisite, not behavioral red or an authorization failure. Compile only
  that existing support library, then rerun the unchanged test selection.
- API architecture/security/OpenAPI PASS after the support build: 382/382,
  no skips; actual current Release API/test binaries, strict warnings, 146840 ms,
  peak 3357 MiB, minimum available 16656 MiB. No support/platform code edit.
  This closes the selected architecture prerequisite, not the full solution
  timeout, external Authentication failure or native-execution acceptance.
- Client closing checks pass: official-config tsc, complete ESM/CJS/DTS build,
  public-API type contract and 1772 unit tests (112 files, one worker). Resource
  peaks 4985/3328/735/1261 MiB under the 9.5 GB guard; no Node heap override is
  committed. The existing DTS private-export warnings for NetworkError/Transport
  remain visible; no client transport/API implementation was changed.
- Final boundary audit: the first worker mapping imported coding's runtime
  parser. That would bundle a feature implementation into the upstream artifact
  closure while the unchanged source classifier excludes feature-only changes.
  Corrected this introduced coupling rather than widening CI or upstream scope:
  local typed wire guard + existing worker budget/frozen-binding contracts,
  independently tested for parity. No feature implementation import or new
  dependency is left in the grading artifact.
  The new AST import oracle failed before correction, with 45 positive/negative
  composition cases already green; all 46 now pass without the feature loader.
  Final worker selection: 104/104, zero skips, strict tsc exit 0. No native
  execution was started; the runtime-fidelity stop is unchanged.
- Earlier worker evidence was 87/87. Four unknown-field negatives and five
  case-varied legacy labels were independently red. The latter preserve the
  actual old exact-key lookup -> C++ fallback behavior; new explicit labels
  remain strict and cannot use that fallback. No real runtime pass is claimed.
- Root security: Authorization 2815/2815. Authentication repeats only its known
  `GenerateEmailCodeAsync_ThrottlesResendsWithinSixtySeconds` failure:
  4572/4573 passed. Keep the external failure visible and its module unchanged.
- Final web regression selection: 181/181 across eight files (108 coding wire/
  publication/session tests plus 73 authoring/grader consumer tests), zero skips,
  12.8 s, sampled peak 834 MiB. No application/runtime boot or fixture reset.
- Closing lint found two unsafe spreads after Array.isArray narrowed raw input
  to any[]. Replace only those spreads with direct unknown-value validation of
  each array; no assertion, suppression, type relaxation or behavior change.
  The unchanged type-aware web lint selection then passed, zero warnings.
  Root strict lint passed for coding, adapter, surface and changed worker files.
  Current-source web tsc also passed after client generation (6133 MiB peak).
  After the narrowing correction, the final repeat passes 181/181, zero skips
  (17489 ms, 814 MiB peak), and web tsc again exits 0 (11692 ms, 1679 MiB peak).
- Documentation/import audit: 47 documents, 166 valid local links, seven atomic
  tables and 25 complete atomic rows, exit 0. Protected platform, upstream
  IDE/UI/public runtime, developer launchers, dependency/CI configuration and
  historical migrations remain untouched. All manual edits use owned paths;
  generated types/metadata came only from the official generator.
- Next: retain the completed contract/build/client/lint/type/document evidence
  and obtain the runtime-scope disposition. No
  production save coordinator or user interface changes now. Native execution
  acceptance remains unproven and is not inferred from composition mocks.

## Execution record: user-approved 14 GB full-build measurement - 2026-11-21

- User explicitly approved the proposed single 14 GB measurement. This
  supersedes the pending request below for this measurement only; configurable
  exercise RAM remains deferred. No product/build configuration change.
- Contract: build the actual API host and its project references in Release,
  keeping every source, migration, analyzer and source generator, with warnings
  as errors. No frozen generator output or diagnostic suppression. Use the
  existing restored dependencies, one MSBuild worker, no shared compiler/node
  reuse, four CPUs (affinity 0-3), SDK default server GC, 12 GiB managed heap
  and process-local memory conservation 5. No API/web/database boot.
- Budget: <=14,000,000,000 bytes total owned RSS. The temporary supervisor
  stops at 13,800,000,000 sampled bytes to allow monitoring/termination margin,
  >=4 GiB system available RAM, and a 600-second deadline. No concurrent build;
  stop only the owned process tree. Preflight available RAM: 19,732,804 KiB;
  no .NET/compiler process is active. Reserve eight of twelve logical CPUs.
- Gate: record the real strict build exit, warning/error counts, peak RSS and
  available-memory minimum. Resource stops never count as success even if the
  CLI exits 0 after termination. A Release host success is not a full-solution,
  default Debug, architecture-test, runtime or dev:fast validation.
- Allowed tracked edit: this ledger; preserve the other four plan edits.
  The guard change is temporary under `/tmp`. No migration, source, package,
  SDK, launcher, environment file or analyzer configuration change is allowed
  by this diagnostic slice. No automatic higher-budget retry follows failure.
- PASS: actual Release host/project-reference build exited 0 with 0 warnings
  and 0 errors. CLI elapsed 00:04:46.78; supervisor elapsed 287011 ms, sampled
  peak 12873 MiB (about 13.5 GB), minimum system available 7418 MiB; no guard
  stop, managed OOM or kernel OOM. The same complete build can finish inside
  the approved budget; this is not proof of a universal minimum RAM need.
- Independently inspected the running native Csc response: 36 analyzer inputs,
  GGARCH, Sonar, migration snapshot, optimization and warnings-as-errors are
  present; skip-analyzers is absent. No diagnostic-only response/frozen output
  was used. Native Csc's process name is `csc`, so cleanup checks include it,
  not just `dotnet` and `VBCSCompiler`.
- Fresh Release assembly/PDB inspection: revision
  `ec1ff97b50262e633931511229c574e3e1289536`, compiler/runtime unchanged,
  710 PDB documents, all 706 physically present source hashes match, no
  differing source. Four generator outputs are represented in the PDB but
  normally not persisted on disk. The API executable was not started.
- Disposition: the strict Release host build obstruction is cleared for this
  measured profile without a product-code change. Default Debug, the complete
  solution, API architecture/security tests, runtime startup, dev:fast and
  OpenAPI/client generation were NOT run in this slice. Their remaining gates
  are not silently passed; no coding-surface phase is declared complete.

## Execution record: bounded compiler root-cause investigation - 2026-11-21

- Request: determine how to complete the API build without the repeated OOM,
  comparing the earlier successful build rather than repeating heap tuning.
- Contract-first diagnosis: inspect the retained 2026-11-19 assembly/PDB without
  executing it; compare compiler identity, source checksums and repository
  history. Standard-library-only inspection helpers and compiler transcripts
  stay under `/tmp`; no tool/package installation or source checkout/reset.
- A separate compiler/analyzer isolation experiment may suppress diagnostic
  execution ONLY in temporary non-release outputs to identify its cost. This
  is not a passing product build or permission to disable GGARCH/Sonar rules
  in the project, CI or dev commands. Preserve the complete compiler input
  set, generators and migration history. Restore/run the unmodified strict
  build and applicable architecture tests before claiming a correction.
- Allowed tracked edit now: this ledger. A production change requires an
  identified cause, focused regression tests and an explicit ownership/scope
  decision if it touches protected or another developer's architecture.
  Preserve all five existing plan edits. No database, API boot, frontend,
  Emception runtime/IDE, generated client, dependency or SDK change.
- Budget: sequential owned commands, <=10 GB total monitored RSS, >=4 GiB
  system headroom, reserve at least two CPUs, no inherited GC workaround
  unless an individual experiment declares it. Stop only owned processes.
- Gates: positive diagnostic evidence and measured exit/resource results;
  then full-input, analyzer-enabled warning-clean API build plus applicable
  architecture suites. A temporary isolation pass never closes G-API.
- Retained binary evidence: InformationalVersion is
  `4.4.0+2e35c3fc49e756fbc1b362452e97ba1f55f026a5`; compiler and runtime are the
  exact currently installed 5.9.0-1.26529.119 / 10.0.15 identities. Of 710 PDB
  documents, 705 present source hashes match, one generated AssemblyInfo differs
  (revision), and four generator outputs are not persisted. Source bytes are
  202,196,903. No historical assembly is used as current contract/test evidence.
- Capture the SDK's actual CscCommandLineArgs with SkipCompilerExecution=true
  and BuildProjectReferences=false against already-built references. This may
  update SDK intermediate metadata, but executes no compiler and does not
  replace the retained API binary. Derive isolated response files mechanically
  from those structured arguments; redirect ALL compiler outputs to `/tmp`.
  The first diagnostic uses `/skipanalyzers+`, preserving compiler/source
  generators, source inputs and compiler warnings. It is explicitly not a
  qualifying build. Compare to analyzer-enabled cases before choosing a fix.
  Initial compiler-only budget: four CPUs, default server GC, 6 GiB managed
  heap and memory conservation 5, 9.5 GB external sampled RSS stop, >=4 GiB
  system headroom, 600 seconds. No other build runs concurrently.
- The SDK argument capture first failed inside the sandbox without usable
  diagnostics, then succeeded with process visibility, with no compilation.
  All 702 tracked host sources and four SDK-generated sources are present;
  no additional ignored source or missing tracked source was found.
- Compiler-only result: SIGABRT/exit 1 after 170350 ms, sampled peak 6495 MiB,
  minimum system available 11723 MiB, no external guard stop. The managed OOM
  occurred in MethodCompiler's semantic-model creation callback. Diagnostic
  suppression at this 6 GiB heap does not make compilation fit; it does not
  prove analyzer cost is zero or identify one as the culprit. No product output
  was replaced. One harness-only CS2023 warning came from an SDK `/noconfig`
  argument repeated inside the response; derived future responses remove that
  duplicate and keep the real CLI `/noconfig` outside the response.
- Next discriminating case: full analyzer-enabled Csc invocation using the
  shared compiler (the ordinary launcher default), a unique diagnostic pipe
  and one-second server keepalive. Use four CPUs, default server GC, 8 GiB
  managed heap, conservation 5, <=9.5 GB monitored total RSS, >=4 GiB system
  headroom and 600 seconds. Derived outputs and generated sources stay in
  `/tmp`. Verify the owned server's group/lifecycle and stop only that group
  if necessary; do not shut down any existing compiler/IDE server.
- Shared-mode observation: the unique VBCSCompiler was owned by the monitored
  process group and started the full analyzer-enabled compilation. Its four
  generated files total 153,257 bytes; no large generator-output expansion was
  found. The server then exited without a completed result and Csc fell back
  to another local compile. Stop that owned fallback rather than automatically
  repeating it: SIGTERM at 305576 ms, peak 8616 MiB, system available >=9307
  MiB, supervisor exit 1. The server's exact exit cause was not captured, so do
  not label it a proved analyzer/SDK regression or a successful shared build.
  No .NET/compiler process remained after cleanup.
- CI configuration evidence: `.github/workflows/pr-verify.yml` builds the host
  with `-c Release -p:TreatWarningsAsErrors=true`; previous attempts used Debug.
  Next qualifying comparison uses that complete Release host build, all
  configured analyzers/generators and all sources, no shared compiler, one
  MSBuild worker, four CPUs, server-GC default, 8 GiB managed heap, conservation
  5, 10 GB total monitored RSS, >=4 GiB system headroom and 600 seconds. No API
  boot. Release success would establish the CI build, not silently close a
  distinct Debug/default-solution gate or claim hot-reload behavior.
- The SDK parser independently confirms the diagnostic flags: 706 input
  source files, SkipAnalyzers=true in the compiler-only case; full serial case
  has SkipAnalyzers=false and ConcurrentBuild=false. Both retain nullable
  analysis and the same parser/interceptor features. An offline throwaway
  console confirms `Configuration=Release dotnet run` resolves Release without
  editing a launcher; this is not an API/runtime validation.
- Release result: dependencies compiled, but host compilation again threw
  managed OOM in MemberSemanticModel.NodeMapBuilder / MethodCompiler. The
  600-second monitor subsequently stopped cleanup, supervisor exit 1, peak
  9107 MiB, system available >=9449 MiB. No selected test ran. Release alone
  does not resolve this measured failure; do not recommend it as a proved fix.
- Next isolation changes a pipeline boundary, not the heap: use all 706 Debug
  inputs plus the four generator outputs captured from the same current
  invocation, and remove analyzer/generator assemblies from this TEMPORARY
  compiler process. This is not a product build or gate waiver. Preserve
  all source bodies, migration files, generated implementations, references,
  compiler warnings/nullable checks and language features. Outputs remain
  under `/tmp/frozen-outputs`. Same budget as compiler-only: four CPUs,
  6 GiB managed heap, conservation 5, 9.5 GB RSS ceiling and 600 seconds.
  Its comparison distinguishes plain compilation from the attached generation
  and diagnostic pipeline; a pass does not identify an individual plugin.
- Frozen-output diagnostic result: exit 0, no compiler warning/error, 162467
  ms, peak 6425 MiB, system available >=12695 MiB. This confirms that complete
  source compilation and generated implementations fit the bounded process
  in this diagnostic; it is NOT an analyzer-enabled product build or G-API.
- Next differential diagnostic retains all pure diagnostic assemblies
  (including GGARCH and Sonar) and the same four frozen outputs, removing only
  assemblies containing generators. Inspect plugin metadata without executing
  plugins; mixed generator/analyzer assemblies are excluded together and this
  limitation prevents treating the experiment as a complete gate. Keep four
  CPUs, 8 GiB managed heap, conservation 5, <=9.5 GB total sampled RSS, >=4 GiB
  system headroom, 600 seconds and temporary outputs only. No analyzer is
  disabled in repository files or normal build/dev commands.
- Frozen-output/static-analysis result: SIGABRT/exit 1 after 285438 ms, peak
  8564 MiB, system available >=10269 MiB, no external resource stop. The 8 GiB
  managed heap exhausted in MemberSemanticModel.NodeMapBuilder / MethodCompiler,
  even with generator assemblies absent. Therefore generation alone is not
  sufficient to explain the failure; neither Sonar nor GGARCH is individually
  identified as its cause. The plain-source pass cannot waive these checks.
- Disposition: the compiler's analysis/semantic-model pipeline is a measured
  contributor, not a proved new source/SDK regression. Historical source volume
  explains a large workload, but the retained PDB contains no past peak-memory
  measurement and does not establish that the old build fit today's cap.
  No valid complete host build has yet succeeded within these measured profiles.
  Do not disable checks, delete/exclude migrations, replace current outputs with
  the temporary DLL, or claim dev:fast/architecture-test success from isolation.
- Asked for an optional single <=14 GB monitored full-build measurement, with
  >=4 GiB system headroom and at least two CPUs reserved. The subsequent user
  approval and bounded execution contract are recorded above. A positive full
  build is still required before API architecture tests, current OpenAPI/client
  capture, or closure of G-API.

## Execution record: API build versus dev:fast diagnosis - 2026-11-21

- User request: investigate why the API compilation failed, including whether
  our validation invocation differs from the working `dev:fast` workflow.
- Read-only comparison: `scripts/dev-fast.mjs` launches `dotnet watch run`
  against the same API project, with the root `.env` and polling enabled.
  Turbopack is the web bundler, not the API compiler. No build-time analyzer
  bypass or GC override is present in that launcher or the local `.env`.
  Both invocations resolve the only installed SDK, 10.0.404. The SDK compiler
  runtime configuration enables server GC; our prior commands instead forced
  workstation GC and 2/6/8 GiB managed heaps. Those managed OOMs are not proof
  that the normal development build is broken or needs more than 10 GB.
- Diagnostic contract: one host-only build using the SDK's default GC policy,
  no inherited GC hard-limit overrides or temporary compiler response file.
  Retain all sources/analyzers, warnings as errors, one MSBuild worker, no
  shared compiler/node reuse, CPU affinity 0-9, sampled total owned RSS <=
  10,000,000,000 bytes, >=4 GiB system available RAM and a 600-second deadline.
  Do not launch the application, databases, frontend or full validation stack.
  Record whether this reaches compilation success, a compiler diagnostic or
  an external resource stop before choosing the next action.
- Allowed edits: this execution ledger and temporary monitoring artifacts.
  No source/project/dev-command/dependency/migration change is authorized by
  this diagnostic slice. Existing five plan edits are preserved.
- Quality gate: actual host build exit and resource measurements, followed by
  the API architecture selection only if a current host assembly is produced.
  A resource stop or development-only success cannot waive strict test gates.
- First diagnostic result: the default-GC host build was stopped by the owned
  RSS monitor after 111406 ms, sampled peak 9710 MiB, minimum system available
  9056 MiB. The CLI returned 0 after SIGTERM, but the supervisor correctly
  returned 1; no current host or test success is claimed. No compiler diagnostic
  or kernel OOM occurred. Compiler CPU reached approximately eight cores before
  this stop. All migration sources and 36 analyzer/source-generator inputs
  were present, with `/warnaserror+` and no skip-analyzers switch.
- Historical comparison: API project, migration tree, architecture analyzer,
  Directory.Build.props, SDK selection and dev-fast launcher are unchanged
  between `72d8865ca7` (2026-11-18) and entry HEAD. This does not identify a
  new coding-source compiler regression; changed module dependencies can still
  invalidate an incremental host assembly. The last on-disk host is dated
  2026-11-19 and cannot stand in for the current DTOs.
- One discriminating scheduling check follows: retain default server GC and
  no managed-heap override, but expose two processors and use the installed
  compiler's `-parallel-` response switch. This tests compiler/GC concurrency
  inside the same 10 GB authorization, not another heap increase or analyzer
  bypass. CPU affinity 0-1 leaves ten machine CPUs available. Keep the same
  strict source/analyzer set, total-RSS/system-headroom/deadline guard, and no
  application launch. Record a resource stop as incomplete, never success.
- Scheduling comparison result: supervisor exit 1 at 235285 ms, sampled peak
  9565 MiB, minimum system available 9126 MiB. The external RSS guard stopped
  the owned build; no compiler error or test execution occurred. Concurrency
  reduction alone was insufficient in this measured default-GC invocation.
  No owned compiler remained and no project input was modified.
- Final budget-aware check: preserve the SDK's server GC rather than forcing
  workstation GC, expose two processors, bound the managed heap at 8 GiB and
  set process-local `DOTNET_GCConserveMemory=7`. This is a documented runtime
  memory/throughput tradeoff, including automatic large-object-heap compaction
  when fragmented, not a source/analyzer bypass or higher resource allowance.
  Keep the existing 10,000,000,000-byte total-RSS monitor and all other gates.
  No environment file, launcher or machine-level GC configuration changes.
  Source: https://learn.microsoft.com/en-us/dotnet/core/runtime-config/garbage-collector#conserve-memory.
  Stop after this check if it cannot finish within the accepted resources;
  further profiling or a project-boundary change needs a separate disposition.
- Final result: actual build exit 1, 0 warnings, 1 `Out of memory` error from
  Roslyn's Csc task for GameGuild.API.csproj; elapsed 387734 ms, sampled combined
  peak 8956 MiB, minimum system available 8952 MiB. The total-RSS monitor did
  not stop this attempt. The compiler reached its configured managed-memory
  limit despite server GC and memory conservation. It subsequently exited
  normally with build failure; a cleanup check found no remaining .NET/compiler
  process. No tests or current OpenAPI capture ran.
- Audit/disposition: all three commands are bounded strict validation builds,
  NOT a bit-for-bit execution of `dev:fast`: warnings as errors, disabled shared
  compilation, worker/CPU restrictions and a total-RSS monitor differ from the
  ordinary watcher. Earlier workstation/heap overrides also differed. The
  ordinary launcher has neither these GC caps nor the monitor's 10 GB ceiling.
  Therefore these results cannot prove a new `dev:fast`/Turbopack regression,
  nor that every possible safe build configuration needs more than 10 GB.
  They establish why these verification attempts failed: managed heap OOM or
  deliberate external resource stops, not a C# source diagnostic or a grading
  test assertion. The historical migration volume is cost evidence, not an
  allocation profile identifying a particular analyzer as the root cause.
- No automatic retry, higher budget, analyzer exclusion, source rewrite or
  migration removal follows. A separate bounded compiler/analyzer profiling
  task or a user-approved resource disposition is needed to finish the common
  host gate. WB-B remains independently implementable; the API test/client
  gates remain open, not passed and not reclassified as a product defect.
- Tracked edits in this diagnosis are plan/state clarification only. Existing
  implementation, `.env`, both dev launchers, project files, SDK selection and
  all historical migrations are unchanged. Documentation audit/whitespace
  checks are repeated after this record; no functional validation is inferred.

## Execution record: user-approved API validation budget - 2026-11-21

- Entry: `ec1ff97b50262e633931511229c574e3e1289536`, tree
  `e9729dbb0ca3882deee3845540b54bacd6168b62`, clean
  `feature/coding-grading`. The metadata and targeted worker changes are now
  committed. No fetch, merge, automatic commit or source rewrite is requested.
- Explicit resource authorization: the user permits up to 10 GB RAM for the
  local builds/tests that were previously stopped. This supersedes their
  former 6 GiB RSS / 2 GiB managed-heap disposition only for this validation
  attempt. It is NOT approval for per-exercise memory settings or upstream
  Emception changes. The user subsequently accepted deferring configurable
  exercise RAM; CS-ADR-029 records that separate decision.
- Entry resources: 18,267 MiB MemAvailable on a 31,806 MiB machine, 12 CPUs.
  Reserve CPUs 10-11, use affinity 0-9, one MSBuild worker, no node reuse/shared
  compiler and sequential commands. The temporary monitor limits the combined
  owned-process sampled RSS to 10,000,000,000 bytes (decimal, not 10 GiB),
  preserves >=4 GiB system MemAvailable and retains the 600-second command
  deadline. A 6 GiB per-process managed heap leaves headroom inside the total
  RSS ceiling. No unrelated process/service may be stopped to make space.
- Scope: verify existing committed implementation, not introduce behavior.
  Allowed tracked edits are this ledger, the ADR log, capability-gap log,
  active 3.6.2 subplan and its 3.6 coordinator, to record the user's scope
  decision. Temporary resource-helper edits stay under `/tmp`.
  No implementation/schema/dependency/generated-client change,
  no new tool, migration, data reset, runtime boot or IDE build/publication.
- Arbiter: build/run API authorization/dependency architecture selection,
  then the complete API unit project if the selection passes; run the full
  solution warning-clean build independently when safely budgeted. Record
  real exit codes/counts and any baseline failures, never a killed CLI's 0.
  Keep existing Authentication and historical-worker failures visible.
- Structural disposition: the user explicitly approved deferring configurable
  exercise RAM and delivering enforceable time/output configuration without
  changing the upstream runtime. No additional user decision is pending for
  that scope. WB-B remains implementation/gate work, not a decision blocker.
- First retry result: exit 1 before any selected test ran, after 505129 ms.
  Roslyn failed in `MemberSemanticModel.NodeMapBuilder` with managed OOM at
  the 6 GiB heap cap. Combined sampled owned RSS peaked at 6855 MiB and system
  available memory stayed >=11204 MiB; the 10 GB RSS guard never tripped.
  Do not describe this as proof that 10 GB is insufficient. No kernel OOM or
  owned compiler survived. The complete API suite/full solution did not run.
- One adjusted retry is still inside the same user authorization: allow an
  8 GiB managed compiler heap while retaining the exact 10,000,000,000-byte
  combined RSS ceiling, system headroom, CPU reservation and 600-second
  command deadline. Disable only compiler parallel scheduling via the SDK's
  documented `-parallel-` option in a temporary response file, supplied through
  its existing CompilerResponseFile property. No analyzer/rule, migration,
  input source or required test is excluded. Installed SDK compiler help and
  Microsoft.CSharp.Core.targets confirmed that option/property pair.
  Stop after a second managed/resource failure rather than repeatedly raising
  heap limits or disguising an incomplete build as test success.
- Adjusted retry result: exit 1 before any selected test ran, after 292693 ms.
  Roslyn again threw managed `OutOfMemoryException`, now while building
  operation/semantic models in its analyzer driver. The temporary `-parallel-`
  response file and 8 GiB managed heap did not produce a current host assembly.
  Sampled combined owned RSS peaked at 8916 MiB (9.349 GB decimal); system
  available memory stayed >=9759 MiB. The 10 GB RSS guard did not trip; neither
  attempt was a kernel OOM or a test assertion failure. No owned compiler or
  testhost remained afterwards. No further memory retry was started.
- Read-only size inventory: the API host has 702 C# source files totaling
  202,185,187 bytes, including 456 migration-related files totaling 200,570,794
  bytes. This is relevant build-cost evidence, not a proved allocation profile
  or permission to remove/rewrite/exclude migrations or turn off analyzers.
  No source, project, dependency or migration file was changed by validation.
- Outcome: API architecture selection, full API unit suite, full solution
  build and official OpenAPI/client generation remain open because the common
  host compilation did not finish. No stale assembly, zero executed cases or
  killed process is reported as a pass. The next technical action is diagnosis
  of this host compilation within the accepted budget, not another automatic
  heap increase. Independent WB-B implementation remains possible under the
  accepted memory-capability deferral; it cannot close the broader API gate.
- Documentation gate: structured Markdown audit passed for 47 documents,
  165 local links and all 25 atomic rows across seven tables; whitespace clean.
  Only the five explicitly allowed plan/state documents changed. Resource
  scheduling helpers/response file are temporary `/tmp` files, not dev-command
  changes. No additional product/scope decision is waiting on the user.

## Execution record: UX02-C publication preparation - 2026-11-21

- Entry: `68a9d5e702950d4b0b77f6705e2d59ca76c1123e`, tree
  `1d0a75bb6f143fb62cc76e65d33441a41c66e194`, clean
  `feature/coding-grading`. Active stage: specification, then contracts/tests.
  The broader Authentication/API resource gate remains open; no waiver.
- Actual local inventory: started only this project's existing PostgreSQL
  volume `game-guild-postgres-data`, used `default_transaction_read_only=on`,
  then stopped the container. Counts: 721 contents, two coding definitions,
  neither with Problem; 712 drafts, none coding; 1353 assessment revisions
  and 555 submissions, none coding. No IDs, user content or credentials were
  collected; no writes, migration, reset or old-volume reinterpretation.
  These local counts do not assert anything about remote databases.
- Preservation decision: additive optional problem/reference and stable-ID
  fields, omitted when absent. Retained definitions/snapshots keep their old
  interpretation and serialization; no automatic backfill or fabricated
  problem/solution. New draft compilation must validate complete values.
  Existing JSON/revision storage fits; no table, migration or V2 adapter.
- Specification: the coding definition owns the problem. Published projections
  freeze it, technical cases and reference solutions; learner projections
  explicitly exclude references/private cases/files. Reference solutions are
  replacements for public editable text files, never compilation starter files.
  Explicit file/test/case IDs survive content edits; historical absent IDs
  retain the existing bridge's deterministic mapping. A later source edit
  cannot change an earlier frozen delivery or submitted-file binding.
- Allowed files: coding contracts/schemas/draft compiler/projections and tests;
  code adapter fixtures/tests; Courses coding JSON DTOs/validator;
  CodeAdapter publication/projection paths and focused integration tests;
  web coding wire types/bridge and tests; generated client only through the
  official OpenAPI generator; shared state/ADRs/consumer map/subplan.
  No active UI writer, platform, generic grading policy, Emception/UI, dev
  command, dependency, release workflow or database schema change.
- Required boundary expansion: Courses `CodingAssignmentContentService`
  has its own enrolled-learner projection in addition to the official adapter.
  Include that method and its existing endpoint/service tests in the allowlist;
  both projections must strip the new protected solutions before DTOs ship.
  Share the adapter's unchanged canonical path algorithm from an owned Courses
  helper so metadata validation can use it without a reverse dependency.
- Acceptance IDs: `UX02-C-PROBLEM`, `UX02-C-PRIVATE`, `UX02-C-REVISION`,
  `UX02-C-STABLE-ID`, `UX02-C-INCOMPLETE`, `UX02-C-HISTORY`.
  Gates: strict contract types/schema fixtures before consumers; behavioral
  red before minimal implementation; G-CONTRACT/G-SURFACE/G-WEB and focused
  affected G-API, official client generation if DTOs change, G-REGRESSION,
  same-agent negative/data/import audit. Runtime/compiler and human acceptance
  remain separate. No repeat of the twice-stopped full API compile without
  a recorded resource disposition.
- Resource entry: MemAvailable 13,604 MiB. Sequential one-worker checks,
  CPU affinity 0-9, 4096 MiB Node heap, <=6144 MiB owned RSS and >=4096 MiB
  system available memory. No compiler/Next/full stack is needed for domain
  preparation. Record actual commands, red evidence and remaining gates below.
- New bounded API resource disposition: after the owned module builds passed
  below 1.1 GiB RSS, allow one API architecture/build attempt needed to capture
  the official changed DTO contract. Use one MSBuild worker, no shared compiler,
  workstation GC and a 2 GiB managed heap hard limit per process; retain the
  unchanged 6 GiB owned-RSS / 4 GiB available / four-minute stop guard. This
  reduces the earlier unbounded compiler allocation, not the quality gate.
  If it fails, record the generator/API gate as open; never hand-edit generated
  output or report an old host assembly as current contract evidence.
- The API attempt stopped at 240 seconds before producing a current host
  assembly: owned RSS peaked at 2682 MiB, available memory stayed >=11187 MiB,
  no owned process survived. The supervisor's exit is 1, not the terminated
  CLI's 0. Old 2026-11-19 assemblies were explicitly rejected as evidence.
  One host-only build may now use 600 seconds with the same 2 GiB managed
  limit, unchanged RSS/available thresholds and CPU reservation. This changes
  measured compilation time only, not heap, assertions or analyzer strictness;
  default lightweight-command budget stays 240 seconds. No memory-pressure
  failure or kernel OOM occurred, and no tool/dependency is installed.
- That host-only build failed after 323265 ms with Roslyn's managed
  `OutOfMemoryException` inside the explicit 2 GiB compiler heap limit.
  Owned RSS peaked at 2683 MiB; system available memory stayed >=10904 MiB.
  No kernel OOM or surviving compiler process. Do not automatically raise the
  heap or retry. Current OpenAPI capture/client generation and API architecture
  evidence remain open; old host binaries are not current evidence.
- Explicit user exception: a targeted grading-worker change is authorized,
  not a change to the IDE, `@game-guild/emception-ui` or the upstream runtime.
  Additional allowed files are `tools/emception/grading/browser.ts`, a typed
  execution-budget helper and its focused Node tests, and the worker build's
  explicit test selection. The existing public `dispose()` can terminate the
  owned worker. Public browser `run()` currently ignores `timeoutMs` and
  exposes no per-program memory limit; never claim these are enforced merely
  because a draft or `TestPlan` contains numbers.
- Worker slice WB-A: validate a positive safe-integer time/output contract;
  meaningful red tests for an unresolved operation, streamed UTF-8 output,
  exact boundary, settled-output fallback, cleanup and sanitized failure;
  implement cancellation only through the public API. Existing 30-second /
  2,000,000-byte defaults remain until WB-B's published configuration mapping.
  Time covers each compile-and-run invocation; output includes its compiler
  and program streams. Exceeding a resource budget is execution unavailable,
  never a fabricated zero grade. Gates: strict worker tsc, strict changed-file
  lint and the worker's bounded Node suites. Real compiler execution is later
  UX03 evidence, not inferred from a fake API.
- WB-B was structurally paused pending the memory-capability decision, now
  resolved by the explicit deferral in CS-ADR-029. Do not erase historical
  fields, silently ignore a configured value, invent a memory
  monitor or modify the protected runtime. Official source-release provenance
  classification must be recorded after a grading-worker source change;
  this exception does not authorize IDE deployment or CI-policy relaxation.
- WB-A contract gate passed before behavior: strict grading tsc and the
  positive safe-integer schema case. Six of nine behavioral cases then failed
  for the intended budget defects; the minimal guard now passes all nine.
  Add `grading/browser-budget.test.mjs` to the allowed tests: use Node's
  module hooks to replace only public collaborators with a fake API, proving
  stream plumbing, rejection instead of a score, disposal and prompt failure
  even when overlay cleanup cannot settle. No test executes compiler code.

### Builder / Auditor results for UX02-C preparation

Same-agent Builder and adversarial Auditor. This is publication metadata and
worker-safety preparation, not completed UX02-C, UI cutover or runtime proof.

- Implemented: optional published problem and protected validation solutions,
  stable file/test/case identities, explicit draft compilation, both learner
  projection boundaries, and exclusion of teacher solutions from official
  student execution. Existing absent fields serialize as absent. No adapter
  version, relational change, migration, automatic conversion or data reset.
- Strict contract fixtures passed before consumer behavior. Initial red
  evidence: seven valid draft compilations; twelve of fifteen backend metadata
  cases; nine of ten web publication cases. Separate audit regressions then
  reproduced mixed-family acceptance, total problem-size bypass without a
  reference, extra private fields and a lost `__proto__` file-map key.
  Fixes retained the independent assertions, strict types and lint rules.
- Two revision tests use the actual AssessmentAuthoringService, EF InMemory
  persistence, immutable published revisions and a persisted submission.
  Publishing a later edited problem/file leaves the first snapshot/hash and
  submission binding unchanged. This is not PostgreSQL HTTP/browser evidence.
- WB-A's nine guard cases and four worker-composition cases pass. The latter
  first reproduced three failures. Deadline/output cancellation disposes only
  the owned public runtime, stops later compiler calls and can reject while
  terminated-VFS cleanup is still pending. Existing fixed 30-second / 2 MB
  defaults remain; author-configured limits have NOT yet been wired/published.

| Command / check | Result | Scope / limitation |
| --- | --- | --- |
| Coding, grading-adapter-code and coding-surface typechecks/tests and strict package lint | exit 0; 78 / 16 / 46 tests | no compiler/runtime boot |
| G-WEB six-file selection: publication, bridge, client, draft persistence, Learning authoring and workspace | exit 0; 141 tests | publication suite adds 14; API collaborators mocked |
| Full web `tsc --noEmit --pretty false`; strict changed-file web lint | exit 0 | two unsafe-array-spread diagnostics fixed without suppressions |
| Courses full test project, warning-clean build | exit 0; 903 tests | new service-level learner redaction case; EF InMemory |
| CodeAdapter full test project, warning-clean build | exit 0; 93 tests | metadata, official execution boundary and two persisted revision cases |
| Assessments full test project, warning-clean build | exit 0; 453 tests | includes neighboring Quiz adapter contracts |
| Authorization full unit suite | exit 0; 2815 tests | current unchanged platform/security source |
| Authentication full unit suite | exit 1; 4572 passed, one failed | existing `GenerateEmailCodeAsync_ThrottlesResendsWithinSixtySeconds`; no source/test change |
| Grading worker strict tsc and explicit-root strict ESLint on its five changed/new files | exit 0 | no ignored files, disabled rules, IDE build or asset publication |
| Worker new focused Node tests | exit 0; 13/13 | fake public collaborators, not real WASM execution |
| Full existing + new worker Node selection | exit 1; 60/62 passed | two pre-existing historical-identity/source-constant assertions remain unresolved |
| Preserved `@game-guild/emception-ui test` | exit 0; 27 tests | package and UI source unchanged |
| Quiz validation neighbors: bounded web validation tests, MFA/support contracts, grading and Quiz adapter tests | exit 0; 16 + 39 + 16 + 12 tests | one-worker equivalents of the root contract command; no browser/canonical-status promotion |
| Release classifier and required-gate Node suites | exit 0; 54 tests | no CI source/config changed |
| G-DOC structured Markdown audit and whitespace check | exit 0; 47 documents, 165 valid local links, 25 atomic rows in seven tables | no missing/empty atomic stage; no broken local link |
| API host build / architecture tests / official OpenAPI-client generation | open | recorded managed compiler OOM / earlier time stop; no stale-host or manual-generation substitute |

Worker failure reproducer: `node --test --test-concurrency=1
tools/emception/grading/toolchain-binding.test.mjs`. Its assertions named
`version 1 matches the server adapter source constants` and `version 2 ...`
expect old 4.4.0 / 4.5.1 identities inside the current C# adapter source. A
read-only comparison of that source at entry HEAD `68a9d5e702` proves those
literals were already absent; current identity 4.5.2 is present. Retained Node
identity validation still passes. Do not remove historical tests/identities or
reintroduce adapter versions to hide the disagreement. Reconcile the historical
contract/disposition before calling the complete worker gate green.

Commands use installed Node/pnpm, CPU affinity 0-9, one Vitest worker and
sequential checks. Backend commands use `--no-restore -m:1 -nr:false
-p:UseSharedCompilation=false -p:TreatWarningsAsErrors=true`, workstation GC
and the recorded 2 GiB per-process managed heap cap. Independent guards remain
6 GiB owned RSS / 4 GiB system available. Sampled final peaks: web lint 1978 MiB,
web tests 803 MiB, CodeAdapter 566 MiB, Assessments 646 MiB, Authorization
771 MiB and Authentication 1071 MiB. No resource stop in these final suites;
the earlier host failure remains separately recorded.

Official `needs_source_release()` now returns true for the five changed/new
`tools/emception/grading/` paths. This is a real required CI-provenance gate,
not permission to dispatch the standalone IDE deployment or fabricate a
manifest. No runtime bundle, compiler, CDN refresh, browser, Next server,
release or remote workflow was started. The only temporary service was the
project PostgreSQL read-only inventory above; it was stopped afterwards.

Final audit preserves platform modules, generic grading policy, IDE/UI/public
runtime, dependency manifests, CI and dev commands. New worker positive timer
cleanup uses Node's clock mock rather than requiring the host to finish within
five wall-clock milliseconds. All 13 focused worker cases still pass; no
required skip or relaxed assertion was introduced. The temporary resource and
Markdown auditors live only under `/tmp`, not in the developer workflow.

## Execution record: UX02-B persistence preparation - 2026-11-21

- Entry: committed UX02-A at `bb9cb883c7db6065a812449d5ed7bfd126245c38`,
  tree `01ab03dd3b781e8774da66a355e4c4ba2c0369df`, clean `feature/coding-grading`;
  user requested continuation. No merge or automatic commit.
- The broader UX02-A G-API failure/resource stop remains open. Governance
  permits unaffected checks within their own boundary; this continuation
  prepares and tests host persistence/recovery without closing UX02-A,
  entering UX02-C or cutting over the production editor.
- Specification: incomplete coding documents use Learning's existing
  revisioned authoring draft. Server Saved requires the exact write ack;
  edits made during that write remain unsaved. Failures/conflicts retain
  buffers and cannot silently overwrite another author. Reload/discard is
  explicit. Recovery checkpoints are cloned, author-only in-memory values,
  scoped to tenant/actor/course/content and base draft/publication revisions.
  No private solutions/cases are written to browser storage. A refresh or
  another device can recover acknowledged server data, not unsynced memory.
- Allowed edits: new persistence/session contracts and focused tests in
  `packages/features/coding-surface/src/`; its exports/architecture checks;
  a host bridge and focused tests in `apps/web/src/lib/coding-assignment/`;
  shared plan/state/ADRs. Existing Learning actions and authorization remain
  the server boundary; no second endpoint/store or active writer is added.
- Implemented: surface persistence/session ports and host bridge through the
  existing authorized Learning actions. A single in-flight save freezes its
  payload; only an exact body/revision acknowledgement advances Saved. A
  conflict stays locked even if reload fails. Scope changes/disposal prevent
  late responses from reviving a previous actor's state. Host metadata is read
  atomically with its revision; reload cannot enable a write using old metadata.
- Contract stage passed before behavior: strict surface types, two initial
  schema/port fixtures and lint; full web TypeScript validated the host port
  and fixtures. Missing public behavior then failed 22 session / 16 host
  oracles before implementation. Callback tests now import their pure module;
  public export/import boundaries have separate architecture/type assertions.
  Initial ES library/readonly fixture errors were corrected in tests without
  weakening compiler settings; they are not behavioral red evidence.
- Same-agent Auditor reproduced and fixed: lost conflict lock after failed
  reload; receiver-dependent recovery callback; changed body at the same
  revision; incomplete scope accepted by the host; cyclic metadata classified
  as a network failure; stale metadata overwrite after a newer coding reload.
  Malformed acknowledgements are invalid data, never Saved. Required oracles
  were retained. Both families use the same JSON fixtures as backend tests.
- Gate: G-CONTRACT/G-SURFACE; focused host bridge and existing Learning
  authoring/workspace tests, strict changed-file lint, G-WEB typecheck when
  safely budgeted. Existing UX02-A EF persistence/rejection evidence remains
  scoped as recorded below; no new backend change is planned. Full G-API and
  production browser/human acceptance remain open, not implicitly waived.
- Resources: entry MemAvailable 13,937 MiB; sequential checks, one JS worker,
  <=4096 MiB JS heap and CPU affinity 0-9 (two of twelve cores reserved).
  Do not repeat the twice-stopped API-wide compilation in this slice.
- No active editor/writer, generated client, API production source, table,
  migration, platform, Emception/UI, dev command or dependency was changed.
  This is tested integration preparation, not production UI cutover or human
  acceptance. The lesson coordinator must own the single save loop and adopt
  the whole acknowledged/reloaded lesson revision before issuing another write.
- Next: preserve the open broader gate; prepare the UX02-C published-data
  inventory and immutable publication/projection contract. Do not claim that
  an authoring draft is already publishable, or enter CODE-UX-03 runtime work.

### Builder / Auditor results for UX02-B preparation

Both roles were performed by the same agent. All selected final cases below
passed without skips; external/open gates were not rerun or relabeled green.

| Command / check | Result | Scope / limitation |
| --- | --- | --- |
| G-CONTRACT, coding and adapter typechecks/tests and strict package lint | exit 0; 49 + 15 tests | canonical executable contracts unchanged |
| G-SURFACE, typecheck, tests and strict lint | exit 0; 46 tests, 32 more than the committed baseline | memory-only lifecycle, ack/conflict/scope protections; no runtime/compiler |
| G-WEB focused selection: new `learning-draft-persistence.test.ts`, existing bridge, authoring actions and authoring workspace | exit 0; 106 tests, including 22 new host cases | real Server Actions with mocked HTTP; no API server or browser claim |
| Full web `tsc --noEmit --pretty false` and strict changed-file ESLint | exit 0 | 4096 MiB heap ceiling; no ignored type/lint diagnostics |
| Courses `--no-build --no-restore --filter FullyQualifiedName~CodingDraft` | exit 0; 4/4 | existing unchanged compiled service tests; EF InMemory roundtrip/conflict, not PostgreSQL HTTP |
| CodeAdapter `--no-build --no-restore --filter FullyQualifiedName~AuthorOnlyDraft` | exit 0; 2/2 | existing unchanged compiled draft-discriminator rejection cases |
| Preserved `@game-guild/emception-ui test`; release-classifier/required-gate Node suites | exit 0; 27 + 54 tests | no upstream/UI/CI source changes or publication |
| G-DOC, task-delta/negative-constraint review and official `needs_source_release()` on all 14 changed/new paths | 47 documents, 165 valid local links, 25 atomic rows; classifier false; whitespace clean | no runtime/IDE producer required; no production/human acceptance inferred |
| Broader G-API / full solution build | still open; not retried | previously recorded Authentication failure and twice-stopped API compilation remain; no new backend source change |

New implementation paths: surface `authoring-persistence.ts`,
`authoring-persistence-types.ts`, their contract/behavior tests and public
exports/architecture tests; host `learning-draft-persistence.ts` and its test.
CS-ADR-026 and the consumer map describe the required coordinator integration.

Commands use installed Node/pnpm, CPU affinity `0-9`, one Vitest worker and
sequential groups. The web lint runs from `apps/web` against exactly its two
new files with `--no-inline-config --max-warnings=0`; package lint covers all
three owned source directories. The G-WEB selection adds the new host test to
the three existing gate files. No dependency/tool was installed. An ephemeral
`/tmp/coding-ux02b-resource-guard.mjs` guards only owned processes, reserving
4 GiB system MemAvailable and stopping above 6 GiB owned RSS; this is not a
committed CLI or developer-command change. No API compile, Next build, runtime,
Docker, migration, data reset or background service was started.

Final resource observations: combined sampled owned-process RSS peaked at
826 MiB for G-WEB tests, 1404 MiB for full web types, 518 MiB for preserved
Emception UI tests and 326/311 MiB for the focused compiled backend cases.
The monitor includes descendants with separate process groups. Earlier
contract-stage full web types sampled 1551 MiB; all monitored commands stayed
well below the existing guard. RSS sums can double-count shared pages; these
are observations, not a physical-memory/runtime performance benchmark.
Two CPU cores remained reserved, and no resource stop was needed in this slice.

Bootstrap corrections are not product failures/passes: Jest rejected the old
G-REGRESSION invocation combining the package's existing `--runInBand` with
`--maxWorkers=1`. The plan command now uses the declared sequential test script;
all 27 cases ran. No protected package/config was edited. The Markdown audit
resolved unified/remark-parse from the declared react-markdown dependency
context after a direct web lookup failed; no library was installed.

## Execution record: UX02-A - 2026-11-21

- Entry: `f5436065e9f67e29967e77bbc22a8e9185b9e6fe`, tree
  `916eced726bb8da768be2229f80308df4ad6ca9f`, clean
  `feature/coding-grading`; no merge in progress.
- `CODE-UX-01` closure audit: strict prototype typecheck/lint passed;
  30 prototype and 26 preflight tests passed without skips; coding 15,
  adapter 15, bridge 5 and acquisition-policy 36 tests passed; package
  typechecks and strict contract lint passed. Documentation audit resolved
  168 local links in 47 files and all 25 atomic rows in seven tables.
  User design/scalar acceptance from 2026-11-20 remains authoritative.
  Published asset refresh and real execution remain a UX03 obligation.
- Active slice: `UX02-A`, implementation and in-scope audit complete;
  formal broader G-API gate remains open.
  Allowed edits: coding draft
  contracts/schemas, pure transformations, synthetic fixtures and tests;
  existing Courses authoring persistence tests and CodeAdapter rejection
  tests; shared plan/state/ADRs and the part 4 dependency-status mirror.
  No production host, canonical definition,
  generated client, table, migration, platform or Emception changes in this slice.
- Contract: a distinct `coding-authoring-draft` JSON document may contain
  incomplete problem, signature, scalar input and expectation fields. It is
  never asserted to be a publishable definition or delivered to a learner.
  One signature belongs to the function draft; stdio expectations distinguish
  absent (`null`) from intentionally empty (`""`). IDs survive edits and
  explicit duplication. Family/signature/environment/toolchain transformations carry an
  impact report; stale confirmation fails and cancellation preserves current data.
- Data preservation: existing canonical/wire interpretation and active writer
  remain unchanged. There is no automatic conversion or migration of persisted
  definitions. Import of an incompatible mixed/signature definition must fail
  explicitly rather than reinterpret it. Real persisted inventory is still
  unknown and remains required before a future breaking interpretation/cutover.
- Gate: strict coding/adapter types, focused draft schema/operation tests,
  G-CONTRACT, existing bridge regression, actual EF-backed shared-draft
  roundtrip/conflict tests and CodeAdapter draft-rejection tests. Any external
  backend failure remains visible; no relaxation of compiler, linter or security.
- Contract stage passed before transformation implementation: strict coding
  typecheck, 17 schema tests and lint. Initial operation-port test was red
  before implementation. Auditor then added two behavioral regressions that
  failed for the intended reasons: duplicate parameter names with different
  types incorrectly retained a value, and object property order produced a
  false change impact. Both causes were corrected without changing the oracles.
- In-scope backend proof: four shared-fixture save/reopen/conflict tests and
  the full Courses suite (902), CodeAdapter (74), Assessments (453) and
  Authorization (2815) suites passed without skips. Authentication reproduced
  its previously recorded email-resend throttle failure (4572/4573 passed).
  No Authentication source or test was modified. API.UnitTests compilation
  was stopped by the resource guard before a test result; the full solution
  build was not started. Details follow; neither is reported as passing.
- Next: resolve the broader gate failures with their owners/resource-budget
  disposition before declaring UX02-A green. UX02-B/C and all production,
  runtime and human acceptance remain open.

### Builder / Auditor results for UX02-A

Both passes were performed sequentially by the same agent, not an independent
reviewer. No human or production acceptance is inferred.

| Stage / command | Observed outcome | Scope / limitation |
| --- | --- | --- |
| Contract before behavior: `pnpm --filter @game-guild/coding typecheck`; focused `authoring-draft-contracts.test.ts`; strict ESLint | exit 0; 17 schema cases | incomplete shape, IDs/budgets, explicit missing/empty values and author-only discriminator |
| Transformation test-first and adversarial audit | absent operations failed first; two added behavioral regressions failed with concrete wrong values before their corrections | no assertion relaxation, suppressions or test skips |
| Final G-CONTRACT: coding/adapter typechecks and tests; strict ESLint for both packages | exits 0; coding 49, adapter 15 tests | 34 new draft contract/transformation cases; canonical definition and adapter behavior unchanged |
| Downstream regression: coding-surface typecheck/tests; web canonical bridge Vitest | exits 0; surface 14, bridge 5 tests | current consumers preserved; no production UI replacement or real runtime |
| Shared fixture through `ProgramContentAuthoringServiceTests.CodingDraft_*` | four focused cases passed, then full Courses 902/902 | actual service/EF InMemory write/read and expected-revision conflict; not PostgreSQL HTTP/browser proof |
| `GameGuild.Learning.Assessments.CodeAdapter.UnitTests` | 74/74 passed | includes both author-only-discriminator rejection cases with an otherwise valid definition |
| `GameGuild.Learning.Assessments.UnitTests` | 453/453 passed | existing academic contracts/regressions |
| `GameGuild.Identity.Authorization.UnitTests` | 2815/2815 passed | no platform changes |
| `GameGuild.Identity.Authentication.UnitTests` | exit 1; 4572 passed, one failed, zero skips | known `EmailCodeServiceTests.GenerateEmailCodeAsync_ThrottlesResendsWithinSixtySeconds`, also recorded before this task |
| `GameGuild.API.UnitTests` compilation, first attempt and reduced-concurrency attempt | both resource-stopped; no test result and no pass | peak sampled owned RSS 6457 / 6230 MiB exceeded the 6144 MiB guard; the CLI exited 0 on SIGTERM but the supervisor reported failure |
| `dotnet build apps/api/GameGuild.sln` | not run | stopped after the API compilation exceeded the same budget twice; no analyzer/typing relaxation or larger heap |
| Documentation/import/path audit | 47 Markdown files, 165 valid local links, 25 atomic rows; whitespace clean; official classifier says `source_release_required: false` for all 17 changed/new paths | no Emception/IDE/CI, dependency manifest, API production source, host writer, database or migration change |

Executed backend commands used `--no-restore -m:1 -nr:false
-p:UseSharedCompilation=false --nologo --verbosity quiet` with explicit project
paths from G-API. The focused persistence run used `--filter
FullyQualifiedName~CodingDraft`; the full suites did not filter/skip the known
Authentication failure. VSTest needed loopback sockets outside the sandbox;
the initial sandbox denial is bootstrap evidence, not a failed product test.
The Node shell used installed Node 24.16.0. pnpm needed access to its existing
cache outside the sandbox; no tool/dependency/version was installed or changed.

Resources: initial MemAvailable 15,209 MiB on 31,806 MiB RAM, with 12 CPUs.
All checks were sequential. JS used one worker and a 4096 MiB heap ceiling.
Backend MSBuild used one worker and at most ten CPUs, reserving two; the
bounded API retry used only two CPUs. The non-API backend suites peaked at
1327 MiB sampled owned RSS. The two API compilation attempts exceeded the
6 GiB owned-process target, so the monitor stopped their process groups,
preserving at least 8274 / 8011 MiB sampled MemAvailable. No kernel OOM or
successful API test run is inferred from those stops. The full build was not
attempted after the second stop. A process check confirmed no dotnet,
VBCSCompiler or testhost was left running by these checks. Existing developer
services, Docker, data and ignored Emception assets were not reset/replaced.

Outstanding ownership: the Authentication maintainer owns the existing resend
test failure. API-wide compilation needs a separately justified resource-budget
disposition or a less memory-intensive build path, not a disguised success.
Neither failure was fixed by changing other developers' source or the gate.

Current status: functional baseline and canonical consolidation 3.5 completed
locally. `CODE-UX-01` closed on 2026-11-21 after its corrected audit.
`CODE-UX-02` remains open for official-runtime fidelity and the external
Authentication failure. Contract/wire/backend/client, the strict full-solution
build and selected API architecture checks pass after the develop merge.
UX03-A independent preparation now supplies a tested lazy runtime port and
verified/backed-up published local assets. Its real-browser boot/disposal
diagnostic passes; case execution, capability resolution and production UI
cutover are not complete. No upstream IDE build/publication is required.

Este e o handoff mutavel da parte 3. Atualize-o com fatos observados. Nao marque
um gate como concluido sem registrar a evidencia executada.

## Baseline de execucao

- Branch: `feature/coding-grading`.
- Commit-base da consolidacao: `810c2a0764`.
- Baseline reavaliada em `43144e23ec`: branch alinhada com
  `origin/feature/coding-grading`, 188 commits atras e 7 a frente de
  `origin/develop` antes da atualizacao documental da parte 4.
- HEAD at refoundation entry: `723eeeb84589cfb23b0def630ee46ead02890acc`.
- Root tree: `c1236b3e35c0da3eed4e79135eb6b7090b91863f`.
- Entry worktree preserved: Learning workspace and content-tree source/tests,
  coding-surface source/tests/package, untracked `coding-workbench.tsx`, and
  `pnpm-lock.yaml`. No pre-existing changes were reverted. No merge/commit,
  fetch or database reset was performed. Historical develop counts above
  are not current remote-state evidence.
- Ultimo merge relevante: nenhum merge em andamento.
- Observacao: a criacao destes planos nao caracteriza a implementacao.

## Pre-requisitos

| Entrega | Estado | Evidencia |
| --- | --- | --- |
| Parte 01, dominio e adapter TypeScript | concluida | plano 01 e suites registradas nele |
| Parte 02, boundary backend de code | concluida | plano 02, build integral e suites registradas nele |
| Parte 3.1 | concluida | buscas de consumidores, contratos e exports publicos registradas em 2026-11-18 |
| Parte 3.2 | concluida | package isolado, 14 testes e typecheck verdes |
| Parte 3.3 | concluida | dois perfis, quatro modos, privacy e contrato canonico cobertos |
| Parte 3.4 | em validacao final | consumidores e CI migrados; runner fixture emits canonical `ExerciseType`; local assets pass preflight; full coding-cycle E2E remains pending |
| Parte 3.5 | concluida localmente | `CANON-01` a `CANON-06` concluidos; validacao local verde, com fixture do runner e browser CI ainda pendentes no fechamento de `CANON-07` |
| Parte 3.6 | in progress | `CODE-UX-01` closed; UX02-C/WB-B contracts, wire, backend and current client checks pass; official execution fidelity and broader G-API disposition remain open |

## Etapa ativa

- Subplan: [3.6.2 domain and drafts](./06-refoundation/02-domain-drafts-and-data-boundaries.md).
- Current gate: `CODE-UX-02` remains open; independent UX03-A preparation is
  implemented and under closing audit.
  Explicit configuration roundtrip/backend validation are tested; official
  execution fidelity and the broader G-API disposition remain open. Current
  host/client and selected architecture evidence are complete and recorded.
  No runtime/production/human acceptance is inferred from this preparation.
- Design and initial scalar-only scope remain approved. ADRs 014-024 retain
  ownership/governance/artifact decisions; ADR025 records the new author-only
  draft; ADR026 records revision-bound host persistence and memory-only recovery;
  ADR027 publication metadata; ADR028 the user-approved grading-worker exception;
  ADR029 the approved exercise-memory deferral and independent build budget;
  ADR030 the frozen execution contract; ADR031 the historical identity oracle;
  ADR032 the worker's deliberately local transport guard/import boundary;
  ADR033 the owned lazy runtime port and boot-only evidence; ADR034 the authorized
  terminal-phase metadata and initial-source semantics. Actual local
  artifact preflight passes; native conformance remains open.
- Responsavel: Codex.

### Current compact checkpoint

- Baseline: `4a212cd7ff`, clean resumed entry after the verified develop merge.
  Allowed files, contract/RED evidence and commands are in the dated resume
  record at the top. No automatic commit or push is authorized.
- Active row/stage: authorized runtime phase/initial-file correction / audit;
  UX02-C/WB-B official execution fidelity remains open. The port is not yet
  connected to the production author/learner workbench or save coordinator.
- Contract: no V2, table, migration or platform edit. CS-ADR-034 permits only
  additive public phase metadata and its existing facade/engine/worker usage.
  Legacy snapshots remain intact; configured exercise RAM remains unavailable.
  Metadata preflight compares the requested frozen identity, not a guessed
  preset. The port contains no compiler, test engine or academic command.
- Terminal: core 273, browser 47 plus one existing opt-in skip, worker 110,
  surface 80, coding 96, adapter 16, retained UI 27 and affected web 135 pass;
  strict SDK/surface/host types pass. Unsuppressed upstream ESLint remains
  nonzero on seven identical HEAD/current warnings; no new diagnostic.
  Asset/preflight/policy checks pass. Prior merge checks include strict complete solution build, API 526,
  Courses 1227, CodeAdapter 179, Assessments 453, Authorization 2815, client
  1794 and web selection 325. Authentication remains 4752/4753, the external
  resend-throttle failure; it is not silently waived or fixed here.
- Resources: OS-friendly headroom/pressure policy supersedes fixed 10/14 GB
  ceilings. Final official-worker controls peak at 3698 MiB, minimum available
  13047 MiB; host tsc peaks at 1874 MiB. No new OOM/resource stop; one heavy
  task/browser, CPUs 0-3, no full stack.
- Runtime/human: both local asset trees pass exact metadata/bundle checks,
  backed up before refresh. The real browser proves lazy acquisition and worker
  disposal; 12 subsequent official-worker controls now prove the scoped
  compile/link correction and approved initial-file behavior, not function ABI,
  graphics, interactive input, five-cycle resources or human UX.
  Exact-source CI requirements remain intact.
- Decisions: both questions explicitly authorized and implemented (CS-ADR-034).
  Remaining function/graphics/import findings do not inherit upstream permission.
- Next exact action: investigate function ABI and graphics through public APIs
  before capability promotion/cutover; apply EMCEPTION-GATE for additional
  protected edits. Preserve the validated lazy port and assets. Do not redo OOM diagnosis, deploy the
  independent IDE, install another compiler/harness or claim a phase gate pass.

| Gate da refundacao | Estado | Evidencia necessaria |
| --- | --- | --- |
| `CODE-UX-01` | complete | corrected contract/document/design/preparation audit passed on 2026-11-21; no runtime/build claim |
| `CODE-UX-02` | in progress / gate open | contract/wire/backend/current-client/selected-architecture and final full-solution checks pass; runtime fidelity and external Authentication failure remain open |
| `CODE-UX-03` | preparation in progress / gate open | local assets, lazy runtime and scoped 12-case stdio/initial-file controls pass; broader resolver, function/graphics/terminal and five-cycle resource acceptance remain open |
| `CODE-UX-04` | nao iniciado | autoria completa dos dois tipos e validacao pelo professor |
| `CODE-UX-05` | nao iniciado | resolucao, envio, recuperacao e revisao por persona |
| `CODE-UX-06` | nao iniciado | integracao, matriz de aceite e revisao humana |

## Fatos confirmados

- `@game-guild/emception-ui` deve permanecer preservado.
- `coding-surface` sera um consumidor paralelo dos exports publicos do
  Emception.
- a primeira composicao visual com o componente monolitico `Ide` foi corrigida:
  o package agora possui o workbench e consome `createEmception()` headless;
- somente fluxos de grading explicitamente selecionados podem migrar.
- `function` e `standard-io` formam o corte inicial de tipos.
- nenhuma mudanca de tabela foi decidida para a 3.6; necessidade demonstrada
  exige `SCHEMA-GATE`, migration e validacao, sem apagar historico.
- `CodingAssignmentContent.ExerciseType` permanece no JSON ja persistido; nao
  cria coluna, tabela ou migration.
- o diff atual de `@game-guild/emception-ui` e `tools/emception` permanece vazio;
- `@game-guild/coding` possui um unico contrato, parser por payload e fixture
  canonica, com `exerciseType` obrigatorio;
- backend e TypeScript registram apenas `code-assessment-type` e
  `code-wasm-review` na versao `1`, com payload schema `code-files`;
- qualquer adapter, handler, payload schema ou toolchain diferente da identidade
  corrente falha fechado;
- nomes `V1` importados de `@game-guild/grading` pertencem ao protocolo
  generico e permanecem fora da consolidacao de code.
- a superficie de autoria precisa ser distinta da superficie de execucao;
- configuracao passa a views por tarefa, com largura integral ou composicao
  lateral quando util; output e console nao recebem formularios;
- o contrato canonico completo nao deve ser usado como estado intermediario de
  formulario; recuperacao de draft e validacao para publicacao sao operacoes
  distintas no modelo alvo;
- canvas e terminal sao capabilities e nao exigem automaticamente outro tipo;
- contratos e componentes nossos podem evoluir para o modelo aceito, em vez de
  preservar a estrutura inicial apenas porque ja foi implementada.

## Decisoes abertas

`CS-ADR-017` adopts the Meta-Harness protocol for all of 3.6; `CS-ADR-018`
records the additional design iteration. The user subsequently explicitly
approved the prototype design and initial scalar-only function scope on
2026-11-20. This does not approve a production cutover or CI deployment.

`CS-ADR-014` records the actual field ownership/persistence trace and the
single Learning draft/publication model. `PRODUCT-MODEL.md` contains the
teacher/learner journeys, component dispositions, runtime matrix and budgets.
Implementation of these domain choices belongs to `CODE-UX-02`; no database
schema or platform module was changed.

`EMC-GAP-001` is confirmed through actual installed public API calls:
scalar harness generation succeeds; Array inputs, returns and nested values
are rejected. The official validator is also scalar-only. `CS-ADR-015`
now records the explicit user acceptance of initial scalar scope with an
upstream follow-up. Compound support remains unimplemented, not implicitly
supported or permanently excluded.
The installed ESM public export was re-probed at HEAD `40a8470b46` with the
same boundary result. CS-ADR-023 retains the discovered manual producer
deployment side effect; CS-ADR-024 withdraws the unnecessary build-only CI
proposal and records the compatible published consumer path.

## Bloqueios

Resolved fixture defect: the actual cycle imports `buildCodingContent()` from
`apps/web/scripts/coding-cycle-fixture.mjs`, which emits `ExerciseType:
"function"`. Its focused canonical bridge test passes, including rejection
of a missing type and private-test redaction. Historical mixed execution
coverage is retained; this does not claim the new family-specific browser
journeys are implemented.

A entrada da parte 4 continua bloqueada por `CODE-UX-01` a `CODE-UX-06`.
O browser E2E deve provar o modelo refundado, e nao congelar como aceita a
composicao antiga. Preflight verde nao substitui aceite de produto ou CI.

The real local preflight still rejects the schema-1 assets. Compatible 4.5.2
manifests are available from published packages; the earlier zero-result
current-HEAD GitHub queries do not establish a consumer artifact shortage.
Actual synchronization/local verification is pending before CODE-UX-03
execution, not a blocker requiring an Emception build before CODE-UX-02.
Preserve compiler identity, applicable CI provenance and old generated assets.
See `CS-ADR-024` and `QUALITY-GATES.md` for the backed-up refresh path.

Resource entry: 31,806 MiB RAM, 6,486 MiB available, 9,391 MiB swap used,
12 logical CPUs. No full stack/build was started. The historical cycle
requests a 12 GiB build heap; it is not suitable for an unmeasured local run
on that baseline. The recorded budget requires adequate memory first.

A suite `GameGuild.Identity.Authentication.UnitTests` possui uma falha externa
reproduzida tambem de forma isolada em
`EmailCodeServiceTests.GenerateEmailCodeAsync_ThrottlesResendsWithinSixtySeconds`
(`4572/4573` testes verdes). Nao ha diff no modulo de Authentication e a falha
nao pertence ao contrato de coding; ela deve ser tratada pelo responsavel desse
modulo sem ampliar o escopo da parte 3.

## Evidencias de validacao da etapa ativa

Historical implementation checks are retained below. Current `CODE-UX-01`
evidence is listed separately; it does not certify runtime or product gates.

| Data | Comando ou inspecao | Resultado | Escopo |
| --- | --- | --- | --- |
| 2026-11-18 | `rg` de imports Emception e leitura dos cinco consumidores | cinco fluxos academicos confirmados; package e aliases preservados | 3.1 |
| 2026-11-18 | leitura dos exports publicos do Emception | IDE, controller, presets, testing e overlay publicos cobrem o corte | 3.1 |
| 2026-11-18 | `git status --short --branch` e `git rev-parse HEAD` | worktree limpo no commit-base registrado | 3.1 |
| 2026-11-18 | testes e typecheck de `coding`, `grading-adapter-code` e `coding-surface` | 15 + 15 + 14 testes; tres typechecks verdes | 3.2/3.3 |
| 2026-11-18 | Vitest direto nos sete consumidores web | 7 arquivos e 77 testes verdes com um worker | 3.4 |
| 2026-11-18 | `@game-guild/emception-ui test` | 7 suites e 27 testes verdes; package preservado | 3.4 |
| 2026-11-18 | TypeScript integral de `apps/web` | verde | 3.4 |
| 2026-11-18 | testes focados de `GameGuild.Learning.Courses` | 898 testes verdes | 3.4 |
| 2026-11-18 | `dotnet build apps/api/GameGuild.sln --no-restore --nologo -m:2` | sucesso, zero warnings e zero erros | 3.4 |
| 2026-11-18 | build de runtime Emception grading | 49 testes e bundle Vite verdes | 3.4 |
| 2026-11-18 | build de producao web | 337 paginas geradas; passou no retry previsto pelo guard de seguranca do Next | 3.4 |
| 2026-11-18 | testes de classificacao, artifacts, required gate e toolchain binding do CI | 96 testes verdes | 3.4 |
| 2026-11-18 | preflight browser coding cycle | 26 testes verdes | 3.4 |
| 2026-11-18 | browser coding cycle integral local | interrompido fail-closed: CDN local schema 1 nao satisfaz manifest V3 schema 2 | 3.4 |
| 2026-11-18 | publish da API com `-m:2`, captura OpenAPI e gerador oficial de `@game-guild/client` | `exerciseType` presente no contrato; diff gerado restrito a tipos/schema e metadata | 3.4 |
| 2026-11-18 | `@game-guild/client typecheck` e `@game-guild/client build` | verdes | 3.4 |
| 2026-11-19 | inventario `rg` de contratos, parsers, fixtures, adapters, toolchains e payload schemas | `CANON-01` concluido; escopo restrito a coding, adapter, surface, backend CodeAdapter, web e testes | 3.5 |
| 2026-11-19 | suites e typechecks de `coding`, `grading-adapter-code`, `coding-surface` e `grading` | 15 + 15 + 14 + 16 testes verdes; quatro typechecks verdes | 3.5 |
| 2026-11-19 | testes focados dos consumidores web | 11 arquivos e 195 testes verdes com um worker | 3.5 |
| 2026-11-19 | TypeScript integral de `apps/web` com heap de 8 GiB | verde apos regeneracao do client | 3.5 |
| 2026-11-19 | publish da API, captura OpenAPI e geracao oficial de `@game-guild/client` | `exerciseType` requerido; client typecheck e build verdes | 3.5 |
| 2026-11-19 | `CodeAdapter.UnitTests`, `Assessments.UnitTests` e `Courses.UnitTests` | 72 + 453 + 898 testes verdes | 3.5 |
| 2026-11-19 | `AssessmentGradingPostgreSqlHttpTests` com certificado local de Data Protection | 14 testes de integracao PostgreSQL verdes | 3.5 |
| 2026-11-19 | `@game-guild/emception-ui test` | 7 suites e 27 testes verdes; package preservado | 3.5 |
| 2026-11-19 | preflight do coding cycle fora do sandbox | 45 testes verdes, incluindo toolchain, browser observer e processos | 3.5 |
| 2026-11-19 | build de producao web | compilacao, TypeScript e 337 paginas verdes com `cpus: 1` | 3.5 |
| 2026-11-19 | `dotnet build apps/api/GameGuild.sln --no-restore --nologo -m:2 -p:TreatWarningsAsErrors=true` | sucesso em 5m40s, zero warnings e zero erros | 3.5 |
| 2026-11-19 | `CodingAssignmentJsonBodyMigrationTests` | 8 testes verdes; snapshot test-only preserva a saida historica sem enfraquecer `ExerciseType` no contrato atual | 3.5 |
| 2026-11-19 | `GameGuild.API.UnitTests` integral | 1882 testes verdes | 3.5 |
| 2026-11-19 | `GameGuild.Identity.Authorization.UnitTests` integral | 2815 testes verdes | 3.5 |
| 2026-11-19 | `GameGuild.Identity.Authentication.UnitTests` integral e caso isolado | 4572/4573 verdes; falha externa de throttle de email reproduzida isoladamente, sem diff no modulo | 3.5 |
| 2026-11-19 | `@game-guild/coding-surface typecheck` e `test` apos substituir o `Ide` monolitico | typecheck verde; 2 arquivos e 14 testes verdes | correcao visual 3.2/3.3 |
| 2026-11-19 | inspecao humana da autoria no Learning em viewport desktop | workbench amplo confirmado, mas configuracao, output e formularios de testes ainda misturados; parte 3.6 requerida | baseline `CODE-UX-01` |
| 2026-11-19 | revisao documental com Node em modo somente leitura e `git diff --check -- docs/plans/coding-assessment-and-code-studio` | 42 documentos e 109 links locais sem destino ausente; seis subplanos, 22 IDs de aceite e dependencias consistentes; sem erros de whitespace | planejamento 3.6, nao execucao dos gates |

The earlier planning rewrite did not run application builds. Its note follows:

A reescrita documental nao executou builds, testes de aplicacao ou novos
benchmarks de runtime. O comando `node` nao estava no PATH desta sessao; a
checagem usou o executavel instalado em `.nvm/versions/node/v24.16.0/bin/node`,
sem iniciar servicos nem alterar os arquivos de aplicacao ja presentes no worktree.

### `CODE-UX-01` execution evidence - 2026-11-19

| Check | Observed result | Limit |
| --- | --- | --- |
| installed public `emception/testing` calls | integer harness generated; arrays/matrices/aggregate returns rejected | feasibility only, no compiler boot |
| package manifests and installed public exports | core/browser/IDE 4.5.2, headless workspace/testing/canvas exports present | a public export does not establish a working family/environment combination |
| real cycle fixture through `coding-surface-bridge.test.ts` | 5 tests passed, including `CS-REF-21` canonical fixture/redaction/missing-type regression | no API/database writes |
| toolchain/editor/web-runtime preflight suites | 26 tests passed, sequentially | subprocess tests use dummy Node executables, not a Next build |
| preflight ordering regression after edit | affected 14-test toolchain suite passed again; invalid artifacts are rejected before grading-runtime build | no full runtime build |
| actual release manifest preflight | rejected: verified artifact matching frozen identity required | gate remains blocked |
| exact-name GitHub Actions artifact query | `total_count: 0` | read-only; no producer launched, no files downloaded |
| prototype Playwright inspection | 69 checks; six captures, three viewports; keyboard/task navigation and no horizontal overflow | layout only, no Emception or academic behavior |
| prototype browser resource observation | 2.27 seconds; maximum sampled known Chromium RSS 376 MiB; browser closed | not a WASM memory/startup benchmark |
| focused lint, syntax and document checks | fixture/bridge ESLint passed; script syntax passed; 122 local links across 43 docs resolve; diff whitespace clean | no application build |

The commands and capture paths are recorded in `PRODUCT-MODEL.md`. Node
24.16.0 was used explicitly because the tool shell lacks Node on PATH.
Sandbox restrictions required rerunning subprocess/Chromium checks outside
the sandbox; those bounded checks passed. No runtime was left running.

Current work files: `coding-cycle-fixture.mjs`, its importing cycle,
`coding-surface-bridge.test.ts`, the layout HTML specimen, `PRODUCT-MODEL.md`
and shared plan/state/decision/consumer/gap/duplication records. The original
application/source/lockfile changes are preserved and are not this execution's
production implementation. No backend, generated client, migration or Emception
source file was edited.

### Critical review and planning follow-up - 2026-11-19

The actual specimen was inspected in Chromium, alongside the first-party
references recorded in `COMPETITIVE-BASELINE.md`. UX-F01..06 identify missing
typed authoring, learner diagnosis, faithful reference/preview workflows,
host-constrained layouts, capability compatibility and draft recovery.
In the simulated 1280x720 host, the central region was 704 px wide and expected
output began at y=796; the 390x844 learner specimen placed result tabs at
y=1096. Changing the problem/starter to a maximum function did not change its
preview. These are prototype findings, not measurements of live Learning.
Review captures: `/tmp/coding-surface-review-20261119/` (ephemeral local evidence).

The follow-up changes documentation only: 01a, governance, terminal gates,
atomic rows in all six subplans, acceptance mapping and shared handoff.
No prototype, application, dependency, runtime, migration or platform code was
changed during this planning task. Prior application diffs remain untouched.
Passing layout checks have not been promoted to UX or runtime acceptance.

| Planning check | Result | Scope / limitation |
| --- | --- | --- |
| Node 24.16.0 read-only inline audit using installed remark parser/GFM | exit 0; 46 documents, 165 local links, 7 atomic subplans/24 rows; six findings mapped and all 22 CS-REF IDs preserved | local targets and required table structure, not runtime or UX acceptance |
| Node 24.16.0 read-only gate-target/manifest audit | exit 0; 14 existing command paths and six package manifests checked | planned prototype files are explicitly future deliverables, not executed tests |
| `git diff --check -- docs/plans/coding-assessment-and-code-studio` | exit 0 | documentation whitespace |
| Auditor self-review against Meta-Harness and entry scope | no new boundary violation identified; tiered context and next action reconciled; upstream/dev scripts have no diff | same-agent review, not independent human design acceptance |

### Authoring terminology correction - 2026-11-19

Baseline: clean worktree at `efcc1c69fe`. User explicitly requested the label
**Validate exercise** to distinguish authoring preparation from learner grading.
Only prototype copy and plan/state/ADR wording changed; internal IDs, behavior,
production code and grading contracts are unchanged.

Playwright/Node inline check: exact tab-name assertion failed before the edit
(exit 1, zero matches), then passed with keyboard navigation, panel/heading,
status and overflow checks at 1280x720 and 390x844 (exit 0). Mobile capture
was visually inspected. Captures: `/tmp/coding-surface-label-20261119/`.
The default Playwright browser was absent and sandbox launch was denied;
these bootstrap failures were not the behavioral red evidence. The checks
used the already-installed Chrome outside the sandbox, one browser, closed
afterward. No application stack, build, installation or real runtime was run.

### 3.6.1a interactive prototype execution - 2026-11-20

Baseline: `8c6c31b459a994e7f7f6fd7d0166d8446632a377`, clean worktree after
the user committed prior naming changes. This execution changed only the HTML,
its new `06-refoundation/prototype/` directory and shared documentation/ADRs.
Production packages, Emception/UI, dependency manifests, auth/platform, API,
migrations and developer commands have no task delta. No consumer cutover.

All rows followed specification/contracts, strict compilation, an independent
behavioral red, minimal implementation, then Builder/Auditor checks:

| Slice | Behavioral red / audited defect | Green design evidence |
| --- | --- | --- |
| UXP-01 | absent title/blank draft controls | shell, keyboard tasks, malformed states and bounded harness |
| UXP-02 | absent signature/family fields; duplicate environment field/panel ID | function and I/O from blank, type-specific values, stable case CRUD, explicit empty output and compatible environments |
| UXP-03 | absent reference/preview controls | correct/wrong records, stale candidate identity, edited/redacted preview, independent files and escaping |
| UXP-04 | absent learner entry | wrong/expected/actual, absent oracle, compile/error/cancel/stale states, frozen acknowledgement and preserved host feedback |
| UXP-05 | absent save/panel controls; clipped long names/lost case scroll/mobile label collision in capture review | retained failures/conflicts, scoped cloned recovery, lossless cancel, panels, focused views and keyboard reachability |
| UXP-06 | incomplete selection accepted; unknown fixture/unsafe IDs; no-op typed commands; unavailable capability; modal return focus; pending signature and scratch changes incorrectly affecting submission | all 13 frozen browser oracles and 11 Node tests pass; cases are required by exact ID, no skip/zero-case success; same-agent adversarial audit completed |

Terminal checks use installed Node 24.16.0, TypeScript 6.0.3, ESLint 10.13.0,
Playwright 1.64.1 and existing Chrome. The shell lacks Node on PATH, so commands
used `/home/miguel/.nvm/versions/node/v24.16.0/bin/node` directly with the root
`node_modules/typescript/bin/tsc` and `node_modules/eslint/bin/eslint.js`.
No dependency was installed. Node subprocess/Chrome checks ran outside the
restricted sandbox; its earlier file-only summary was not accepted as proof.

```bash
node node_modules/typescript/bin/tsc --project docs/plans/coding-assessment-and-code-studio/03-coding-surface/06-refoundation/prototype/tsconfig.json --noEmit
node node_modules/eslint/bin/eslint.js --no-inline-config --max-warnings=0 docs/plans/coding-assessment-and-code-studio/03-coding-surface/06-refoundation/prototype
taskset -c 0-9 node --test --test-concurrency=1 docs/plans/coding-assessment-and-code-studio/03-coding-surface/06-refoundation/prototype/contracts.test.mjs docs/plans/coding-assessment-and-code-studio/03-coding-surface/06-refoundation/prototype/workflows.test.mjs
```

Results: types/lint exit 0, final cumulative run 24/24 tests, zero skipped,
about 12 seconds including all refreshed captures. Source formatting uses the
installed Prettier. G-DOC exit 0: 47 documents, 168 local links, all 24 atomic
rows populated and all 22 CS-REF IDs preserved; new sources are ASCII and
`git diff --check` is clean. All task paths are confined to this docs subtree.
Final capture audit also reproduced a selected case leaving the visible list
after a mobile/desktop transition. An explicit failing viewport assertion was
added; selection scrolling was fixed and the full 24-test gate passed again.
The exact task is also reviewable through the prototype's frozen checklist.
Application/API/Emception build and security suites are inapplicable to this
documentation-only design fixture; they were not rerun or claimed passed.

Captures are ignored artifacts in
`apps/web/test-results/coding-surface-refoundation/`: six `uxp05-teacher-*` /
`uxp05-learner-*` images at 1600x1000, 1280x720 and 390x844, plus
`uxp06-teacher-io.png` and three `uxp06-canvas-*` images. Teacher/learner and
canvas captures were visually inspected. Canvas pixels, movement, stop/reopen
and distinct echo input are synthetic design checks, not Emception conformance.

Observed resources: one browser/page, seven reported Chromium processes with
summed RSS 858 MiB, Node RSS 132 MiB; the RSS sum double-counts shared memory
and is a single sample, not a peak/physical-memory benchmark. CPU affinity
`0-9` reserves two of 12 cores. Entry MemAvailable 15,718 MiB; no heavy stack
or compiler started. Browser/context disposal passed; no services left by the
prototype. Production runtime budgets remain unproven.

Actual frozen-toolchain preflight was rerun using the command in G-PREFLIGHT:
exit 1, `Code grading requires verified artifacts matching its frozen toolchain.`
No permissive manifest, upstream edit or producer launch was used. The earlier
exact-name GitHub query remains historical evidence, not a new remote query.

Human: pending. UXP-06 automation and same-agent audit do not approve usability.
No implicit acceptance of scalar-only scope or runtime support. Saved/recovery
records are in-memory for the open tab; actual refresh restarts the design
study. Independent runtime and durable persistence remain later requirements.

### UXP-07 editor-fidelity follow-up - 2026-11-20

Specification/contracts preceded behavioral changes. The strict contract
compiled before interaction implementation. An explicit new command-schema
test failed before validation was added; all three new browser oracles failed
on absent source tabs/explorer, not on harness/bootstrap. The earlier dirty
prototype work was preserved. Allowed files stayed within the prototype,
HTML entry and its current plan/model/gates/ADR/ledger.

Builder: a shared editor composition now covers author, learner and redacted
preview. Open tabs, explorer, colorized/numbered native text, per-file caret/
scroll, code modification markers and read-only support represent the intended
Monaco-backed experience without loading Monaco or a runtime. Author creation
and rename reject traversal/path collisions; deletion requires confirmation;
tab closure never deletes buffers. Signature configuration collapses outside
editing; learner study controls collapse on mobile entry to preserve code space.
Reference/incorrect preparation uses the same visual editor, separately from
the supplied learner files. No new learner file-management policy was assumed.

Auditor (same-agent): caught an explorer drawer intercepting tabs at constrained
width, missing keyboard focus after closing the last tab and support-file edits
reusing an old recorded verdict. Those causes were fixed; a Node test reproduced
the simulation defect before the fix. Current file sets reach the simulation
and unrecorded support/source combinations cannot fabricate results. Added
empty-tab, save-marker, read-only, per-file position, Tab/Escape and forced-color
checks. No types, lint rules or required assertions were suppressed.

Terminal: the same G-PROT commands above pass after the final changes, exit 0:
strict TypeScript, ESLint without warnings, and 30/30 tests (14 Node + 16 browser),
zero skips, 14.6 seconds. One Chrome, sequential pages, CPU affinity 0-9 leaves
two cores free. Network/compiler workers remain absent; context/browser cleanup
passes. No stack, dependency installation, heavy build or service was started.

Six additional captures `uxp07-author-editor-*` / `uxp07-learner-editor-*`
are in the same ignored output directory. Inspected author 1600/1280/390 and
learner 1280/390 captures; the browser also asserts mobile code height >=120 px,
command reachability and no page overflow. Native rendering is a design
specimen, not proof of editor language services or public runtime integration.
The earlier measured RSS sample is historical, not a new resource benchmark.

G-DOC passed: 47 Markdown documents, 168 valid relative links, all 25 atomic
rows populated, ASCII prototype sources and clean `git diff --check`. The
read-only AST check identifies specification tables by both Slice and
Specification headers; evidence/checklist tables are not misclassified as
six-column atomic specifications.
Current instructions and CS-ADR-022 record the updated seven-slice selector.
Human design acceptance, compound-value disposition and verified artifact
obligations remain pending; no production gate was entered or waived.

### UX01-C closure audit - 2026-11-20

Historical audit: its mandatory exact-source/build-only CI interpretation and
next-action proposal below were superseded by CS-ADR-024. Test observations
remain evidence of their stated scope, not runtime or production acceptance.

Baseline is the committed prototype `40a8470b46`, with clean entry worktree.
Scope was read-only technical validation plus the current documentation;
the artifact/compound decisions were not bypassed by starting production work.

| Check | Current result | Meaning |
| --- | --- | --- |
| strict prototype typecheck/lint and full sequential design suite | exit 0; 30/30 tests, zero skips, 14.3 seconds | committed design/contract regression only |
| coding and grading-adapter-code typechecks, focused ESLint | exit 0, no warnings | no schema/type/lint weakening |
| coding package suite | 15/15 | current owned contracts |
| grading-adapter-code package suite | 15/15 | pure adapter parity |
| real canonical bridge focused suite | 5/5 | current fixture, required family and private-data redaction |
| preflight/editor/runtime-launch unit suites | 26/26, zero skips | no Next, Docker, API or WASM boot; mocked child processes |
| official acquisition unit suite | 36/36 | mocked GitHub, digests/provenance/archive/producer-step checks, no download; duplicate-ZIP warnings are intentional negative fixtures |
| installed public ESM harness probe, cwd apps/web | 4 scalar harnesses pass; 6 compound probes reject | no compiler boot or private imports; not full execution conformance |
| current exact-source producer/artifact API queries | 0 runs, 0 artifacts | no available producer result for the current committed source |
| actual frozen manifest check | exit 1: verified artifact matching frozen toolchain required | G-PREFLIGHT not passed |

Commands used the installed Node 24.16.0 and package-local Vitest 5.0.5,
TypeScript 6.0.3, ESLint 10.13.0 and Chrome. Package tests ran with
`node node_modules/vitest/vitest.mjs run --maxWorkers=1` from their workspace;
the bridge selected `src/lib/coding-assignment/coding-surface-bridge.test.ts`
from `apps/web`. Package types used root TypeScript with their explicit
`--project .../tsconfig.json --noEmit --pretty false`; no tool was installed.
The public probe used ESM `import ... from 'emception/testing'`, not a CJS
require resolver or an upstream private file. Preflight and prototype commands
are in QUALITY-GATES; acquisition used the existing Python unittest suite.

Resource entry: MemAvailable 14,992 MiB, swap used 8,467 MiB. All checks stayed
lightweight, sequential and CPU-affined to 0-9 (two cores reserved), one browser
with disposed pages/contexts. No full application/API/compiler build, producer,
release write, database, dependency installation or background service.
Python bytecode created by its tests was removed; only docs remain changed.

Read-only cloud review: latest successful workflow run 44523205221 skipped
the producer and uploaded no artifacts; overall green is not release evidence.
Current manual `emception.yml` would also deploy the IDE to GitHub Pages even
with `publish_packages: false`. This contradicts the earlier safe-dispatch
assumption. CS-ADR-023 records that safety finding; its build-only proposal
was subsequently withdrawn by CS-ADR-024. No remote workflow/issue/publication
change was performed.

Human questions presented: accept the design after its walkthrough; approve
temporary scalar-only function scope or require compound support first; hand
build-only CI changes to the Emception owner or authorize that CI-only scope
here. These historical questions are not current instructions: design/scalar
scope was explicitly accepted and the unnecessary CI proposal withdrawn.
No automatic human acceptance or gate completion was inferred.

Final documentation audit: 47 documents, 168 valid local links and 25 complete
atomic rows; `git diff --check` passes. Explicit diff against runtime/IDE, CI,
apps/packages, scripts and root AGENTS is empty. Only the six current planning/
state documents changed; no unrelated source or generated bytecode remains.

## Arquivos alterados pela implementacao

- contrato canonico unico de coding, sem aliases de compatibilidade;
- identidade unica e concordante do adapter backend e TypeScript;
- novo `packages/features/coding-surface`;
- workbench visual proprio em `coding-workbench.tsx`, com runtime headless e
  sem renderizar a IDE generica;
- campo JSON `ExerciseType` e validacao no modelo de Learning Courses;
- contrato OpenAPI e cliente TypeScript gerado para `ExerciseType`;
- bridge e cinco consumidores de grading em `apps/web`;
- lane `coding`, classificacao e required gate no CI;
- testes, fixtures e documentos de checkpoint associados.
- ajuste exclusivamente test-only para ler a saida historica da migration; a
  migration, snapshots de banco e schema permanecem inalterados.

## Proxima acao exata

Continue the runtime disposition in
[`3.6.3`](./06-refoundation/03-workbench-runtime-and-capabilities.md), retaining
the open broader gates in [`3.6.2`](./06-refoundation/02-domain-drafts-and-data-boundaries.md):

1. Retain the explicit user design approval recorded for
   [3.6.1a](./06-refoundation/01a-prototype-workflows-and-critical-review.md).
   Do not repeat the prototype work or mislabel that approval as production
   runtime/usability acceptance. Initial scalar-only scope is also explicitly
   accepted in CS-ADR-015; compound support remains tracked in EMC-GAP-001.
2. Retain the tested UX02-A/B ports and UX02-C/WB-B configuration and immutable
   revision evidence. The local read-only inventory is not a remote-data claim.
   RAM deferral is implemented; the historical worker assertions are reconciled.
   The pre-merge strict host/selected architecture/client evidence is complete;
   current merge verification is tracked at the top of this ledger. The user
   replaced fixed 10/14 GB build ceilings with OS-headroom/pressure monitoring
   on 2026-11-22; apply PRODUCT-MODEL.md rather than old execution budgets.
   Do not repeat obsolete OOM diagnosis, disable
   analyzers or hand-edit a generated client. The final full-solution build now
   passes; retain earlier time stops as history and the external Authentication
   failure as a separate incomplete broader gate.
   CS-ADR-034 resolves both user questions; the phase correction and initial-file
   behavior pass 12 real-worker controls. Function ABI, graphics, permitted
   undefined imports and broader runtime/CI/lint acceptance remain open. Do not turn partial completion into gate
   approval, install a second autosave or deploy the standalone IDE.
3. Retain UX03-A's verified local asset preparation and lazy acquisition port.
   Old canonical/served assets are backed up; both refreshed 4.5.2 manifests
   and all bundle hashes pass. In another environment, repeat the backed-up
   G-PREFLIGHT preparation rather than assuming dev/sync replaced schema 1.
   Boot/disposal evidence alone does not establish program/case conformance;
   the subsequent scoped stdio controls do not prove function/graphics support.
   Inspect actual changed-path classification for conditional CI provenance.
4. Recheck memory against the recorded budget before any full stack run.
   Preserve the existing developer environment; do not reset data or stop
   unrelated processes to make room.
   Use a local toolchain build only if compatible assets cannot be obtained
   or a separately approved runtime change genuinely requires one. No such
   need is established for the already published 4.5.2 assets.

Nao iniciar o programa abrangente `CODE-E2E-00` antes de `CODE-UX-06` nem
declarar qualidade de concorrencia apenas com a reescrita dos documentos.

### Subsequent product response - 2026-11-20

The user explicitly approved (1) the current prototype design and (2) the
initial simple-type function scope. These decisions are now recorded in
CS-ADR-015/022, 01a, the product model and CS-REF-18 disposition. No task-by-task
human test log, production acceptance or compound-runtime support was invented.
For (3), the user requested an explanation of the build; this is not approval
to modify CI, dispatch a workflow, deploy the IDE or publish packages. Only
documentation was updated; no build or new test run was necessary for these
recorded decisions. Its then-current artifact prerequisite was later corrected
by CS-ADR-024; it is not an instruction to wait for a compiler build.

### Consumer artifact planning correction - 2026-11-20

The user explicitly requested correction of the mandatory Emception build /
publication dependency. CS-ADR-024 records the replacement policy. Changes
are confined to the plans and shared handoffs; existing design/scalar-scope
approval, strict runtime checks, historical data and upstream ownership stay.

Read-only evidence gathered immediately before this update:

- npm metadata returned HTTP 200/version 4.5.2 for both public packages.
- Toolchain/Core CDN manifests returned HTTP 200/schema 2/version 4.5.2 and
  passed the current frozen version/ABI/lock/receipt/fingerprint check.
- Actual local canonical/web manifests are schema 1 and fail that check;
  other conventional local staged manifest locations were absent.
- Six classifier probes distinguish feature/docs consumers from runtime and
  lockfile changes; the 36 existing acquisition tests passed. No CI rule was
  changed, and required exact-source provenance is not bypassed.

This is manifest/policy evidence, not a full download, byte-level asset audit,
local refresh, browser execution, CODE-UX-01 closure or production acceptance.
The next executor follows the current action list above, not superseded
build-only instructions in historical records. No runtime/IDE, CI, app source,
database, dependency or developer-service change is part of this update.

Documentation Builder/Auditor pass (same agent, not independent product review):

| Check | Result | Scope |
| --- | --- | --- |
| installed Node read-only link/atomic-table/dependency audit | exit 0; 47 documents, 168 local links, 7 specification tables and 25 complete atomic rows | validates baseline/UX03 ownership and required safeguards, not runtime behavior |
| `python3 -B -m unittest discover -s scripts/ci/tests -p acquire_emception_release_test.py` | exit 0; 36 tests | existing conditional acquisition contract; duplicate-ZIP warnings are intentional negative fixtures |
| six direct `needs_source_release()` probes | exit 0; feature/domain/adapter/docs false, runtime and lockfile true | no classifier edit or new source-build requirement |
| `git diff --check -- docs/plans/coding-assessment-and-code-studio` and changed-path review | exit 0; only planning Markdown changed | preserves the pre-existing dirty plan changes; no app/runtime/IDE/CI edits |

The read-only audit uses filesystem APIs after sandbox child-process denial;
atomic-shape checks target specification tables, not historical result/checklist
tables. No production type/lint rule was relaxed and no unexecuted runtime,
full build or product gate was marked passed. No heavy test was needed for
this documentation-only correction.

## Checklist de checkpoint

Antes de interromper ou trocar de executor:

- [x] baseline de avaliacao registrada;
- [x] etapa e gate refletem o estado real;
- [x] arquivos alterados listados;
- [x] comandos e resultados registrados;
- [x] decisoes transversais registradas;
- [x] consumer map atualizado;
- [x] gaps e duplicacoes atualizados quando aplicavel;
- [x] bloqueios possuem evidencia;
- [x] proxima acao e executavel sem depender da conversa.
