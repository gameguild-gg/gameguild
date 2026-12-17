# Cross-language parity source integration

Baseline: `f52f8e1dc7`. Atomic row: 03-C1 / E2E-06.
Decisions: CS-ADR-116 / D-04-33. Only `CG-CONTRACT-PARITY-001` receives
a source binding; canonical status remains unchanged.

Current follow-up: CS-ADR-117 / D-04-34's
[identity extension](./identity-source-evidence.md) retains every original row
and adds 34 official-service controls. The current full oracle requires
72/316, and binds identity as well as parity. The 72/282 reports and source
hashes below retain their original historical qualification; they are not
fresh evidence for the stronger source and are never replayed as such.

## Boundaries and original oracle

Use the complete existing `code-contract-parity.test.ts` and
`coding-publication.test.ts` together with the complete backend CodeAdapter
test project. Preserve their test bodies, shared fixtures, positive/negative
cases and full unfiltered commands. The current inventories are 72 TS and
282 C# tests. A different inventory needs explicit reconciliation, not a
silent lower bound. Require every named shared response row in both families
and languages and the publication/frozen-configuration/private-redaction rows.
All observed test identities must be unique and pass, with no empty,
duplicate-ID, failed or skipped results. Display labels are not identities:
xUnit can truncate distinct parameterized tests to the same visible name.

The new source consumes actual Vitest JSON and VSTest TRX using structured
parsers. Existing declared jsdom parses XML without script/resource execution;
its untyped entry and every DOM return value are narrowed from `unknown`.
No dependency, declaration shim, unsafe cast or parser made from regular
expressions is introduced. Syntax checks on numeric attributes are not XML
parsing. Every source/config/fixture/assembly identity is retained before and
after execution; source drift prevents qualification.

The existing controller and owned IPC worker execute this source. The
contract-only branch starts no API/Next/Docker, reads no runtime manifest,
executes no WASM and performs no scenario lifecycle or academic operation.
Configured host origins are context, not endpoints to contact. Preserve all
three original host branches and the complete runtime branch/oracles.
The exported runner is internal test infrastructure, not a new human CLI.

Candidates explicitly use `executionLayer: contract` and
`passed-contract-oracle`/`failed-contract-oracle`, with no executed artifact
digest. Other cases stay unobserved, even when a related lower-level test has
their name. No HTTP/UI/privacy-storage/official grading, canonical, human,
C3, whole-plan or CI acceptance follows from this proof.

## Contract-first execution

Strict source/report signatures pass before behavior. The complete original
72/282 suites first pass as a read-only baseline. Thirteen independent new
controls fail behaviorally before the oracle/mapping/readers are implemented:
`/tmp/coding-parity-red-20261211.tap`. Four separate process controls fail
before implementing owned process execution:
`/tmp/coding-parity-process-red-20261211.tap`.

The final controls additionally exercise real subprocess exits, signals,
deadline/abort, unavailable executables and descendant cleanup. A program that
handles termination and exits zero still records its interruption; it cannot
certify a successful contract command. Only owned process groups are signalled;
no user stack or unrelated process is stopped. Builds/tests run serially with
one MSBuild/test worker, at most four logical CPUs and no RAM/swap reservation.

Retain the intermediate harness failures: strict implementation compilation
first identifies two missing explicit object guards; both are corrected by
real `unknown` narrowing. Privacy controls initially match legitimate source
paths and the fixture's own inline command text. Correct their exact key
assertion/fixture input, without changing candidate projection. The first
gate-wrapper preflight names nonexistent `vitest.config.ts`; replace it with
the actual existing `.mts` owner rather than dropping its hash. These are
harness failures, not demonstrated product defects or acceptance waivers.

The first real controller attempt, `/tmp/coding-parity-live-HsQINS/receipt.json`,
fails with zero verified IDs and a zero-pass candidate. Keep original raw source
`apps/web/test-results/coding-grading-validation/parity-1kJGzq/report.json` and
its backend TRX. Both original suites actually pass (72/282), but the new
reader rejects two equal truncated xUnit display labels. The baseline and
actual TRX independently retain 282 unique test IDs and 281 display labels.
Strict explicit per-test identities compile before the repair. Two independent
REDs preserve the cause and missing/duplicate-ID rejection in
`/tmp/coding-parity-trx-identity-pair-red-20261211.tap`. Every raw row remains;
use the real backend `testId`, never deduplicate or fabricate a new identity.
Keep exact totals, unique IDs and exactly one occurrence of each required
shared name. The final original/new controls pass; only a fresh full-source
execution can qualify the repaired reader, not replaying this failed report.

## Actual qualification

Invoke the internal audit wrapper `/tmp/coding-parity-live-20261211.mjs`.
It selects only the existing parity case through the actual controller and
owned worker. This executes both complete unmodified suites, rather than
turning a unit fixture or an old report into a current result.

The fresh source `parity-gacgyD` passes: **72 TS and 282 C# tests**, zero failed
or skipped tests, 282 unique backend IDs including both equal truncated
labels. Preparation builds the existing backend test project warning-clean;
there is no application server. The configured HTTP trap receives **zero**
requests. Source errors, cleanup errors and cleanup failures are zero; the
transport acquires/releases normally and the owned trap port rejects a new
connection after teardown. No course, enrollment or scenario data is touched.

