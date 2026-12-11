# Official code identity boundary qualification

Baseline: `a86f3e2cc4`. Atomic row: 03-C1 / E2E-06.
Decisions: CS-ADR-117 / D-04-34. Actual source locally qualified; final audit below.

## Specification and boundaries

Qualify `CG-CONTRACT-IDENTITY-001` at the real backend
`GradingExecutionOrchestrator.SubmitAsync` boundary, using the existing
CodeAdapter registrations and isolated EF InMemory test context. This is a
backend service/contract integration test, not HTTP, authorization, real
compiler execution or end-to-end academic acceptance. A recording trusted
executor and finalization sink expose calls; neither substitutes the adapter,
resolver, schema validator, handler or orchestration logic under test.

For each `function` and `standard-io` fixture, the canonical positive control
must finalize one exact full-score result, persist one graded item and invoke
only the canonical executor. Independently mutate each identity below. Each
negative must fail explicitly at its declared boundary, call neither executor
nor finalization sink, persist no graded item/result evidence and never mark
the execution/round finalized. A pending submission/round is not a grade.
Require the same conditions after clearing the EF change tracker and reading
the isolated store. Hashes of the constructed revision must be internally
valid, so a generic hash mismatch cannot masquerade as identity rejection.

| Axis | Mutation | Expected owner |
| --- | --- | --- |
| Snapshot | unsupported schema | generic grading contract validator |
| Assessment | unknown content type, adapter key or adapter version | real adapter resolver, no fallback |
| Review | unknown handler key or handler version | real stage resolver, no fallback |
| Definition | unknown type, version or exercise family | real code definition validator |
| Response | unknown envelope schema, content type or payload schema | binding validator / code decoder |
| Frozen execution | different artifact version, ABI or lock digest | code adapter before executor invocation |
| Runtime | unsupported configured runtime | code execution configuration validator |

Sixteen independent mutations in both families plus two canonical positives
add **34** tests to the unchanged **282** backend tests: **316** total. Keep the
complete original 72-test TS corpus and every original backend row. Reuse the
existing full contract source/structured readers/owned runner; require all 34
new named rows, not merely their counts. Bind the identity case only after
independent source-oracle/mapping REDs and a fresh actual full-source proof.
The old 72/282 reports remain historical qualifications and must fail the
strengthened current oracle; do not replay them as identity acceptance.

## Allowed scope and gates

- Add `CodeOfficialIdentityBoundaryTests.cs` to the existing CodeAdapter test
  project, using its already declared EF InMemory dependency and public contracts.
- Extend only `coding-validation-parity-contracts.mts`, its focused controls,
  the existing catalog binding and affected selection negatives. Capture the
  actual resolver/validator/orchestrator/persistence owners in source hashes.
- Update paired state/ADRs, capability/protocol/completion docs and this ledger.
- Preserve all product/API/SDK/IDE/auth/schema/migration sources, existing test
  bodies/oracles, commands, fixtures and canonical capability snapshots.
- First validate the typed contract, then independent REDs, minimal source
  integration, complete focused controls, strict types and exact unsuppressed
  lint. Run the actual controller source with a no-contact loopback trap.
- Run `pnpm coding:validation:contracts`, original neighboring controls,
  `pnpm grading:validation:contracts` and required AGENTS security/architecture
  selections serially, warning-clean with CPU headroom. Audit original rows,
  source identities, candidate privacy and owned process cleanup.

Terminal, backend service integration, actual browser/runtime, HTTP and human
evidence remain separate. Keep C3/startup/action/reset and final build/CI gaps;
no whole-plan, canonical or human promotion follows from this slice.

## Contract-first implementation and retained failures

The typed sixteen-axis contract and allowed boundaries are recorded before
implementation. The unchanged strict validation typecheck exits 0 before
behavior. Its first sandbox invocation fails opening pnpm's normal database;
the same command with local-cache access passes, without changing pnpm or types.

Three independent behavioral REDs precede source-oracle/mapping changes:
`/tmp/coding-identity-source-red-20261211.tap`, SHA-256
`49ff2cd57d4f5d2692baf8ebfe48af978b54575fb19ba80f531cc2671f0f8904`.
They prove that the original source rejects the added complete inventory,
accepts the now-insufficient historical inventory and leaves identity unmapped.
Keep the old reports at their original source; never promote them through the
current oracle. The final focused source suite passes **24** controls, retaining
all original controls and adding independent both-family required-row removal.

Retain these intermediate harness failures, not product defects:

- The new C# test first fails compilation because C# 14 reserves `field` in a
  property accessor and `CanonicalPayload` is internal. Rename the local axis
  and independently verify canonical bytes with public SHA-256. Do not expose
  internals or change the application for a test.
- `/tmp/coding-identity-backend-fixed-20261211/identity.trx` records **22 failed,
  12 passed**. The new test wrongly expects `ArgumentException` where the real
  validator explicitly throws `JsonException`, and FluentAssertions' nonempty
  `OnlyContain` rejects valid early failures that create zero rounds. Preserve
  each error message/type and assert the exact lifecycle: zero rounds before
  response validation, one ungraded round for handler/toolchain rejection.
  No executor/grade/finalization assertion is removed. Hash:
  `444f5809ba7ce8f16ee7c75cb891672f5f002f61ed7db5bb01f2fced01b1ad37`.
