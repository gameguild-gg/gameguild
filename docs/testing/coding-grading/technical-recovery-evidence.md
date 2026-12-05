# Technical outcomes and recovery qualification

Date: 2026-12-05. Slice: 03-B1 with E2E-03/04, decision
[D-04-17](../../plans/coding-assessment-and-code-studio/04-end-to-end-validation/DECISIONS.md#d-04-17-distinguish-student-outcomes-from-unavailable-official-execution).
Source: `974e0ef07d095ee97ba67fd0551d5bf93d8b306d` plus the current worktree.
Previous [authoring qualification](./authoring-evidence.md) remains separate;
the failed complete C3 oracle is not rerun, waived or promoted here.
The captured work was subsequently committed in `8bb8e44300`, `99617d7f44`
and `0d70b487bd`. This record retains its actual earlier source identity.
The [subsequent application extension](./technical-application-evidence.md)
owns the current four-case COMPILE/RUNTIME qualification and stronger source
oracle; it does not rewrite these historical nine-case reports.

## Contract and bounded repair

The user approved distinguishing errors in student code from infrastructure
failures. The old official receipt returned only booleans: compilation/link
errors were legitimate failed tests, but their category was lost before the
adapter could retain it in released feedback. Four independent compiler/link
assertions reproduced the loss (`/tmp/coding-technical-red.log`, exit 1).
Those old score outcomes are preserved, not inverted to make a fixture pass.

The one current schema-1 receipt now requires `outcomes`, not `passed`:

| Category | Evidence | Academic interpretation |
| --- | --- | --- |
| `passed` | successful execution meeting the test contract | earns the frozen group's weight |
| `wrong-answer` | executed program/function did not meet its assertions | does not earn that group's weight |
| `compile-error` | structured terminal compile phase and nonzero exit | identifiable failure in student code |
| `link-error` | structured terminal link phase and nonzero exit | identifiable failure in student code |
| `runtime-error` | unexpected program exit or missing function-test protocol | identifiable runtime failure, not a wrong answer |

No compatibility version/fallback is added. Both TS and C# reject unknown or
infrastructure/cancellation categories, wrong request/hash/count, boolean-only
receipts, private diagnostics and extended transport fields. The executor
requires one actual tool observation per test group; unexecuted cases cannot
be converted into student results. Legitimate explicitly expected nonzero
exits remain valid. The public structured phase and function-test parser are
used; raw exception/diagnostic text never selects a student category.

Worker/capability unavailability, cancellation, missing lifecycle evidence and
budget failures produce no receipt or arbitrary grade. Existing separate
preparation/program/output budgets remain intact. The adapter also checks
cancellation after the worker completes, before calculating a result.
Feedback contains only fixed category wording, never private names, expected
values, student/compiler output or private test counts.

Production changes belong only to `grading-executor-code` and the CodeAdapter.
There is no Emception SDK/IDE, generic grading production, platform module,
authentication, schema/table, migration, generated-client or dev-mode change.
Both worker and API must consume the matching current build.

## Recovery and immutable capture

`workbench-session.test.ts` adds four controls per family: unavailable runtime
keeps the result absent and retains editable bytes; cancellation waits for
actual settlement before another run; an older actor/revision's late result
cannot enter its successor; failed teardown prevents further acquisition.
Submission remains independent of local execution, and a user-triggered retry
can recover after an ordinary acquisition failure, not a failed cleanup.

`submission-intent.test.ts` additionally captures distinct real function/StdIO
source buffers, mutates the editor for another actor/revision, and verifies
the original serialized response/key and independent receipt confirmation.
These are local object/session controls, not HTTP authorization acceptance.

The first added recovery test attempt had four test-oracle mismatches: the
assertion used the wrong exception matcher and expected the unwrapped cleanup
cause rather than the contract's retained wrapper/cause. The tests now assert
exact messages, cause and state; no surface production behavior was changed.
Keep `/tmp/coding-recovery-workbench.json` as that initial failed attempt.

## Executed local gates

- Surface: 465 tests passed, zero failures/skips;
  `/tmp/coding-recovery-surface.json`.
- Executor: 88 Vitest and 170 Node controls passed, zero failures/skips;
  `/tmp/coding-technical-executor-final.log`. Includes a fresh owned bundle build.
- CodeAdapter: 276 tests passed, zero failures/skips, warning-as-error build;
  `/tmp/coding-technical-api/code-outcomes.trx`.
- Assessments: 463 tests passed, zero failures/skips, warning-as-error build;
  `/tmp/coding-technical-api/assessment-outcomes.trx`. Six two-family runtime
  controls preserve student categories through review/withholding/release;
  four reject unavailable/cancelled execution without an academic result.
- Web: 370 selected consumer tests passed, zero failures/skips;
  `/tmp/coding-recovery-web.json`. The two new capture assertions are included.
- Catalog: 15 controls; learner/official host contracts: 11 controls;
  executor migration/consumers: 28 controls. Each command exits 0 with no skips.
- The mandatory security selections pass unchanged: Authorization 176,
  Authentication 177 and API architecture/security 372. TRX files are
  `/tmp/coding-technical-api/{authorization,authentication,api-security}-outcomes.trx`.
  These are focused suites, not a claim that every security test was rerun.
- `pnpm grading:validation:contracts` exits 0: 42 lab, 39 Node, 16 grading,
  12 Quiz-adapter and 10 backend Quiz-contract checks. The last ten overlap the
  full Assessments suite and are not additional distinct cases.
- Strict surface/executor, learner-proof, validation-proof and full-web types
  pass, including the full-web rerun after browser teardown. Exact changed
  source/test lint passes with `--no-inline-config --max-warnings=0` and an empty
  suppression file; the last browser-budget test edit was rerun separately.
  Initial outside-base-path lint warnings were a command-directory error,
  corrected by running the root configuration from its actual root, not by
  ignoring files or suppressing warnings.

Bootstrap failures are not product RED evidence: the restricted NuGet audit
request and VSTest/child-process EPERM failures were retried with the required
network/local-process access. Warnings, vulnerability checks, sandboxed Chrome
and test assertions were not disabled. The temporary Corepack shim selects
the repository-pinned pnpm 10.34.6; no global install or package dependency changed.

## Real native evidence

`test:runtime` passed all 21 serial controls, exit 0, no forced signals or owned
survivors. It uses the compiled private package and verified local toolchain,
not a source alias, stub compiler or new IDE release:

- `test-results/execution/package-aMZz46/report.json`: three unchanged
  unavailable-capability controls, including failure after program entry;
  no receipt, no arbitrary zero grade.
- `test-results/extraction/package-LACbjf/report.json`: all 12 retained
  correct/wrong/compile/link/empty/nonzero/C/C++ function controls. Their
  passing/failing grade contributions remain unchanged; failures now retain
  their student category.
- `test-results/technical/package-gXqqrw/report.json`: both families'
  `CG-*-COMPILE-001`, `CG-*-RUNTIME-001` and `CG-*-TIMEOUT-001`, six controls.
  Explicit unexpected exits retain `runtime-error`; infinite programs are
  stopped without a receipt. The exact failure remains the existing sanitized
  `WebAssembly evaluation` / `execution-failed` transport diagnostic.

Those paths are relative to `packages/features/grading-executor-code`. Each
report records request/manifest hashes, expected and observed categorical
outcomes, cleanup and the actual commit/worktree/source/build fingerprints.
Reports contain no source buffers or private expectations.

`GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL=chrome pnpm --filter
@game-guild/grading-executor-code test:runtime:api` also passes ten controls
through the actual C# executor and built Node/browser transport, with a
warning-clean probe build. Its six additional cases exercise both families'
compile/runtime failures and unavailable assets; the four earlier unavailable
capability controls remain. See `/tmp/coding-technical-backend-transport.log`.
This test-only probe is not the authenticated application HTTP boundary.

## Actual application replay

The user explicitly approved resetting the retained synthetic `basic-coding`
scenario on 2026-12-05 and confirmed that this is unreleased test data. The
retained manifest's pre-reset SHA-256 was
`1d893f405ee5496f754ffd9e3439877a66db84ebe7f5660e230692cd0c3540b1`.
Reset used `openCoreCodingLab().reset()` and the existing protected web UI,
not direct database operations, another CLI or deletion of unrelated fixtures.

The temporary `/tmp/coding-recovery-hosts.mjs` owns one existing supervisor,
sets its official worker paths, performs that approved reset, and invokes the
unchanged `coding-cycle-core-browser-e2e.mjs` and
`coding-activity-browser-e2e.mjs` sequentially. Its exit is 0. The API and
executor builds are warning-clean. The supervisor uses lean `dev:fast`
with Turbopack; no development command, bundler or authentication behavior changed.

| Source report | Existing complete oracle | Sanitized candidate |
| --- | --- | --- |
| `host-official-Limng6/report.json` | all nine original IDs, four function/StdIO correct/wrong flows, immutable capture and lost acknowledgement/retry, one attempt/round, frozen review after republication, withholding, release and refreshed/new-session learner result | `candidate-EfDn2u` |
| `host-solving-8jeiCE/report.json` | all eight A3 IDs, real public/personal practice, actor/context/cancel/cleanup checks, both families' owner-200/learner-403 reads and 24 layouts/captures at 1440/390/320 | `candidate-EKh2xW` |

Reports are under `apps/web/test-results/coding-surface-refoundation`;
candidates are under `apps/web/test-results/coding-grading-validation`.
Both original source oracles have zero browser errors, private leaks, surviving
runtime workers and cleanup failures. That scope does not assert an error-free
global server log; the separate observation below must remain visible.

The same-agent Auditor reapplies both original validators and candidate mapper,
checks 21 native observations and matches all 75 recorded source/built hashes
(36 native comparisons, 19 official, 20 solving). See the read-only
`/tmp/audit-coding-recovery.mjs` and `/tmp/coding-recovery-audit.json`. Raw report
SHA-256 values:

- Official: `99cd11467888e442d14266e19a09ad49b4fa56919e81fdbe932f34502d803d75`.
- Solving: `d1d01cc22fb2b4f1baa23aa2816fee2cac47d5c3a0470a908e2015693e1dc142`.

The owned lab manifest is removed after teardown, both owned API/web processes
stop normally, and the existing Docker infrastructure is left intact. The
Auditor inspects `function-incorrect-ready.png`,
`function-incorrect-released.png` and `standard-io-results-320.png`. The released
score/feedback is present, but the known unchanged-starter warning and pale
light-theme diagnostic remain 03-B2 defects, not polished UI acceptance.

## Additional host observation, not waived

During the official run, the server logs a destination-stream error after an
instructor release and while its context is closing. Exact abort/root-cause
attribution is not established. The browser/academic oracles still complete;
they do not inspect all server logs, so their pass cannot erase that observation.

More importantly, `apps/web/src/instrumentation.ts` records the complete request
headers, including a synthetic session cookie. It also forwards the request
unchanged when telemetry is configured. Its source SHA-256 is
`6f25d8fdd755dc4699d0cedc6a49a950252fea55a2bcc2b6a51cac2182be12ce`.
No credential value is copied here or into a candidate. The raw
`/tmp/coding-recovery-hosts.log` is retained with mode `0600` and must not be
uploaded or attached unredacted.

`CS-HOST-REQUEST-ERROR-PRIVACY` belongs to the shared web observability owner:
reproduce request-error logging, redact credential-bearing headers/query data
before either sink, and regress telemetry success/failure and ordinary logging.
The instrumentation is not changed in this executor slice. This is an open
privacy/safety blocker for final host/03/04 acceptance, not a new exception under
the unrelated deferred C3 preference finding. Independent bounded coding checks
do not authorize a waiver.

## Named scope and remaining acceptance

The native and transport layers do not themselves close a catalog case whose
oracle requires authorized application endpoints, instructor/learner UI,
persisted academic identity and release. Required source-driver integration
for the named technical cases remains explicit. Original eight solving and
nine official-cycle cases must keep their complete oracles; a bounded happy
path cannot substitute for COMPILE/RUNTIME/TIMEOUT/CANCEL/WORKER/SUBMISSION.

The bounded executor/adapter repair and unchanged official/practice replay are
qualified. Full 03-B1 still needs the named technical cases at the authorized
application boundary, including cancellation, worker failure and retained retry
identity; the original positive oracles cannot substitute for them.
Access/regrade/override/gradebook, failed C3, the new host privacy blocker, human
academic/UX review, final source-matching builds, root orchestration and remote
CI remain separate obligations. No canonical status is promoted. In particular,
a runtime code error is not the same as an absent runtime capability; only
structured successful transport can establish a student outcome, and a
cancelled/unavailable operation cannot fabricate one.

Final structural checks: `git diff --check` exits 0;
`node /tmp/audit-coding-current-links.mjs` checks 109 Markdown documents and
570 relative links/anchors with zero failures. The source/hash audit confirms
no Emception, instrumentation or canonical-capability-status edit. Listener
inspection after teardown confirms that neither port 3000 nor 8080 remains
owned by the validation stack. No commit, push or PR is performed in this slice.
