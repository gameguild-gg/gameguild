# Natural navigation and same-tenant access evidence

Recorded: 2026-12-06. Row: 03-B3 with E2E-04.
Source: `feature/coding-grading`, `a815c80e70e3667053cc064b86e65093f74f9709`
plus the captured worktree. Complete official and final practice replays pass;
static/documentary closure is recorded below. This is a bounded 03-B3
qualification, not completed 03-B3 or 03/04 acceptance. No canonical promotion.

Qualified product bytes are committed in `90ba7a8884`; harness/contracts in
`e3d5210dde`. These package the captured changes without rewriting the source
commit, worktree hashes or original identity of any report/candidate.

## Contract and boundaries

- Preserve all 21 official cases/eight flows, eight practice cases and B2's
  frozen-response/diagnostic observations. Current source oracles additionally
  require four real navigation observations per host, not invented case IDs.
- Learners use My courses -> course -> Activities -> exercise -> All activities
  -> reopen, in English and Portuguese. Reviewers use the workspace course ->
  Assessments -> submissions -> Grade -> Back to submissions -> reopen.
- Keyboard activation and exact destination/context checks are independent of
  screenshots. Actual viewport hit tests and mobile-menu Escape/focus restore
  checks supplement the original wide/narrow overflow controls.
- Keep existing course-route semantics. The public slug and author-qualified
  workspace route are distinct valid identifiers. Reuse the actual
  `getCourseLookupSlug`/`buildDashboardCoursePath` helper. Reject a different
  course, origin, locale, path separator, resource or query.
- The installed next-intl `createSharedNavigationFns` deliberately uses
  `forcePrefix: locale != null`; CourseNav passes its locale explicitly. The
  existing proxy preserves the English-prefixed internal RSC tree. Reviewer
  links may therefore reach either exact English URL, not arbitrary URLs.
  Portuguese remains explicitly prefixed; learner destination checks remain
  strict. This is not an SEO policy change or a new compatibility branch.
- Actual supported theme menu actions and reload qualify enabled score and
  feedback controls. Root-class presentation overrides cannot qualify stored
  application theme behavior.
- For both families, the lab outsider and another active learner must receive
  HTTP 403 for private definition, foreign runtime/start/submit, queue,
  instructor review and release: 28 observations. Structurally valid requests,
  redacted denials and unchanged authorized instructor/learner snapshots are
  mandatory. HTTP 400/401/404/409/500 cannot stand in for these denials.
- These observations do not close full UI negatives, inactive enrollment or
  another tenant. Their catalog cases stay unobserved/harness-gap. C3, shared
  request-log privacy, real failed editor/boot, gradebook/regrade/override,
  human review, final builds and CI retain their separate gates.
- No Emception/SDK/IDE/executor, backend/schema/migration, authentication,
  permission policy, dependencies, `.env` or dev-script change.

## Independent failures and repairs

1. Two new counterfactuals fail against the preceding host oracles: incomplete
   navigation/access observations were still accepted. Extend those current
   contracts and strict candidate projection without removing any old case.
2. The normal/empty SpeedGrader back link and the queue-error recovery link
   point to `/dashboard/learning/.../submissions`, which has no current route.
   Three independent component assertions fail. Change only those destinations
   to the existing workspace submissions route; all 15 shell/route tests pass.
   Preserve capability denial and missing-context guards.
3. `host-official-TTRlwb` fails as a whole because the first harness expectation
   uses the public short slug and one unprefixed English URL for workspace
   navigation. Actual source inspection proves author-qualified redirects and
   explicit-locale link behavior. This is a harness failure, not evidence that
   the application should lose those existing contracts.
4. Correct that expectation using the actual route helper and exact allowed
   locale variants. Independent negative units reject foreign course/locale/
   origin/resource/query paths. Add an early course/submissions navigation
   preflight before the expensive learner execution loop. Native Node 24
   require(ESM) loads the existing TS helper without changing package module
   type, suppressing warnings or adding a copied resolver.
