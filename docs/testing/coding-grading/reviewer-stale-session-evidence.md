# Reviewer stale-session evidence

Date: 2026-12-08. Owner: 03-B3 / E2E-03/04, CS-ADR-096.
Status: bounded full official/practice qualification and final audits passed.
Source: `b3439b7610` plus the captured worktree, not a relabeled earlier report.
The tested contracts/driver are committed in `1d4b31ac1a`; that commit does not
relabel the reports' original source or promote human/CI/03/04 acceptance.

## Scope

Use the existing correct/incorrect function and input/output submissions. Two
real browser contexts of the same Member instructor load the original pending
review before the ordinary first confirmation. The second attempts different
feedback with the same valid score. Require an explicit conflict and retained
unsaved feedback, followed by a separate valid API-409 contrast. Compare the
canonical instructor/learner runtime, queue and independent submission after
each rejection. Reload must recover the first finalized form, preserving one
round, frozen work, withheld results and subsequent explicit release.

The schedule is overlapping sessions with ordered writes, not simultaneous
requests, different staff, group submission, regrade or release races. Keep
all previous 21 official/eight practice cases and reviewer/tenant obligations.
Only existing proof/contracts/tests and documentation change. No product,
backend/schema/migration, SDK/IDE, policy, dependency or dev-command repair is
presumed. Add the actual existing review owners to source provenance.

## Contract-first evidence

Two independent direct Node test selections fail before the contract change:

```bash
node --test --test-isolation=none \
  --test-name-pattern='B3 official oracle cannot certify a missing stale-session' \
  apps/web/scripts/coding-cycle-core-contracts.test.mjs
node --test --test-isolation=none \
  --test-name-pattern='B3 candidate refuses missing stale-session' \
  apps/web/scripts/coding-validation-evidence.test.mjs
```

Each runs one test, zero skips/cancellations and exits 1: the first reports
`Missing expected exception`; the second produces 21 passing rows rather
than zero despite the missing observation. Neither is a bootstrap failure.
After typed contracts, exact cardinality and missing/false/duplicate/status/
schedule counterfactuals, all 55 focused core/navigation/candidate controls
pass. Candidate privacy also discards arbitrary raw feedback, requests and
identity metadata attached to the new observation.

Strict learner types pass. The first candidate typecheck identifies TS7053
in a negative-test construction: indexing a concrete fixture with a generic
`Object.keys` string. Replace that construction with structured
`Object.entries`, without a cast, index signature, suppression or type
relaxation. Strict candidate types then pass before the browser implementation.
An initial pnpm child cannot find Node in the sandbox PATH (exit 127); supplying
the installed Node PATH resolves that environment issue. It is not product RED.

## Local gates

The nine sequential gates in `/tmp/coding-reviewer-local-gates.mjs` pass with
exit 0/no signal. One heavy gate runs at a time; Node heap ceilings are 4096
MiB, except full web types at 8192 MiB, not memory reservations. .NET uses four
logical processors, one MSBuild worker, no shared compiler/node reuse and
warnings as errors. The neighbor gate recompiles its .NET dependencies; this
is preparation, not a browser conflict timeout.

| Gate | Result | Private local log |
| --- | --- | --- |
| Node/actual-Chrome controls | 102 passed, no failure/skip/cancel/todo | `/tmp/coding-reviewer-local-controls-2080874-c83572de.log` |
| Strict learner proof | passed | `/tmp/coding-reviewer-local-learner-types-2080874-7c1cbb73.log` |
| Strict candidate proof | passed | `/tmp/coding-reviewer-local-validation-types-2080874-2399dcaf.log` |
| Full web strict types | passed | `/tmp/coding-reviewer-local-web-types-2080874-4d33d4b5.log` |
| Coding-surface strict types | passed | `/tmp/coding-reviewer-local-surface-types-2080874-4a97b769.log` |
| Seven changed paths, unsuppressed lint | zero errors/warnings | `/tmp/coding-reviewer-local-lint-2080874-9689a8e2.log` |
| Coding-surface regressions | 465 passed | `/tmp/coding-reviewer-local-surface-2080874-568c6aa5.log` |
| Affected web regressions | 358 passed / 35 files | `/tmp/coding-reviewer-local-web-2080874-8eb9f9e3.log` |
| Quiz/Grading contracts | passed | `/tmp/coding-reviewer-local-neighbors-2080874-d30b7fa1.log` |

This neighbor entry is `pnpm grading:validation:contracts`, not the whole Quiz
browser/live-AI suite or a new complete API solution/security qualification.
No backend source changes in this slice. The preceding backend repair keeps
its own recorded full solution/security results; commit identities are not
relabeled. The browser implementation's raw history check uses the actual
API-wide enum contract (`Finalized`), not the host's normalized `finalized`.

