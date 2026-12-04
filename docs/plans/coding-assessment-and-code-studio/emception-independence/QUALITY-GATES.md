# Independence checkpoint terminal gates

Status: specification, not executed results. Commands run from repository root.
Apply [governance](../03-coding-surface/06-refoundation/GOVERNANCE.md), root
AGENTS and the [grading protocol](../../../testing/quiz-grading/AGENT_PROTOCOL.md)
when changing official execution or learner results.

Use existing declared Node/TypeScript/test/browser tools. All selected required
tests must run and exit 0. No missing script, empty selection, required skip,
suppression or infrastructure refusal satisfies a gate. Each row validates its
contracts before its independent behavioral RED and minimal implementation.

## G-EMC-DOC and G-EMC-BASELINE

```bash
git diff --check -- docs/plans/coding-assessment-and-code-studio
node --test --test-concurrency=1 apps/web/scripts/coding-cycle-toolchain-support.test.mjs apps/web/scripts/coding-cycle-editor-support.test.mjs apps/web/scripts/coding-cycle-web-runtime.test.mjs
```

G-EMC-DOC is the first command plus a recorded structured Markdown audit of
local links, atomic rows, finding IDs and sequence/authority consistency.
The second is G-EMC-BASELINE; it is not real compiler readiness. Inspect actual
artifact identities through the existing preflight before runtime tests.
Documentation-only planning executes G-EMC-DOC, not the application stack.

CS-ADR-081 additionally requires preserving every finding ID, distinguishing
core delivery from full checkpoint acceptance, checking that immediate command
entries exist, and labeling planned validation scripts as unimplemented.
Affected regression requirements remain; scheduling alone promotes no status.

CS-ADR-062 additionally requires this documentation audit to verify: the SDK-first
policy and architecture reference; no archived CODE-POL prerequisite; one findings
register with all IDs and result states preserved; compatible surgical internal
repairs permitted. CS-ADR-081 supersedes its old C1 -> D -> EMC03 -> A3 order:
CS-ADR-084 now retains the qualified A3, official core and shared-lab proofs and
scopes the remaining 03/04 acceptance separately from new part 05 capabilities,
06 UX and 07 languages. Affected regressions and full-checkpoint closure remain
tracked separately; a scope transfer never certifies a failed or pending oracle.
Archived plans and historical ADRs are evidence, not current scheduling rules.

## Test and local candidate evolution

EMC02-C1 starts with the independent SDL source/port contract below. The patch
owns exactly its three document mouse callbacks, preserves coordinates/buttons,
supports repeated init/quit and simultaneous modules, and cannot remove host
listeners. Unknown or partially changed source shapes fail before a write.
Preparation verifies the pinned SDK descriptor, acquires its hash-checked source
through the SDK port API, and invalidates only SDL's compiled cache before an
actual recipe rebuild, including recovery from an interrupted prior build.
The recipe receipt must include the real patched-source identity and linked
library/runtime pair. No successful source test qualifies the real graphics gate.

```bash
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --target es2022 --module nodenext --moduleResolution nodenext scripts/tests/sdl3-port.test-d.ts
node --test --test-concurrency=1 tools/emception/scripts/tests/sdl3-source.test.mjs tools/emception/scripts/tests/sdl3-port.test.mjs
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/scripts/lib/sdl3-port-contract.ts tools/emception/scripts/lib/sdl3-port.ts tools/emception/scripts/lib/source-compatibility.ts tools/emception/scripts/tests/sdl3-port.test-d.ts tools/emception/scripts/tests/sdl3-source.test.mjs tools/emception/scripts/tests/sdl3-port.test.mjs tools/emception/scripts/build-sdl3.ts tools/emception/scripts/toolchain/recipes.ts
```

C1's local canvas candidate uses verified unchanged base bundles plus outputs
from the actual same-lock recipe receipt. Apply the existing canonical canvas
glue patcher to the newly generated pair, record source/recipe/parent/output
hashes, rebuild only affected bundles, and derive a fresh manifest fingerprint
and candidate receipt. Keep the default release and frozen official identity.
Reject empty selection, mismatched parent/manifest/receipt/ABI/profile/content,
incomplete pairs, stale recipe outputs and in-place output. The selected
candidate is a test artifact, never an automatic official binding promotion.
Some retained base TAR paths are already truncated and unmapped. Keep those
entries byte-for-byte in their original order, verify the exact before/after
delta for each replacement, and record catalog warnings plus
`fullBaseCatalogVerified: false`. This preserves that independent failure for
EMC02-D; it does not repair or certify the full inherited file catalog.

```bash
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --target es2022 --module nodenext --moduleResolution nodenext scripts/tests/canvas-candidate.test-d.ts
node --test --test-concurrency=1 tools/emception/scripts/tests/canvas-candidate.test.mjs apps/web/scripts/coding-graphics-toolchain-support.test.mjs
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/scripts/lib/canvas-candidate-contract.ts tools/emception/scripts/lib/canvas-candidate.ts tools/emception/scripts/tests/canvas-candidate.test-d.ts tools/emception/scripts/tests/canvas-candidate.test.mjs apps/web/scripts/coding-graphics-toolchain-support.mjs apps/web/scripts/coding-graphics-toolchain-support.test.mjs apps/web/scripts/coding-surface-graphics-e2e.mjs
```

Required outcomes and coverage are preserved, not every harness byte. A focused
test change may select an explicitly identified canonical local build candidate
or correct a proven harness defect with an independent reproducer/negatives.
Keep the original failing report, thresholds and consumer expectations. Record
both the old and new source/artifact hashes; a test edit alone cannot pass C1.

For a candidate selector, require negative tests for absent/mismatched manifest,
ABI/profile/hash and accidental fallback to the default release, plus a valid
candidate and unchanged default-selection control. Verify matching generated
pairs and the native library actually linked. Register the exact focused
contract/test/lint commands before implementation; missing commands or tests
remain an open gate. Run the real five-cycle graphics oracle against the
candidate with the existing listener/pixel/input/channel/worker/RSS limits.
Retained releases and official binding checks remain intact. Candidate proof,
consumer compatibility and release/official integration are separate evidence.

C1 memory diagnosis preserves `graphics-gnnb4G` and `graphics-ITatmP`, including
the original page-GC-only RSS failures. Before adopting Chrome's explicit
browser-wide cache-pressure/GC observer, validate its contract, refusals and
an independent real-browser control with physically touched, still-reachable
ArrayBuffer/WASM allocations above 128 MiB. It must retain those allocations
and refuse live workers before sending observer commands. Use the documented
`Memory.simulatePressureNotification` and page heap collection; never call
`Memory.prepareForLeakDetection`, whose worker termination could mask a leak
and whose unsupported renderer service fails in `browser-j1Xybf`. Retain
five cycles, original raw samples and 128-MiB/five-second limits. Until both
the independent control and real graphics pass, the memory gate stays open.

```bash
pnpm --filter @gameguild/emception-browser exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --target es2022 --module nodenext --moduleResolution nodenext tests/leak-observer.test-d.ts
node --test --test-concurrency=1 tools/emception/packages/browser/tests/leak-observer.test.mjs
node --test --test-concurrency=1 tools/emception/packages/browser/runtime-tests/leak-observer.test.mjs
```

Qualify the candidate and original default separately with the same five-cycle
graphics harness. The default must still reject the retained SDL listener leak;
browser collection cannot remove its live callbacks. Candidate observation
keeps raw page-only samples in the report, then uses the independently checked
browser cache-pressure/page-GC sample under the original cleanup and RSS bounds.

```bash
EMCEPTION_GRAPHICS_CANDIDATE_DIR=/absolute/path/to/verified/candidate/cdn node apps/web/scripts/coding-surface-graphics-e2e.mjs
node apps/web/scripts/coding-surface-graphics-e2e.mjs
```

An internal source/build recipe repair uses its own shape, idempotence and
unknown-input controls and canonical build receipts. No direct retained-bundle edit or
manufactured identity is acceptable. These changes have standing authorization
under the checkpoint's SDK-first policy; they are not deferred to part 05.

## G-EMC-CONTRACT, G-EMC-EXTRACTION and G-EMC-EXECUTOR