5. The early preflight in `host-official-ANgoke` then catches a separate
   synchronization error before any learner delivery: streamed course-root
   redirects can finish after the initial document load. An isolated actual
   Chrome route fixture reproduces the failure, then passes for both locales
   after waiting for the overview transition before exact validation. It
   neither starts the API nor establishes an academic result. Strict types
   also reject an inferred untyped fixture array; add its actual string type,
   not a suppression or weakened compiler rule.
6. `host-official-W55Ezh` catches persisted locale during the early preflight:
   after Portuguese locale-prop links, an unprefixed entry correctly honors
   that preference. Extend the isolated Chrome control to English -> Portuguese
   -> English in one cookie context; it reproduces the exact locale mismatch.
   Select the intended locale through its supported explicit URL, then retain
   strict locale/course validation. No browser identity/storage replacement,
   proxy/cookie policy change or relaxed locale assertion is involved.

## Preserved failed attempt

- Official entry: exit 1, signal null.
- Report: `apps/web/test-results/coding-surface-refoundation/host-official-TTRlwb/report.json`.
- Raw SHA-256: `7c635e6284a21f7989340766457c97975f9eed7049222b2db68139e072fe2fb4`.
- Nonpassing candidate: `candidate-26382t`; never relabeled or promoted.
- Private log: `/tmp/coding-feedback-official-3560352.log`, mode 0600.
- Two original capture/retry rows and 28 same-tenant API observations were
  recorded before review navigation failed. They do not certify the failed
  complete oracle or any full access catalog case.
- Zero cleanup failures; the next entry's idle-stack check succeeds. No
  retained human scenario, unrelated resource or user process was reset.
- Separate early-preflight failure: `host-official-ANgoke`, exit 1/signal null,
  candidate `candidate-FEIVU5`, log `/tmp/coding-feedback-official-3586560.log`
  (0600), zero cleanup failures and zero completed academic cases. Raw SHA-256:
  `ac1ac7c6d7dbf1a7e6eacb0d2350a6b6e1fc940e83556288f04e3ac593e3c43c`.
  Preserve it as nonpassing; its isolated reproducer is not a replacement for
  the complete official replay.
- Separate locale-preflight failure: `host-official-W55Ezh`, exit 1/signal null,
  candidate `candidate-d9pdeT`, log `/tmp/coding-feedback-official-3593163.log`
  (0600), zero completed academic cases and zero cleanup failures. Raw SHA-256:
  `8846359d96757dfaa4234c2a0d95d1746b739243e3d9fb5309ca3340fe99e2c6`.
  The same-context isolated control is RED before the explicit-locale entry
  and GREEN afterwards, without changing the product's preference behavior.

## Pre-repair practice qualification

`host-solving-4x15ep` exits 0, with all eight original cases, four natural
navigation observations, twelve B2 diagnostics, 40 captures and zero browser,
private-data, mutation, worker or cleanup failures. Its auditor matches all
29 recorded source/built hashes and exact `candidate-0EgfOU` before the
reviewer-helper correction. Raw SHA-256:
`02c3208afd152f7d19b79adcc7a576699571471878d606f217396376477bdf1c`.
Private log: `/tmp/coding-feedback-practice-3538494.log`, mode 0600.
API build: 9m04.95s, zero warnings/errors.

Inspected the actual I/O Code viewport at 320 px, function Results at 390 px
and Portuguese function navigation at 1440 px. Active commands and result
values are usable; the code editor scrolls internally. Prior content can
legitimately scroll behind the sticky host header. These captures are no
blanket full-page/header or broader human UX approval.

The subsequent reviewer-only helper/preflight changes alter recorded shared
source hashes. This earlier practice run is therefore retained historical
evidence, not relabeled as the final current-source replay.

## Final official qualification

The complete original official entry exits 0, signal null, with all 21 cases,
four correct/wrong flows, four technical flows, both B2 review observations,
four actual reviewer navigation observations, 28 same-tenant API denials and
four supported theme observations. All original receipt/retry, frozen revision,
withholding, release/new-session and worker/timeout/cancellation guards pass.
The preflight also completes both families/locales before learner execution.