## Application and final audits

### Initial official failure, before the new observation

`host-official-DmcYAB` / `candidate-hk8GYk` fails, exit 1/no signal. Source is
`b3439b761050e8e7be02dc56a5631adb50bd3eda` plus its captured worktree. Private
log: `/tmp/coding-ui-denial-official-2092709-31065b88.log`. The API build passes
in 6m17.40s, zero warnings/errors. All four course-navigation preflights run,
then the first function learner page fails the unchanged shared 120-second
workspace/editor readiness deadline. The screenshot shows `Loading IDE...`,
not the solving surface; no individual runtime-start POST appears in that log.
No student program or new stale-review observation is reached.

The report has 82 source/built hashes, one failure capture, zero complete case/
flow rows and two errors. The second error (missing cancellation observations)
results from stopping before the submission/review flows, not an independently
observed cancellation defect. Private markers, surviving workers and cleanup
errors remain zero; the owned tenant is archived and reset completes. The
candidate is nonpassing and promotes no source row. Preserve this as a real
failed application observation; a warm reload/diagnostic is not a replacement
green gate and the readiness budget must not be increased.

The failed-evidence audit passes with 82 exact source/built comparisons,
the exact nonpassing private candidate, one valid PNG and owned cleanup.
Raw report SHA-256:
`154d41e3683f8daf675281fb7f0dbb8e077a6d0612aef63de52cf8c8d13b5f92`.
Its log has zero `Request Error:` entries; that is not a repair or waiver of
the separate shared-instrumentation privacy blocker.
An earlier cleanup-audit invocation runs while the following diagnostic owns
a fresh scenario manifest, so its absent-manifest assertion fails. Running
that audit after the diagnostic's own reset verifies cleanup and all 82
hashes. That timing error is not evidence that the original reset failed.

The owning mechanism remains unverified after short actual-browser
diagnostics using the existing protected web lab. They capture only network/status
metadata, hydration/output state and private local diagnostic errors. No
student/compiler execution is needed to distinguish startup from runtime.
An initial diagnostic wrapper has an incomplete PATH (`spawn pnpm ENOENT`)
before any scenario preparation. Its own known process is terminated after
verifying the exact script path; this is an environment/bootstrap failure,
not a product reproducer. The corrected wrapper uses the installed pnpm shim,
without changing any repository command or source.

A Chrome diagnostic (`/tmp/coding-hydration-host-2113533-e99ae4b9.log`,
`/tmp/coding-hydration-diagnostic-2113544.json`) starts the same ordinary lab,
whose own exercise validation still uses its normal compiler. No learner Run
command is issued. The first visit shows the solving surface in 5.2 seconds,
cross-origin isolated, without a service-worker controller, page/console
errors or failed requests. Both observed Server Action POSTs complete with
HTTP 200 and reset succeeds. Diagnostic SHA-256:
`5b59d79d781b624b29c4037083f7e7217ec86dc624d78b9b2eb0978b1e41657e`.
This only establishes workspace appearance, not the complete editor/command
readiness oracle or an academic pass. Chrome is not the original host's
default Playwright browser; the following contrast uses that exact browser.
The installed Next version matches the preceding successful official run
(16.4.5); there is no evidence for a version-upgrade explanation.

The exact-default-browser contrast also shows the workspace in 5.4 seconds,
with completed HTTP-200 Server Actions, isolation, no service-worker controller,
no page/console/network errors and successful reset. Its private artifacts are
`/tmp/coding-hydration-host-2118945-402f5564.log` and
`/tmp/coding-hydration-diagnostic-2118956.json`, SHA-256
`44240ac3fb9301c2178f01ab67b1dbd48ed192437b3b534f3acbef2fb122b9d2`.
Neither contrast reproduces the complete original preflight sequence or
qualifies editor/command readiness. There is no supported browser-engine
attribution or durable repair claim. `CS-HOST-INITIAL-SOLVING-READINESS`
retains this current-core investigation, separate from C3, prior Suspense,
SDK boot and shared-log findings. The following unchanged complete replay
uses no browser change, retry loop, deadline increase or relaxed oracle.

### Unchanged full official replay passes

The complete original entry is repeated once without a code, browser, deadline,
fixture or assertion change. `host-official-vRlSAF` /
`candidate-RsWwkh` passes, exit 0/no signal, at actual source
`b3439b761050e8e7be02dc56a5631adb50bd3eda` plus its captured worktree. Private
log: `/tmp/coding-ui-denial-official-2123461-6cb1f8c7.log`. The API build
passes in 8.97s, zero warnings/errors. The first full learner editor/command
readiness check completes in 1.958s. This is not a demonstrated startup fix:
the original failure and its unverified mechanism stay open.

