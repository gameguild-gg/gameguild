# Reviewer local execution evidence

Date: 2026-12-08. Owner: 03-B3 / E2E-03/04, CS-ADR-095.
Status: bounded strict/local-runtime qualification and both complete host audits pass.
Baseline: `b03bd9af3f3c763a5c1d3344bbb981e97c96d9ad` plus the captured worktree,
not an earlier tenant report.

## Scope and invariants

Use the existing official two-family course, Member personas and selected frozen
responses. Require eight observations (family/locale/correct-or-incorrect), all
three frozen cases including the private case, correct local estimates and the
explicit nonofficial label. Inspect wrong-answer diagnostics and actual runtime
startup/cleanup. Local commands must not alter the review form, official owner/
learner snapshots or queue, or send mutating first-party HTTP requests.

Standard-io additionally exercises the actual console: empty input exits 1;
configured `2 3` input exits 0 and prints `5` or `999`, matching the selected
frozen response, with empty stderr. Function exercises use their existing test
harness and diagnostics; no transport `main()` is added. Selection/reload/return
must clear local output while retaining the academic identity and frozen source.

Keep all 21 official/eight practice cases, prior selection/viewport/theme/access/
tenant observations, private candidate rules and owned cleanup. No product,
SDK/IDE, backend/schema/auth, dependency, runtime budget or dev-script change is
planned. Current source provenance adds the existing execution/console owners;
old reports keep their original oracle/hashes and do not qualify this extension.

## Contract-first evidence

The direct terminal RED uses the full otherwise valid previous core fixture:

```bash
node --test --test-isolation=none \
  --test-name-pattern='B3 official oracle cannot certify reviewer execution' \
  apps/web/scripts/coding-cycle-core-contracts.test.mjs
```

It fails with `Missing expected exception`: one test/one assertion failure,
zero skip/cancellation, exit 1. Idle reviewer output previously sufficed for
the oracle. After adding the typed observation and independent counterfactuals,
navigation/core controls pass all 34 selected tests.

The unchanged full-candidate positive control independently fails before the
allowlisted mapper extension: zero promoted rows versus 21 required original
IDs. After the mapper change, all 49 navigation/core/candidate controls pass,
without failures/skips/cancellations. Raw new response, source and console
metadata is rejected by the existing candidate privacy control.

A first strict learner typecheck exposes three invalid negative-test object
constructions (TS2322); these are not behavioral REDs. Correct only test-data
construction/narrowing with ordinary `Reflect` and a narrowed local binding,
without casts, suppressions or relaxed types. Strict learner and candidate
typechecks then pass before implementing the browser behavior.

## Initial strict local gates

The nine gates in the sequential local supervisor complete with exit 0/no
signal. Node heaps use 4096 MiB except full-web types at 8192 MiB; these are
heap ceilings, not reserved RAM. .NET uses four logical processors, no shared
compiler/node reuse and warning-as-error builds. No heavy gate overlaps.

| Gate | Result | Private local log |
| --- | --- | --- |
| Node/actual-Chrome contract and observer controls | 96 passed; zero skip/cancel/todo | `/tmp/coding-reviewer-local-controls-1949638-871085ab.log` |
| Strict learner-proof types | passed | `/tmp/coding-reviewer-local-learner-types-1949638-ddda2e87.log` |
| Strict candidate-proof types | passed | `/tmp/coding-reviewer-local-validation-types-1949638-7ace9d1c.log` |
| Full web strict types | passed | `/tmp/coding-reviewer-local-web-types-1949638-88ae6691.log` |
| Coding-surface strict types | passed | `/tmp/coding-reviewer-local-surface-types-1949638-2fa118c1.log` |
| Seven changed script/contract paths, unsuppressed lint | zero errors/warnings | `/tmp/coding-reviewer-local-lint-1949638-a397bfc7.log` |
| Coding-surface tests | 465 passed | `/tmp/coding-reviewer-local-surface-1949638-13d81c4e.log` |
| Affected web tests | 358 passed / 35 files | `/tmp/coding-reviewer-local-web-1949638-a7a0a50f.log` |
| Quiz/Grading contracts | 54 web, 39 Node, 16 Grading, 12 Quiz adapter, ten C# tests | `/tmp/coding-reviewer-local-neighbors-1949638-1de79733.log` |

The neighbor command remains `pnpm grading:validation:contracts`, not a whole
Quiz browser or live-AI qualification. This slice changes no backend source;
the preceding domain repair retains its recorded full solution/security gates.

## Application failures and observer correction

### First real failure: unjustified diagnostic expectation

`host-official-DpbvB3` / `candidate-Ecll3f` fails, exit 1/no signal, after the first correct local
function execution and while opening the wrong function's first diagnostic.
Private log: `/tmp/coding-ui-denial-official-1960681-6b846a95.log`. API build
passes in 5m26.63s, zero warnings/errors. The report retains 75 hashes and 99
captures; only two initial capture cases are recorded, no complete current
official oracle is claimed. Zero private markers, surviving runtime workers
and cleanup errors; the owned tenant is archived and reset completes.
Raw report SHA-256:
`e64f841e1169d3277032b211571a75da821e1ed9dcfe303e1c3aa82fcb2337da`.
Its candidate has no passing source rows and does not change canonical status.