- The expanded source fixture initially makes the old truncated-label control
  choose two newly required identity rows as unrelated filler. Its **23/24**
  report stays at `/tmp/coding-identity-source-controls-20261211.tap`. Select
  the two explicitly synthetic filler rows instead; preserve the duplicate-ID
  rejection and all mandatory identity names. Final **24/24** report:
  `/tmp/coding-identity-source-controls-final-20261211.tap`.

The corrected focused backend report is
`/tmp/coding-identity-backend-oracle-20261211/identity.trx`: **34 passed**, zero
failures/skips, SHA-256
`70a1e2b500cb1e48d352067b8e7e1d54c4479ea238fc10c9494a20f731222dfe`.
Every semantic mutation is hash-valid. Content-type identity is repeated in
the authoring/projection binding; change that one axis consistently so a
projection mismatch cannot substitute for the real resolver rejection.

## Actual complete-source qualification

The internal `/tmp/coding-identity-live-20261211.mjs` audit wrapper selects
parity and identity through the existing real controller/owned worker. It
does not add a human CLI or replay the focused report. Fresh **72 TS/316 C#**
execution passes, including all original 72/282 rows and the 34 new service
controls, with no failure/skip. Source/cleanup errors are zero, cleanup is
complete and the configured loopback trap receives **zero requests**. The
source records **111** owner hashes; actual transport identities record **120**,
unchanged before/after. No API/Next/Docker or scenario/data lifecycle runs.

- Receipt: `/tmp/coding-identity-live-aCIpf3/receipt.json`, SHA-256
  `09284fca525bb181055edf8fc8ba212811ee2c94e39122f3e3398336789157b2`.
- Original source:
  `apps/web/test-results/coding-grading-validation/parity-G3RHJa/report.json`.
  Byte-identical private copy: `/tmp/coding-identity-live-aCIpf3/source.json`,
  SHA-256 `bc4ed72fe952582601e837676d321c68d66d6425c3af2af52dd55daed9a1491a`.
- Candidate: `/tmp/coding-identity-live-aCIpf3/candidates/candidate-vRSVsf/`.
  Exactly parity/identity pass with `executionLayer: contract`; runtime digest
  is null, other cases are unobserved and delivery completion remains pending.
  Canonical status is unchanged. The real external executor, gradebook sink,
  HTTP/auth/browser/runtime and human paths are not qualified by these tests.

## Final gates and handoff

All eight final serial gates exit 0:
`/tmp/coding-parity-gates-uYKbfQ/report.json`, SHA-256
`d33ab78173e5ca8652ded35be4e0c87092ce9d8bb391fdb3e83819ecc7cd8231`.
All **124** source/build/execution identities remain unchanged before/after.

| Gate | Actual result |
| --- | --- |
| Strict validation proof types | exit 0, no relaxed settings |
| Unsuppressed ESLint | twelve validation-owner paths, empty suppression file, `--no-inline-config --max-warnings 0`, exit 0 |
| `pnpm coding:validation:contracts` | 147 Coding + 16 TS adapter + 136 catalog + 72 shared TS + 316 C# = **687 passed**, no failures/skips |
| Original neighboring controls | **63 passed**, no failures/skips |
| `pnpm grading:validation:contracts` | **171 passed**, no failures/skips; not a fresh Quiz browser run |
| Required AGENTS selections | **587 Authorization + 833 Authentication + 8 API architecture passed**, warning-clean with warnings as errors and no skips |

Read-only self-Auditor receipt: `/tmp/coding-identity-audit-nb5m7n/report.json`.
It compares every original 72/282 row and all 34 additions by real test identity,
not just counts; verifies exact before/after/current source hashes, raw report
fingerprints, private permissions, candidate and closed trap port; checks 15
changed documents/381 local links; and preserves the failed harness report.
The original product/API/SDK/IDE/auth/schema, earlier test bodies/fixtures,
host/runtime oracles, root/dev-fast commands and canonical snapshots are
byte-identical to baseline. Only five validation files, one new backend test
and documentation change. This is self-review, not an independent agent or
human acceptance. Normal compiler-server shutdown succeeds after all gates,
releasing build memory without stopping the application. API architecture
builds its dependency graph; no full-solution or production web build is claimed.

Keep the known C3/startup/action/reset findings and affected final build/CI
requirements. Six automated completion sources remain unmapped: outsider,
unenrolled, reviewer, tenant, private projection and affected Emception
consumers. `CG-MANUAL-CORE-001` remains human, for **seven** gaps and **43**
eligible cases overall. Next inventory `CG-PROJECTION-PRIVATE-001` against its
actual authorized payload, response-tampering, workspace/log/storage and
no-successful-result oracle; contract row names alone cannot qualify it.
