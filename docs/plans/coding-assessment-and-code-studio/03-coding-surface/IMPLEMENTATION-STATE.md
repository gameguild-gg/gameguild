# Coding surface implementation state

Updated: 2026-12-08. Current plan: [part 03](../03-coding-surface-and-web-integration.md).
Decisions: CS-ADR-085/086/087/088/089/090/091/092/093/094/095/096/097/098. Historical execution: [archived ledger](../archive/part-03-before-rebuild-2026-12-04/03-coding-surface/IMPLEMENTATION-STATE.md).

## Current checkpoint

**CS-ADR-098: bounded competing-action qualification and final checks pass.**
The [ledger](../../../testing/coding-grading/reviewer-concurrent-session-evidence.md)
records independent missing-observation/candidate REDs and an auditor's
background-action counterexample. Exact structured action matching now passes
111 controls, 380 web tests, strict types, unsuppressed lint and Quiz contracts.
The interrupted initial run and successful owned web reset remain explicit.
The existing four ordinary flows now submit two real contexts' distinct
feedback through a barrier, identify the persisted winner and retain the
ordered stale UI/API rejection, recovery and release assertions. No product,
SDK/IDE, backend/policy/schema, dependency or dev-command change is made.
Complete official `host-official-WEZbyv` / `candidate-YOGAT7` passes all 21
cases/eight flows, four competing and four ordered stale observations. Exact
audit matches 84 hashes/196 captures. Complete practice `host-solving-kSlpKc`
/ `candidate-zPTWwl` passes eight cases, 33 hashes/40 captures and zero academic
mutations/errors. Official re-audit still matches after practice. Source is
`4b5feb0820` plus captured worktree; final types/lint/scope/link/port checks pass.
Implementation is committed in `f9c1e6fd7b`; report identities are unchanged.

**03-B3/03/04 remain open.** The known hook exposure has bounded qualification,
not general log-safety or stream-cause acceptance. Preserve the new unattributed
dark-source paint observation, initial readiness, C3's separate
nonpassing disposition, groups/distinct staff and release races, broader access, failed
editor/boot, regrade/override/gradebook and human/CI. No canonical promotion.

## Qualified history

- CS-ADR-097 is committed in `cd72d5a335` / `4b5feb0820`. Its
  [ledger](../../../testing/coding-grading/request-error-privacy-evidence.md)
  retains privacy/provenance REDs, 22 hook/104 controls, 380 web tests and
  complete `host-official-xR7fUx` / `candidate-O02nnx` (21 cases/eight flows,
  84 hashes/188 captures), `host-solving-t8YBWx` / `candidate-tPxIh7` (eight
  cases, 33 hashes/40 captures). Exact audits/cleanup and three safe real hook
  events pass at `2ce0bebcd5` plus captured worktree. This does not audit every
  logger, attribute stream failures or qualify the new competing-action oracle.

- CS-ADR-096 is committed in `1d4b31ac1a` / `2ce0bebcd5`. Its
  [ledger](../../../testing/coding-grading/reviewer-stale-session-evidence.md)
  preserves the first failed readiness report and bounded diagnostic contrasts,
  then unchanged complete official `host-official-vRlSAF` / `candidate-RsWwkh`
  (21 cases/eight flows, four ordered stale-session rows, 82 hashes/188 captures)
  and practice `host-solving-inE5eN` / `candidate-KXZuyp` (eight cases,
  31 hashes/40 captures). Original source stays `b3439b7610` plus worktree;
  exact re-audit/cleanup passes, not a durable startup repair or simultaneous
  request/group qualification. The earlier privacy disposition stays historical.

- CS-ADR-095 is committed in `20740cc7d1` / `b3439b7610`. Its
  [ledger](../../../testing/coding-grading/reviewer-local-execution-evidence.md)
  retains `host-official-YcW604` / `candidate-mDlhyH` (21 cases/eight flows,
  eight actual reviewer observations, 75 hashes/180 captures) and
  `host-solving-cTDtdb` / `candidate-PpEs5h` (eight cases, 31 hashes/40 captures),
  98 controls and the failed diagnostic observer. Actual source stays
  `b03bd9af3f` plus captured worktrees. Those historical qualifications do not
  certify CS-ADR-096's newly mandatory stale-session observations.

