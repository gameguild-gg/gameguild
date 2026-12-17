# Coding validation host transport

Baseline: `045789f429` plus eight captured package/script files. The bounded
transport/regression gates pass; the actual authoring oracle remains nonpassing.
This is 03-C1 / E2E-06 after CS-ADR-111 / D-04-28, not a new product feature.

## Invariants and boundary

- One owned internal Node process invokes the existing complete authoring,
  practice and official host functions serially, with one shared stack lifetime.
  It is automation transport, not a human scenario CLI or another seeder.
- The catalog and existing evidence source-path registry remain authoritative.
  Capture current commit and required file/artifact hashes before and after a
  group, plus the ten execution-owner paths. Original host oracles and
  candidate/canonical ownership do not change.
- Between worker and parent, raw evidence travels only over private IPC.
  Logs are private files; console output, results and exceptions are allowlisted.
  Missing, malformed, historical or failed evidence never produces a pass.
- Preserve real process exit/signal, cancellation, bounded startup/execution/
  shutdown deadlines, and cleanup failure. Release is idempotent. A killed
  worker or missing cleanup acknowledgement cannot certify clean teardown.
- Never stop an existing interactive stack. Require idle ports before owning
  the validation stack. The existing worker fault control and web lab own their
  resources; do not alter SDK/IDE, authorization, source fixtures or database.
- No new library, weak types, linter suppressions, filtered source oracle,
  fabricated status, root command registration or full-delivery claim.

Dependency direction:

```text
host transport -> execution contracts + source-path registry
internal host worker -> original host functions + shared stack + worker control
controller -> transport ports (no process dependency in product packages)
```

Only `apps/web/scripts` and, if its independently reproduced partial-startup
cleanup requires it, `scripts/e2e-stack.mjs` belong to this atomic boundary.
Product, platform, Emception, auth and schema files remain unchanged.

## Contract-first sequence and gates

1. Compile strict transport/message/options contracts and unimplemented
   signatures before behavior.
2. Independent real-child controls must fail before implementation: handshake,
   source forwarding, actual exit/signal, malformed/duplicate message, startup
   timeout, cancellation, cleanup acknowledgement, bounded forced cleanup and
   an unrelated process surviving. Capture tests use real temporary Git/files.
3. Implement the transport and connect existing hosts in the internal worker.
   Preserve all original verifiers and the official deployment fault control.
4. Run strict proof types, the complete catalog/controller/transport controls,
   exact-path unsuppressed lint and `git diff --check`, then applicable AGENTS
   security/architecture selections. Audit source hashes and unchanged oracles.
5. Record a bounded current-host execution separately from synthetic transport
   controls. Preserve any failed source and diagnostics. Neither this slice nor
   a successful individual group closes human acceptance or all 03/04 gates.

Keep remaining command registration, unmapped/manual obligations and final
host/CI acceptance explicit in the paired implementation states.

## Builder and independent controls

Strict new contracts/unimplemented signatures compile before implementation.
All 17 independent transport/capture controls fail against the signatures.
After implementation 16 pass; the remaining test used `/acquir/` for the word
`acquisition`. Correcting that message assertion does not alter its rejection
oracle. Two additional auditor controls reject acquisition after release and
exercise the real worker's incompatible-port preflight without starting apps.

The stack controls independently reproduce two failures in the original shared
supervisor: a readiness failure leaves its newly spawned dev process running,
and a caller cannot acquire cleanup ownership before readiness. The healthy
reuse control passes before and after the repair. `startStackSupervisor` now
optionally publishes its idempotent stop callback early, runs owned cleanup
before rejecting startup, and rejects an unconfirmed forced shutdown. Its
default existing callers, Docker policy, build arguments and `dev:fast` remain
unchanged. These controls stub only process/health/time boundaries; separate
transport controls launch real Node children and verify their actual exit.

Pre-host gates: `/tmp/coding-host-transport-gates-g8yaAp/report.json`, SHA-256
`d0401923cccd58fdc8ba04d59366af2e28a117922d547cc62606691abe3a72b9`:

| Gate | Observed result |
| --- | --- |
| Strict proof TypeScript | exit 0 |
| Complete G-CATALOG | 79 pass, no skips: 57 retained + 19 transport/capture + 3 stack |
| Exact-path ESLint | seven executable files, no inline config/suppressions, zero allowed warnings; exit 0 |
| Original neighboring host/worker/cancellation controls | 63 pass, no skips |
| Frozen source | all eight hashes unchanged through the gates and actual host |

Keep `/tmp/coding-host-transport-red.log` (17 failures),
`/tmp/coding-host-stack-red.log` (two failures/one original pass),
`/tmp/coding-host-transport-green-1.log` (16/17, message assertion), and the
subsequent `green-2`/`green-3` logs. The first gate wrapper invocation could
not find pnpm in its PATH and stopped before tests; directory
`/tmp/coding-host-transport-gates-U37FH8`. The unchanged command with the local
Node/pnpm PATH produces the four-gate receipt above. These are not application
failures or accepted host evidence. An initial strict-test compile also caught
the fixture's widened kind/empty-map types; explicit contract types fixed them.
Exact lint caught an unsafe throw in test teardown; explicit expected cleanup
rejections fixed it without a suppression.

## Actual selected host: nonpassing source retained

Invoke the qualified controller with only `UX04-C-function-draft`. The new
transport actually starts the existing shared stack and executes the entire
unchanged eight-case authoring function, including both families. The API build
finishes with zero warnings/errors in 4m49s. No compiler/WASM request or academic
browser mutation occurs. After that build finished, standard
`dotnet build-server shutdown --vbcscompiler` releases its retained memory;
the running API/web/browser are not stopped by that compiler cleanup.

