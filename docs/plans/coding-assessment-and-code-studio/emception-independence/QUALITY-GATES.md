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
