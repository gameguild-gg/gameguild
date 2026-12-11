# Authoring transaction source integration

Baseline: `b7857390e0`. Atomic row: 03-C1 / E2E-06, after CS-ADR-114 / D-04-31.
Connect only `CG-AUTHOR-RESET-001` to the existing isolated runtime source,
after proving its complete destructive-change contract in both families.

## Invariants and ownership

- Preserve all six original runtime cases and every original assertion.
  Extend the existing proof; do not create a replacement runner or lifecycle.
- Test three changes in each family: exercise family, language/environment
  and replacement of existing starter source. Each starts from its own actual
  reference/incorrect check, not injected or cached success.
- Before confirmation, the host `onChange` port receives no candidate. Cancel
  leaves the exact draft and current checks unchanged. Confirm emits exactly
  one complete expected candidate and marks both existing results stale.
- Record the actual port calls in the existing test-only fixture. This proves
  the surface-to-host boundary, not Next/API persistence, publication, academic
  evaluation, human acceptance or C3. Keep all those scope flags false.
- Preserve private solutions, unrelated files, problem metadata and the source
  draft. Changing family removes only its incompatible tests/signature;
  changing language updates its environment/toolchain without replacing files;
  starter replacement changes only the selected source. Compare full expected
  candidates independently, never call production transaction operations to
  calculate the expected result.
- Review/cancel/confirm must start no compiler or academic request. Actual
  setup checks run sequentially with at most one owned compiler; all workers,
  browser and temporary server must close. No application/data reset or shared
  web/API stack is needed.
- Executable owners: the existing runtime proof, pure runtime contract,
  catalog/evidence/control tests and `testing/exercise-validation-browser.tsx`.
  Add provenance for the existing draft-operation/schema/type owners. Product
  behavior, SDK/IDE, API/auth/schema, canonical status and fixtures' solution
  bytes do not change. No library, compatibility branch, suppression or skip.

Dependency direction remains fixture/proof -> production surface and public
coding contracts; mapper/controller -> pure source contract. Production and
the SDK never import this harness or receipt. Two catalog obligations consume
one complete source oracle, not independently filtered fragments.

## Contract-first sequence

1. Declare typed transaction observations and additional existing owner paths;
   compile the signatures before implementing observation validation.
2. Add independent missing/false/duplicate/changed-impact/count/payload/stale
   controls. Require behavioral REDs against the current oracle and source-null
   reset case; preserve all existing runtime controls.
3. Extend the pure full-source oracle and bind the single new obligation only
   after its declared observations are mandatory. Old reports remain old-source
   evidence; no compatibility or automatic promotion is introduced.
4. Record fixture `onChange` calls. Extend the original real browser proof with
   six complete transactions and actual fresh solution checks. Keep original
   six cases, readiness/privacy/cancellation/error and cleanup assertions.
5. Run strict surface/validation types, full existing component tests, complete
   catalog/contracts, exact unsuppressed lint, original neighboring controls
   and required AGENTS selections. Run one full real source through the actual
   controller/worker; independently audit original assertions, identity, exact
   candidate, captures and cleanup. Heavy gates run serially with OS headroom.
6. Record actual receipts, retained failures, eligibility and next work in the
   paired states/ADRs. Keep the human obligation and all existing host findings
   open. Do not infer whole 03/04, official runtime or CI acceptance.

## Execution

Strict observation signatures compile before behavior. Ten independent tests
then fail for their intended reasons: ignored/missing/false/duplicate rows,
incorrect counts/impact/port state, missing draft-owner identities and the
unmapped reset case. Preserve `/tmp/coding-authoring-transactions-red.tap`
(ten failures, zero skips), not a bootstrap/type failure. The minimal oracle/
mapping passes all 112 catalog tests; strict surface/validation types and exact
six-file unsuppressed lint pass. No production behavior or SDK changes.

The original fixture now records actual `onChange` payloads without writing
storage or replacing the runtime. The complete real source and final gates
pass separately as recorded below. Previously qualified CS-ADR-114
receipts retain only their original scope and identities. Current eligibility
is 41 mapped cases and nine unmapped completion obligations, including explicit
human acceptance.

RED log SHA-256:
`6ee0db616c2b99bba8a9e41de9205a2ccbaf0283e66f17ed1bf4f9e7f9a17c9d`.
The read-only pre-runtime Auditor passes at
`/tmp/coding-authoring-transactions-audit-1fhSIr/report.json`: all 94 assertion
calls in the committed predecessor remain, all previous 41 identity paths stay
and only the three declared draft owners are added. The initial sandboxed
Auditor attempt is an environment-level `spawnSync git EPERM`; the same
unchanged command passes with local subprocess access, not a product repair.

## Actual full-source qualification

Invoke `/tmp/coding-authoring-transactions-live.mjs`: select only
`CG-AUTHOR-RESET-001` through the existing controller/worker, which executes
the entire original proof and all six transaction rows. This is a real
production-component/Monaco/public-SDK/WASM execution, not the controlled
component runner. It passes in 689 seconds. Each transaction starts from its
own actual reference 2/0/2 and incorrect 0/2/2 results. Cancellation preserves
the exact draft and fresh results; confirmation has exactly the independently
specified full candidate and two stale result articles. No extra compiler
request or worker occurs during review/cancel/confirm.