EMC00-B delivers the private contract package and its `typecheck`,
`test:contracts` and `test:boundaries` scripts. EMC01-A now implements worker
build, fresh-build Node protocol/artifact checks and `test:runtime:extraction`.
Its 12-control native gate passes after CS-ADR-055; exact evidence is in the
shared state, not inferred from the commands below. EMC01-C now supplies
`test:migration`; EMC02-B supplies `test:runtime` with its three new refusal
controls plus those 12. EMC02-C/D must add their applicable repair controls.
Missing commands cannot satisfy their gates.
`test:contracts` validates request/receipt/identity fixtures;
`test:boundaries` checks target dependencies/re-exports and negative fixtures;
`test:migration` additionally checks actual consumer cutover and retired paths.
`test:runtime:extraction` runs the previously passing native controls frozen in
EMC00; `test:runtime` includes all applicable repair controls after EMC02.
Both use existing pinned artifacts. A script cannot return green without its
cases. Each list is reviewed and versioned, not selected to avoid a failure.

```bash
pnpm --filter @game-guild/coding typecheck
pnpm --filter @game-guild/grading-adapter-code typecheck
pnpm --filter @game-guild/grading-executor-code typecheck
pnpm --filter @game-guild/grading-executor-code test:contracts
pnpm --filter @game-guild/grading-executor-code test:boundaries
pnpm --filter @game-guild/grading-executor-code test
pnpm --filter @game-guild/grading-executor-code build
pnpm --filter @game-guild/grading-executor-code test:runtime:extraction
```

G-EMC-CONTRACT ends at `test:boundaries`. G-EMC-EXTRACTION runs the whole group;
do not require later SDK repairs to prove a path/package move. G-EMC-MIGRATION
then requires `pnpm --filter @game-guild/grading-executor-code test:migration`
after consumer cutover. G-EMC-EXECUTOR runs the whole group plus
`pnpm --filter @game-guild/grading-executor-code test:runtime`, including the
unchanged initially failing controls. Extraction success cannot pass this gate.
Use one native process/browser at a time. Strict package checks include Node,
browser bundle and tests. Tests cover wrong/malformed receipts, historical
bindings, missing assets, compile/link errors, actual program exits, separate
preparation/program deadlines, aggregate output and teardown. Preserve the
program-start oracle: preparation includes the `run` phase until the public
`onProgramStart` callback; premature, duplicate and missing acknowledgements
fail closed without increasing exercise limits. Record the exact
changed-file ESLint command using the workspace's current configuration,
`--no-inline-config --max-warnings=0`, without hidden suppression baselines.

## G-EMC-SDK

```bash
pnpm --dir tools/emception typecheck:packages
pnpm --dir tools/emception test:types:packages
pnpm --dir tools/emception test:packages
pnpm --dir tools/emception build:packages
```

Run relevant contract/type subsets first; these complete groups close changed
SDK compatibility. Add the exact unsuppressed lint selection for changed SDK
files to the ledger. Pre-existing touched-file failures remain failures and
must be repaired in scope, not hidden behind a zero-new-warning claim.

EMC02-A additionally runs these exact input controls after a fresh public
core/browser build, without SDK source aliases or product modules:

```bash
node --test --test-concurrency=1 tools/emception/packages/core/tests/stdin.test.mjs tools/emception/packages/browser/tests/stdin.test.mjs tools/emception/packages/browser/tests/stdin-wasi.test.mjs
pnpm --filter @gameguild/emception-browser test:stdin:browser
```

The browser command runs `EMC-STDIN-{UTF8,BINARY,EMPTY,NONE,OMITTED,LARGE,
WRONG,CORRECT}` in both document contexts, `EMC-STDIN-INTERACTIVE-UNAVAILABLE`
without isolation, and `EMC-STDIN-INTERACTIVE-{BYTES,DISPOSE}` plus
`EMC-STDIN-IDE-TERMINAL` with isolation. Require all 20 observations and clean
worker disposal. The terminal proof uses the public xterm/boot boundary and
Enter normalization, not a claim of all standalone IDE UI acceptance (EMC03).
Real WASI unit controls separately preserve default/terminal CR-to-LF and
explicit raw CR semantics. Preserve failed binary/no-SAB reports in the ledger.

EMC02-B retains those 20 observations and adds nine separate execution
observations to the same public-SDK browser proof, without compiling a second
parallel stack. `pnpm --filter @gameguild/emception-browser test:execution:browser`
runs that complete proof: `EMC-EXEC-NATIVE-{C-MISSING,CPP-MISSING,CPP-STREAMS,
CTOR-EXIT,CTOR-TRAP,ABORT,TIMEZONE,COMPILE,LINK}`. Assert exact phase/start order, real exits,
output and worker cleanup. The tiny-WASM contract group is:

```bash
node --test --test-concurrency=1 tools/emception/packages/browser/tests/execution.test.mjs tools/emception/packages/browser/tests/program-start.test.mjs tools/emception/packages/browser/tests/stdin-wasi.test.mjs
```

The owned `test:runtime` command now runs `EMC-EXEC-OFFICIAL-C`,
`EMC-EXEC-OFFICIAL-CPP` and `EMC-EXEC-OFFICIAL-TIMEZONE`, followed by all 12 frozen extraction controls. The
requested function exists but calls an unresolved symbol, including a frozen
case expecting zero. Both negatives require the exact sanitized execution
failure and no receipt, not a boolean wrong-answer estimate. The timezone
control also proves this after a valid native acknowledgement: SDK capability
failure cannot become a completed student result. Shared test-only
process/hash/cleanup assertions stay identical to the extraction gate. Future
EMC02-C/D controls must be added before claiming the full checkpoint passed.

The owned text-port regression keeps its six original controls. Its harness
waits for the existing bounded preparation phase before starting the original
20-second prompt/input deadline. Run the typed helper contract and its six
independent controls before the real replay, not increase program allowances:

```bash
pnpm --filter @game-guild/web exec tsc --ignoreConfig --allowJs --checkJs --strict --noEmit --skipLibCheck --types node --target es2022 --module nodenext --moduleResolution nodenext scripts/coding-program-proof-support.mjs
node --test --test-concurrency=1 apps/web/scripts/coding-program-proof-support.test.mjs
node apps/web/scripts/coding-surface-program-e2e.mjs
```

The isolated JS contract check uses the existing web Node declarations and
library-check setting, without changing tsconfig. Keep the original output,
EOF, cancellation, failure and worker-disposal assertions. The first 20-second
failure while still building remains evidence, not a silently retried pass.

The exact EMC02-B changed-file strict lint selection is:

```bash
pnpm exec eslint --no-inline-config --max-warnings=0 \
  tools/emception/packages/browser/src/tool-runner.ts \
  tools/emception/packages/browser/tests/execution.test.mjs \
  tools/emception/packages/browser/runtime-tests/stdin.test.mjs \
  packages/features/coding-surface/src/program-session.ts \
  packages/features/coding-surface/src/program-session.test.ts \
  packages/features/coding-surface/src/local-execution.ts \
  packages/features/coding-surface/src/preview-runner.test.ts \
  packages/features/coding-surface/src/practice-runner.test.ts \
  packages/features/grading-executor-code/tests/native-probe.mts \
  packages/features/grading-executor-code/tests/runtime-extraction.test.mts \
  packages/features/grading-executor-code/tests/runtime-execution.test.mts \
  packages/features/grading-executor-code/tests/runtime-api.test.mts
```

EMC02-C2's first input-lifetime repair adds seven required observations to the
same public-SDK browser command: `EMC-LIFE-INPUT-{RETURN,REPEAT,NONZERO,ERROR,
RECOVERY,SHELL-RETURN,TERMINATE}`. The preceding 20 input and nine native
execution observations remain required. A program reads one byte and returns
while its next reader is pending; exact output/exits, error refusal, restored
shell input and disposal must hold across sequential runs. Node negatives
separately cover late resolve/reject without altering a newer owner's echo or
input. This is not C1 graphical cleanup, every IDE-specific queue, C3 memory
qualification or CODE-EMC-02 completion. Exact focused/lint commands:

```bash
node --test --test-concurrency=1 tools/emception/packages/browser/tests/stdin.test.mjs tools/emception/packages/browser/tests/tty-bridge.test.mjs
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/packages/browser/src/worker-client.ts tools/emception/packages/browser/tests/stdin.test.mjs tools/emception/packages/browser/runtime-tests/stdin.test.mjs
```

C1 retains the original five-cycle command and all its failed listener/RSS
criteria. A successful C2 command cannot replace or waive that graphics gate.

