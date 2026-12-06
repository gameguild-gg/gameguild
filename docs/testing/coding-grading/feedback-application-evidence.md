# Frozen Code feedback and diagnostic theme evidence

Recorded: 2026-12-06. Row: 03-B2 with E2E-04. Decision: CS-ADR-086.
Source: `feature/coding-grading`, `5692dc1c090fbe00050164706892217d01e30937`
plus each report's captured worktree. Status: 21-case official qualification,
eight-case practice qualification and owned local repairs pass.
No canonical, human or whole-phase acceptance is inferred.

## Contract and boundary

- An explicit canonical `files: {}` submits the unchanged frozen starter. It
  is valid even if that starter produces a wrong answer. The reviewer must
  not claim that no student program exists or invent submitted files.
- Use `parseCodeSubmissionEnvelope` from the existing adapter: absent/invalid
  envelopes become an explicit review error, not an empty delta. An
  intentionally empty changed file remains changed. No compatibility branch
  or response version is added.
- Passed/failed/stale practice text remains literal, with semantic colors
  readable at >=4.5:1 in both existing host themes. The test measures actual
  browser colors/opaque ancestors, including browser conversion of OKLCH;
  it does not assume white backgrounds or replace real result labels.
- Source remains frozen/read-only. The proof attempts a harmless insertion
  and rechecks the actual visible source. Official grade/release/retry oracles
  remain unchanged, including all 21 IDs and eight correct/wrong/technical
  flows. The original eight practice IDs remain mandatory.
- B2 observations are required by the source oracles and strict candidate
  projection. They are read as explicit enums/numbers/booleans; the candidate
  retains its existing metadata/hash allowlist. Source code, payloads and
  arbitrary metadata are not projected.
- Allowed product owners: existing reviewer host/frozen-response reader and
  `learner-solving.css`. No SDK/IDE, executor, backend, platform, schema,
  migration, auth, dependency, `.env`, bundler or runtime-budget change.

## Independent REDs and minimal repairs

1. Reviewer tests fail before repair: the existing warning says no student
   code, while absent/missing-files/malformed/foreign envelopes are treated
   as unchanged code. Six selected assertions fail. The array-input error
   was already rejected by the old reader but did not use the current
   canonical response contract. The new reader uses the existing strict
   adapter parser, rather than adding another parser.
2. An actual Chrome stylesheet control independently fails before the color
   change: the light passed label measures 1.74:1 against white, below 4.5:1.
   A first class-based color repair passes both host themes. An independent
   compatibility control then exposes its unthemed dark-fallback regression:
   the passed label measures 2.79:1. This failure is not waived or moved to 06.
   After the official run ends, repair only the stylesheet using the already
   established `color-mix` pattern with the consumer foreground and semantic
   accent; absent foreground preserves the original dark-default color. Both
   host themes and all three standalone states now pass the Chrome control.
3. Unsuppressed lint exposes an existing rejected-promise path in the touched
   reviewer reader. A new selected assertion independently reproduces
   infinite loading plus an unhandled rejection. The minimal handler displays
   the read failure and preserves the existing unmount guard; no retry, empty
   response fallback or error suppression is added.
4. Initial lint rejects unnecessary non-null assertions and Array.isArray's
   mutable-any narrowing in the new observer/contracts. Remove assertions and
   use a readonly-unknown array guard; never relax types or lint rules.

## Local gate results

- Surface strict types and all 465 tests in 33 files: exit 0, no skips/failures.
- Web host regression: 385 tests in 19 files, including the reviewer alias,
  canonical reader and learner released feedback with an unavailable editor;
  exit 0. Log: `/tmp/coding-feedback-web-3443157.log`, mode 0600.
- Final combined 60 contract/oracle/observer/catalog/legacy/privacy controls:
  exit 0, zero failed/skipped/cancelled. The stylesheet/browser control checks
  nine theme/state combinations, known contrast bounds, alpha composition,
  refusal of unsupported opacity and restoration after observation failure.
- Narrow learner/validation proof types and 15-source-path unsuppressed lint
  pass. Lint uses `--no-inline-config --max-warnings=0` and the established
  independently empty suppression file, not the repository baseline.
- Final full-web types: exit 0 after both stacks stop, with
  `NODE_OPTIONS=--max-old-space-size=8192`. This is a heap ceiling, not RAM/swap
  preallocation. Log: `/tmp/coding-feedback-types-3487638.log`, mode 0600 and
  empty output. No production-web or actual remote CI build is inferred.

The final pure/Chrome selection is:

```bash
node --test --test-concurrency=1 \
  apps/web/scripts/coding-feedback-contracts.test.mjs \
  apps/web/scripts/coding-feedback-contrast.test.mjs \
  apps/web/scripts/coding-learner-browser-contracts.test.mjs \
  apps/web/scripts/coding-cycle-core-contracts.test.mjs \
  apps/web/scripts/coding-cycle-worker-control.test.mjs \
  apps/web/scripts/coding-cycle-cancellation-control.test.mjs \
  apps/web/scripts/coding-validation-catalog.test.mjs \
  apps/web/scripts/coding-validation-evidence.test.mjs \
  apps/web/scripts/coding-validation-legacy-map.test.mjs
```

## Application gates

The private local `/tmp/coding-feedback-gate.mjs` invokes the existing official
core entry and original practice entry, one owned stack at a time. It captures
new mode-0600 logs and asserts the actual exit/signal; it is not a supported
scenario lifecycle CLI. Existing API/web ports must be free; no user process
or retained human scenario is stopped/reset implicitly.