- The stored-course helper, tenant proof and evidence are committed in
  `7fa3811a6b`, `ffddc79aaa` and `b03bd9af3f`. Their
  [ledger](../../../testing/coding-grading/other-tenant-release-evidence.md)
  preserves the failed HTTP-200 observation, real-policy/three-caller REDs,
  1,257 Courses tests, complete warning-clean solution, 480 security selections
  and complete `host-official-iZT1Sf` / `candidate-ji19yu`,
  `host-solving-khGFkM` / `candidate-qaJJkM` passes. Original 66/31 hashes,
  164/40 captures and source `51e4e6ade3` plus its worktrees stay unchanged;
  that historical qualification does not certify the new local-execution oracle.

- The learner projection repair and strict five-read/home/content proof are
  committed separately in `2ecf11d9b2` and `cb3d9d0b28`. Their
  [ledger](../../../testing/coding-grading/learner-aggregate-tenant-evidence.md)
  retains actual source `b4167db057` plus captured worktrees; later commit
  IDs do not relabel the reports or certify remaining access/human/CI work.
  Original `host-official-BRCvNF` / `candidate-mqbeen` and
  `host-solving-iT58Bo` / `candidate-Er1HIz` pass their bounded 21/eight-case
  oracles with 65/31 hashes and 124/40 captures. Their original domain/build/
  security results and TS7022 failure remain in that ledger, not current
  qualification of CS-ADR-094's definition/UI/released-result extension.

- The bounded other-tenant API slice is committed in `4275341a51`,
  `f23e23d582` and `b4167db057`. Its
  [ledger](../../../testing/coding-grading/other-tenant-evidence.md) retains
  the failed preparation/reset and complete `host-official-MfuGef` /
  `candidate-ejXORm`, `host-solving-wR57pE` / `candidate-fjvyJK` results:
  21 official/eight practice cases, fourteen tenant API-403 denials,
  56/31 hashes and 122/40 captures. Source stays `10b2ddbb1a` plus its
  captured worktree. That bounded qualification exposes the aggregate finding;
  it cannot certify the new aggregate/home/content oracle.

- Reviewer viewport is committed in `f86b0908f6`, `0862fa5a8d` and
  `10b2ddbb1a`. Its [ledger](../../../testing/coding-grading/reviewer-viewport-evidence.md)
  retains the first failed application, independent REDs and complete
  `host-official-flamV3` / `candidate-lOQR1w`, `host-solving-3SMHKT` /
  `candidate-SqEKAB` qualification with 51/31 hashes and 120/40 captures.
  Source stays `42f8d88b45` plus captured worktree; those reports do not qualify
  the newly mandatory other-tenant observations.

- Inactive-enrollment contracts, driver and evidence are committed separately
  in `bd905c3787`, `977d3d750c` and `42f8d88b45`. Their
  [ledger](../../../testing/coding-grading/inactive-enrollment-evidence.md)
  retains the failed stale-session run and complete 21/eight-case replays,
  `host-official-J6G9vc` / `candidate-47nOct`, `host-solving-hv3NOo` /
  `candidate-uZ46FN`, 49/31 scoped comparisons and 108/40 captures. Source
  stays `1741b0c22c` plus captured worktree, not a new commit/oracle identity.
  Same-Member renewal changes no auth policy; those reports do not qualify
  the newly mandatory viewport observations.

- The preceding UI slice's observer repair is committed in `0920560eff`; its UI-access,
  privacy/readiness controls and driver are committed in `6653b2a5bc`. Reports
  retain actual source `6d98245435` plus captured worktree, not rewritten HEADs.
  Its [ledger](../../../testing/coding-grading/ui-access-evidence.md) retains
  `host-official-S9nYHu` / `candidate-YC3Bua`, `host-solving-EtOp15` /
  `candidate-e1bTAy`, 43/31 scoped comparisons and 88/40 captures. Those
  reports qualify their original UI oracle, not the new inactive observations.

