# Official Code request cancellation evidence

Recorded: 2026-12-05. Row: 03-B1 / E2E-03/04, D-04-19.
Source: `feature/coding-grading`, `cf4cb7326934db6af8f8eac835e34dfc107fd53a`
plus the captured harness worktree. Status: full 21-case official replay,
unchanged eight-case practice replay and affected final gates pass locally.
The first attempt remains nonpassing. No canonical status is changed.

The validated harness is packaged in `43a0f886de` after the gates; the reports
retain the actual source identity above rather than being relabeled.

The preceding timeout changes are committed separately in `8a0ea88e48`
(owned budget diagnostics), `af9fb72ad9` (lab/official proof) and `cf4cb73269`
(evidence/plans). Their [19-case evidence](./timeout-application-evidence.md)
retains its original `95f0ddd144` plus worktree identity; it is not rewritten
as a fresh 21-case run.

## Contract and ownership

- Preserve all 19 official cases/eight flows and the unchanged eight-case
  practice oracle. Add only `CG-FUNCTION-CANCEL-001` and
  `CG-STANDARD-IO-CANCEL-001` to the existing full official oracle.
- Reuse the same real instructor and four enrolled Member learners prepared
  by the protected web lab. The runner does not create another lifecycle,
  enrollment or administrative bypass.
- Reuse each family's exact response/key captured by the actual learner UI.
  Abort an authenticated submit HTTP request only after the selected trusted
  Node worker and its owned browser renderer have started. No HTTP status is
  invented for an aborted transport and no official Cancel button is added.
- The Linux observer inspects only this runner's descendants, including
  children started by managed threads. Exact worker path and PID/start-time
  identity establish ownership. No environment inspection, unrelated roots,
  observer-issued process signals, product hooks or worker fakes in the real
  application proof. Only counters/booleans leave the observer.
- Authorized instructor/learner API snapshots, not process metadata or logs,
  establish unchanged academic state: one attempt, no round, submitted files,
  receipt/result or completion. The full UI retry, frozen review, withholding
  and fresh-session released-feedback flow establishes same-intent recovery.
- Cancellation during browser/preparation is the qualified boundary. This does
  not claim cancellation at a particular C++ instruction or that closing a
  browser tab propagates cancellation through every intermediary.
- No Emception/SDK/IDE, product backend, platform/authentication/authorization,
  schema/migration, grading policy, `.env`, `dev:fast` or dependency change.

## Independent failures and scoped correction

1. Two new oracle assertions fail with `Missing expected exception` before
   cancellation guards are implemented. Both families and every observation
   are mandatory, including cleanup, no academic mutation and recovery.
   Sandbox-restricted test bootstrap failures are rerun with scoped process
   permissions; those wrapper failures are not counted as behavioral REDs.
2. Initial strict types expose a process-array inference error. An explicit
   `ProcessMetadata[]` annotation repairs the cause; no `any`, cast, rule/type
   suppression or relaxed compiler setting is introduced.
3. First real attempt: `host-official-GYyUCy`, exit 1. The observer cannot
   confirm worker/browser startup within 30 seconds. All four diagnostic
   captures remain retained; zero official cases pass. Cleanup has no errors.
   `candidate-oDtFqs` is correctly nonpassing with zero promoted rows.
   Raw report SHA-256:
   `81076e5ac7c0ad80d3c05cfc7ecf51fdc347b4b8d84c5db18c400115c2120591`.
   Its 22 recorded source/built hashes describe that failed attempt, not a
   current-source qualification. Raw log:
   `/tmp/coding-cancel-official-3343699.log`, mode 0600.
4. A structured `.env` check confirms literal and resolved worker paths both
   match the selected built worker, ruling out an alias mismatch without
   printing environment values. A short actual-Chrome diagnostic confirms
   renderer command lines can be retitled into a single argv field; a whole
   separate `--type=renderer` argument is then absent. No API/compiler runs.
   The first diagnostic uses the wrong Playwright entrypoint for the web
   workspace and fails to resolve; using its declared `playwright/test`
   fixes that temporary probe. No dependency is installed or changed.
