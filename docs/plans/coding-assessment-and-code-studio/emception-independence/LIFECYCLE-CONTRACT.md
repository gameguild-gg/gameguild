# Session lifecycle and input ownership contract

Status: C2 per-run and shared-queue/subscription repairs qualified with
contract-first independent RED/GREEN, 67 focused controls, 37 public-SDK and
nine standalone IDE observations, plus complete SDK/consumer/native/backend
regressions. C3 is qualified for its bounded SDK-only native lifetime proof:
39 oracle controls, ten real observations and complete consumer/native/backend
regressions pass. No additional production repair was required. C1's canonical
SDL repair and local candidate pass the bounded five-cycle proof; the same
harness still rejects the unchanged default's accumulating listeners. Earlier
renderer-RSS failures remain an explicit observation-reproducibility issue in D.
No universal memory, deployed graphics or whole-IDE/host acceptance follows.
Inherit CS-ADR-054/062, the checkpoint dependency graph and existing limits.
The shared implementation ledger remains the only progress record.

## Invariants and boundaries

- An SDK session owns its workers, callbacks, animation frames, module URLs
  and registered event handlers. Disposal is idempotent and releases exactly
  those resources, including failed startup and cancellation.
- Cleanup may not remove another session's or the host's event handlers.
  No global EventTarget/document interception, generated-bundle edit or
  manufactured compiler identity is allowed.
- Generated runtime repairs belong in the canonical versioned glue recipe,
  with supported-shape/idempotence tests and build/provenance evidence.
  Existing frozen CDN, requests, locks and receipts retain their identities.
  A candidate artifact is not an automatically accepted deployment/release.
  The SDK is the first diagnostic boundary. If the retained native SDL source
  owns a missing cleanup, repair that source/recipe surgically and rebuild its
  matching outputs; do not force a browser workaround to avoid internal edits.
- Shell and program input have distinct ownership. A handoff releases the
  completed program's pending readers and stale bytes without consuming new
  program input. A pending normal shell reader remains suspended during
  exclusive program input and resumes after exit. Stop/dispose may not leave
  an unresolved exclusive reader.
  In C2's first atomic repair, a completed/failed RPC closes its own interactive
  channel, cancels SDK pumping and restores terminal ownership before returning.
  A late reader completion/rejection may not close a newer owner's input or
  change its echo. Arbitrary caller promises cannot be force-resolved; cancel
  the SDK wait and settle readers owned by the terminal through its existing
  exit hook. The first per-run repair alone does not certify IDE-specific
  shell queues; the separate shared-queue slice below owns that proof.
- Repeated execution must be observed in a live context, not inferred from
  cold contexts or offline editor remounts. Preserve bounded cancellation,
  actual exits, exact output and private grading boundaries.
- Emception stays product-independent. Changes use existing public SDK and
  canonical build APIs; official integration remains in the owned executor.

## Atomic sequence and terminal arbiters

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| `EMC02-C1` | release graphical resources without affecting unrelated listeners | public canvas stop/dispose, internal/native cleanup ownership, reproducible candidate artifact selection | original five-cycle pixels, keyboard, channel, worker, listener and 128 MiB RSS plateau; unsupported/misidentified candidate fails | owning SDK source or surgical native SDL/recipe repair as demonstrated; focused tests and explicit candidate selection in the graphics harness | SDK strict types and tsd first; independent cleanup/recipe/candidate RED; real graphics proof with preserved oracles; complete G-EMC-SDK and G-EMC-CI |
| `EMC02-C2` | make shell/program handoff deterministic | existing terminal/exclusive-stdin contract; only a demonstrated additive generic contract if necessary | stale shell bytes do not enter program; pending old readers settle; real terminal, Enter, cancel/dispose and no-input regressions | generic owning terminal bridge/SDK and their tests, no product shell special case | strict public types before behavior; focused independent unit RED/GREEN; actual public terminal proof and affected SDK packages |
| `EMC02-C3` | qualify repeated live native execution and context replacement | existing execution/result/cancellation/session contracts and observed resource ownership | five actual warmed run cycles, cancel then rerun, context switch and unmount; exact output, zero orphan workers and measured memory/listeners | existing owning lifecycle and runtime proof harnesses only | typed fixture contracts; independent negative controls; real sequential repeated-run proof plus original local/native regressions |

## C2 terminal queue and subscription slice

This repair reuses the existing `bootInWorker` result and
`wrapWorkerClient` facade. The IDE must read the returned TTY bridge instead
of subscribing a second permanent byte queue. Injected APIs retain their
caller-owned lifetime and use an IDE-owned input bridge, not a second SDK.
The layout, presets and injected API contract remain unchanged.