- Receipt: `/tmp/coding-parity-live-yNaRs5/receipt.json`, SHA-256
  `4d685ff801c7c0b10c217f6cbc18bf6db3c12a1efef36a821dd73f826030eec7`.
- Original raw source:
  `apps/web/test-results/coding-grading-validation/parity-gacgyD/report.json`.
  It is byte-identical to `/tmp/coding-parity-live-yNaRs5/source.json`, SHA-256
  `a7d398c001f00950a41abb2954ba7cd805d52e5c92d4e6b2943400c43a00740b`.
- Candidate: `/tmp/coding-parity-live-yNaRs5/candidates/candidate-SZlWCD/`.
  Exactly `CG-CONTRACT-PARITY-001` passes, explicitly with contract evidence.
  All other cases stay unobserved and coding completion remains pending.
  Canonical status is unchanged; no runtime artifact was executed.
- Failed first receipt: `/tmp/coding-parity-live-HsQINS/receipt.json`, SHA-256
  `d9ced5398fd706004d7d6b89936024d213490def224d5c3f2fb499761e60340d`.
  Its original failed source/candidate remain intact and have zero passes.

The read-only self-Auditor first passes at
`/tmp/coding-parity-audit-jaOaoS/report.json`. It compares every original TS
and C# row to the separate preimplementation runs, preserving all 72/282
tests, not merely a total. All **101 source** and **110 execution-owner**
hashes match current files; raw report fingerprints and exact candidate
projection match. Original product/config/fixture bytes, source test bodies,
host/runtime oracles, root commands, SDK/IDE and canonical snapshots are
unchanged. The first auditor attempt's `git show` exceeds its default 1 MiB
buffer on the lockfile; the bounded 8 MiB repeat compares the complete file,
without dropping an input or weakening an assertion. The earlier isolated
contract command also retains the installed TypeScript's TS5112 CLI refusal;
the valid repeat inherits the existing strict config through an explicit
temporary project, rather than ignoring the repository config.

Final paired self-audit:
`/tmp/coding-parity-audit-9ovotQ/report.json`. It additionally verifies all
fourteen changed documents and 367 local links, the unchanged canonical
catalog, all 101/110/114 identities, original 72/282 rows, exact candidate,
retained failed source, private permissions and refused owned trap port.
Normal compiler-server shutdown succeeds again after the final gates.

## Final gates and remaining work

All eight final serial gates exit 0 at
`/tmp/coding-parity-gates-pDBllm/report.json`, SHA-256
`ea797a277e2ce10c395d1b63d3bb08668ef44525817bf7036f472012d37a0089`.
All **114** captured source/build/execution-owner hashes are unchanged before
and after. The earlier `/tmp/coding-parity-gates-MLfdX2/report.json` belongs
to its prior reader/inventory and is not relabeled as final-source acceptance.

| Gate | Actual result |
| --- | --- |
| Strict validation proof types | exit 0, original strictness retained |
| Exact changed-path ESLint | twelve source/test paths, empty suppressions, `--no-inline-config --max-warnings 0`, exit 0 |
| `pnpm coding:validation:contracts` | 147 Coding + 16 TS adapter + 132 catalog (including 20 parity controls) + 72 shared TS + 282 C# = **649 passed**, no failures/skips |
| Original neighboring host/worker controls | **63 passed**, no failures/skips |
| `pnpm grading:validation:contracts` | **171 passed**, no failures/skips; not a fresh Quiz browser run |
| Required AGENTS selections | **587 Authorization + 833 Authentication + 8 API architecture passed**, warning-clean with warnings as errors, no failures/skips |
| Cleanup and scope | owned command/IPC/trap cleanup confirmed; no API/Next/Docker startup, data reset, product/SDK/auth/schema/root-command or canonical changes |

API architecture builds its dependency graph, not the entire solution or a
production web build. Heavy jobs remain serial. The ordinary C# compiler-server
shutdown succeeds after the earlier architecture build; do not confuse its
transient compiler memory with a coding-runtime leak or force RAM reservation.
This slice changes only validation scripts, the existing web catalog test
command and documentation. No new dependency or human lifecycle CLI is added.

Current eligibility is **42** cases, with **eight** unmapped completion
obligations. Seven are automated: `CG-ACCESS-OUTSIDER-001`,
`CG-ACCESS-UNENROLLED-001`, `CG-ACCESS-REVIEWER-001`, `CG-ACCESS-TENANT-001`,
`CG-CONTRACT-IDENTITY-001`, `CG-PROJECTION-PRIVATE-001` and
`CG-EMCEPTION-CONSUMERS-001`. `CG-MANUAL-CORE-001` remains explicitly human.
Next inventory and qualify the identity case at its declared official
boundaries; related passing contract rows do not qualify it automatically.
Preserve C3/startup/action/reset findings, remaining real transport groups,
browser smoke/full registration, affected final builds/CI and the human
walkthrough. No whole-03/04, HTTP, runtime, academic or human acceptance.
