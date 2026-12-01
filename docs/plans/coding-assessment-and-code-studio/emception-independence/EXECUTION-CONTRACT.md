# Native execution and budget contract

Status: EMC02-B qualified, with strict contract/unit, actual SDK/browser,
15 native-worker, four backend and six local-port controls. Exact evidence is
in the shared implementation ledger; CODE-EMC-02 C/D and original A3 remain open.
Inherit the independence checkpoint and CS-ADR-054/055/057. This contract
does not introduce an exercise schema, an academic verdict or a new toolchain.

## Invariants and ownership

- `tools/emception/packages/browser` owns generic standalone WASI imports,
  entry/constructor execution and public start/result observations. Its core
  contracts, IDE and public consumers remain independent of product code.
- `coding-surface` owns local program/preview budget consumers;
  `grading-executor-code` owns official execution guards. Neither changes
  compiler/linker defaults, submitted bytes or frozen assessment identities.
- A tool/program failure returns a nonzero `ToolResult`, as the existing SDK
  specifies. Transport/capability failures retain their error channel. A real
  program's explicit nonzero exit is not an adapter failure.
- Unknown imports and missing native entry must fail before program-start
  acknowledgement, even when the expected value/exit is zero. Constructors
  are user code: they execute after acknowledgement and their traps/exits
  cannot be swallowed before running `main`.
- `run` means artifact preparation has begun, not that user code has started.
  Preparation includes acquisition, compile, link, fetch and WASM preparation.
  Keep its bounded 120 seconds, then start the unchanged exercise allowance
  only on the optional public `onProgramStart`, immediately before user code.
- No required missing, duplicate, premature or expired acknowledgement may
  become a successful local diagnostic or an official receipt. Preserve the
  aggregate output bound and actual disposal/cancellation requirements.
- Output accounting covers both returned capture and callbacks across all
  preparation/execution stages. Count each channel's larger observed byte
  amount per invocation, not capture plus its duplicate stream. Missing or partial callbacks
  cannot bypass the aggregate limit; exact-boundary streamed capture stays valid.

## Atomic sequence and terminal arbiters

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| `EMC02-B1` | distinguish supported imports and actual entry/constructor behavior from silent success | existing `RunOptions`, `ToolResult`, phase and start types; no new wire field required | actual tiny WASM modules, exact exits/start counts, unsupported modules/names/kinds, absent entry and constructor trap/exit | standalone `runWasi` resolution and entry validation only | public core/browser types and tsd; `node --test --test-concurrency=1 tools/emception/packages/browser/tests/execution.test.mjs tools/emception/packages/browser/tests/program-start.test.mjs tools/emception/packages/browser/tests/stdin-wasi.test.mjs`; touched-file strict ESLint |
| `EMC02-B2` | reconcile local program/preview clocks with official guards | existing public start hook and phase/result contract; local failure remains explicit | fake-clock late preparation, exact program boundary, missing/duplicate/early start/phase/result, output/cancellation controls | owned surface program/preview consumers only, preserving official guard contract | surface strict types and focused/full Vitest; executor budget/contract tests; strict ESLint |
| `EMC02-B3` | qualify actual public SDK and local/official execution without product imports upstream | public built SDK and existing frozen worker requests/results | compiled C/C++ valid/undefined imports, exact correct/wrong exits, compile/link failure, unchanged 12 native controls and backend launcher | existing browser/owned runtime test harnesses and required scripts | G-EMC-SDK, G-EMC-CONSUMERS, new native execution controls, frozen extraction and backend controls; document exact commands/results |

## Standalone import boundary

Preserve the implemented WASI snapshot/unstable function names and their
existing errno semantics. Resolve only own, declared entries with the right
import kind; inherited JavaScript names are not WASI functions. Preserve the
existing supported `env.memory` and `env.__indirect_function_table` imports.
The observed `env.emscripten_resize_heap` function remains explicitly supported
with return `0` (growth refused); this does not advertise RAM enforcement or
heap growth. Unsupported names/modules/kinds are errors before instantiation,
not arbitrary zero-return functions. Do not change presets to hide them.

The first actual C++ streams proof identifies the linked runtime's legitimate
`env.__cxa_throw` import. Declare it explicitly as a terminating unsupported
C++ exception operation, never a zero-return stub: unused presence allows
ordinary iostream programs to load, but an actual call rejects through the
existing runtime-feature error channel. This does not advertise
catchable C++ exceptions. Add independent used/unused actual-WASM controls
before that implementation; unknown user symbols remain rejected.

The compiled module's complete descriptors also identify `env._abort_js` and
`env._tzset_js`. The pinned Emscripten `libcore.js` defines the first as native
abort; the pinned `libtime.js` defines the latter as timezone initialization,
not a numeric function. Support abort as explicit termination. Keep timezone
initialization explicitly unavailable on invocation until a separately tested
implementation exists; a no-op pretending UTC is prohibited. Linked but unused
operations may load. Record the exact unsupported-capability diagnostic and
real C controls, without claiming full C++ exception/timezone support.
Missing capabilities reject through the existing runError transport, including
after native start; they are not program exits or numeric student outcomes.
Native abort/traps remain actual nonzero ToolResults. The official timezone
control must refuse a receipt even though the requested function exists and
has started. This tightens the initial unavailable-operation oracle; it does
not relax the passing real-program exit/trap/unknown-import controls.

The next compiled constructor control resolves C `exit` as `env.exit` rather
than WASI `proc_exit`. Preserve both explicit exit imports through the same
actual exit/unwind operation; do not reinterpret this known runtime symbol as
an arbitrary user import. Test both main and constructor paths before repair.

Require a function `_start` or `main` before executing constructors; a library
module with constructors but no entry is not an executable. `_start` retains
priority. Real `proc_exit`, main return values, output channels and existing
callers without the optional observer retain their documented behavior.
Native preparation/entry errors return nonzero and no start acknowledgement.
Constructor/entry traps return nonzero; constructor `proc_exit` stops the
program with that exact exit and never falls through to main.

## Negative constraints and evidence

No permissive linker/preset change, any/suppression, fabricated symbol, broader
timeout, required skip, source alias or product dependency upstream. Do not
fix invalid-module trimming, streams, canvas lifecycle or general IDE behavior
incidentally; their recorded owners/remaining checkpoints stay explicit.

The shared implementation ledger is the only state file. Record RED before
the minimal repair, native report identity/cleanup and remaining gates there;
append the decision to the existing ADR register. Generated reports stay
candidates, not canonical capability approval or UX05-A3 completion.