- Add idempotent `TTYBridge.dispose(): void`. Settle its normal/exclusive
  readers with EOF, clear its queues and remove its own subscriptions. Dispose
  an internally created terminal, never a supplied terminal or a subscription
  registered directly by its host. Repeated exclusive entry preserves the
  current reader; exclusive exit continues preserving a pending shell reader.
- `WorkerClient` accepts an optional, explicit `releaseIO: () => void` third
  constructor argument. Termination invokes it once; existing two-argument
  callers retain ownership of their IO. Worker boot supplies bridge cleanup,
  including startup rejection. A failed headless boot terminates its worker.
- Worker boot drains the bridge's normal input through a single asynchronous
  reader instead of forwarding raw input while retaining a duplicate queue.
  Termination settles that reader before it can post to a dead worker.
- A private IDE terminal helper binds that shared bridge and scopes a
  line-buffered input callback to one run. Success, error, replacement and
  unmount release that input. EOF terminates the callback; valid empty and
  whitespace-only lines are not discarded as a stale-input workaround.
  A stale finalizer cannot release the replacement run's bridge.

Allowed expansion: xterm bridge; browser boot/client and failed headless boot;
their existing input/type/runtime tests; the private IDE terminal helper and
the IDE's boot/run call sites; SDK READMEs and this checkpoint's records.
No core wire protocol, compiler, generated runtime, product adapter, route,
auth/schema, package dependency or UI layout change is required.

Closing self-audit also includes the other bridge consumer: main-thread
`MiniShell.start` must resolve when its reader ends with `-1` or `null`,
including a pending escape sequence. Discard an incomplete command on EOF;
never execute it or keep polling a closed bridge. Awaiting `readByte` directly
preserves synchronous/asynchronous readers. `start(): Promise<void>` remains
unchanged. Own `shell.ts` and its focused tests are an allowed C2 dependency.
Require independent bounded EOF negatives, existing shell behavior and a real
public main-thread boot/dispose heartbeat (`EMC-LIFE-SHELL-EOF`). Keep all 36
previous SDK observations, with this one additional required observation.

The IDE line reader must reuse the existing public `LineBuffer` contract,
including its valid tab/empty-line behavior, rather than retain a second
copy of basic line editing. Validate that contract and a tab-input negative
before the minimal private consumer substitution; no core helper change.

Strict lint exposes pre-existing IDE render mutations and effect-driven initial
storage restoration. Close these in the touched owner: move debug publication
to effects with identity-guarded cleanup, keep current-file synchronization at
commit/event boundaries and restore the existing storage format in a lazy state
initializer. A private, typed workspace-state parser and its focused tests are
an allowed dependency; no new storage key, migration, persisted format or UI
behavior is introduced. Preserve drafts, static images and SSR-safe fallback.

Arbiters, in order: compile the declared public/private lifecycle contracts;
independent failing terminal/worker/IDE input controls; minimum owning-source
repair; exact stdin/TTY/IDE regressions and strict lint; fresh public builds;
actual shell-to-program, Enter, repeated input, cancellation/disposal proof
with owned listeners/workers; complete affected SDK and consumer gates.
Preserve the earlier paired IDE failure as the behavioral baseline. Register
any new browser proof and mandatory IDs before implementing it. No terminal
unit result alone qualifies standalone IDE acceptance or C3 memory stability.

The new standalone public-package proof is registered as
`pnpm --filter @gameguild/emception-ide test:input:browser`, implemented in
`packages/ide/runtime-tests/input.test.mjs` and its host entry. Required IDs:
`EMC-LIFE-IDE-{SHELL,STDIN,BLANK,REPEAT,STOP,RECOVERY,UNMOUNT,RESTORE,INJECTED}`.
It uses the actual built IDE and Monaco, keyboard/terminal input, real native
compilation and the unchanged pinned CDN, without product modules or source
aliases. The original shell-then-`fgets` oracle is mandatory; RED must fail that
oracle before changing the IDE. Report desktop/mobile layout and zero owned
workers/unhandled errors, not whole C3 RSS qualification or human approval.

Record worker ownership rather than treating every IDE worker as a compiler.
The SDK worker must have its actual built entry URL and expected name. A host
editor worker must resolve from its bootstrap to one real installed Monaco
module, with its source hash recorded; unknown or duplicate workers fail.
Own unmount leaves no SDK worker, an injected API survives until caller
disposal, and closing either browser context leaves no worker of any owner.
Screenshots document the preserved layout, not full responsive UX acceptance.

## C3 warmed native execution proof