The separate C2 shared-queue/subscription slice retains all 36 SDK observations
and adds `EMC-LIFE-SHELL-EOF`: main-thread public boot, bridge disposal, a live
heartbeat, preserved host terminal and zero SDK workers/page errors. Its nine
standalone IDE observations use actual built public packages and Monaco:
`EMC-LIFE-IDE-{SHELL,STDIN,BLANK,REPEAT,STOP,RECOVERY,UNMOUNT,RESTORE,INJECTED}`.
Preserve the original stale-shell RED and valid empty/whitespace/tab inputs.
Own/injected runtime lifetimes and every editor/compiler worker are classified
and checked; a guessed worker filename or total-count exclusion is not proof.
The Node group must execute all 67 controls without skips. Exact contracts,
focused group and real IDE command, in that order before closing full groups:

```bash
pnpm --filter @gameguild/emception-browser exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler tests/lifecycle.test-d.ts src/emscripten/raw-imports.d.ts
pnpm --filter @gameguild/emception-ide exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler --jsx react-jsx --types vite/client runtime-tests/input-entry.tsx
node --test --test-concurrency=1 tools/emception/packages/browser/tests/stdin.test.mjs tools/emception/packages/browser/tests/tty-bridge.test.mjs tools/emception/packages/browser/tests/boot-lifecycle.test.mjs tools/emception/packages/browser/tests/shell-lifecycle.test.mjs tools/emception/packages/ide/tests/ide-terminal.test.mjs tools/emception/packages/ide/tests/ide-workspace-state.test.mjs
pnpm --filter @gameguild/emception-browser test:stdin:browser
pnpm --filter @gameguild/emception-ide test:input:browser
```

The TSX fixture uses installed Vite's official CSS declarations, not a missing
module stub or a suppressed type failure. The exact 19-file strict lint gate is:

```bash
pnpm exec eslint --no-inline-config --max-warnings=0 \
  tools/emception/packages/xterm/src/bridge.ts \
  tools/emception/packages/browser/src/boot.ts \
  tools/emception/packages/browser/src/worker-client.ts \
  tools/emception/packages/browser/src/createEmception.ts \
  tools/emception/packages/browser/src/shell.ts \
  tools/emception/packages/browser/tests/tty-bridge.test.mjs \
  tools/emception/packages/browser/tests/stdin.test.mjs \
  tools/emception/packages/browser/tests/boot-lifecycle.test.mjs \
  tools/emception/packages/browser/tests/shell-lifecycle.test.mjs \
  tools/emception/packages/browser/tests/lifecycle.test-d.ts \
  tools/emception/packages/browser/runtime-tests/stdin.test.mjs \
  tools/emception/packages/browser/runtime-tests/stdin-entry.mjs \
  tools/emception/packages/ide/src/components/ide-terminal.ts \
  tools/emception/packages/ide/src/components/ide-workspace-state.ts \
  tools/emception/packages/ide/src/components/Ide.tsx \
  tools/emception/packages/ide/tests/ide-terminal.test.mjs \
  tools/emception/packages/ide/tests/ide-workspace-state.test.mjs \
  tools/emception/packages/ide/runtime-tests/input-entry.tsx \
  tools/emception/packages/ide/runtime-tests/input.test.mjs
```

Close with complete G-EMC-SDK, G-EMC-CONSUMERS, G-EMC-CI and the unchanged
15 native/four backend/six local-program controls. Neither the 37 SDK nor nine
IDE observations replaces C1's original graphics or C3's warmed memory gate.

The existing browser `facade.smoke.test.mjs` is opt-in through
`EMCEPTION_SMOKE=1` and is not executed by the normal Node suite. Record that
upstream skip explicitly, not as a passed real-worker test. EMC01's required
real-worker evidence is its complete frozen 12-case browser process gate and
the B-stage backend proof; all those cases must execute without skips. EMC03
still requires its distinct standalone public-SDK consumer and IDE/input proof.

The independent-consumer proof is a required EMC03 deliverable in the existing
Emception test harness. Its exact invocation and required case IDs must be
registered before implementation and included in `test:packages`. It consumes
public built packages without source aliases or product modules. Validate its
dependency assertions with deliberate forbidden-import fixtures. Real compile,
stdin, cancel/dispose and affected canvas/IDE controls supplement unit tests.

EMC02-C3 registers a distinct same-context native proof. Validate its private
types and independent mutated-observation negatives before implementing the
minimum fixture/harness. Its command is required, never an opt-in smoke:

```bash
pnpm --filter @gameguild/emception-browser exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler runtime-tests/lifecycle-contracts.ts
pnpm --filter @gameguild/emception-browser exec tsc --ignoreConfig --strict --allowJs --checkJs --allowImportingTsExtensions --noEmit --skipLibCheck --types node --target es2022 --module nodenext --moduleResolution nodenext runtime-tests/lifecycle-oracle.mjs
node --test --test-concurrency=1 tools/emception/packages/browser/tests/lifecycle-proof.test.mjs
pnpm --filter @gameguild/emception-browser exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler runtime-tests/lifecycle-entry.ts
pnpm --filter @gameguild/emception-browser test:lifecycle:browser
```

The real proof requires all ten C3 IDs in the lifecycle contract, one actual
warm-up plus five full native build cycles on the identical worker, bounded
dispose/restart/replacement/unmount, exact technical outcomes and measured
resource plateau. Preserve all raw samples and source/build/harness/manifest
hashes, page errors and cleanup results. Existing preparation/program/cleanup
budgets stay 120 seconds/five seconds/five seconds. Reuse the original 128 MiB
RSS and 8 MiB page-heap bounds without conflating page GC with worker GC.
Run fresh public builds first and complete SDK/consumer and unchanged native/
backend/local regressions after any actual production repair. C1 is not waived.
The 39 private oracle controls include an independent unbooted-host negative:
an active worker, compiler/CDN fetch, absent setup stage or missing metric must
reject the baseline. Preserve bare-page, initialized-automation and imported-
module snapshots before SDK creation. The final listener oracle compares
unfiltered counters to that initialized host, not to a page without its own
observers. Keep all failed baseline reports and CDP ownership diagnostics.

```bash
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/packages/browser/runtime-tests/lifecycle-contracts.ts tools/emception/packages/browser/runtime-tests/lifecycle-oracle.mjs tools/emception/packages/browser/runtime-tests/lifecycle-entry.ts tools/emception/packages/browser/runtime-tests/lifecycle.test.mjs tools/emception/packages/browser/tests/lifecycle-proof.test.mjs
```

A source repair requiring generated artifacts follows Emception's canonical
build/provenance workflow. Local SDK outputs are not a standalone IDE release;
do not publish artifacts or overwrite retained bundles just to satisfy a test.

## EMC02-D1 archive qualification

Follow [ARCHIVE-CONTRACT.md](./ARCHIVE-CONTRACT.md) before implementation.
Compile existing API contracts first; writer/reader tests must fail against
the original owners. Cross-check with the installed `tar` parser and Python's
standard `tarfile`, not a fixture generated only by the repaired writer.

```bash
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --allowImportingTsExtensions --types node --target es2022 --module nodenext --moduleResolution nodenext scripts/tests/deterministic-tar.test-d.ts packages/browser/tests/lazyfs-archive.test-d.ts
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --allowJs --allowImportingTsExtensions --types node --target es2022 --module nodenext --moduleResolution nodenext scripts/tests/deterministic-tar.test-d.ts packages/browser/tests/lazyfs-archive.test-d.ts packages/browser/runtime-tests/archive-entry.ts scripts/lib/canvas-candidate.ts scripts/toolchain/recipes.ts
node --test --test-concurrency=1 tools/emception/scripts/tests/deterministic-tar.test.mjs tools/emception/packages/browser/tests/lazyfs-archive.test.mjs
pnpm --filter @gameguild/emception-browser test:archive:browser
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/scripts/lib/deterministic-tar.ts tools/emception/scripts/toolchain/recipes.ts tools/emception/scripts/tests/deterministic-tar.test-d.ts tools/emception/scripts/tests/deterministic-tar.test.mjs tools/emception/scripts/lib/canvas-candidate.ts tools/emception/scripts/tests/canvas-candidate.test.mjs tools/emception/packages/browser/src/vfs/lazy.ts tools/emception/packages/browser/tests/lazyfs-archive.test-d.ts tools/emception/packages/browser/tests/lazyfs-archive.test.mjs tools/emception/packages/browser/tests/fixtures/ustar-fixture.mjs tools/emception/packages/browser/runtime-tests/archive-entry.ts tools/emception/packages/browser/runtime-tests/archive.test.mjs
```