- Reviewer selection is committed in `13ef147ff7`, `5d9590af10` and
  `6d98245435`. Its [evidence](../../../testing/coding-grading/reviewer-selection-evidence.md)
  retains five independent REDs, `host-official-gnUab3` / `candidate-VXQNar`
  and `host-solving-t9QKZR` / `candidate-r4KMm2`, 21 official/eight practice
  cases, 34/30 scoped hash comparisons, 52/40 captures and 69/84 local tests.
  Source stays `32082a37dd` plus its captured worktree; those passing reports
  do not qualify newly required UI-denial observations. Five official request-
  error entries retain the separate shared privacy blocker.

- Previous B3 navigation/access evidence is committed in `90ba7a8884`,
  `e3d5210dde` and `32082a37dd`. Its [ledger](../../../testing/coding-grading/navigation-access-evidence.md)
  retains three failed harness attempts and `host-official-PlCsTr` /
  `host-solving-VOlgmH`, 21 official/eight practice cases, 33/30 scoped hash
  comparisons and 44/40 captures at `a815c80e70` plus its captured worktree.
  Those reports retain their original identities; no relabeling qualifies
  the new selection observations or changed current source.

- B2 repair/tests/evidence are committed in `69b1cff40c`, `68bb9e1448` and
  `a815c80e70`. Its [feedback evidence](../../../testing/coding-grading/feedback-application-evidence.md)
  retains `host-official-Vofdje` / `host-solving-KuLqnx`, 21 official/eight
  practice cases, 50 scoped comparisons, 36/36 captures and the independent
  copy/reader/light/fallback REDs. Its 60/465/385 local checks are historical
  identities, not newly relabeled gates in this navigation slice.
- D-04-19's [cancellation evidence](../../../testing/coding-grading/cancellation-application-evidence.md),
  source `cf4cb73269` plus worktree, retains `host-official-YDtkvA` /
  `host-solving-6BWeCY`, 21 official/eight practice cases, 42 scoped comparisons,
  32/24 captures and the first observer failure/independent RED. Harness and
  evidence are committed in `43a0f886de` / `5692dc1c09`. Its 47/126/44 local
  control results are historical, not newly rerun gates in the feedback slice.
- D-04-18: [timeout evidence](../../../testing/coding-grading/timeout-application-evidence.md),
  source `95f0ddd144` plus worktree, `host-official-pJ0SXz` / `host-solving-dPErcs`,
  records 19 official/eight practice cases, 21 native and ten C# transport
  controls, 282 CodeAdapter units, full solution/mandatory security, strict
  types/lint and 77 source/built comparisons. Repair, lab/driver and evidence
  are committed in `8a0ea88e48`, `af9fb72ad9` and `cf4cb73269`. These are
  historical identities/results, not newly rerun native/backend gates.
- Branch: `feature/coding-grading`. E2E-01 and plans/history are committed in
  `8529561850` and `ad0ed4fc22`; the web import-resolution repair is `5006cef0be`.
  The authoring qualification, owned outcome repair and evidence were committed
  separately in `8bb8e44300`, `99617d7f44` and `0d70b487bd`.
  The submission harness/evidence are now separate commits `a6bdcaba3c` and
  `e27a768045`.
- 03-A1's contract qualification is committed in `974e0ef07d`; its
  [evidence](../../../testing/coding-grading/contract-evidence.md), D-04-15,
  remains bounded to its actual TS/C# assertions. No canonical status changed.
- **03-A2 contract/component/native-runtime checks pass**, paired with E2E-04.
  [Authoring evidence](../../../testing/coding-grading/authoring-evidence.md),
  D-04-16, records 844 selected tests, six real WASM rows, exact source hashes
  and the current working-tree test/proof-config changes. That A2 slice changed
  no product source; B1's separate owned executor/adapter repair is described below.
- **C3 and full 03-A remain nonpassing**: `host-authoring-vMJTDX` completes all
  eight functional rows, then exits 1 for three uncaught offline Server Action
  fetch errors. Cleanup succeeds and compiler/academic commands stay zero.
  `candidate-M29Z8v` promotes no case. CS-ADR-050/062's separate owner-scoped
  investigation remains deferred; exact global caller attribution is not proved.
