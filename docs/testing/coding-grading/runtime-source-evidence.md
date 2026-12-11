# Runtime authoring source integration

Baseline: `ee9979b266`. Atomic row: 03-C1 / E2E-06, after CS-ADR-113.
Connect only `CG-AUTHOR-VALIDATE-001` to the existing complete real-runtime
exercise validation proof. The other unmapped cases, failed C3 and human
academic acceptance keep their own owners and required evidence.

## Invariants and topology

- Reuse `coding-surface-exercise-validation-e2e.mjs`, its production components,
  Monaco, public SDK, actual pinned WASM and all six original runtime cases.
  Do not replace the runner, fixtures or original assertions with mocks.
- Runtime validation is not host persistence or official grading. Explicitly
  retain `nextHost: false`, `realApi: false`, `persisted: false` and
  `officialGrading: false`. Configured host URLs are context only and are not
  contacted; record the actual isolated loopback runtime origin separately.
- The original six runtime cases are not six new catalog IDs. One stable
  catalog obligation consumes their complete oracle, both families, actual
  reference/incorrect counts, stale diagnostics, redacted preview and cleanup.
- Existing three host kinds retain their original verifiers and candidate
  evidence labels. A runtime candidate gets an explicit runtime evidence label,
  never a host/API pass. No source can sign the manual walkthrough or promote
  canonical status.
- Harness ownership only: `apps/web/scripts/coding-validation-*`, the existing
  runtime proof and its source-path contract, existing package test registration
  and these live ledgers. No product, SDK/IDE, platform/auth, schema, fixture
  solution, artifact deployment, dev-fast or original host-oracle change.
- A runtime-only selection must not build/start API, Docker or Next. The
  existing internal worker/controller own invocation, cancellation and cleanup;
  mixed selections still use one existing shared host-stack lifetime.
- Preserve failure, source identity/drift, timeout and cleanup errors; private
  raw reports stay local/IPC. No new human CLI, library, status registry,
  linter suppression, loose type, partial-family promotion or hidden failure.

Dependencies:

```text
original runtime proof -> pure runtime-source contract + existing fixture builder
source mapper/controller -> pure runtime-source contract
existing internal worker -> original runtime proof + existing host drivers
runtime-source contract -X-> product, SDK, browser, process or filesystem APIs
```

## Atomic sequence

1. Specify strict options, original source lists and runtime-source validation
   signatures. Compile before behavior.
2. Independent REDs require exact original six-case coverage, both-family
   reference/incorrect outcomes, current/stale state, redaction, local-only
   behavior, zero errors/workers and confirmed cleanup. Reject changed/missing
   hashes, partial selections and any claim of host/API/grading execution.
3. Export the original runner without starting it on import. Preserve its
   standalone command, exact assertions and family diagnostics. Add measured
   source identity/state/cleanup fields, not fabricated output or a new runner.
4. Extend the existing mapper/catalog/controller/worker for this distinct source
   kind. Bind only the single named case after the complete oracle is available.
   Test that runtime evidence cannot pass C3, persistence or academic cases.
5. Run strict types, complete catalog/entry/transport controls and exact lint;
   invoke this source through the actual controller/worker, inspect captures,
   audit source/candidate/cleanup, then affected contract and required AGENTS
   regressions. One heavy execution at a time, OS headroom and four local CPUs.
6. Record actual results and remaining work in both implementation states/ADRs.
   Failed attempts remain failed; no whole 03/04, CI or human acceptance claim.

## Execution

Strict signatures compile before behavior. All sixteen initial independent
source/mapper/controller controls fail against unimplemented contracts and the
unmapped case. The import control then independently fails against the original
top-level script, before any resources start; the actual-worker initialization
control fails against the old standard-host-only acquisition. Eighteen final
controls, the initial 101-test catalog run and strict types/lint pass. Strict
checking caught two fixture/guard typing errors; a real record predicate and
the correctly typed listen callback fix them without casts or suppressions.

### Retained first actual failure

`/tmp/coding-runtime-source-live-Ksp2MJ/receipt.json` retains exit 1 and the
whole-source rejection. The existing real runner produces
`runtime/exercise-check-njLD8L/report.json` under
`apps/web/test-results/coding-surface-refoundation`. Both function solutions
have the expected counts, but the immediate preview model assertion fails at
line 258. No configured host is contacted; cleanup completes without errors.
The candidate passes zero cases. Do not relabel or overwrite these receipts.

The original failed PNG is inspected: the preview is explicitly **Loading
editor...**, not a mounted Monaco editor. The current production workbench
already exposes actual mount readiness as `aria-busy=false`; its heading and
problem metadata render earlier. The old observer inspected global editor
models immediately after the heading appeared. Add only the actual mount/
visible-editor waits before the same exact model/private-data assertions.
No sleep, timeout increase, discarded error, weaker equality, UI/SDK change or
filtered case follows from this observer-ordering failure. The static Auditor
matches all 90 original runtime assertion calls and original 23/5/7 source lists.