After focused qualification run G-EMC-SDK, G-EMC-CONSUMERS and G-EMC-CI. Include
the existing candidate/selector regressions and preserve malformed retained
archive fixtures. The browser gate must use built public packages, actual
IndexedDB and independently produced archives, including refusal of a file
whose original suffix was already truncated. No source aliases/product imports.
No published asset replacement or complete catalog/RSS claim follows from D1.

## EMC02-D2 resource diagnosis

Follow [RESOURCE-OBSERVATION-CONTRACT.md](./RESOURCE-OBSERVATION-CONTRACT.md).
For current executions, [MEMORY-INVESTIGATION.md](./MEMORY-INVESTIGATION.md)
supersedes the historical early-sample acceptance described in C1-C5 below.
Keep those failed reports. The RSS tolerance, cycle count and owned-cleanup
budget do not change; browser-native settlement is now an explicit bounded
prerequisite for the retained-memory sample.
Compile the diagnostic contract before implementation. Node controls validate
Linux byte conversion, missing/malformed metrics, process identity, actual
departed processes and permission errors. Tracing controls preserve failures,
refuse data loss/missing streams, bound completion and never mutate a runtime.

```bash
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --types node --target es2022 --module nodenext --moduleResolution nodenext packages/browser/runtime-tests/rss-diagnostics-contract.ts
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --checkJs --allowJs --noEmit --skipLibCheck --types node --target es2022 --module nodenext --moduleResolution nodenext packages/browser/runtime-tests/rss-diagnostics.test-d.ts packages/browser/runtime-tests/rss-diagnostics.mjs packages/browser/runtime-tests/rss-trace.mjs
node --test --test-concurrency=1 tools/emception/packages/browser/runtime-tests/rss-diagnostics.test.mjs tools/emception/packages/browser/runtime-tests/rss-trace.test.mjs
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/packages/browser/runtime-tests/rss-diagnostics-contract.ts tools/emception/packages/browser/runtime-tests/rss-diagnostics.test-d.ts tools/emception/packages/browser/runtime-tests/rss-diagnostics.mjs tools/emception/packages/browser/runtime-tests/rss-diagnostics.test.mjs tools/emception/packages/browser/runtime-tests/rss-trace.mjs tools/emception/packages/browser/runtime-tests/rss-trace.test.mjs tools/emception/packages/browser/runtime-tests/rss-diagnostics-browser.test.mjs apps/web/scripts/coding-surface-graphics-e2e.mjs
pnpm --filter @gameguild/emception-browser test:resources:browser
EMCEPTION_GRAPHICS_DIAGNOSTICS=1 EMCEPTION_GRAPHICS_CANDIDATE_DIR=/absolute/path/to/verified/candidate/cdn node apps/web/scripts/coding-surface-graphics-e2e.mjs
EMCEPTION_GRAPHICS_DIAGNOSTICS=1 EMCEPTION_GRAPHICS_TRACE=1 EMCEPTION_GRAPHICS_CANDIDATE_DIR=/absolute/path/to/verified/candidate/cdn node apps/web/scripts/coding-surface-graphics-e2e.mjs
```

Keep an interrupted OS-headroom attempt or failed resource report as such.
Diagnostic modes do not alter pixel/input/channel/worker/listener/RSS gates,
the first baseline or budgets. An optional native trace uses a bounded buffer
and is streamed to evidence after the measurement. A trace cannot certify a
resource repair merely because its own overhead changes the RSS baseline.
`Tracing.getCategories` is not an availability gate: the installed browsers
can return an empty list before/after page creation. Request the declared
categories explicitly and check the actual trace contents before causal use.
No fallback, published artifact change, new toolchain or browser flag applies.
The independent real control compiles an empty valid WASM module so native
events are actually exercised, then preserves physically touched reachable
512 MiB and a live worker. It cannot certify the graphics memory cause or
replace original RSS with page-heap/backing-storage accounting.

### D2-C Owner Isolation

Compile the typed existing public canvas contract before implementing the
probe. Its unit oracle keeps all five cycles and the first-cycle RSS bound.
The small synthetic memory query uses the installed CDP contract, reads only
lengths/sharing and releases its object group even on failure. The real
retained-memory control detects the exact live 256-MiB WASM allocation and
the intact reachable buffer, reclaims both after their roots are dropped and
preserves the separate live worker. Actual canvas ownership uses weak
references at the public dependency-injection boundary, not a full-heap scan.
Observer controls preserve factory arguments/context/result/errors and URL
ownership; they do not reimplement the runtime or mutate global constructors.

```bash
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --types node --target es2022 --module nodenext --moduleResolution nodenext packages/browser/runtime-tests/resource-isolation-contract.ts
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --checkJs --allowJs --allowImportingTsExtensions --noEmit --skipLibCheck --types node --target es2022 --module nodenext --moduleResolution nodenext packages/browser/runtime-tests/resource-isolation-contract.ts packages/browser/runtime-tests/resource-isolation-entry.ts packages/browser/runtime-tests/resource-memory-observer.ts packages/browser/runtime-tests/resource-isolation-oracle.mjs
node --test --test-concurrency=1 tools/emception/packages/browser/runtime-tests/resource-isolation.test.mjs tools/emception/packages/browser/runtime-tests/resource-memory-observer.test.mjs tools/emception/packages/browser/runtime-tests/rss-diagnostics.test.mjs tools/emception/packages/browser/runtime-tests/rss-trace.test.mjs
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/packages/browser/runtime-tests/resource-isolation-contract.ts tools/emception/packages/browser/runtime-tests/resource-isolation-entry.ts tools/emception/packages/browser/runtime-tests/resource-isolation-oracle.mjs tools/emception/packages/browser/runtime-tests/resource-isolation.test.mjs tools/emception/packages/browser/runtime-tests/resource-isolation-browser.test.mjs tools/emception/packages/browser/runtime-tests/resource-memory-observer.ts tools/emception/packages/browser/runtime-tests/resource-memory-observer.test.mjs tools/emception/packages/browser/runtime-tests/rss-diagnostics-browser.test.mjs
pnpm --filter @gameguild/emception-browser test:resources:browser
EMCEPTION_RESOURCE_CANDIDATE_DIR=/absolute/path/to/verified/candidate/cdn pnpm --filter @gameguild/emception-browser test:resources:isolation
```

Run compilers/browsers serially with at least two CPUs left free and the OS
headroom guard intact. The isolation fixture imports built public packages,
never product modules or SDK internals. Compiler-only cycles never open a
canvas; canvas-only cycles never boot a compiler or request a toolchain bundle.
Verify transferred artifact hashes, moving pixels, keyboard/output separation,
zero workers, stable listeners and the original RSS/cleanup bounds. Persist
both failures; an absent first artifact is a second failure, not a skip.
Main-realm WASM observations follow the original resource sample; neither those
observations nor late RSS replace it. Do not promote product graphics acceptance
from this diagnostic control or change compiler/tiering flags to make it pass.

### D2-C2 Compiler Stages

Compile the new public factory/preset/probe contract first, observe its initial
RED test, then qualify exact object transfer, exclusive tool requests, failure
propagation and owned disposal with independent controls. The actual browser
uses boot, frontend and linker separately, each with five cycles and the
unchanged resource oracle. No version-query substitute, canvas, source flag
change, higher baseline or retry for a passing RSS sample.

```bash
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --types node --target es2022 --module nodenext --moduleResolution nodenext packages/browser/runtime-tests/compiler-owner-contract.ts
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --checkJs --allowJs --allowImportingTsExtensions --noEmit --skipLibCheck --types node --target es2022 --module nodenext --moduleResolution nodenext packages/browser/runtime-tests/compiler-owner-contract.ts packages/browser/runtime-tests/compiler-owner-probe.ts packages/browser/runtime-tests/compiler-owner-entry.ts packages/browser/runtime-tests/compiler-owner-oracle.mjs
node --test --test-isolation=none --test-concurrency=1 tools/emception/packages/browser/runtime-tests/compiler-owner.test.mjs tools/emception/packages/browser/runtime-tests/resource-isolation.test.mjs tools/emception/packages/browser/runtime-tests/resource-memory-observer.test.mjs tools/emception/packages/browser/runtime-tests/rss-diagnostics.test.mjs tools/emception/packages/browser/runtime-tests/rss-trace.test.mjs
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/packages/browser/runtime-tests/compiler-owner-contract.ts tools/emception/packages/browser/runtime-tests/compiler-owner-probe.ts tools/emception/packages/browser/runtime-tests/compiler-owner-entry.ts tools/emception/packages/browser/runtime-tests/compiler-owner-oracle.mjs tools/emception/packages/browser/runtime-tests/compiler-owner.test.mjs tools/emception/packages/browser/runtime-tests/compiler-owner-browser.test.mjs
EMCEPTION_RESOURCE_CANDIDATE_DIR=/absolute/path/to/verified/candidate/cdn pnpm --filter @gameguild/emception-browser test:resources:compiler
pnpm --dir tools/emception typecheck:packages
pnpm --dir tools/emception test:packages
```