### Official qualification

The existing full core entry exits 0, signal null, with all 21 retained cases
and eight correct/wrong/technical flows. Both families observe truthful
unchanged-starter notes, absent notes for changed code and unchanged visible
source after a real keyboard insertion attempt. All withholding, retry,
canonical response rejection, worker/timeout/cancellation, frozen identity,
review/release and new-session feedback assertions remain mandatory and pass.

- Report: `apps/web/test-results/coding-surface-refoundation/host-official-Vofdje/report.json`.
- Raw SHA-256: `5b1abee55c6309b65fd56d535152debbb35ac0283ae6b0266ba7299cb37350ce`.
- Exact candidate: `candidate-1scN3r`.
- Log: `/tmp/coding-feedback-official-3444014.log`, mode 0600.
- Auditor: `/tmp/audit-coding-feedback-host.mjs`, exit 0, all 26 recorded
  official source/built hashes match, all 36 captures exist, exact private
  candidate matches, no owned manifest/fault directory remains.
- API build: 8m46.49s, zero warnings/errors, one MSBuild worker and four .NET
  processors. This is an API build, not fresh full-solution/backend-unit proof.
- The scoped official sources are unchanged after the completed entry. The
  stylesheet-only fallback repair follows that run and is qualified by the
  separate final Chrome/practice gates; the official report does not certify
  the learner palette or record its stylesheet hash. No report is relabeled.

Inspected both function unchanged-starter theme captures and the I/O light
capture: the note is legible, the actual frozen `999` starter remains visible
and Monaco explicitly rejects insertion as read-only. The I/O wrong-answer
released capture shows 0/100 and matching feedback while the editor is still
Loading; this is not a failed-editor transport proof. Some other grader
controls have weak dark text in
the controlled-root-class capture. This is not full-host theme acceptance or
yet proof of a product defect: B3 must reproduce through supported application
preferences/fresh navigation before attributing host versus control behavior.

Five request-error entries leave the shared logging-privacy blocker open;
their count is not five independently proved disclosures or a new causal
diagnosis. Raw output stays private; this repair does not change instrumentation.

### Practice qualification

The original practice entry exits 0, signal null. All eight original cases
pass with owner 200/learner 403 protected-definition reads for both families.
There are zero academic/authoring mutations during practice, private leaks,
uncaught browser errors, surviving client workers or cleanup failures. Twelve
actual observations independently measure the current stylesheet:

| State | Light contrast | Dark contrast |
| --- | --- | --- |
| Passed | 7.579:1 | 14.921:1 |
| Failed | 7.937:1 | 14.722:1 |
| Stale | 6.965:1 | 15.819:1 |

Both families report the same corresponding values, rounded here to three
decimals. These are scoped text measurements, not full-host theme or human UX
acceptance.

- Report: `apps/web/test-results/coding-surface-refoundation/host-solving-KuLqnx/report.json`.
- Raw SHA-256: `b67aed8cb63cedce552872a71aad4171f1d2ea7049b14affe85aba6ae60d81d7`.
- Exact candidate: `candidate-nM5BMW`.
- Log: `/tmp/coding-feedback-practice-3481742.log`, mode 0600.
- Auditor: `/tmp/audit-coding-feedback-host.mjs`, exit 0, all 24 recorded
  practice source/built hashes match (including the final stylesheet), all
  36 captures exist and the exact private candidate matches.
- API build: 11.38s, zero warnings/errors. No backend source/unit/solution
  acceptance is inferred from this incremental API build.
- Inspected `function-feedback-passed-light.png`,
  `function-feedback-failed-light.png`, `standard-io-feedback-stale-dark.png`
  and `standard-io-results-320.png`: result/warning text and expected/actual
  values are legible, including the narrow view. Header/full-page observations
  remain B3 work rather than a global layout pass.

The repeated official audit still matches all 26 scoped paths after this API
build and stylesheet repair: 50 combined comparisons, not 50 distinct files or
an exhaustive whole-worktree hash. Both exact candidates and logs remain mode
0600. Owned manifests/fault directories are gone and ports 3000/8080 are free.
Persona accounts follow the existing signup-only/no-account-deletion lifecycle;
unrelated data, user processes and Docker infrastructure are not removed.
Zero practice request-error entries do not repair the shared privacy blocker.

## Final documentary and scope audit

`git diff --check` passes. The local Markdown link audit checks 115 documents
and 648 relative file/anchor links without errors. Canonical capability status, backend,
SDK/IDE/executor, dependency manifests, `.env` and dev scripts remain unchanged.
The recorded raw-report SHA-256 values and source identities are not rewritten.

## Preserved limits and next work

Component proof of released feedback despite an editor loading failure is
retained. Healthy-browser captures and transient Loading do not establish a
real failed-editor/runtime transport path. Keep that qualification distinct.
The original C3 offline failure and `CS-HOST-REQUEST-ERROR-PRIVACY` remain open;
this reviewer read catch does not repair global preferences or observability.

03-B3 owns natural navigation/access/viewport checks, including reproducing
the prior full-page sticky-header and current controlled dark-grader capture
observations before attribution. The two named B2 findings are locally
qualified, not a blanket closure of B2/03-B or parts 03/04.
Public blocked boot, regrade/override/gradebook, human academic review,
production-web/root orchestration and actual remote CI stay unqualified.
No generated report promotes the canonical capability status automatically.