Failed receipt SHA-256:
`2b61c37477ff79433ee4f49e0b6737d0bf1b2a543584986a7dbaaa1819696d97`.
Its copied source and original report are byte-identical, SHA-256
`8dd89af403612c7c31f4bee9fe732fa374585226b078293df6395a1d29931b53`.

### Complete replay before transport-bootstrap repair

The same actual controller/worker invocation passes in 180 seconds, using the
original real proof with only the actual mount waits added. Both families run
two public/private cases against reference and incorrect solutions: each
reference is 2 passed/0 failed; each incorrect solution is 0 passed/2 failed.
The preview runs its single public case and preserves exact starter/scratch
isolation. Editing marks old checks stale; cancellation and compiler failure
remain required distinct observations. Peak compiler ownership is one per
family, with zero remaining after checks/disposal. All six original cases,
four solution rows, two draft rows and four narrow-layout observations pass;
there are zero browser, academic-request or cleanup errors.

The configured web/API context is an ephemeral local HTTP trap. It receives
**zero requests** during worker initialization and the complete proof; no API,
Docker or Next stack starts. The actual runtime uses a separate loopback
origin. Owned browser, server and worker shutdown are confirmed. These are
local technical checks, not official grading, host persistence or a memory-
plateau proof. Existing Vite library warnings about module-level `use client`
directives remain visible in the private log; no warning filter is introduced.

- Invocation: `/tmp/coding-runtime-source-live.mjs`.
- Receipt: `/tmp/coding-runtime-source-live-uieA0f/receipt.json`, SHA-256
  `f2cf55e350a4afb131b9dbdafbd2f2c775c36706fbb0fb04c7e653b4bf5b88f2`.
- Original source: `runtime/exercise-check-FBUmUn/report.json` under
  `apps/web/test-results/coding-surface-refoundation`, matching copied
  `/tmp/coding-runtime-source-live-uieA0f/source.json`; SHA-256
  `ad16648467fb54387890ce12dba5f4af5e90b29ee24d4c89733c21a3743f1de6`.
- Candidate: `/tmp/coding-runtime-source-live-uieA0f/candidates/candidate-jO64Jy/`.
  Exactly `CG-AUTHOR-VALIDATE-001` has `passed-runtime-oracle`; every host and
  academic case is unobserved. Coding completion remains pending; canonical
  status is unchanged.
- Independent post-host audit: `/tmp/coding-runtime-source-audit-JUZCne/report.json`.
  It matches all 90 original assertion calls, 23/5/7 original source lists,
  51 current captured identities, exact 41-hash candidate projection and eight
  PNG signatures/dimensions. Desktop function checks and mobile standard-I/O
  preview captures were inspected. This is not broad UX or human academic acceptance.

Retain `/tmp/coding-runtime-source-red.log` (16 initial failures),
`/tmp/coding-runtime-source-import-red.log` (the import RED) and
`/tmp/coding-runtime-source-worker-red.log` (the real-worker acquisition RED).
The original host/API oracles, all 59 catalog cases, 50 completion obligations
and canonical baselines remain. Current mapping eligibility is 40 cases with
ten unmapped completion obligations; nine are automated and one is human.

## Final regressions and handoff

The runtime proof below and final serial gates qualify the repaired worker
source separately. They do not repair C3/startup/action/reset, certify a full
production build/remote CI or sign human/whole-phase acceptance.
Do not infer their result, repaired C3/startup/action/reset, remote CI, human
approval or complete 03/04 acceptance from this runtime qualification.

The Auditor independently reproduces an initialization coupling before
closure: `/tmp/coding-runtime-no-artifact-SfigBz/report.json`. The new runtime
transport bootstrap attempts the ignored local manifest before any source is
selected for execution. A child-local filesystem spy simulates its absence;
acquisition fails, with no actual asset modified. Pure contract/transport
initialization must not require deployed runtime artifacts. Restrict only that
bootstrap check to the original practice/official host kinds; the original
runtime proof's pre-execution toolchain verifier and all 41 required source/
build hashes remain mandatory. The new direct test independently fails before
the owning bootstrap condition changes, then all nineteen runtime controls
pass. The separate reproducer passes at
`/tmp/coding-runtime-no-artifact-lBTabg/report.json`: acquisition succeeds,
no manifest read is attempted and no actual asset is modified. The final
replay and gates below qualify the changed worker source. No asset fallback
or unsupported runtime execution is authorized by that separation.

The preceding source's serial eight-gate run also passes at
`/tmp/coding-runtime-source-gates-hGAQnm/report.json`: strict types, exact
unsuppressed lint, 618 existing/extended Coding contracts, 63 adjacent host
controls, 171 Quiz contracts and AGENTS 587/833/8. Its 54 captured source
hashes remain unchanged during that run. This receipt belongs to the source
before the bootstrap repair; it cannot qualify the repaired worker or the
nineteenth test. Both final runs below capture those changed files.