- Preceding row: **03-B1 / bounded repair and eight application negatives qualified**,
  with E2E-03/04. [Technical/recovery evidence](../../../testing/coding-grading/technical-recovery-evidence.md)
  records actual commands, source identities, RED/GREEN and remaining acceptance.
  D-04-17 records the user's decision to distinguish student compile/link/runtime
  outcomes from wrong answers while keeping infrastructure/cancellation failures
  without an academic receipt. The old boolean-only transport reproduced the
  category loss; the current contract now requires closed `outcomes` categories.
- The preceding owned executor/CodeAdapter repair and its native/C# regressions
  are committed. The current extension changes only the existing official proof,
  shared learner proof, strict catalog/evidence contracts/tests and plan records.
  No SDK/IDE, platform/schema/migration, generic grading production,
  authentication or `dev:fast` change is involved.
- Earlier repair checks remain recorded: surface 465, web 370, executor 258,
  CodeAdapter 276, Assessments 463, native 21, actual C# worker transport 10 and the mandatory
  focused security/architecture selections. Strict types, scoped unsuppressed
  lint, catalog, host contracts, consumers and Quiz/Grading contracts also pass.
- Previous real-host oracles pass at their recorded source:
  `host-official-Limng6` has nine IDs/four correct-wrong flows;
  `host-solving-8jeiCE` has all eight A3 IDs. The user-approved
  retained `basic-coding` reset used the existing UI. Both owned API/web processes
  stop normally and the fixture manifest is removed after teardown.
- **New safety blocker, not waived:** `CS-HOST-REQUEST-ERROR-PRIVACY` records
  unredacted headers/cookie in shared web instrumentation after a server stream
  error. Browser/academic oracles pass, but do not certify global server logs.
  The raw local log is mode 0600; no credential is copied into evidence/candidates.
  Final shared-host/03/04 safety acceptance needs the web owner's repair.
- Preceding extension: qualify both families' named COMPILE/RUNTIME cases
  through the existing official host, retaining its nine original cases/four
  flows. Contracts and independent negative assertions precede driver edits.
  Extra synthetic learners use the same owned course and normal enrollment;
  no new lifecycle, API bypass or product/SDK change is authorized by this slice.
  The 29 local contract/oracle/catalog/privacy controls, strict proof types and
  exact unsuppressed script lint pass. `host-official-WQZOlo` passes all 13
  cases/eight flows; its audit matches 19 source/built hashes and the exact
  `candidate-HYHPBq` projection, with 24 captures and owned cleanup. See the
  [application evidence](../../../testing/coding-grading/technical-application-evidence.md).
  The unchanged practice replay `host-solving-1Nhflv` passes all eight A3 IDs;
  its audit matches 20 source/built hashes, 24 captures and exact
  `candidate-mPJ7UR`. The no-stack bootstrap failure/candidate is retained,
  not counted as a product failure or successful case. Full-web types pass.
  Both owned stacks stop normally; no new native/API unit run is inferred.
- Preceding submission extension: both families' named SUBMISSION cases pass in
  `host-official-ufB165`, preserving all 13 preceding cases/eight flows.
  The 24 actual HTTP-400 rejections retain unchanged instructor/learner
  snapshots, no grade/round/completion, usable drafts and subsequent complete
  valid flows. The 32 local contracts pass; the Auditor verifies 19 source/built
  hashes, 26 captures, exact `candidate-v8P3ua`, private log/candidate permissions
  and owned reset/process cleanup. Source: `81ec703165` plus the captured
  harness worktree. See [submission evidence](../../../testing/coding-grading/submission-application-evidence.md).
  The unchanged practice replay `host-solving-1fiE7z` passes all eight A3 IDs,
  24 captures, exact `candidate-1IY8wB` and 20 source/built hashes. Rechecking
  the official report after teardown still matches its 19 hashes: 39 current
  comparisons. Full-web strict types, narrow proof types and scoped lint pass.
  Four request-error log entries leave the shared safety blocker open; raw
  credentials are not published. Duration precision is recorded for 06.