- Report: `apps/web/test-results/coding-surface-refoundation/host-official-PlCsTr/report.json`.
- Raw SHA-256: `ce77335c7010bbef6ba5e41bf9c7e297bdaf00bef0d1859f09f1ef7c3815addb`.
- Exact candidate: `candidate-KTBwoY`.
- Private log: `/tmp/coding-feedback-official-3604005.log`, mode 0600.
- API build: 9.24 seconds, zero warnings/errors.
- Auditor: `/tmp/audit-coding-navigation-host.mjs`, exit 0, all 33 recorded
  source/built hashes match, all 44 unique captures exist and the exact private
  candidate matches. Owned manifest/fault directories are gone after teardown.
- No browser error, private learner leak, surviving client runtime worker or
  cleanup failure. Four request-error log entries leave the shared logging
  privacy blocker open; the count is not four independently proved leaks.

Enabled score/feedback control foreground contrast is 19.798:1 in light and
17.106:1 in dark for both families. Actual supported theme menu actions finish,
normal navigation/reload preserves the chosen root theme in the authenticated
context, and computed browser colors/opaque backgrounds are measured. This is
not placeholder-color, every disabled-control, cloud preference, cross-device
or full-host accessibility acceptance. The overall-feedback field can still
be empty at this pre-review capture; its foreground measurement is no evidence
that an instructor has already supplied text.

Inspected the function supported-dark capture and I/O Portuguese navigation
capture: enabled score/item feedback, labels, history and the neutral frozen
starter note are legible. The earlier controlled-root-class weak-text condition
is not reproduced in this supported scoped path. No shared theme primitive or
stylesheet is changed, no universal cause/fix is claimed and human approval
remains separate.

## Final practice qualification

The unchanged complete practice entry exits 0, signal null, with all eight
original cases, four natural navigation observations and twelve B2 diagnostic
observations. Both families retain owner 200/learner 403 protected-definition
reads, actual local execution, personal/preview/context isolation, stale/Stop,
1440/390/320 viewport controls and client-worker cleanup. All active view/run
controls are hit-testable after scrolling; the actual mobile menu opens with
keyboard activation, closes with Escape and restores focus. No practice
academic/authoring mutation, learner private leak, browser or cleanup failure.

- Report: `apps/web/test-results/coding-surface-refoundation/host-solving-VOlgmH/report.json`.
- Raw SHA-256: `af37a1ff2a72c5386295c888199ecd3f0fff35cb2bc1ea907cdebb076e38d9b3`.
- Exact candidate: `candidate-mEyKf0`.
- Private log: `/tmp/coding-feedback-practice-3628505.log`, mode 0600.
- API build: 8.85 seconds, zero warnings/errors.
- Auditor: `/tmp/audit-coding-navigation-host.mjs`, exit 0; all 30 current
  source/built hashes and 40 unique captures match the exact private candidate.
- Repeating the official audit after this run still matches its 33 hashes:
  63 combined scoped comparisons, not 63 distinct files or a whole-tree hash.
  Owned manifests/fault directories are gone; unrelated infrastructure and
  retained synthetic accounts follow the existing cleanup policy.
- Inspected the final 390-px function Results view and official I/O
  runtime-error released view: the explicit wrong-case comparison and
  released 0/100/category feedback are readable. No human approval is inferred.

## Local regressions

- Independent contract/oracle/privacy and Chrome controls: 68 pass, zero
  skipped/failed/cancelled. This includes the actual stylesheet/default-theme
  controls and delayed redirect plus persisted locale sequencing.
- Full selected web regression: 456 tests in 29 files, exit 0; private log
  `/tmp/coding-navigation-web-3634674.log`, mode 0600. It retains the earlier
  385-test selection and adds navigation, all reviewer-shell neighbors and
  the new guarded error-route assertions. The observer/route fixture controls
  are no substitutes for the real Member/API/native qualification above.
  jsdom emits its `Not implemented: navigation to another Document` diagnostic;
  the unit run still exits 0. Actual navigation is qualified separately in
  Chrome, not inferred from jsdom's unsupported document transition.