| Family | Change | Pending/cancelled host edits | Confirmed host edits | Stale result articles |
| --- | --- | --- | --- | --- |
| function | family | 0 / 0 | 1 | 2 |
| function | language/environment | 0 / 0 | 1 | 2 |
| function | starter replacement | 0 / 0 | 1 | 2 |
| standard-io | family | 0 / 0 | 1 | 2 |
| standard-io | language/environment | 0 / 0 | 1 | 2 |
| standard-io | starter replacement | 0 / 0 | 1 | 2 |

All six original runtime cases also pass: two-family reference/incorrect,
public redacted preview, layout, compiler failure and cancellation. Peak
compiler ownership remains one per family; remaining workers, browser errors,
academic requests and cleanup errors are zero. Configured web/API origins are
an isolated HTTP trap that receives zero requests. The actual runtime uses
its own loopback server; no API/Next/Docker stack or course/data lifecycle runs.
Owned acquisition/release and both temporary ports' closure are confirmed.
Changing the draft language to C proves that transaction only, not a new
official language/graphical capability or publication of the changed draft.

- Receipt: `/tmp/coding-authoring-transactions-live-qbjrXR/receipt.json`, SHA-256
  `0b63c5f6fe8b0a7b38102a6f90f55afe56afb8b49afca9d4ff6dbb4d29d95cf3`.
- Original source: `runtime/exercise-check-3IWeq6/report.json` under
  `apps/web/test-results/coding-surface-refoundation`, byte-identical to
  `/tmp/coding-authoring-transactions-live-qbjrXR/source.json`; SHA-256
  `6c6817969ee139ecb51106316539413bc656b3feed73cede80e3be02b91d2cd7`.
- Candidate: `/tmp/coding-authoring-transactions-live-qbjrXR/candidates/candidate-0mw5aT/`.
  Exactly `CG-AUTHOR-VALIDATE-001` and `CG-AUTHOR-RESET-001` have runtime-oracle
  passes; every host/academic case is unobserved. Completion remains pending;
  canonical status is unchanged.
- Actual-source Auditor: `/tmp/coding-authoring-transactions-audit-QmWSBF/report.json`.
  It preserves all 94 predecessor assertion calls and previous 41 paths, adds
  only the three declared owners, compares all 54 current runtime identities,
  verifies exact 44-hash candidate projection and all fourteen PNG digests/
  dimensions/private-file permissions. Configured and runtime ports refuse
  connections after cleanup.

Inspected captures: `function-language-confirmed.png` and
`standard-io-starter-confirmed.png`. Actual Monaco and the stale-results
warning render; this is not broad UX or human task acceptance. Existing Vite
module-directive warnings stay visible in the private log, without filtering.

## Final gates and handoff

All eleven serial gates exit 0 at
`/tmp/coding-authoring-transactions-gates-G87pP9/report.json`, SHA-256
`79007cb03192500980300079c88095f18df2bceac1dbc3f10f852c4ca7e0a28e`.
All 56 captured executable/source/build identities match before and after.
The complete paired Auditor passes at
`/tmp/coding-authoring-transactions-audit-t48sCO/report.json`: 94 preserved
assertions, 54 runtime identities, exact 44-hash candidate projection, six
transactions, fourteen captures and fifteen changed documents/368 local links.
The diff changes only six executable/test files and documentation; product
behavior, SDK/IDE, API/platform/auth, schemas/migrations, original host oracles,
root commands, dev-fast and canonical capability snapshots remain untouched.

| Gate | Actual result |
| --- | --- |
| Strict surface and validation proof types | both exit 0, no relaxed checking |
| Complete coding-surface suite | **472 passed**, including all six existing independent transaction tests; no failures/skips |
| Exact-path ESLint | six changed files, empty suppressions, `--no-inline-config --max-warnings 0`, exit 0 |
| `pnpm coding:validation:contracts` | 147 Coding + 16 TS adapter + 112 catalog + 72 shared TS corpus + 282 full C# CodeAdapter = **629 passed**, no failures/skips |
| Original neighboring host/worker controls | **63 passed**, no failures/skips |
| Existing fixture-builder controls | **four passed**, no failures/skips |
| `pnpm grading:validation:contracts` | **171 passed**, no failures/skips; not a new Quiz browser/host run |
| Required AGENTS selections | **587 Authorization + 833 Authentication + 8 API architecture passed**, warning-clean with warnings as errors; no failures/skips |
| Cleanup | actual owned browser/worker/server/transport closure and refused temporary ports; ordinary compiler-server shutdown succeeds after all .NET gates |

The surface log retains the existing JSDOM `HTMLCanvasElement.getContext`
unimplemented warning, without a filter or new canvas dependency. This does
not qualify real canvas support. Likewise Vite directive warnings remain in
the actual proof's private log. Do not claim an entirely warning-free test log.
The API architecture gate builds its dependency graph, not the complete
solution or a production web build. Heavy jobs run serially; local .NET uses
four logical CPUs, one MSBuild/test worker and no forced RAM/swap reservation.

Next: continue 03-C1 / E2E-06 with the eight remaining automated completion
source obligations in their exact existing assertion owners. Keep the ninth,
`CG-MANUAL-CORE-001`, as human acceptance. Browser smoke/full registration,
new-transport practice/official groups, C3/startup/action/reset findings and
final host/human/affected-build/selected-CI gates remain open. No whole-phase
or canonical promotion, second lab, SDK rebuild or advanced shared matrix
follows from this transaction qualification.