Use only built public SDK packages in the existing browser runtime-test harness.
One isolated browser document first compiles/links/runs a C++ stdin program as
warm-up, then performs five more full compile/link/run cycles with the same SDK
instance and exact same worker. Change the source's cycle marker, retain the
same source/output paths and require each newly compiled marker and finite
input's exact output, separate stderr, one native-start acknowledgement and
`compile -> link -> run -> program-start` order. Replaying only a cached WASM
file, remounting an offline editor or using a cold context per cycle cannot pass.

Measure browser-process RSS, page heap and DOM/listener counters after explicit
page GC at the warm-up baseline and each of the five cycles. Preserve raw
samples; page GC is not claimed to collect the worker heap. Reuse the existing
128 MiB browser-RSS and 8 MiB page-heap growth bounds, comparing every cycle to
that first warmed baseline. Headless DOM/listener counts must not grow. Missing,
nonfinite or nonpositive memory metrics fail, rather than becoming zero.
These are proof-wide stability bounds, not advertised per-program RAM limits.

Cancellation uses the existing public session `dispose()` contract, not an
assumed implementation of every declared RunOptions signal/timeout. Start an
actual native stdin wait, observe its prompt and native-start event, then
dispose and require rejection without a completed result and zero workers
within the existing five-second cleanup budget. Rerun in a fresh SDK instance
in the same document. Replace another waiting session only after its worker
ends; the replacement must compile/run its own marker with no late old input
or output. Finally dispose/unmount, clear fixture references and verify zero
owned workers and no residual session listeners. The host baseline must be
taken after initializing the automation observers and importing the public
consumer module, but before creating an SDK session. Preserve all three raw
stages (bare page, automation, module import); require zero workers and zero
compiler/CDN requests throughout this independent host-only control. Existing
Playwright interceptors and xterm's module-global scheduler belong to that
still-live host, not to a disposed SDK session. Count all listeners without
subtraction/filtering and require final unmount to return to that initialized
host baseline. Record their CDP handler ownership, not a guessed exclusion.
Context/browser closure must also
complete. No cancellation may be reported as a passing answer or numeric grade.

Required IDs: `EMC-LIFE-NATIVE-WARM-{1,2,3,4,5}` and
`EMC-LIFE-NATIVE-{CANCEL,RERUN,REPLACE,UNMOUNT,RESOURCES}`. A pure test-only
typed oracle must reject absent/duplicate cycles, changed worker/session,
wrong phase/start/output/exit, missing resources and excessive resource growth
before the real proof runs. A deliberate invalid observation is a harness
negative, not a claim that a product defect was reproduced.

Allowed initial files: private `packages/browser/runtime-tests/lifecycle-*`,
their Node tests under `packages/browser/tests`, the browser package script and
README, and the checkpoint's existing state/ADR/gates/findings. No production
SDK/IDE, compiler/artifact, product, route or API change is assumed necessary.
Any actual failure is recorded before expanding into its proven owning source.
Guard OS headroom with the existing greater of 2 GiB and 15% of total memory;
run one browser/compiler sequentially on four CPUs, without a heap/RAM cap or
memory-pressure flags. Insufficient headroom is an incomplete failed proof.
C1's original graphics/listener/RSS failure remains independently mandatory.

## Initial evidence and negative constraints

Reproduce the original unchanged graphics harness before selecting a repair:

```bash
GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL=chrome node apps/web/scripts/coding-surface-graphics-e2e.mjs
```

Its earlier residual listener counts were 18/21/24/27/30 after GC. Keep its
original source hash, report and failures. Do not weaken the plateau, remove
listener accounting, change expected pixels/input or infer full A3/IDE
acceptance from this isolated local proof.

Record allowed file expansion and exact commands before each implementation.
CS-ADR-062 authorizes necessary source/recipe and harness changes under the
[SDK-first policy](../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md#sdk-first-repair-policy).
For C1, first record the unchanged published baseline. The harness may then
select a local canonical build candidate explicitly, recording source, recipe,
manifest/profile and binary hashes without replacing its default release.
Verify matching glue/WASM and relevant native libraries; changing only a
factory while linked SDL code remains stale cannot prove the repair.
Preserve all five cycles, expectations and resource bounds. Wrong/absent
candidate identity must fail before execution. Test this selection separately
before relying on its result. No product schemas or test-specific behavior
belong in the SDK; consumer-only fixture selection stays in its harness.
If packaging has a missing generic extension point, specify and test the
smallest canonical build change rather than patching published output.
There is no new approval gate merely because those files are internal.

Do not introduce a new dependency, broaden timeouts, silently return success,
skip a required case or change the official compiler binding to pass C1.
An unavailable canonical build prerequisite is distinct from a behavioral
failure; unaffected C2/C3 work may proceed with C1 explicitly still open.
