# Session lifecycle and input ownership contract

Status: C2 per-run and shared-queue/subscription repairs qualified with
contract-first independent RED/GREEN, 67 focused controls, 37 public-SDK and
nine standalone IDE observations, plus complete SDK/consumer/native/backend
regressions. C1 is reproduced and nonpassing; C3 remains unqualified. The
complete EMC02-C gate has not passed. Continue C3 without repeating C2.
Inherit CS-ADR-054, the checkpoint dependency graph and existing limits.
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
| `EMC02-C1` | release graphical resources without affecting unrelated listeners | existing canvas stop/dispose contract; canonical runtime cleanup ownership if required | original five-cycle pixels, keyboard, channel, worker, listener and 128 MiB RSS plateau; explicit unsupported artifact remains a failure | public canvas lifecycle and proven canonical glue recipe dependency only | SDK strict types and tsd first; independent cleanup/recipe RED; original graphics proof; complete G-EMC-SDK and G-EMC-CI |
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
Do not introduce a new dependency, broaden timeouts, silently return success,
skip a required case or change the official compiler binding to pass C1.
An unavailable canonical build prerequisite is distinct from a behavioral
failure; unaffected C2/C3 work may proceed with C1 explicitly still open.