5. A small retitled-process fixture independently reproduces the identical
   startup assertion (exit 1) before the observer repair. The repair accepts
   the complete renderer flag in retitled metadata only under an identified
   owned Chrome ancestor. A substring in an unrelated argument still fails.
   Startup remains 30 seconds, cleanup 10 seconds, and program budgets remain
   unchanged. No assertion or process-ownership requirement is weakened.
6. Eight observer controls pass, including early receipt/error, absent browser,
   retitled renderer, unrelated marker, orphaned browser and preexisting-worker
   refusal. Synthetic process topology tests are not academic evidence.
   A separate actual-Chrome/observer check passes with 11 observed processes,
   zero survivors and normal fixture exit; its explicit academic-acceptance
   flag is false. Private diagnostic logs:
   `/tmp/coding-cancel-diagnostic-3373590.log` and
   `/tmp/coding-cancel-observer-3373810.log`, both mode 0600.

## Executed gates

Use the installed Node 24.16.0 / pnpm 10.34.6. Tests never install a dependency.
The private `/tmp/coding-cancel-gate.mjs` sequences existing entries, asserts
actual exit code/signal and captures each command in a new mode-0600 log.
It is a local test utility, not a supported scenario CLI.

- 47 contracts/observer/catalog/candidate/legacy-inventory checks: exit 0,
  zero failed/skipped/cancelled. See the exact selection below.
- 126 existing toolchain/editor/web-process/CI-classification controls: exit 0,
  zero failed/skipped/cancelled. This is not a remote CI result.
- Learner proof strict types and exact nine-script unsuppressed lint: exit 0.
  Lint uses `--no-inline-config --max-warnings=0` with the independently checked
  empty `/tmp/coding-recovery-empty-suppressions.json` (`{}`).
- First actual API build: zero warnings/errors, 9m10.05s; second incremental
  API build: 9.86s; practice replay's incremental API build: 8.29s. All have
  zero warnings/errors. One MSBuild worker, node reuse/shared compilation disabled,
  four .NET processors, E2E stack using the existing lean Turbopack `dev:fast`.
  No full-solution or fresh backend-unit acceptance is inferred from these
  API-only builds. The preceding scope's full solution/security evidence is
  retained separately; this slice changes no backend source.

```bash
E2E_RUN=1 node --test --test-concurrency=1 \
  apps/web/scripts/coding-cycle-core-contracts.test.mjs \
  apps/web/scripts/coding-cycle-worker-control.test.mjs \
  apps/web/scripts/coding-cycle-cancellation-control.test.mjs \
  apps/web/scripts/coding-validation-catalog.test.mjs \
  apps/web/scripts/coding-validation-evidence.test.mjs \
  apps/web/scripts/coding-validation-legacy-map.test.mjs
```

## Application and final audit

The existing official entry exits 0 with `host-official-YDtkvA` and exact
`candidate-wFYalE`. All 21 cases/eight flows pass, including the preceding 19
cases, 24 actual malformed/protected-edit HTTP-400 rejections, worker failure/
same-intent restore, runtime-budget failures/corrected new intent, frozen
review after republication, withholding and new-session released feedback.

Both named cancellation observations require the actual
`authorized-runtime-submit-http` transport. Each observes 12 owned processes
and zero survivors, no result/round before or after the aborted request, and
full same-response/key recovery. No browser error, private leak, active client
worker or cleanup error is recorded. The owned lab manifest and temporary
fault directory are removed; the top-level proof exits 0 without a signal and
its API/web ports are free after teardown.

- Report: `apps/web/test-results/coding-surface-refoundation/host-official-YDtkvA/report.json`.
- Raw SHA-256: `ff2f07fae7587e9f07905ddb2ca8adbbe65b44fc1d2aedf3c8bcf04228b2fa35`.
- Auditor: `/tmp/audit-coding-cancel-host.mjs`, `official`, directory above and
  `/tmp/coding-cancel-official-3374490.log`; exit 0, all 22 current source/built
  comparisons match, all 32 captures exist, exact sanitized candidate matches,
  raw log and candidate JSON are mode 0600. No canonical file is written.
- Shared web lab/architecture regression: 44 tests in ten files pass, zero
  failures/skips; `/tmp/coding-cancel-lab-3395417.log`, exit 0, mode 0600.

