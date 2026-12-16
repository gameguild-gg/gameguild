# Coding validation profile entries

Date: 2026-12-12. Scope: 03-C1 / E2E-06, CS-ADR-122 / D-04-39. Implemented;
current smoke qualifies locally; required full still fails authoring/C3.
No complete 03/04 acceptance is claimed here.

## Specification and boundaries

The root test recipes reuse the existing controller, strict executable catalog,
owned child transport and protected shared web lab. They are test entrypoints,
not another scenario lifecycle CLI. Human setup/manipulation remains in the web
lab. No new dependencies, application API, seeder, authentication shortcut or
Emception/IDE modification is needed.

- `smoke`: both complete current practice and official sources. At the current
  catalog this is eight practice and 28 official cases, including both families,
  correct/wrong work, essential negatives, release and basic gradebook.
- `full`: every automatic coding-completion obligation, currently 49 cases in
  six source groups. Keep all original whole-source oracles and stop on failure.
  Never filter away a newly unmapped automatic case to manufacture success.
- `CG-MANUAL-CORE-001` remains explicit `not-observed` human acceptance in both
  summaries. No automated recipe certifies whole-plan completion, CI acceptance
  or canonical capability status. The existing full-delivery selector still
  blocks on the manual obligation; these recipes explicitly select automation.
- Current C3/global-preference and other host findings remain failures, not
  exclusions, error filters or optional skips. A failed required source makes
  the test recipe nonzero and leaves subsequent sources unexecuted.
- Raw child/source evidence stays private. Public summaries/candidates are
  allowlisted, include exact source/commit/artifact identity and retain failed
  or not-run groups. Cleanup failure and interruption cannot return success.
- Capture the reviewed source scope, including the root commands and profile
  implementation, before/after each group. Require one commit/environment and
  consistent overlapping hashes across groups. Only allowlisted hashes and
  local context enter public provenance; a changed or foreign identity cannot
  execute the next group. Failed acquisition may have null provenance, never
  a successful invented source identity.

Contract types and strict checks precede independent selection/process tests,
then minimal entry implementation and actual execution. Keep the final frozen
host invocation separate: new unimported test files do not replace its source
identity or qualify a profile that has not actually run.

## Local contract qualification

Strict interfaces pass before behavior. Intended REDs are retained in `/tmp`:
`coding-profile-selection-red-20261212.tap`,
`coding-profile-execution-red-20261212.tap`,
`coding-profile-output-red-20261212.tap`,
`coding-profile-process-red-20261212.tap`,
`coding-profile-entry-red-20261212.tap` and
`coding-profile-provenance-red-20261212.tap`.

The 31 new selection/execution/filesystem/real-process/registration/provenance
controls pass. The complete existing catalog/transport suite now passes all
187 tests, without skipped or filtered predecessors. Strict validation types
and exact twelve-path unsuppressed lint pass. The original contract recipe and
writer's nonzero failed-oracle behavior are preserved; the structured recorder
returns a failed candidate for the controller to reject, not a passing result.

Registered commands:

```bash
pnpm coding:validation:contracts
pnpm coding:validation:smoke
pnpm coding:validation:full
```

Both browser recipes require idle standard local ports and use the existing
owned stack and protected web lab. Raw child/source logs stay in private
directories. The profile's `report.json` and `candidate-*/report.json` /
`report.md` contain only normalized evidence. Neither recipe offers prepare,
reset, fresh or human-lifecycle flags. Human scenario manipulation stays at
`/workspace/learning/grading-validation`.

## First actual invocations, source `0a5cfd8deb`

The full solution builds warning-clean in
`/tmp/coding-final-prepare-Apq2E8/report.json`. All ten gates in
`/tmp/coding-access-gates-C90Ocz/report.json` pass with 403 stable identities:
strict validation/learner types, exact 32-path unsuppressed lint, 738 Coding,
121 adjacent, 66 lab, 171 Quiz and AGENTS security selections 587/833/8.
These local contracts do not establish application acceptance.

