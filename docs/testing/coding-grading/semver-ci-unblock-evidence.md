# Same-major semver CI repair

## Scope and authorization

2026-12-16, baseline `9047a9dc2e55e6a673880bb3045fe154ecb5fe00`, initially
clean. The user explicitly authorized a separately scoped semver upgrade to
unblock the dependency gate. [Bug #1575](https://github.com/gameguild-gg/gameguild/issues/1575)
is assigned to the authenticated contributor. Project #6 membership/fields
cannot be verified: the token lacks `read:project`; no scopes were expanded.

The [upstream advisory](https://github.com/advisories/GHSA-rfgr-cjwv-66j6)
identifies synchronous range-parser ReDoS, fixed in 5.7.3, 6.3.2 and 7.8.6.
The installed/locked baseline contains 5.7.2, 6.3.1, 7.7.2 and 7.8.5. This
repair keeps each consumer's existing major line, including the exactly pinned
7.7.2 consumer. It neither replaces consumer packages nor adds a runtime.

## Invariants and allowed files

- Only semver resolution changes in `pnpm-workspace.yaml` and generated
  `pnpm-lock.yaml`. Existing security patches and all unrelated resolutions
  must remain unchanged; audit exceptions/validator policy are out of scope.
- Extend the existing mandatory `scripts/ci/tests/dependency-security.test.mjs`
  and its `helpers/parser-resource-limits.mjs`. Tests use the actually installed
  consumer resolutions, ordinary public API behavior and bounded workers.
- No changes to product, authentication, global preferences, Emception SDK/IDE,
  grading, schema/migrations, dev commands, workflows or canonical capabilities.
- Update this evidence, the paired 03/04 states/ADRs/coordinators and the CI/Quiz
  evidence as needed. Do not relabel historical receipts or infer hosted success.

Dependency direction is unchanged: existing workspace consumers -> public
semver APIs within their original major. Security probes own no application
lifecycle. Existing protected web-lab tests remain the only scenario lifecycle.

## Atomic sequence and terminal gates

1. Specification/contract: preserve all three majors, ordinary comparisons,
   range/prerelease behavior and Unicode whitespace. The upstream regression
   proves the public comparator regex/safe-regex exports of majors 5/6 remain
   usable but are no longer invoked by range parsing. Major 7 does not publicly
   export `safeRe`; its regression uses the public long-prefix range APIs.
   Adversarial long inputs run in a bounded worker in every major.
2. Tests first: strict Node syntax, then the semver-named controls against the
   old graph, preserving independent version/regex/resource failures.
3. Minimal implementation: add only vulnerable-range overrides for majors
   5/6/7; regenerate/install with pnpm. Structured before/after lock inspection
   must reject unrelated resolution/importer/patch changes.
4. Quality gate: `pnpm ci:dependencies` with its unchanged frozen install,
   patched-byte checks and fail-closed audit; complete dependency-advisory and
   audit contracts; affected Coding/Quiz consumers and strict validation types.
   Run the unchanged basic Quiz smoke after installation and record exact
   source/worktree, candidates and owned cleanup.

No suppressions, ignored advisories, fake passes, selected skips in final
gates or timeout inflation. No production implementation precedes the tests.
Required authoring/C3, complete Coding full, human and official CI remain open.

## Execution ledger

- Before dependency edits, `pnpm grading:validation:contracts` passes at clean
  baseline: 92 web, 41 support/MFA, 16 grading, 12 Quiz adapter and ten backend
  contracts (171 total), no skips. Receipt:
  `/tmp/coding-quiz-current-contracts-AP009C/report.json`; source unchanged,
  16 source hashes, log SHA-256
  `b87d0e0d0245cb5c8ca175ec95b7be55ddbc21f254fe6ce6307fcd6c0bc4465c`.
- Both Node syntax checks pass before changing resolution. The original graph
  fails the corrected-version and upstream long-prefix checks for all four
  releases. Majors 5/6 also execute the poisoned public comparator regex. Five
  ordinary/major-policy controls pass. The first receipt
  `/tmp/coding-semver-red-20261216.log` retains two additional unqualified harness
  errors: major 7 does not publicly export `safeRe`. Those are not vulnerability
  REDs; the corrected test registers that public-export probe only for majors
  5/6 and retains the actual resource regression for every major.
  Every timed-out worker is terminated after the existing ten-second budget;
  no large-memory benchmark or private upstream import is used.
- Structured original lock snapshot:
  `/tmp/coding-semver-baseline-20261216.json`, original SHA-256
  `50afd404699f3c0f6cfa075f883533d0d634c935dcf4b3e6772ebf0967ebe198`.
- The corrected public-export controls independently fail in majors 5/6:
  `/tmp/coding-semver-regex-red-20261216.log` (two tests, both expected RED).
- Initial pnpm regeneration also changes 42 unrelated lock hunks (Babel/Next
  peers, tslib and lint resolution). Reject those changes, retaining only the
  generated semver metadata/references. The structured lock audit passes:
  44 unchanged importers, eight unchanged patches and 2,829 checked snapshots,
  plus seven independent rejection controls. Audit:
  `/tmp/coding-semver-lock-audit-20261216.json`; lock SHA-256
  `2352ae8adc281209a6b30021de9bbc977027723264b3ee1fe78a3945eb461511`.
  The first non-escalated audit stops on Git `EPERM`; its identical escalated
  replay passes, with no audit rule change.
- First complete dependency command: frozen install and fail-closed audit pass
  (one existing advisory, one verified mitigation), but the new installed-store
  probe finds abandoned 5.7.2/7.8.5 links and fails five controls. Preserve
  `/tmp/coding-semver-dependency-gate-20261216.log` as a failed whole command.
  `pnpm list semver --recursive --depth Infinity --json` proves all 44 active
  workspaces resolve only 5.7.3/6.3.2/7.8.6. Use that existing package-manager
  graph instead of orphan directories; test every actual root, reject missing
  graph/path evidence, and independently verify dependency/dev/optional edges.
  This changes no old installed-consumer probe for other dependencies.

The next whole dependency attempt also stays failed:
`/tmp/coding-semver-dependency-final-20261216.log`. The installer exports
`npm_config_lockfile_dir` for its copied audit lock, so the new `pnpm list`
probe sees no installed graph there and correctly rejects missing evidence.
Select the real repository lockfile explicitly for that read-only list command;
keep the actual audit's copied lock, process environment and validator untouched.
An attempted `--lockfile-dir` list option is unsupported by the installed pnpm
and remains a failed acquisition in
`/tmp/coding-semver-dependency-qualified-20261216.log`. The isolated verified
correction sets `npm_config_lockfile_dir` only in the list subprocess: all
44 workspaces/three fixed releases are observed and the parent's audit setting
is unchanged. No fallback to missing/partial evidence is accepted.

## Qualified maintenance and retained local failure

All receipts below retain baseline `9047a9dc2e` plus the exact four-file
resolution/security-test worktree, not a new clean commit or hosted CI run.
No production or validation driver was changed during the frozen gates.

The final active-workspace dependency attempt
`/tmp/coding-semver-dependency-verified-20261216.log` passes the audit and all
136 dependency/origin tests, including the semver controls. It then fails four
unchanged glob/minimatch checks against abandoned `minimatch@11.0.1` links.
Keep that whole command failed: `CI-LOCAL-ORPHAN-DEPENDENCIES` is an environment/
probe observation, not a semver mitigation or a demonstrated product failure.
No other dependency test or developer `node_modules` tree was repaired/pruned.

To distinguish the actual fresh-install contract, archive the tracked baseline
without `.git`, `.env` or local caches and overlay the four exact changed files
in a private `/tmp` copy. The unchanged **complete** `pnpm ci:dependencies`
passes there: 57 patch/attestation controls, 136 dependency/origin tests and
31 glob/minimatch tests; no failures/skips or lock changes. No test was removed,
filtered or weakened. Receipt:
`/tmp/coding-semver-clean-ci-OZTTKO/report.json`; log SHA-256
`3fd9350ce1dd7b921c83c53c52b5dc3fc4070761f9f6e4781fee626d8c4a94c1`.
After checking the four source hashes, remove only this owned 2.5 GB snapshot;
retain its log, report and `cleanup.json`. This is local clean-install proof,
not a GitHub job result or a passing whole command in the existing dirty store.

Independent Node resolution through each actual parent manifest also matches
the pnpm graph: 32 active consumers across 44 workspaces resolve only the three
fixed releases. Receipt:
`/tmp/coding-semver-consumer-resolution-audit-20261216.json`. The distinct active-
workspace scanner report and exact audit lock are retained in
`/tmp/coding-semver-active-audit-20261216/`: semver is absent; only the existing
verified glob advisory remains. The validator and all patches are unchanged.

## Affected consumer and build qualification

All nine serial steps pass in
`/tmp/coding-semver-regressions-kB0T1I/report.json`: 244 source identities and
the exact worktree/diff remain unchanged. Counts describe their own layers;
overlapping selections are not additional catalog capabilities.

| Gate | Actual result |
| --- | --- |
| Dependency-advisory/audit contracts | 45 tests, zero skips |
| `pnpm coding:validation:contracts` | 147 coding, 16 adapter, 188 catalog/controller, 72 TS parity/publication and 316 C# adapter tests; strict package/validation types pass |
| Coding surface | strict types and all 474 component/state tests pass |
| Learning host/bridge | all 309 selected tests pass |
| Preserved IDE and executor consumers | 27 IDE and 19 executor consumer contracts pass; no new actual SDK/browser-runtime proof is inferred |
| `pnpm grading:validation:contracts` | all 171 tests pass again after installation |
| Exact scoped ESLint | both changed executable files, empty suppressions, zero warnings |

The existing jsdom canvas-not-implemented warning remains visible in the
surface log; no new library, mock or suppression was introduced.

`pnpm run build:web` also passes: full TypeScript, **331 static pages**,
303,404 ms. Receipt: `/tmp/coding-semver-web-build-LOKJ7f/report.json`; log
SHA-256 `6c5b733c9c3f117125db44b12c7015665a497d65efc0a803d211ad1ea5774e90`.
The existing single-worker build uses a V8 ceiling derived from 70% of the
then-available RAM (11,520 MiB), not preallocation or all RAM/swap. No development
command/configuration, SDK release or grading execution budget changed.

## Basic Quiz browser regression

The unchanged `pnpm grading:validation:smoke` passes **10/10**, one worker:
both original review workflows and all eight selected authoring/question tests.
Withholding/release, exact feedback, real gradebook reload and a new ordinary
Member session remain covered by the original assertions. The two supervised
API project builds have zero warnings/errors; no new full-solution or mandatory
backend-security-suite qualification is inferred.

Receipt: `/tmp/coding-quiz-current-smoke-TIFIoz/report.json`, 685,523 ms; log
SHA-256 `65e48af050833069eed3aea00103f98f924ded1fd067eaa7855daa78d5ee5e93`.
Both manifests are removed through the protected web lab and owned API/web
ports are free. Both journals and 16 source hashes match their receipt; no
canonical capability status is promoted. See the
[Quiz evidence](../quiz-grading/core-result-readback-evidence.md#dependency-maintenance-regression-2026-12-16).

The successful log still contains **ten `Error: aborted` occurrences and two
`uncaughtException` labels** on the known authoring path. These are literal
counts, not ten identified requests or a proven cause. Keep
`CS-HOST-QUIZ-AUTHORING-RESET` open/unclassified and do not infer error-free host
or a repair of the distinct required authoring/C3 failure.

## Handoff

The separately approved dependency repair is locally qualified, with the local
orphan-store failure retained. Current complete Coding full and C3 were not
rerun behind the known deferred owner; their previous failed source is intact.
The global-preference deferral, required full, human walkthrough, Codacy/#1539
and actual official CI remain open. No push, remote rerun/dispatch, PR-description
replacement, source/runtime compatibility layer or canonical promotion occurs.

Final self-audit: `/tmp/coding-semver-final-audit-20261216.mjs` and its `.json`
receipt verify exact source/log/journal hashes, all retained failed receipts,
the owned-copy cleanup, nine documents/311 local links, unique paired ADRs and
unchanged protected/canonical owners. Exact lint also passes with
`--no-inline-config` and empty suppressions. Audit success is not C3/full,
human, hosted CI or whole-plan acceptance.