The observer requires the literal actual value `999`; the visible diagnostic is
`doctest: 1/1 test cases failed, 1/1 assertions failed.` Public SDK source
inspection (`testing/functional/harness.ts`, `testing/doctest/parse.ts` and
`testing/engine.ts`) confirms compact CHECK output is not parsed as the standard
location/expansion grammar, so only that count summary reaches the UI. The
extra missing-cancellation observation is a consequence of stopping before
the completed review/release flows, not a new cancellation defect.

The planned requirement is truthful wrong-answer diagnostics, not invented
expanded runtime values. Add an explicit observed format and strict independent
family/case/text controls before repairing the observer: successful cases have
no diagnostic; wrong functions retain the exact one-test/one-assertion summary;
wrong standard-io retains exact expected/actual stdout. Reject empty/generic,
compiler/runtime/timeout and falsely successful output. Preserve the initial
failure and record `CS-SURFACE-FUNCTION-DIAGNOSTIC-DETAIL` for phase 06; this is
not a claim that function actual/expected values are displayed, and no SDK
repair or broader human diagnostic-quality approval is implied.

Before the observer correction, an independent missing-format control fails
with `Missing expected exception`, exit 1/no skip/cancel. All 51 scoped core/
navigation/candidate controls then pass, including exact family/case diagnostic
text and rejection of false success, technical errors, generic text and wrong
values. Narrow learner/candidate types pass before the browser expectation is
changed. The observed format is explicit (none/summary/expected-actual), not a
manufactured expanded value. Both original source failures remain preserved.

## Current strict local gates

After the observer correction, all nine gates pass again, exit 0/no signal,
same resource bounds and no selected failure, skip or cancellation. No product,
SDK, fixture or budget was changed to satisfy the failed expectation.

| Gate | Result | Private local log |
| --- | --- | --- |
| Node/actual-Chrome controls | 98 passed; no skip/cancel/todo | `/tmp/coding-reviewer-local-controls-2001936-212d86b8.log` |
| Strict learner-proof types | passed | `/tmp/coding-reviewer-local-learner-types-2001936-12586c27.log` |
| Strict candidate-proof types | passed | `/tmp/coding-reviewer-local-validation-types-2001936-81885477.log` |
| Full web strict types | passed | `/tmp/coding-reviewer-local-web-types-2001936-372faf72.log` |
| Coding-surface strict types | passed | `/tmp/coding-reviewer-local-surface-types-2001936-2d0178b8.log` |
| Seven-path unsuppressed lint | zero errors/warnings | `/tmp/coding-reviewer-local-lint-2001936-80f6586f.log` |
| Coding-surface tests | 465 passed | `/tmp/coding-reviewer-local-surface-2001936-8ac51ecb.log` |
| Affected web tests | 358 passed / 35 files | `/tmp/coding-reviewer-local-web-2001936-3ddae16f.log` |
| Quiz/Grading contracts | 54 web, 39 Node, 16 Grading, 12 Quiz adapter, ten C# tests | `/tmp/coding-reviewer-local-neighbors-2001936-74740823.log` |

## Complete official application qualification

The unchanged official entry passes with normal web-lab preparation/reset and
real Member instructor/learner sessions:

- Private log: `/tmp/coding-ui-denial-official-2006761-e5cdf97f.log`, process
  exit 0/no signal. API project build passes in 7.99s, zero warnings/errors.
- `host-official-YcW604` / `candidate-mDlhyH`, actual source
  `b03bd9af3f3c763a5c1d3344bbb981e97c96d9ad` plus its captured worktree.
  Raw report SHA-256:
  `d9ae6562c75c91044f5196f740b0e4a30f6b8988f3fa5ff3ee9d24368d9e9373`.
- All 21 original cases, four ordinary and four technical complete flows,
  frozen revision/response/round, withholding, review/release and new-session
  learner feedback pass. No prior case or required negative is skipped.
- Eight reviewer full-test observations (both families/locales/responses) pass
  against each frozen submission's two public/one private cases. Correct work
  passes all three; wrong work fails all three. Local estimates/nonofficial
  labels are observed in test results, while the review form, owner/learner
  runtimes and queue stay unchanged. Every local command has zero mutating
  first-party browser requests and actual runtime startup/cleanup.
- Four real standard-io console observations retain empty-input exit 1,
  configured-input exit 0, actual stdout `5`/`999`, empty stderr and reachable
  channels. Functions use the test harness, not a standalone main. The format
  records four successful/no-diagnostic, two failed/summary and two failed/
  expected-actual observations; no expanded function values are claimed.
- Actual selection/reload/return clears local results and console while
  retaining the selected frozen source and official score. All preceding
  four narrow contexts, themes, API/UI negatives, inactive recovery, ten
  scoped learner reads, homes and content gates remain mandatory and pass.