Inspected both `*-official-request-cancelled.png` and both
`*-correct-released.png` captures. Frozen source/retry state remains visible;
both released views show 100/100 and the instructor's matching feedback.
The cancellation captures retain the prior unavailable-worker form message,
not a new cancellation notification: interruption was through the authenticated
API, while the existing UI intent remains retryable. The I/O released capture
catches the editor's transient Loading state with its permitted result already
visible; this is not proof of editor failure/offline handling. Full-page
cancellation captures also show shifted/clipped sticky-header content; B3 must
reproduce that in ordinary viewport/scrolled interaction before attributing a
product versus capture defect. No human/basic-UX approval is inferred.

Three `Request Error:` entries in the official raw log leave
`CS-HOST-REQUEST-ERROR-PRIVACY` open. Their count is neither three independently
proved disclosures nor a new causal attribution. No instrumentation repair,
redaction guarantee, C3 preference waiver or final shared-host safety pass is
claimed. Keep raw output private.

### Unchanged practice regression

The existing A3 entry exits 0 with `host-solving-6BWeCY` and exact
`candidate-hjPe1h`. All eight original cases pass without oracle edits:
preview isolation, separate function/I-O solving, stale/cancel, personal scratch,
layouts, actor/context isolation and runtime cleanup. Both families retain
owner 200/learner 403 protected-definition reads and zero practice academic/
authoring mutations, private leaks, browser errors or active/cleanup failures.

- Report: `apps/web/test-results/coding-surface-refoundation/host-solving-6BWeCY/report.json`.
- Raw SHA-256: `b6a3f94cc477a48eb838b1ac5b035bcccf02837e5704c150a7e63a74d64c4350`.
- Auditor: `/tmp/audit-coding-cancel-host.mjs`, `practice`, directory above and
  `/tmp/coding-cancel-practice-3395985.log`; exit 0, all 20 current source/built
  comparisons match, 24 captures exist, exact private candidate matches and
  owned cleanup succeeds. Its zero request-error entries are not a privacy fix.
- Repeating the official audit after this API rebuild still matches all 22
  hashes: 42 combined comparisons, not 42 distinct files. Both candidate/log
  permissions remain 0600. Source commit/worktree is not rewritten.

### Static and ownership closure

After both owned stacks stop, full web strict types exit 0:

```bash
NODE_OPTIONS=--max-old-space-size=8192 \
  pnpm --filter @game-guild/web exec tsc --noEmit --pretty false
pnpm --filter @game-guild/web exec tsc \
  --project scripts/coding-learner-proof.tsconfig.json --noEmit --pretty false
pnpm --filter @game-guild/web exec tsc \
  --project scripts/coding-validation-proof.tsconfig.json --noEmit --pretty false
```

The full-web command's private log is
`/tmp/coding-cancel-types-3400949.log`; it is empty and mode 0600. The heap
ceiling does not reserve that RAM. No second heavy compiler/browser runs
concurrently. API/web ports 3000/8080 are free after teardown; unrelated
processes, Docker infrastructure and retained human data are not stopped or
deleted. `git diff --check` exits 0. The local-link audit verifies 114 Markdown
documents and 634 relative file/anchor links, with zero failures. Later
packaging commits do not rewrite these recorded report/source identities.

The 126 existing regression selection is:

```bash
E2E_RUN=1 node --test --test-concurrency=1 \
  apps/web/scripts/coding-cycle-toolchain-support.test.mjs \
  apps/web/scripts/coding-cycle-editor-support.test.mjs \
  apps/web/scripts/coding-cycle-web-runtime.test.mjs \
  scripts/ci/tests/classify-release-changes.test.mjs \
  scripts/ci/tests/pr-required-gate.test.mjs
```

## Next boundary

Proceed to 03-B2: `CS-REVIEW-EMPTY-DELTA-WARNING` and
`CS-SURFACE-LIGHT-DIAGNOSTIC-CONTRAST`, retaining the full 21/8 oracles. Keep
03-B3 navigation/access and the scrolled-header capture observation, public
blocked-boot settlement, regrade/override/gradebook, human walkthrough, failed
C3, shared-host privacy and final root-production-build/CI acceptance open.
This is the local qualification of named official cancellation, not full-B1,
whole 03-B/03/04 or canonical acceptance. Earlier native/backend evidence
retains its recorded scope; no new native/backend-unit run is inferred.