Current evidence `compiler-owner/browser-eBuL1N` completes all 15 observations:
boot and linker pass; frontend fails the original RSS bound. Verify the exact
object and original C1 executable hash, current fixture/SDK hashes and unchanged
frozen/default artifacts independently. Keep the diagnostic failure, not an
artificial green full-resource qualification. The missing pnpm cache database
permission in a restricted process is an environment failure; a successful
authorized replay must retain the same checks rather than skip them.

### D2-C3 Frontend Preparation

Compile its new typed contract before implementation and retain the initial
missing-probe RED. Unit controls protect exact manifest selection and file
identity, identical six-bundle requests, actual query result, owned disposal
and failures. The existing diagnostic harness defaults to C2; only explicit
preparation mode selects these two controls. Neither is source compilation.

```bash
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --noEmit --allowImportingTsExtensions --skipLibCheck --types node --target es2022 --module nodenext --moduleResolution nodenext packages/browser/runtime-tests/compiler-preparation-contract.ts
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --checkJs --allowJs --allowImportingTsExtensions --noEmit --skipLibCheck --types node --target es2022 --module nodenext --moduleResolution nodenext packages/browser/runtime-tests/compiler-preparation-contract.ts packages/browser/runtime-tests/compiler-preparation-probe.ts packages/browser/runtime-tests/compiler-preparation-entry.ts packages/browser/runtime-tests/compiler-preparation-oracle.mjs
node --test --test-isolation=none --test-concurrency=1 tools/emception/packages/browser/runtime-tests/compiler-preparation.test.mjs tools/emception/packages/browser/runtime-tests/compiler-owner.test.mjs tools/emception/packages/browser/runtime-tests/resource-isolation.test.mjs tools/emception/packages/browser/runtime-tests/resource-memory-observer.test.mjs tools/emception/packages/browser/runtime-tests/rss-diagnostics.test.mjs tools/emception/packages/browser/runtime-tests/rss-trace.test.mjs
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/packages/browser/runtime-tests/compiler-preparation-contract.ts tools/emception/packages/browser/runtime-tests/compiler-preparation-probe.ts tools/emception/packages/browser/runtime-tests/compiler-preparation-entry.ts tools/emception/packages/browser/runtime-tests/compiler-preparation-oracle.mjs tools/emception/packages/browser/runtime-tests/compiler-preparation.test.mjs tools/emception/packages/browser/runtime-tests/compiler-owner-browser.test.mjs
EMCEPTION_RESOURCE_COMPILER_MODE=preparation EMCEPTION_RESOURCE_CANDIDATE_DIR=/absolute/path/to/verified/candidate/cdn pnpm --filter @gameguild/emception-browser test:resources:compiler
pnpm --dir tools/emception typecheck:packages
pnpm --dir tools/emception test:packages
```

`compiler-preparation/browser-z8BpXK` passes both five-cycle controls. Preserve
the source used by that run separately from the post-start lint-only lexical
rename, verify the exact transformation and every current fixture/SDK/manifest
hash, and retain C2's failed report at `df76c6cac2`. A passing preparation
comparison is not full resource acceptance or a repair. C4 needs the actual
frontend workload after identical preload, not more version-query passes.

### D2-C4 Actual Compilation After Identical Preload

The C3 strict contract/implementation, focused tests, exact lint and serial
public-package commands immediately above also apply to the extended private
fixture. There are now 101 focused tests, all passing with zero skips; the
new owner/output controls must first be RED. Complete lint/types before the
actual browser starts so the executed source has no post-start edit.

```bash
EMCEPTION_RESOURCE_COMPILER_MODE=preloaded-frontend EMCEPTION_RESOURCE_CANDIDATE_DIR=/absolute/path/to/verified/candidate/cdn pnpm --filter @gameguild/emception-browser test:resources:compiler
```

`compiler-preloaded/browser-jrNiJk` completes five actual source compilations
with exact C2 command/object identity and C3's six verified targets. It exits
1 solely on the unchanged first-cycle RSS bound; preserve every sample and
the successful listener/worker/cleanup/OS/process-exit checks. Verify its
current fixture/build hashes and older C2/C3 source snapshots independently.
No SDK repair, full resource pass or favorable retry follows. C5 analyzes
existing native-task evidence before another narrowly justified control.

### D2-C5 Offline Native Ownership

Compile the unknown-input contract before implementing the offline parser.
Keep its initial missing-parser RED and system-metadata RED/GREEN. Thirty new
controls cover origin versus emitter, process-scoped IDs, earlier cached
origins, ambiguous lifetimes, malformed clocks and unattributed execution
scopes. Run them with the prior 101 controls without skipping failures.

```bash
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --types node --target es2022 --module nodenext --moduleResolution nodenext packages/browser/runtime-tests/rss-trace-ownership-contract.ts
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --noEmit --allowImportingTsExtensions --skipLibCheck --types node --target es2022 --module nodenext --moduleResolution nodenext packages/browser/runtime-tests/rss-trace-ownership-contract.ts packages/browser/runtime-tests/rss-trace-ownership.ts
node --test --test-isolation=none --test-concurrency=1 tools/emception/packages/browser/runtime-tests/rss-trace-ownership.test.mjs tools/emception/packages/browser/runtime-tests/compiler-preparation.test.mjs tools/emception/packages/browser/runtime-tests/compiler-owner.test.mjs tools/emception/packages/browser/runtime-tests/resource-isolation.test.mjs tools/emception/packages/browser/runtime-tests/resource-memory-observer.test.mjs tools/emception/packages/browser/runtime-tests/rss-diagnostics.test.mjs tools/emception/packages/browser/runtime-tests/rss-trace.test.mjs
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/packages/browser/runtime-tests/rss-trace-ownership-contract.ts tools/emception/packages/browser/runtime-tests/rss-trace-ownership.ts tools/emception/packages/browser/runtime-tests/rss-trace-ownership.test.mjs tools/emception/packages/browser/runtime-tests/rss-trace-ownership-evidence.test.mjs
EMCEPTION_NATIVE_TRACE_REPORT=/absolute/path/to/preserved/capture/report.json EMCEPTION_NATIVE_COMPILER_REPORT=/absolute/path/to/nontraced/frontend/report.json node --test --test-isolation=none --test-concurrency=1 tools/emception/packages/browser/runtime-tests/rss-trace-ownership-evidence.test.mjs
```

`rss-trace-ownership/analysis-9ZmTYi` passes offline attribution only; it verifies
the capture completed, preserves source/input hashes and the independent RSS
failure, and records no browser replay, production correction or memory pass.
Keep incomplete original captures as failures. Missing local reports fail
explicitly; ignored evidence is not fabricated or implicitly portable to CI.
The sole late notification is renderer-main origin, not active worker work.
Do not repeat heavy controls without a new discriminating hypothesis. D2-C's
explicit nonpassing disposition permits independent D3 inventory, not D2 or
EMC03/resource approval.

### D2 Memory Investigation And Observer Repair

Run heavy proofs serially with four-CPU affinity and the existing OS reserve.
The native-only fixture imports no SDK into its browser Worker. Its SDL mode
uses the same source, preset arguments, hash-verified compiler/headers and
exact 1,915-byte object; a successful reproduction is not resource acceptance.
Explicit pressure/passive modes preserve the old early RSS oracle for diagnosis.