`pnpm coding:validation:full` exits 1 in 107,023 ms. Preserve
`/tmp/coding-profile-live-full-2tSXbU/receipt.json` and
`profile-full-77YIPj/report.json`. Original `host-authoring-n0sLJy` completes
all eight functional authoring rows but records three browser `Failed to fetch`
errors and the consequential whole-oracle error. Zero cases are verified;
the other five groups are explicitly not run. Owned cleanup succeeds. The
unchanged error-free C3 gate remains failed. A generic Server Action stack
alone does not identify each current failing action or prove a new root cause.
Keep the existing user-deferred global-preference investigation separate.

Read-only `/tmp/coding-full-failure-audit-L6iICj/report.json` verifies nonzero
propagation, exact failed source/candidate, zero passing rows, reviewed hashes,
private permissions, canonical bytes and owned cleanup. This is a passing
failure-propagation audit, **not** a passing full profile.

`pnpm coding:validation:smoke` also exits 1, in 2,158,872 ms. Preserve
`/tmp/coding-profile-live-smoke-UtdNuF/receipt.json` and
`profile-smoke-Ti6tRG/report.json`. Practice `host-solving-Qb2TjW` passes all
eight cases. Official `host-official-gLX2vq` fails after three academic flows
and nine gradebook observations: `worker-snapshot-install` remains unfinished.
The candidate verifies zero official cases. No private leak or surviving
worker is reported and owned fixture/port cleanup succeeds, but privacy
inspection/protocol cleanup is correctly failed.

At this first-invocation checkpoint, CS-ADR-123 / D-04-40's
[lifetime repair](./worker-snapshot-lifetime-evidence.md) had a real isolated
reproducer and independent REDs, but still required fresh whole-source proof.
The following qualification does not relabel either failed invocation.

## Final local qualification, source `54300ae566`

All runs below use clean source
`54300ae5662080d37fd5a7b586397c58f0c7c116`. Their receipts preserve exact
commands, exits, original reports and identities. They are local evidence and
self-audits, not external review, human approval or official CI. A later
documentation commit must not replace this qualified source identity.

| Gate | Actual result | Private receipt / audit |
| --- | --- | --- |
| Full backend solution | exit 0, zero warnings/errors, one MSBuild worker, 924,124 ms | `/tmp/coding-final-prepare-xp56i6/report.json` |
| Ten frozen gates | all pass; 403 identities unchanged; strict validation/learner types, exact 32-path unsuppressed lint, 738 Coding, 125 adjacent, 66 lab, 171 Quiz, AGENTS security 587/833/8 | `/tmp/coding-access-gates-rh5r3y/report.json` |
| Web and surface regressions | full web strict types, surface strict types, 472 surface and 440 authoring/learner/grader/reviewer tests pass; complete 187 catalog tests also pass under Node 22.21.1 | `/tmp/coding-final-web-consumers-R8MzUZ/report.json` |
| Actual root smoke | exit 0; complete eight-case practice and 28-case official sources, 2,950,976 ms | `/tmp/coding-profile-live-smoke-0gIBN2/receipt.json`; `/tmp/coding-smoke-qualification-audit-JY3KnS/report.json` |
| Three isolated sources | five catalog obligations pass: six real Monaco/WASM cases and six transactions; complete 72 TS/316 C# parity/identity suites; seven preserved-consumer suites/813 tests including twelve native controls | `/tmp/coding-runtime-completion-live-ocJo0t/receipt.json`; `/tmp/coding-runtime-completion-audit-n8dgjx/report.json` |
| Basic Quiz regression | complete 171 contracts and ten browser smoke tests pass, 307,131 ms for smoke; owned fixtures removed | `/tmp/coding-final-quiz-smoke-NRd8rD/report.json`; [Quiz ledger](../quiz-grading/core-result-readback-evidence.md) |
| Production web build | `pnpm run build:web` exits 0, full TypeScript and 337 static pages, 337,532 ms; 403 identities unchanged | `/tmp/coding-final-web-build-xcSK5U/report.json` |
| Actual root full | **exit 1**, eight functional authoring rows but three browser fetch errors plus the failed whole oracle; zero verified cases, next five groups not run, 104,271 ms | `/tmp/coding-profile-live-full-jOImlY/receipt.json`; `/tmp/coding-full-failure-audit-W1LodQ/report.json` |