All eight functional rows finish, with eight captures and no owned cleanup
errors. **The complete original oracle fails:** three browser TypeError/fetch
errors and its acceptance rejection remain. The controller returns exit 1,
`source-oracle-failed`, zero verified case IDs, `lifecycleReleased: true` and
`cleanupFailed: false`. Both API/web ports are free after release. The generated
59-case candidate contains zero passing cases and no canonical update.

This is actual failure-propagation/lifecycle evidence, not a passing C3 source,
positive full delivery, or a fix of `CS-HOST-OFFLINE-PREFERENCES`. Exact fetch
caller attribution is unproved. The private server log also contains nine
`Error: aborted` headers and two `uncaughtException` entries. Counts are not
nine identified requests; no shared cause with the earlier Quiz reset finding,
SDK, authentication or grading is inferred.

- Actual invocation/receipt: `/tmp/coding-host-transport-live-St3oIJ/receipt.json`,
  SHA-256 `767554d24ff8f56e51d8092a4051f734066357e7b3a6c694db3530c58a130aa9`.
- Private server/host log: `/tmp/coding-host-transport-live-St3oIJ/logs/host.log`,
  SHA-256 `0d7461697d4e8848e6c515d9892201063962409c3501584dd91f5da4cd1d767f`.
- Unmodified original source: `host-authoring-vlk3Xc/report.json` under
  `apps/web/test-results/coding-surface-refoundation`, SHA-256
  `9d0ccdc2524c7e9ee3810a71e9a567eb87b331f0ece9f48a76f2fb2ba2808a30`.
- Private candidate: `/tmp/coding-host-transport-live-St3oIJ/candidates/candidate-r7dyPR/report.json`,
  SHA-256 `fdf32ac1bca150da5abbb9f976613c25cfae4f4716e4d7e469ebb2d7ddd65653`.

## Current handoff

The new worker connects all three original host functions and the existing
official deployment
fault control, but actual practice/official execution through this new transport
is not yet qualified. Their older complete source-qualified results remain valid
at their original commits, not relabeled to this slice.

Next: reconcile the eleven unmapped coding-completion obligations with their
actual proofs, retain human acceptance separately, then register and execute
truthfully scoped root entries and integrate the actual CI lane. The current
C3 source stays failed; independent work does not waive it. No library, human
CLI, seeder, product, SDK/IDE, platform/auth or schema change is made here.

CS-ADR-113 / D-04-30's [entry ledger](./contract-entry-evidence.md) now records
the eleven explicit source gaps and registers only the existing contract
checks. Its actual gate evidence is separate from this dated transport proof;
new-transport practice/official, browser smoke/full and C3 remain open.

## Final regression and independent audit

All nine serial gates pass in
`/tmp/coding-host-transport-gates-639pY7/report.json`, SHA-256
`1ebc1a884050d6b518be47c9900dea74851f21053bae6a66664a23211a9d2d39`.
The first four repeat strict types, all 79 catalog/transport controls, exact
unsuppressed lint and 63 original neighboring controls. The eight frozen files
remain byte-identical before/after the real host and all final gates.

| Shared gate | Actual result |
| --- | --- |
| `pnpm grading:validation:contracts` | 92 web + 41 Node + 16 grading + 12 Quiz adapter + 10 backend contracts = 171 pass |
| `pnpm grading:validation:smoke` | complete original two-entry selection: 2 review + 8 authoring/question-type browser tests pass; one worker |
| Required AGENTS selections | 587 Authorization + 833 Authentication + 8 API architecture pass, zero failures/skips; warnings as errors, one MSBuild/test worker and four CPUs |
| Read-only Auditor | 15 current source/artifact comparisons, exact failed candidate, eight PNG signatures/digests/dimensions, two Quiz candidates, unchanged original source-path AST initializer/catalog/statuses, exact package/scope checks and 276 local Markdown links pass |
| Owned cleanup | normal Code host and both Quiz entries release their stack; ports 3000/8080 are free. Final compiler-server shutdown succeeds after all builds/tests finish |

The current Quiz log prints **20 aborted-error headers and ten uncaught labels**,
all in the second authoring/question-type entry, none before/between the review
entry's completion. These are not 20 identified requests. Keep the unclassified
`CS-HOST-QUIZ-AUTHORING-RESET` finding, its earlier ten/four observation and this
new receipt; more printed occurrences neither prove a common cause nor a
regression from the supervisor repair. No clean-host acceptance is claimed.

Fresh sanitized Quiz candidates under `apps/web/test-results/quiz-grading-validation`:

- `a813bb24-0698-41ab-b176-7fd27a45d0be/report.json`: review-matrix, two selected
  cases; SHA-256 `f18710b5df0a81035d6672685725cdfa419adfcb401aaccec8032bf7f5b61dfc`.
- `fc5d65f0-77b0-4a92-8d52-5388c47273cf/report.json`: question-type-matrix, four
  selected cases; SHA-256 `bf629ca0d84581cd5fba04c9a0d6761fcdb07fb52fba591eb034d7fcb74893be`.

All six selected case candidates pass at the same baseline; they do not update
canonical status. The auditor independently compares both complete sanitized
reports and their declared source. It verifies all eight authoring captures;
desktop/mobile starter-code images were also inspected visually. That is bounded
capture review, not a full human academic walkthrough or broad UX approval.

Auditor receipt: `/tmp/coding-host-transport-audit-roUaGa/report.json`.
Its initial sandbox invocation failed on a read-only Git subprocess; the
unchanged audit passes outside that process restriction. No code or oracle was
relaxed. Final plan updates require the same read-only audit again.

No full solution/production-web build, remote CI, new-transport official core,
whole 03/04 acceptance or human approval is inferred from these local gates.