```bash
pnpm --dir tools/emception exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --types node --target es2022 --module nodenext --allowImportingTsExtensions packages/browser/runtime-tests/browser-quiescence-contract.ts packages/browser/runtime-tests/browser-quiescence.ts packages/browser/runtime-tests/resident-rollup-contract.ts
node tools/emception/packages/browser/runtime-tests/browser-quiescence.test.mjs
node tools/emception/packages/browser/runtime-tests/resident-rollup.test.mjs
taskset -c 0-3 node tools/emception/packages/browser/runtime-tests/leak-observer.test.mjs
EMCEPTION_NATIVE_COMPILER_MODE=sdl EMCEPTION_RESOURCE_CANDIDATE_DIR=/absolute/path/to/verified/candidate/cdn taskset -c 0-3 node tools/emception/packages/browser/runtime-tests/native-compiler-browser.test.mjs
EMCEPTION_RESOURCE_COMPILER_MODE=preloaded-frontend EMCEPTION_RESOURCE_CANDIDATE_DIR=/absolute/path/to/verified/candidate/cdn taskset -c 0-3 node tools/emception/packages/browser/runtime-tests/compiler-owner-browser.test.mjs
EMCEPTION_RESOURCE_CANDIDATE_DIR=/absolute/path/to/verified/candidate/cdn taskset -c 0-3 node tools/emception/packages/browser/runtime-tests/resource-isolation-browser.test.mjs
EMCEPTION_GRAPHICS_CANDIDATE_DIR=/absolute/path/to/verified/candidate/cdn taskset -c 0-3 node apps/web/scripts/coding-surface-graphics-e2e.mjs
```

The observer must reject unending native CPU work within 30 seconds and
retain reachable allocations above 128 MiB. Keep original early RSS samples
and their failing comparison visible beside the corrected final observations.
No native binary, compiler argument, V8 flag, SDK/IDE implementation or default
CDN is changed by this repair. It is not a reduction of transient compiler RAM
or a new production delay. Current runtime proof results belong in the state
and findings ledgers, not in canonical capability statuses.

## EMC02-D3 Public Entries And Integration Quality

Follow [ENTRY-POINT-CONTRACT.md](./ENTRY-POINT-CONTRACT.md) before an owning
repair. D3-A inventories actual public entries and unsuppressed source lint.
The initial lint command exits 1 (25 errors/9 warnings across 105 source files);
that is an inventory finding, never a passing strict-lint gate. Keep its raw
JSON in the evidence directory. D3-C must eventually make the same source
selection pass, without suppressions or a hidden baseline.

```bash
pnpm exec eslint --no-inline-config --max-warnings=0 --format json --output-file /tmp/emception-d3-sdk-lint.json tools/emception/packages/core/src tools/emception/packages/browser/src tools/emception/packages/xterm/src tools/emception/packages/react/src tools/emception/packages/webcomponent/src tools/emception/packages/ide/src
```

D3-B1's two real Vite graph tests must first fail on the old consumer imports.
The first inspects every parsed module, not merely the final tree-shaken
output; the second verifies that actual authoring reaches browser runtime only
dynamically. Reports preserve every bundler diagnostic. Its green result does
not waive the separate remaining SDK warnings or prove Next host behavior.

```bash
node --test --test-isolation=none --test-concurrency=1 apps/web/scripts/coding-surface-bundling.test.mjs
pnpm --filter @game-guild/coding-surface typecheck
pnpm --filter @game-guild/coding-surface test --maxWorkers=1
pnpm exec eslint --no-inline-config --max-warnings=0 packages/features/coding-surface/src/workspace.ts packages/features/coding-surface/src/workspace.test.ts packages/features/coding-surface/src/coding-surface.test.tsx
pnpm --dir apps/web exec eslint --no-inline-config --max-warnings=0 scripts/coding-surface-bundling.test.mjs
```

Run root and web lint contexts in separate invocations; mixing them currently
triggers the parser's ambiguous `tsconfigRootDir` inference. Do not change
configuration or disable a rule to make this small data-consumer repair pass.
D3-B1 qualifies two graph tests, all 448 surface tests and those type/lint
commands. D3-B2 uses its independent runtime controls below. D3-C still needs
owner-specific negative contracts before repair; these B1 commands cannot
substitute for those controls or qualify whole-SDK lint.

### D3-B2 Native Modules And URL Ownership

[MODULE-LOADING-CONTRACT.md](./MODULE-LOADING-CONTRACT.md) specifies the typed
contract and the actual public-SDK RED/GREEN controls. Run the real bundlers
sequentially. Vite's initial run preserves correct output but fails URL cleanup;
Turbopack's initial correctly isolated run fails valid native imports. Earlier
fixture-only setup failures are retained separately. Neither one is waived.

```bash
pnpm --filter @gameguild/emception-browser exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler runtime-tests/module-loading-contract.ts
pnpm --filter @gameguild/emception-browser exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler runtime-tests/module-loading-contract.ts runtime-tests/module-loading-entry.ts runtime-tests/module-loading-launcher.ts runtime-tests/module-loading-worker.ts
EMCEPTION_MODULE_BUNDLER=vite taskset -c 0-3 node --test --test-isolation=none --test-concurrency=1 apps/web/scripts/emception-module-loading.test.mjs
EMCEPTION_MODULE_BUNDLER=turbopack taskset -c 0-3 node --test --test-isolation=none --test-concurrency=1 apps/web/scripts/emception-module-loading.test.mjs
taskset -c 0-3 node --test --test-isolation=none --test-concurrency=1 tools/emception/packages/ide/runtime-tests/input.test.mjs
node --test --test-isolation=none --test-concurrency=1 apps/web/scripts/coding-surface-bundling.test.mjs
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/packages/browser/src/node-tool.ts tools/emception/packages/browser/src/boot.ts tools/emception/packages/browser/src/createEmception.ts tools/emception/packages/browser/runtime-tests/module-loading-contract.ts tools/emception/packages/browser/runtime-tests/module-loading-entry.ts tools/emception/packages/browser/runtime-tests/module-loading-launcher.ts tools/emception/packages/browser/runtime-tests/module-loading-worker.ts
pnpm --dir apps/web exec eslint --no-inline-config --max-warnings=0 scripts/coding-surface-bundling.test.mjs scripts/emception-module-loading.test.mjs scripts/fixtures/emception-module-loading/next.config.mjs scripts/fixtures/emception-module-loading/app/page.js scripts/fixtures/emception-module-loading/app/layout.js
```

The full G-EMC-SDK commands and affected surface/retained-UI type/test groups
also pass for this slice. Final `vite-c0hrkJ` and `turbopack-MOLbA7` each pass
14 cases with exact streams, error/exit behavior, restored globals, zero owned
URLs and zero surviving Workers. Real IDE `browser-QJO88U` passes nine unchanged
cases. Source/distribution/fixture hashes remain in the reports; native frozen
manifest/executor hashes are unchanged.

B2-c adds a stricter assertion to the actual authoring graph. It first rejects
the two ineffective internal imports, then passes after direct imports of the
already-static worker client and pure presets. The standalone IDE still has
its conditional main-entry composition advisory; preserving the Node facade
boundary is justified by Node and actual IDE regressions. This advisory and
Vite's standalone client directives stay visible. No global warning filter,
replacement evaluator, source alias, SDK API removal, forced RAM setting or
new dependency is introduced.

Whole-SDK lint remains nonpassing at 105 files/25 errors/9 warnings, preserved
as `apps/web/test-results/emception-module-loading/sdk-lint-after-b2.json`.
Next is D3-C's owning repairs. This slice does not qualify native memory
consumption, original Learning host gates or CODE-EMC-03.

### D3-C1 Core Owner Contracts

Follow [STRICT-SDK-CONTRACT.md](./STRICT-SDK-CONTRACT.md). Public `tsd` controls
must reject mismatched removal callbacks and invalid optional capabilities,
while native browser workers and async-only backends remain assignable. The
initial contract run fails with 19 diagnostics, including two missing expected
errors: the old `any` callback accepts incompatible listeners. After the
interface-only repair, public type tests pass before overlay logic changes.

The filesystem suite characterizes routing, receiver binding, partial/absent
capabilities, zero-length cache hits, independent directory merging, selected
clear completion/rejection, propagated sync failures and headless echo. Missing
capabilities must not call asynchronous I/O. Initial 22 behavior controls pass
before the implementation repair; the final suite adds a zero-length shadow
control and strengthens selected clear assertions (23 controls).

```bash
pnpm --dir tools/emception/packages/core test:types
pnpm --dir tools/emception/packages/core test
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/packages/core/src/runtime/adapter.ts tools/emception/packages/core/src/tty/headless.ts tools/emception/packages/core/src/vfs/interface.ts tools/emception/packages/core/src/vfs/overlay.ts tools/emception/packages/core/tests/filesystem-capabilities.test.mjs tools/emception/packages/core/test-d/owner-contracts.test-d.ts
pnpm --dir tools/emception typecheck:packages
pnpm --dir tools/emception build:packages
pnpm --dir tools/emception test:packages
taskset -c 0-3 node --test --test-isolation=none --test-concurrency=1 tools/emception/packages/ide/runtime-tests/input.test.mjs
EMCEPTION_MODULE_BUNDLER=vite taskset -c 0-3 node --test --test-isolation=none --test-concurrency=1 apps/web/scripts/emception-module-loading.test.mjs
pnpm --filter @game-guild/coding-surface typecheck
pnpm --filter @game-guild/coding-surface test --maxWorkers=1
pnpm --filter @game-guild/emception-ui test
```