- Earlier worker extension: both WORKER cases pass in the complete
  `host-official-yhJAJq` / `candidate-iZJPrS`, source `e27a768045` plus the
  captured harness worktree. Both families show actual form error/retry,
  HTTP 409 and unchanged academic state during a missing deployment dependency;
  the same response/key then completes the full frozen review/release flow.
  The Auditor matches 20 hashes, 28 captures and the exact private candidate.
  The 42 local contracts, narrow strict types and scoped unsuppressed lint pass.
  Initial configuration and selector failures/candidates remain preserved,
  not counted as passes. Neither `dev:fast`, `.env`, product nor SDK/IDE code
  changed. See [worker evidence](../../../testing/coding-grading/worker-application-evidence.md).
  Four final request-error log entries keep final shared-host safety blocked.
  The separate `host-solving-7Id5r9` / `candidate-TOwqpA` passes all eight
  original practice cases, 24 captures and 20 source/built hashes. Repeating
  the official audit still matches 20 hashes: 40 combined current comparisons.
  Full-web strict types pass after both owned stacks stop; narrow types and
  scoped unsuppressed lint pass. Both ports and temporary fault directories
  are released; no canonical or human acceptance is inferred.
## Next Action

- Reproduce `CS-HOST-REVIEWER-DARK-PAINT` before final human source-readability
  acceptance. Dark standard-io Portuguese conflict/reload captures omit some
  glyphs while DOM/source/academic checks pass and the light parallel view is
  complete. Establish product versus capture/compositor ownership; do not
  assert an SDK cause or dismiss it as phase-06 polish.
- Continue **03-B3** with actual groups/distinct staff and remaining access,
  preserving CS-ADR-098's four competing browser-action observations and
  CS-ADR-096's four ordered stale-review observations and CS-ADR-095's
  eight reviewer executions/console/clean-selection observations and CS-ADR-094's
  two tenant phases, scoped reads/
  home/content controls and every prior complete-oracle observation. Reuse
  the same fixture and existing authorization; broader authoring mutations
  and part-04 gradebook/result access remain explicit obligations, not
  phase-06 deferrals. Generic enrollment/403 wording is not newly approved
  tenant-switch/recovery UX.
- Correlate `CS-HOST-INITIAL-SOLVING-READINESS` with original-sequence/cold-start
  evidence before final acceptance; its cause is not proved or fixed by a warm
  diagnostic/full pass. Keep it distinct from C3 and earlier Suspense/COEP work.
  Retain the separate real failed-editor/runtime transport qualification and
  public failed-boot obligation; existing component/successful-browser checks
  do not prove them. Use [QUALITY-GATES.md](./QUALITY-GATES.md); do not repeat
  native work without changed source or rerun/weaken C3 merely to obtain green.
- Part 04 records the same handoff in its
  [compact state](../04-end-to-end-validation/IMPLEMENTATION-STATE.md).

## Completion status

| Slice | State | Remaining obligation |
| --- | --- | --- |
| 03-A contracts and authoring | contract/component/native-runtime qualified; full host closure still failed | scoped global-owner investigation and unchanged error-free C3; broader HTTP negatives remain E2E-03/04 |
| 03-B learner/reviewer/host | bounded core, access/tenant/local-review qualified; four competing/four stale-session rows and complete official/practice audits pass | dark-source paint attribution, startup, broader authoring/gradebook access, failed-editor/boot, groups/distinct staff, regrade/override/gradebook/human evidence |
| 03-C acceptance/handoff | open; shared request-error hook repair and closing gates qualified | integrated core/human academic walkthrough, final builds and E2E-00 CI; no general logger-audit inference |

These are workflow checkpoints, not canonical capability statuses.
Old gate/requirement IDs remain in [TRACEABILITY.md](./TRACEABILITY.md).

## Evidence to retain

- `host-solving-QrGu39`: eight A3 cases and both families' protected reads pass.
- `host-official-vuxUxn`: nine official cases/four correct-wrong flows pass.
- `host-official-7Dnuif`: the same official core passes through shared web-lab
  prepare/reset. The lab is implemented; do not build another lifecycle.
- E2E-01: 57 catalog cases (54 core), 25 original host IDs, 22 requirement
  mappings, 39 legacy assertion dispositions; 15 focused tests plus 15 source
  oracle tests passed in the preceding slice. Candidate conversion never
  promotes canonical status; prior counts remain 30 partial, 26 harness-gap,
  one scoped not-applicable, zero canonical passes.
- User evidence: code executed as instructor and learner. Full grading,
  release/gradebook and usability acceptance have not been confirmed.