- The same Member's tenant contrast still requires 32 protected API-403 and
  40 fresh UI denials before review/after real release, with both authorized
  original released-result positives. Existing 28 same-tenant API and 36 UI
  denials, plus 16 inactive API and 20 UI denials, also pass unchanged.

The terminal Auditor matches all 75 source/built hashes, 180 unique nonempty
PNG captures and the exact regenerated private candidate, with its complete
current source oracle true and canonical status unchanged. The owned access
tenant is verified archived; the manifest/operation lock are removed. Zero
observed private markers, active runtime workers, browser or cleanup errors.

Three request-error log entries do not repair or waive the known shared
instrumentation privacy blocker, nor establish three separate disclosures.
Raw logs/reports/captures remain private local artifacts, not approved uploads.

## Visual inspection and limits

Five new captures are inspected, without copying private images into docs/CI:

- `function-reviewer-diagnostic-en-US-incorrect.png`: selected wrong source,
  three failures, zero estimate and the actual summary-only diagnostic.
- `standard-io-reviewer-console-en-US-correct.png`: exact stdin and stdout `5`,
  completed exit 0 and the separate unchanged official form.
- `function-reviewer-local-pt-BR-correct.png`: the selected already-released
  correct response remains frozen/read-only and locally passes all cases.
- `standard-io-reviewer-diagnostic-pt-BR-incorrect.png`: wrong frozen source,
  expected `5` versus actual `999`, all cases failed and no official form change.
- `standard-io-reviewer-console-pt-BR-incorrect.png`: exact input, actual stdout
  `999` and completed exit 0, distinct from the local failed test comparison.

These are English/Portuguese route contexts, not full UI translation acceptance;
the package/host still uses English labels. The public/failed case list and
nonofficial footer are observed in the test-results view, not claimed persistently
visible after changing to program output. `CS-SURFACE-FUNCTION-DIAGNOSTIC-DETAIL`
and `CS-SURFACE-REVIEWER-LOCAL-OUTPUT-UX` retain the limited phase-06 work:
actionable function details, formatted durations, persistent nonacademic scope,
clear channel styling and input discovery before first execution. Floating
development/global chrome retains its separate existing finding.

The visible standalone `Run program` command on a function-only response is not
qualified by this test; functions run through the proved test harness without
a user-written main. Its optional direct-program shape/capability belongs in
phase 05, not an invented successful execution here. Only wide console execution
is observed; narrow contexts retain their existing idle-output/control/identity
checks. These captures and hit tests are self-audit, not broad human UX approval.

## Complete practice regression and cross-host audit

The existing whole practice entry also passes, exit 0/no signal:

- Private log: `/tmp/coding-ui-denial-practice-2048414-4d634910.log`. API
  project build: 8.48s, zero warnings/errors.
- `host-solving-cTDtdb` / `candidate-PpEs5h`, same source `b03bd9af3f` plus
  its captured worktree. Raw report SHA-256:
  `3b44dbe686bac183fa87a3784d1f2f2a432d5764c0fa61b977ae1a4e8a90d0eb`.
- All eight original cases, four natural navigation observations and twelve
  theme/state contrast observations pass. Zero academic/authoring mutations,
  browser errors, private markers, active runtime workers or cleanup errors.
- The Auditor matches all 31 source/built hashes, 40 unique nonempty PNG
  captures, the exact private candidate and its complete original source
  oracle. Canonical status is unchanged. Zero practice request-error entries
  is not a shared logging repair or waiver.

Repeating the official audit after practice still matches all 75 hashes, 180
captures and the exact candidate. Total: 106 scoped hash comparisons across
the two hosts, not 106 distinct files. The first failed source/candidate and
raw hash remain unchanged. No source, runtime/budget, case selection, grading
policy, SDK/IDE or product repair was required after the observer correction.

## Final self-audit and cleanup

The allowed-file audit finds exactly 18 changed files: seven existing proof/
contract/test sources and eleven plan/protocol/evidence documents. Zero new
loose types, suppression directives, required skips, production-owner or SDK
changes. `git diff --check` passes. The selected link audit resolves 242 local
file targets across 17 current/related documents with zero missing files;
this is not a new complete Markdown-anchor audit.

After both complete hosts, real bind probes confirm ports 3000/8080 free on
IPv4 and IPv6. Both owned supervisors, browsers and workers have finished;
no process was killed and unrelated Docker/services were left running.
Only docs changed after the final matching source/artifact audits. No native
SDK/IDE rebuild, production Next build, remote CI or human approval is inferred.

Proof/contract/test changes are committed in `20740cc7d1`. Both successful
reports and the failed attempt retain their actual source `b03bd9af3f` plus
the captured worktrees. The commit does not rewrite their identity or imply
a second application run at a later HEAD.

## Remaining acceptance

This slice does not close group/concurrent review, broader authoring/gradebook
negatives, failed editor/boot, C3, shared request-log privacy, human/CI or the
complete 03/04 plans. No canonical capability status is changed.