The real Chrome privacy suites also pass all 36 controls under Node 22.21.1
in `/tmp/coding-worker-lifetime-node22-20261212.tap`. The read-only source
audit `/tmp/coding-profile-static-audit-XrAkOr/report.json` preserves all 825
predecessor assertion calls (848 current), original HTTP observer/five controls,
canonical snapshots and unchanged SDK/IDE/product/API/auth/schema/dependencies/
development commands. No required selected test is skipped.

### Actual smoke and source identity

`profile-smoke-9RYrrr/report.json` retains complete original
`host-solving-SE0zNP` and `host-official-TfKa1m`. The latter proves eight
academic flows, twenty gradebook and ten privacy stages, twelve same-tenant
authoring contexts/36 valid HTTP-403 denials, and repeated original API/UI/
inactive-enrollment observations before/after release. Errors, private leaks,
cleanup errors, surviving workers and snapshot-install fallbacks are zero in
both source oracles. Owned reset/archive removes the manifest and frees ports.
This is functional qualification, not an error-free server claim.

The exact-source self-audit matches 134 source/transport/profile identities,
403 gate identities, all 342 PNG hashes and the exact normalized candidates.
Original per-run directories remain private (`0700`); normalized report files
are `0600`. Preserve the first auxiliary audit's incorrect raw-file permission
assumption and its subsequent local variable mistake; only the audit reader
changed. No original artifact, permission or source oracle was rewritten.

- Smoke profile SHA-256: `90faa9877ece787266f82fb781853632491a931eed4860fd521146c561c8979b`.
- Original official report SHA-256: `a7ea9c19d991ccf2c0738f909784a6a8ceafc510b51ea26b239fcdeb15e0989c`.
- Original practice report SHA-256: `a3cbe6500a7e26f039bc35c73043ee320e23edac1c84b9d0ef331337fe027b31`.
- Smoke receipt SHA-256: `3b250aa7920c2322e3041272de4a7861adefd1e49948c415425e00db22ae4539`.

The three isolated groups retain their actual execution layers and local
origins, zero configured-host requests and verified cleanup; they do not run
the shared application or reset scenarios. Their audit matches 277 source/
output/transport identities and exact candidates. Preserve its first auxiliary
basename-alias lookup failure; the audit then uses the existing strict runtime
hash normalizer, without changing source hashes or original oracles.
The SDK-only browser opt-in remains explicitly not run, outside this bounded
consumer gate. Six edit-port transactions are not API persistence proof.

Taken together, smoke and these separate isolated runs qualify **41 of 49
automatic obligations locally** at the recorded source. They are not a single
passing full profile or interchangeable execution environments. The eight
authoring/C3 obligations remain unqualified; the fiftieth, human obligation
remains `not-observed`. No canonical status is promoted.

### Required failed full and unresolved acceptance

`profile-full-9fSdCW/report.json` preserves failed original
`host-authoring-2Mnj8c`. Its exact normalized candidate SHA-256 is
`a75fc7b3288f3952e9573c487353ca531a276ad0305e796fc952160162fbc4a6`;
the profile SHA-256 is
`0d4b3b114445b7ea7cbde3e6a35b020a3c6f94e15ba1bca97dd54d8190655959`.
The read-only audit proves faithful failure propagation and successful owned
cleanup, **not** full acceptance. A generic `fetchServerAction` stack does
not attribute every current error to an individual preference action.
Keep the named global-preference investigation user-deferred under governance;
do not waive the unchanged error-free C3 gate or silently filter its errors.