Full commands/source identities are retained in the archive. Match their scope
before reuse; report replay is not a fresh runtime test.

## Open defects and limitations

- `CS-HOST-INITIAL-SOLVING-READINESS`: the first complete replay fails before
  workspace appearance; bounded diagnostics and the unchanged full replay do
  not reproduce it. Preserve the failed report and current-core attribution
  obligation; no inferred SDK/COEP/Suspense cause, durable fix or C3 deferral.
- `CS-HOST-REQUEST-ERROR-PRIVACY`: CS-ADR-097 qualifies the shared hook's
  allowlisted console/telemetry/fallback repair with actual safe events and full
  host replays. Preserve earlier raw evidence privately; no general logger
  audit, exact stream-abort cause or C3 preference repair is inferred.
- `CS-HOST-OFFLINE-PREFERENCES`: original and fresh C3 full oracles remain
  nonpassing despite eight completed functional rows. CS-ADR-050/062 retain
  the unrelated owner investigation's deferral; independent work may continue.
  This is no C3 pass, exact attribution or general waiver.
- `CS-REVIEW-EMPTY-DELTA-WARNING` and
  `CS-SURFACE-LIGHT-DIAGNOSTIC-CONTRAST`: bounded repairs qualify in 03-B2;
  [evidence](../../../testing/coding-grading/feedback-application-evidence.md)
  preserves the REDs, failed fallback attempt and actual theme/read-only checks.
- `CS-HOST-GRADER-DARK-CAPTURE`: not reproduced in the bounded supported-theme
  B3 path; measured enabled score/feedback foregrounds and inspected history
  are legible. No general cause/fix, full-host theme or human approval.
- `CS-HOST-REVIEWER-DARK-PAINT`: CS-ADR-098's inspected standard-io Portuguese
  dark conflict/reload captures omit source glyphs; the light parallel ready
  capture is complete. Full DOM-line, frozen-byte and academic checks pass,
  not pixel painting. Product versus capture/compositor ownership and relation
  to the earlier dark-capture finding are unproved. Preserve the originals and
  reproduce before 03-C/human source readability; no silent phase-06 deferral.
- `CS-HOST-REVIEW-PICKER-LABEL` / `CS-HOST-REVIEW-SELECTION-RELOAD`:
  bounded repairs and actual selection/reload evidence are committed in
  `13ef147ff7`, `5d9590af10` and `6d98245435`. Group/concurrent-queue/narrow
  behavior and human UX are not approved by that qualification.
- Remaining named negatives, regrade/override, gradebook, human review and
  root orchestration/CI are unqualified. Check code before calling them missing.
- CS-ADR-095 records `CS-SURFACE-FUNCTION-DIAGNOSTIC-DETAIL` and
  `CS-SURFACE-REVIEWER-LOCAL-OUTPUT-UX` for phase 06, plus the visible but
  unqualified optional function direct-program command for phase 05. Only
  the actual harness/console and tested layouts are qualified, not broad UX.
- Additional environments/canvas -> 05; broader UX -> 06; languages -> 07.
  Preserve affected SDK/IDE regression gates and the shared findings register.
- `CS-HOST-STALE-REVIEW-RECOVERY-UX`: phase 06 retains understandable conflict
  context and an explicit recovery path without losing the unsaved draft or
  submitting into another round. Existing rejection and reload safety pass;
  this does not defer an overwrite, missing error or inaccessible recovery.

## Latest gate result

The [competing-action ledger](../../../testing/coding-grading/reviewer-concurrent-session-evidence.md)
records three independent REDs, the interrupted first run and owned recovery,
111 controls/380 web tests, unchanged complete 21/eight-case replays and exact
audit/re-audit: 84/33 hashes, 196/40 captures, private candidates and cleanup.
Final checks pass. The inspected dark-paint observation, startup, C3,
remaining B3/gradebook and human/CI stay open; no whole-phase promotion.

## Checkpoint discipline

Replace the current checkpoint after each slice with the source identity,
allowed files, contract/test evidence, actual gate exits, runtime/human state,
first blocker and next action. Keep it compact. Extended chronology belongs
in a dated archive with a link here; do not append competing active instructions.