Full-source lint must use the unchanged selection above. Its expected C1
residual is eight errors/eight warnings in five browser/React/IDE owners, not
an accepted baseline. Preserve its exit 1 and JSON under
`apps/web/test-results/emception-strict-sdk/c1-source-lint.json`. Per-command
logs and fresh real-runtime report paths belong in the shared state. C2/C3,
the rest of EMC02-D and EMC03 remain mandatory; no full-host, native-memory or
full-solution build claim follows from core qualification.

### D3-C2 Emscripten Filesystem Owner

Follow [STRICT-SDK-CONTRACT.md](./STRICT-SDK-CONTRACT.md). The initial public
type fixture exits 2 with 20 diagnostics against the untyped FS parameter and
operation tables. The interface-only repair passes before implementation
cleanup; normalized emitted JavaScript is identical to the previous owner.
Four additional signed-buffer type negatives protect actual `HEAP8` consumers;
the owner accepts both `Int8Array` and `Uint8Array` without changing byte logic.
The final owner differs only by three explicit discards of already ignored
parameters. Preserve both generated equivalence reports under
`apps/web/test-results/emception-strict-sdk/c2-*`.

The behavior suite uses the real overlay, LazyFS and volatile IDBFS with the
SDK's `/tmp` and `/home` mount topology; only the native FS node/mount boundary
and cold fetch acquisition are modeled. All 24 initial controls pass before
cleanup; all 25 final controls pass, including signed-view reads/writes/msync.
Initial fixture failures (invalid timestamp, shared input
buffer and a mutation under the read-only default instead of `/tmp`) remain
in `c2-behavior-before.log`; they are not classified as product RED evidence.

```bash
pnpm --filter @gameguild/emception-browser exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler tests/vfsfs.test-d.ts
node --test --test-concurrency=1 tools/emception/packages/browser/tests/vfsfs.test.mjs
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/packages/browser/src/vfs/emscripten-vfsfs.ts tools/emception/packages/browser/src/tool-runner.ts tools/emception/packages/browser/tests/vfsfs.test-d.ts tools/emception/packages/browser/tests/vfsfs.test.mjs tools/emception/packages/browser/runtime-tests/vfsfs-directory-removal.test.mjs
pnpm --dir tools/emception typecheck:packages
pnpm --dir tools/emception build:packages
pnpm --dir tools/emception test:packages
pnpm --dir tools/emception test:types:packages
taskset -c 0-3 node --test --test-isolation=none --test-concurrency=1 tools/emception/packages/ide/runtime-tests/input.test.mjs
EMCEPTION_MODULE_BUNDLER=vite taskset -c 0-3 node --test --test-isolation=none --test-concurrency=1 apps/web/scripts/emception-module-loading.test.mjs
pnpm --filter @game-guild/coding-surface typecheck
pnpm --filter @game-guild/coding-surface test --maxWorkers=1
pnpm --filter @game-guild/emception-ui test
```

The historical C2 full-source lint selection preserves remaining UI debt: 105
files, two errors/five warnings in four React/IDE owners, exit 1. No rules,
inline directives or warning baseline changes are allowed. Passing this
bounded type/compatibility slice cannot qualify full SDK/filesystem behavior.

### D3-C3 React/IDE Lifetimes and Portable Lint

Follow the C3 specification in `STRICT-SDK-CONTRACT.md` and CS-ADR-076. Keep
the four pre-repair lifecycle failures and earlier fixture setup failures
separate. Public signatures remain unchanged. Candidate lint tooling must
retain the recorded enabled general rule severities/options for TS/TSX/MJS,
reject the negative specimens, and allow independent native image previews.
No weaker general rule, inline directive, source exclusion or Next runtime
dependency is permitted. The same 105 production files must exit 0 with no
warnings. Next host configurations remain separately owned and unchanged.

```bash
pnpm --filter emception-workspace install --frozen-lockfile --offline --ignore-scripts
node --test tools/emception/scripts/tests/portable-lint.test.mjs
pnpm --dir tools/emception build:packages
pnpm --dir tools/emception typecheck:packages
pnpm --dir tools/emception test:packages
taskset -c 0-3 pnpm --filter @gameguild/emception-ide test:lifecycle:browser
taskset -c 0-3 pnpm --filter @gameguild/emception-ide test:input:browser
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/packages/core/src tools/emception/packages/browser/src tools/emception/packages/xterm/src tools/emception/packages/react/src tools/emception/packages/webcomponent/src tools/emception/packages/ide/src
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/eslint.config.mjs tools/emception/scripts/tests/portable-lint.test.mjs tools/emception/packages/ide/runtime-tests/react-lifecycle-entry.mjs tools/emception/packages/ide/runtime-tests/react-lifecycle.test.mjs
pnpm --filter @game-guild/coding-surface typecheck
pnpm --filter @game-guild/coding-surface test --maxWorkers=1
pnpm --filter @game-guild/emception-ui test
git diff --check
```

The focused browser harness requires all 13 stable cases and no page errors.
Only acquisition scheduling and terminal timer/subscription observation are
controlled; React and DOM are actual browser implementations. The separate
unchanged native IDE proof requires all nine cases and zero owned workers
after closure. Preserve screenshots and existing mobile limitations. This
does not replace the failing directory-removal oracle below, original host
A3, EMC03 or official grading gates.

### Required Directory-Removal Reproducer

This separate mandatory EMC02-D filesystem oracle initially failed. D4-A now
repairs authoritative volatile removal; its unchanged assertion passes. This
is not persistent removal or a retroactive C2 pass:

```bash
node --test --test-concurrency=1 tools/emception/packages/browser/runtime-tests/vfsfs-directory-removal.test.mjs
```

The original exit-1 report is retained at
`emception-strict-sdk/d4-original-directory-failure.json`; the original runner
still writes its current result at `c2-directory-removal.json`. Do not hide
the history or promote this volatile adapter proof to persistent acceptance.

### Directory Safety and Persistence Boundary

Follow [DIRECTORY-REMOVAL-CONTRACT.md](./DIRECTORY-REMOVAL-CONTRACT.md).
The synchronous D4-A slice must pass all commands below. D4-B remains required
for real persistent deletion, async/native integration and transaction failures:

```bash
pnpm --filter emception test:types
pnpm --dir tools/emception build:packages
pnpm --dir tools/emception typecheck:packages
pnpm --dir tools/emception test:packages
node --test --test-isolation=none --test-concurrency=1 tools/emception/packages/core/tests/directory-removal.test.mjs tools/emception/packages/browser/tests/vfsfs.test.mjs
node --test --test-isolation=none tools/emception/packages/browser/runtime-tests/vfsfs-directory-removal.test.mjs
node --test --test-isolation=none tools/emception/packages/browser/runtime-tests/directory-removal.test.mjs
pnpm --filter @gameguild/emception-ide test:input:browser
pnpm exec eslint --no-inline-config --max-warnings=0 tools/emception/packages/core/src tools/emception/packages/browser/src tools/emception/packages/xterm/src tools/emception/packages/react/src tools/emception/packages/webcomponent/src tools/emception/packages/ide/src tools/emception/packages/core/test-d/directory-removal.test-d.ts tools/emception/packages/core/tests/directory-removal.test.mjs tools/emception/packages/browser/tests/vfsfs.test.mjs tools/emception/packages/browser/runtime-tests/directory-removal-entry.mjs tools/emception/packages/browser/runtime-tests/directory-removal.test.mjs
pnpm --filter @game-guild/coding-surface typecheck
pnpm --filter @game-guild/coding-surface test --maxWorkers=1
pnpm --filter @game-guild/emception-ui test
```

The cold IndexedDB control must prove that unseen children retain exact bytes,
not merely accept an unsupported result. Native compatibility retains nine
IDE cases and zero orphan workers. This is not actual WASM persistent rmdir:
the mixed default overlay currently refuses even `/tmp` removals when its
write layer has partial metadata. Keep this limitation visible until D4-B;
no frozen bundle edit, hidden failure, weaker oracle or phase-05 deferral.

### D4-B1 Persistent Backend Transactions