The successful Coding host log prints thirteen `Error: aborted` headers and
26 `uncaughtException` labels; the successful Quiz log prints one and two
respectively. These are literal printed-label counts, not independently
identified requests or confirmed causes. Existing unattributed host findings
stay open. Visual inspection of the released standard-I/O result and narrow
localized reviewer capture confirms visible code/result controls at those
viewports only; it does not establish broad UX or human academic acceptance.

Remaining closure work is explicit: diagnose/resolve the required authoring
gate in its separately scoped owner follow-up; complete the
[human academic walkthrough](./manual-core.md); reconcile the historical
`PR Verify` coding lane with the new required coverage and retain an actual
official run ID/source/artifacts. The old cycle is not the new full profile.
No remote push, PR, CI dispatch or acceptance has been performed by this work.
Parts 03/04 therefore remain open despite passing core flows and both builds.

## Pre-integration core qualification, 2026-12-16

The user published clean `dce18d8eeea627823de818fa108eddc01d177a9e` after the
semver/CI handoff. The unchanged root commands execute serially on that source:
`pnpm coding:validation:contracts` passes all **739** tests and strict types
(147 Coding, 16 adapter, 188 catalog, 72 TS parity/publication, 316 C# adapter),
139,185 ms. Actual `pnpm coding:validation:smoke` passes all **36** selected
cases, 4,109,203 ms, with no skipped or filtered source requirements.

Receipt: `/tmp/coding-current-core-CTHwZW/report.json`, SHA-256
`8c34fed4828248a298e28a6ffbf411ab4a5629682e05c623ed781eb7e988fdcd`.
Original profile: `profile-smoke-ASZdeG/report.json`, SHA-256
`8c0c0fbb23b63e29b9103b118177891d082f744d02d82bd62b2ea6f87873998d`.
The two original complete sources are retained, not replaced by row summaries:

- Practice `host-solving-4IXIjN`: eight cases; original report SHA-256
  `249620b35dfc972d5a234a304077dcc5a54d8f6014818bfbb10c8a46b9de25a1`.
- Official `host-official-qvbfKq`: 28 cases; original report SHA-256
  `c68bcfbb7ef039388b01de1a91b4ec9a6c646f0ed2fd525acd70fcf3e98ed1af`.
  Four normal plus four technical academic flows retain both families, twenty
  gradebook/ten privacy stages and twelve authoring-access contexts. Original
  negatives, revocation, concurrency, release, inactive/other-tenant and
  retry/timeout/cancellation assertions remain mandatory.

Both source oracles record zero errors/cleanup errors/private leaks/surviving
workers. Owned reset removes the manifest and frees API/web ports. Source
hashes/canonical files remain unchanged. The pre-merge self-audit reruns the
original pure oracles, matches exact source/candidate/profile/log hashes and
every selected result; it does not rerun the application:
`/tmp/coding-current-core-CTHwZW/audit.json`, SHA-256
`f5e22b865e30c78fc8e2f08226b3253ba48de363b094eea69bd87b224e6b11ce`.

Retain `/tmp/coding-current-core-aTYKQc/report.json`: the first temporary
invocation omitted pnpm's `bin` directory from PATH and launched no tests.
Only the disposable invocation environment was corrected. The successful run's
API build is warning-clean. Its observed compiler server retained a large
working set after compiling; before browser work, the installed native
`dotnet build-server shutdown --vbcscompiler` command gracefully stopped that
single observed server, exit 0. No user application or program budget changed.
Record that operator intervention; do not certify unattended CI execution.

The successful private host log still prints **47 `Error: aborted` occurrences
and twenty `uncaughtException` labels**. These counts do not establish request
identity, error-free host, preference ownership or repaired C3. Preserve the
original log and all earlier failed sources. Human acceptance is explicitly
`not-observed`; the user confirmed the complete manual cycle remains undone.
C3 and full were not rerun or waived; the older five-obligation isolated proof
retains its own source. No canonical or whole-plan status changes.

Only after this smoke did the authorized
[develop integration](./develop-integration-evidence.md) occur. Its post-merge
build/security/web/Quiz regressions have their own committed identity
`d6ab1cb08e`. They do not relabel this Coding smoke as post-merge qualification.