- Full coding-surface regression: 465 tests in 33 files, exit 0, no skipped
  test. Package strict types also exit 0. No surface source changed in this
  slice; this is an affected-consumer regression, not new runtime acceptance.
- Full web strict types exit 0, signal null, after both owned stacks stop;
  private log `/tmp/coding-navigation-types-3635566.log`, mode 0600. The
  8192-MiB heap ceiling is not preallocated RAM. No relaxed types, baseline
  substitution, generated-client change or compiler suppression.
- Both `scripts/coding-learner-proof.tsconfig.json` and
  `scripts/coding-validation-proof.tsconfig.json` strict checks exit 0 at final
  source. They supplement, not replace, the full web result.
- Exact 15-path ESLint exits 0 with `--no-inline-config --max-warnings=0` and
  `/tmp/coding-recovery-empty-suppressions.json` independently checked as `{}`.
  The selection is the eleven changed/new navigation/learner/oracle/evidence
  scripts plus SpeedGrader page, shell and their two test files. No new inline
  suppressions, loose `any`, hidden skips or test-only focus were found.

The 68-control command retains the nine files from the
[B2 control selection](./feedback-application-evidence.md#local-gate-results) and
adds `coding-navigation-contracts.test.mjs` and
`coding-navigation-browser-support.test.mjs`, under
`node --test --test-concurrency=1`. The current package commands and affected
Vitest/type selections are in [QUALITY-GATES.md](../../plans/coding-assessment-and-code-studio/03-coding-surface/QUALITY-GATES.md).
The full web run above includes the complete reviewer directory plus learner
shell/a11y/course-navigation/My-courses/route tests, with `--maxWorkers=1`.

## Final auditor

- Repeat `/tmp/audit-coding-navigation-host.mjs` for the final official and
  practice reports after source work finishes: both exit 0, all 63 combined
  scoped hash comparisons match, captures and exact private candidates exist.
  Their original `a815c80e70` plus worktree identities remain unchanged.
- `git diff --check` exits 0. `/tmp/audit-coding-current-links.mjs` checks
  116 plan/testing Markdown documents and 659 local file/anchor links, with
  zero failures. These temporary read-only auditors start no application.
- Protected-scope `git diff --exit-code` exits 0 for canonical capability
  status, `tools/emception`, retained Emception UI, owned executor, `apps/api`,
  root package/workspace/lock files, `.env` and dev scripts. No SDK/IDE,
  backend/auth/schema/migration, dependency or orchestration repair is claimed.
- API/web ports 8080/3000 refuse connections after owned teardown; no owned
  manifest or temporary fault directory survives. Unrelated Docker
  infrastructure/user processes are not stopped. Private raw logs/candidates
  remain mode 0600 and are not committed or uploaded.
- No new native/worker-transport/backend-unit/full-solution or production web
  build, remote CI, whole access-catalog or human acceptance is inferred from
  these local results. Canonical status is unchanged.

## Remaining acceptance

A partial source report, successful stylesheet control or component test is
not a whole application pass. Keep real failed-editor/public blocked-boot
paths, full UI negatives, inactive enrollment, other tenant, reviewer narrow/
console context, regrade/override/gradebook, human review and final CI/build
requirements unqualified without their own evidence. C3 and shared logging
privacy remain separate open blockers with unchanged owners.

The actual supported-theme/navigation captures also expose an additional
reviewer usability observation: the closed submission picker shows its
zero-based queue value rather than an identifiable learner label. Track
`CS-HOST-REVIEW-PICKER-LABEL` for 03-B3 triage; no wrong submission/grade
association was observed by the route/frozen-response checks. This is not
human identification approval or an automatic deferral to broader 06 work.

Subsequent work is recorded in the [reviewer-selection evidence](./reviewer-selection-evidence.md):
the shell's value/label mapping and stale direct-submission query are repaired
and qualified separately. This original report keeps its own source, hashes,
captures and observations; the follow-up does not retroactively expand it.