### Final-source actual replay

After the pure-initialization repair, the complete actual controller/worker
replay passes again in 170 seconds. Both families retain reference 2/0/2,
incorrect 0/2/2 and public preview 1/1, all six original cases, stale/private
checks, distinct cancellation/compiler failure and zero remaining workers.
There are zero browser/academic-request/cleanup errors and zero requests to
the configured web/API trap. Acquisition and release succeed; no application
stack, data setup or reset runs. Source identity is equal before/after across
51 paths; the candidate contains the exact 41 runtime identities and only
`CG-AUTHOR-VALIDATE-001` passing. Canonical status remains unchanged.

- Receipt: `/tmp/coding-runtime-source-live-3gMQfG/receipt.json`, SHA-256
  `d135669fce626616a6eb05bb5642aafad3c1f35cc514ed653ee0cc9d9b3fe1fa`.
- Original report: `runtime/exercise-check-qRPUAx/report.json` under
  `apps/web/test-results/coding-surface-refoundation`, byte-identical to
  `/tmp/coding-runtime-source-live-3gMQfG/source.json`; SHA-256
  `fe22e8b77814d7569a4089abc6f86c47c0e22c9b3cb1804ba0d45b7ff73f7a37`.
- Candidate: `/tmp/coding-runtime-source-live-3gMQfG/candidates/candidate-fKPRrI/`.
- Actual-source audit: `/tmp/coding-runtime-source-audit-C1Jdv6/report.json`.
  All 90 original assertion calls, original 23/5/7 source/build lists, current
  identities, exact candidate and eight PNG signatures/dimensions match.
  Desktop function validation and mobile standard-I/O preview captures are
  inspected. This is bounded runtime evidence, not complete UX/human acceptance.

### Final terminal gates

All eight serial gates pass on the final captured source:
`/tmp/coding-runtime-source-gates-05xzMm/report.json`, SHA-256
`dca185671e188c48438376b9d65d679881ceb2b1aba67c8320462cec8d5167c5`.
All 54 executable/source/build hashes agree before and after. The full paired
Auditor passes at `/tmp/coding-runtime-source-audit-XJD2RT/report.json`:
90 original assertions, exact 51 runtime identities/41 candidate identities,
eight captures, 14 changed Markdown documents and 354 valid local links.
No product, SDK/IDE, API/platform/auth, canonical snapshots, root command,
dev-fast, shared stack, original host oracle or fixture solution changes.

| Gate | Actual result |
| --- | --- |
| Strict validation types | exit 0, no type relaxation |
| Exact executable lint | ten paths, empty suppression file, `--no-inline-config --max-warnings 0`, exit 0 |
| `pnpm coding:validation:contracts` | 147 Coding + 16 adapter + 102 catalog + 72 shared TS corpus + 282 complete C# CodeAdapter = **619 passed** |
| Unchanged neighboring host/worker controls | **63 passed**, zero failures/skips |
| `pnpm grading:validation:contracts` | **171 passed**, zero failures/skips; no fresh Quiz browser/host claim |
| Required AGENTS selections | **587 Authorization + 833 Authentication + 8 API architecture passed**, warnings as errors, zero failures/skips |
| Existing fixture-builder controls | `node --test --test-reporter=tap apps/web/scripts/coding-surface-fixture-build.test.mjs`: all **four passed**, zero failures/skips |
| Cleanup | owned runtime/browser/transport shutdown confirmed; ordinary compiler-server shutdown succeeds after all .NET jobs |

The API architecture gate compiles its required graph; it is not
`dotnet build apps/api/GameGuild.sln` or a full production web build. Local
gates use four logical .NET CPUs and one build/test worker, with no concurrent
heavy job. Existing Vite directive warnings remain recorded, not suppressed.

### Next atomic slice

Continue 03-C1 / E2E-06 with the nine remaining unmapped **automated**
completion obligations, using their existing exact assertion owners. Preserve
the tenth, `CG-MANUAL-CORE-001`, as explicit human acceptance. Then qualify
truthful browser root scopes and actual practice/official groups through the
existing transport. Keep C3/startup/action/reset findings and final host,
human, affected build and selected CI gates open. No phase/canonical promotion
or advanced Code + Quiz matrix expansion follows from this runtime binding.

Subsequent integration: CS-ADR-115 / D-04-32's
[transaction ledger](./authoring-transactions-evidence.md) adds the reset
obligation to this same source, with six mandatory real transactions and three
additional draft-owner identities. Receipts above retain this ledger's original
single-case/41-identity scope; they are not relabeled to pass the strengthened
current oracle. Use the newer ledger for current qualification and next work.