- All 21 original cases and eight complete flows pass: four ordinary and four
  technical, retaining exact capture/retry, frozen files/revision/round,
  withholding, review/release and fresh-session learner feedback.
- Four new observations pass, function/standard-io with correct work on English
  routes and incorrect work on Portuguese routes. Each uses two independently
  authenticated contexts of the same Member owner, loaded before the first
  ordinary review. The second's conflicting feedback is visibly rejected and
  retained unsaved; a separate valid API probe returns HTTP 409. After each
  rejection, owner/learner runtimes, independent submission and queue match
  their canonical snapshots. One round, first result and withholding remain.
- Reload restores the selected frozen source and first finalized form, with
  the canonical score/feedback disabled and the error gone. The stale context
  is then closed; the original reviewer context performs the existing explicit
  release. Fresh learner feedback/reload still pass. This is not a separate
  release-race or a command executed from the recovered context.
- All eight prior reviewer-local observations, four actual standard-io
  consoles, selection/reload/return, four narrow contexts, supported themes,
  frozen feedback and no local academic mutations remain mandatory and pass.
- Preserve the 28 same-tenant API/36 UI denials, 16 inactive API/20 UI denials,
  ten scoped learner reads and the 32 tenant API/40 UI denials before and after
  actual release, including both authorized released-result positive controls.
- The independent audit matches 82 source/built hashes, all 188 unique nonempty
  PNGs, the exact private candidate and owned manifest/lock cleanup. The owned
  access tenant is verified archived/inactive. Raw report SHA-256:
  `b83392cec62f550b5eb135f3365b0aeaef09b9d334a88a78cbd706e44d5f1047`.
  There are zero reported browser/private-marker/worker/cleanup errors.
- One `Request Error:` log entry leaves shared logging privacy unwaived. It is
  neither one proven separate disclosure nor a repair. No credential/raw
  response is copied into documentation or candidates; local artifacts remain
  mode 0600 and canonical status remains unchanged.

All eight new conflict/reload captures are visually inspected. They show the
correct 100/0 results and selected frozen source, retained conflicting feedback,
visible rejection, and canonical finalized form after reload. This is not
independent human, narrow conflict, complete translation or general UX approval.
`CS-HOST-STALE-REVIEW-RECOVERY-UX` records the technical evidence-key wording,
stale queue/history until reload and missing explicit recovery action for
phase 06. The actual grade/conflict/draft/recovery safety gates are not deferred.

### Unchanged full practice replay and final audits pass

`host-solving-inE5eN` / `candidate-KXZuyp` passes the existing complete
practice entry, exit 0/no signal, at the same source commit plus its captured
worktree. Private log: `/tmp/coding-ui-denial-practice-2176045-748e2f42.log`.
The API build passes in 9.79s, zero warnings/errors. All eight original cases,
four natural-navigation and twelve theme/diagnostic observations pass.
There are zero academic/authoring mutations during practice and zero reported
browser/private-marker/worker/cleanup errors. The exact audit matches all
31 source/built hashes, 40 unique nonempty PNGs, the private candidate and
owned manifest/lock cleanup. Raw report SHA-256:
`236dcf30ea78076c24ca529088891d1296624151f84b3a81baa7db74ff5a33de`.
Its zero `Request Error:` entries do not waive the separate logging blocker.

Re-auditing the official result after practice still matches all 82 hashes,
188 captures, its exact candidate and owned tenant archive/reset. The combined
113 hash comparisons are scoped comparisons, not 113 distinct files. Neither
candidate promotes canonical capability status.

Final strict learner-proof, candidate-proof and full-web typechecks and the
same seven-path unsuppressed lint all exit 0/no signal. Their private logs are
`/tmp/coding-reviewer-stale-final-learner-types-2190373-b37ae498.log`,
`/tmp/coding-reviewer-stale-final-validation-types-2190373-74411b8b.log`,
`/tmp/coding-reviewer-stale-final-web-types-2190373-5333c033.log` and
`/tmp/coding-reviewer-stale-final-lint-2190373-879082e6.log`.
The source/link audit also exits 0: 18 allowed files (seven proof/contract/test
sources, eleven documents), zero prohibited added patterns and no production
owner or SDK changes. It checks file targets, not Markdown anchors. After both
owned stacks stop, independent bind probes succeed for ports 3000 and 8080 on
both `127.0.0.1` and `::1`; each socket is closed and no process is killed by
the probes. These final gates do not rerun a production Next/native build,
whole API solution, all security suites or CI for this test-only slice.

## Remaining acceptance

Actual groups, simultaneous requests, distinct staff, broader access and
failed-editor/boot, regrade/override/weighted gradebook, human and CI acceptance
remain separate. C3 remains nonpassing under its existing named deferral.
Shared request-error logging privacy remains an unwaived final safety blocker.
No canonical capability promotion or whole-03/04 closure is implied.