B1 is backend-only. Require the optional public contract first, followed by
real-browser RED and the same success/refusal/error controls after repair.
The browser proof must import built independent SDK files, block external
network and close each owned browser context. Use real IDB transactions for
commit/rollback and external writer ordering. Fault injection may abort a real
transaction or cause a real request error; no fake persistence qualifies it.

```bash
pnpm --filter emception test:types
pnpm --filter emception test
pnpm --filter @gameguild/emception-browser test
pnpm --dir tools/emception typecheck:packages
node --test --test-concurrency=1 tools/emception/packages/browser/runtime-tests/persistent-directory-removal.test.mjs tools/emception/packages/browser/runtime-tests/directory-removal.test.mjs tools/emception/packages/browser/runtime-tests/vfsfs-directory-removal.test.mjs
pnpm --filter @gameguild/emception-ide test:input:browser
pnpm --dir tools/emception exec eslint --no-inline-config --max-warnings=0 packages/core/src/vfs/interface.ts packages/core/test-d/directory-removal.test-d.ts packages/browser/src/vfs/idb.ts packages/browser/runtime-tests/persistent-directory-removal-entry.mjs packages/browser/runtime-tests/persistent-directory-removal.test.mjs
git diff --check
```

Require all 17 persistent cases, both unchanged safety/removal oracles, public
positive/negative types, full core/browser tests and nine real native IDE cases.
The browser unit suite's preexisting opt-in skip is not a skipped required
persistence case. Preserve the first 15-case RED; the request-error and
post-refusal retry controls were added during the adversarial audit.
Record actual artifacts, errors and SDK file hashes. B2 overlay authority and
B3 native ABI/bridge qualification remain mandatory; passing B1 cannot promote
the mixed default overlay or a retained compiler artifact to supported status.

### D4-B2-A Single Mutable Overlay Owner

Follow the B2 contract in `DIRECTORY-REMOVAL-CONTRACT.md` and CS-ADR-079.
Preserve public-type RED and real-browser RED before implementation. The first
direct core RED invocation produced no useful sandbox diagnostic; the committed
overlay must also fail the same new assertions in an isolated temporary build.
Keep that baseline separate from the preimplementation browser proof.

```bash
pnpm --filter emception test:types
pnpm --filter emception test
pnpm --filter @gameguild/emception-browser test
pnpm --dir tools/emception typecheck:packages
pnpm --dir tools/emception exec eslint --no-inline-config --max-warnings=0 packages/core/src/vfs/interface.ts packages/core/src/vfs/overlay.ts packages/core/test-d/directory-removal.test-d.ts packages/core/tests/async-directory-removal.test.mjs packages/browser/src/vfs/lazy.ts packages/browser/runtime-tests/overlay-directory-removal-entry.mjs packages/browser/runtime-tests/overlay-directory-removal.test.mjs
node --test --test-concurrency=1 tools/emception/packages/browser/runtime-tests/overlay-directory-removal.test.mjs tools/emception/packages/browser/runtime-tests/persistent-directory-removal.test.mjs tools/emception/packages/browser/runtime-tests/directory-removal.test.mjs tools/emception/packages/browser/runtime-tests/vfsfs-directory-removal.test.mjs
pnpm --filter @gameguild/emception-ide test:input:browser
git diff --check
```

Run serially with OS headroom and bounded CPU affinity. Require 21 new core
controls, ten actual overlay/IndexedDB cases, all 17 unchanged persistence
controls, both unchanged D4-A oracles and nine independent native IDE cases.
No required skip or changed original expectation qualifies this slice. Retain
the existing browser-unit opt-in skip and standalone bundler advisories.
Record source/report hashes and verify frozen artifacts unchanged.

The default two-mutable-layer cases must explicitly refuse and preserve data
in B2-A, not disappear from the report. B2-B owns their eventual supported
atomic protocol and new positive/negative controls. B3's native integration
cannot substitute for that protocol. B2-A is not whole-B2/EMC02 acceptance.

### D4-B2-B Coordination Diagnostic

Follow [the investigation](./DIRECTORY-COORDINATION-INVESTIGATION.md) and the
B2-B investigation contract before selecting a production API. This gate
proves rejection of unsafe candidates, not completion of multi-layer removal.

```bash
node --test --test-concurrency=1 tools/emception/packages/browser/runtime-tests/directory-coordination.test.mjs
pnpm exec eslint --config tools/emception/eslint.config.mjs --no-inline-config --max-warnings=0 tools/emception/packages/browser/runtime-tests/directory-coordination-entry.mjs tools/emception/packages/browser/runtime-tests/directory-coordination.test.mjs
git diff --check
```

Require all eight real observations, including continuously nonempty volatile
and persistent mount cases, cross-store positive rollback, real independent
writer under a Web Lock and unchanged current-overlay refusal. Record
`coordinationQualified: false`; rerun the 31-result retained B2-A/B1/D4-A batch
unchanged. All data is isolated in disposable browser contexts; no user stack
or stored workspaces are touched. No product dependency or mocked persistence.
CS-ADR-081 prioritizes actual core-flow proof. Before any production coordination
repair, demonstrate its required dependency and specify its contract/RED; no
storage redesign or blanket delivery pause follows from this diagnostic alone.

## G-EMC-CONSUMERS

EMC01-B also supplies the typed actual-consumer inventory. Run it against the
real launcher/helper imports and configured compiled paths; it must reject
private executor imports in web/surface/retained-UI runtime sources. This is
path/dependency acceptance, not a substitute for an actual application cycle.

```bash
pnpm --filter @game-guild/grading-executor-code test:consumers
pnpm --filter @game-guild/coding test --maxWorkers=1
pnpm --filter @game-guild/grading-adapter-code test --maxWorkers=1
pnpm --filter @game-guild/coding-surface typecheck
pnpm --filter @game-guild/coding-surface test --maxWorkers=1
pnpm --filter @game-guild/emception-ui test
pnpm --filter @game-guild/web exec tsc --noEmit --pretty false
```

Also execute the affected G-WEB group and exact host/UI lint from
[part 3.6 gates](../03-coding-surface/06-refoundation/QUALITY-GATES.md).
`ui-emception` already uses serial Jest. Add strict contract compilation for any
new UI-to-domain adapters; don't invent a nonexistent package typecheck script.
For runtime repairs, use that document's applicable native/graphics/workbench
proofs and unchanged case IDs; retain screenshots and listener/worker/resource
measurements. A Jest pass is not an interactive-IDE or real-host pass.

## G-EMC-API and G-EMC-CI

G-EMC-API uses the exact G-API commands in
[part 3.6 gates](../03-coding-surface/06-refoundation/QUALITY-GATES.md), including
CodeAdapter/domain tests, the required architecture/security projects and the
warning-clean complete solution build when backend code/contracts change.
Run backend launch/configuration regressions even if extraction changes only
paths. A stale binary does not validate changed code.

```bash
pnpm --filter @game-guild/grading-executor-code test:runtime:api
```

This B-stage integration proof compiles a test-only C# console consumer of the
existing `CodeGradingWorker`, then invokes the actual packaged Node/browser
worker. Required IDs are `EMC-API-STDIO-CORRECT`, `EMC-API-STDIO-WRONG`,
`EMC-API-MISSING-ASSETS` and EMC02-B's `EMC-API-CAPABILITY-UNAVAILABLE`.
The last case requires backend refusal rather than an invented student grade
after native entry. The two positive transport cases retain the frozen
extraction fixtures' pass flags. The missing-installation case must fail without
a receipt. No database, HTTP listener, authentication or full application cycle
is involved; this proves the process integration, not learner acceptance.
The probe shares the API's central dependency pins and ASP.NET Core framework;
it does not copy the launcher or add production dependencies. Build the current
executor first and run native controls serially with OS memory headroom.

```bash
node --test --test-concurrency=1 scripts/ci/tests/classify-release-changes.test.mjs scripts/ci/tests/pr-required-gate.test.mjs
node --test --test-concurrency=1 scripts/ci/tests/emception-web-artifacts.test.mjs tools/emception/scripts/tests/ci-release-policy.test.mjs
python3 -B -m unittest discover -s scripts/ci/tests -p acquire_emception_release_test.py
```

G-EMC-CI additionally inspects the actual worker build/packaging invocation and
new-path selections. Preserve exact-source checks for SDK/recipe changes and
ensure worker-only changes still run grading checks. Before editing Turbo tasks,
read installed package documentation as AGENTS requires. No remote workflow,
PR or release is triggered by these local commands.
