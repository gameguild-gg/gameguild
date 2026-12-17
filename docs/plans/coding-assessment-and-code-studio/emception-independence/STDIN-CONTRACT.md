# Browser stdin repair contract

Scope: `EMC02-A`, generic Emception browser SDK input. Contract before behavior.
No exercise, assessment, tenant or application schema belongs in this boundary.

## Invariants and dependency direction

`browser facade -> browser WorkerClient -> core WorkerOrchestrator/protocol ->
browser worker -> ToolRunner`. The IDE remains a consumer of these public
capabilities, not an owner of product execution. No compiler, preset, canonical
toolchain, server route or published historical bundle changes are required.

- A string is finite UTF-8 input; a Uint8Array is finite byte input. Preserve
  every byte, including NUL, CR/LF and absence of a trailing newline. Never add
  terminal keystrokes or an implicit newline to batch input.
- Omitted input and the existing `'none'` sentinel mean EOF. An empty string or
  byte array is an explicitly supplied finite stream, also immediately at EOF.
  Neither means unavailable input. Literal bytes for the word `none` may be
  supplied with Uint8Array, preserving the existing public sentinel.
- Finite input is copied per invocation and carried in optional `stdinBytes`
  on the low-level run message. It needs neither SharedArrayBuffer nor COI.
  It must not detach or mutate the caller's buffer, and cannot coexist with a
  requested interactive channel. No fallback to another transport is implicit.
- The real binary oracle also characterizes low-level WASI CR normalization.
  Additive `stdinMode: 'raw' | 'terminal'` preserves the existing terminal
  default for direct readers. Finite payloads always select raw mode. This
  changes neither IDE Enter handling nor compiler/preset configuration.
- Existing browser byte callbacks retain their interactive semantics. They need
  SharedArrayBuffer for synchronous WASI reads. Without it, reject with the
  existing CrossOriginIsolationError before execution, not a successful EOF.
- A worker-side input/runtime transport failure rejects the correlated call
  through a `runError` message, distinct from the program's exit status. It
  must settle once and release per-run observers. No execution receipt is
  fabricated for an unavailable worker or transport.
- This repair supports the browser's existing byte callback API. Core chunk
  callbacks/streams/async iterables that this facade does not implement must be
  refused explicitly, never silently discarded or interpreted as byte zero.
  General stream normalization is not claimed by this finite-input repair.
- Disposal cancels a pending input/run through the existing owned worker
  lifecycle; no pending run may report success afterward. This does not claim
  that the browser's previously unimplemented per-run AbortSignal/timeout API
  becomes implemented here. Timing and broader lifecycle repair stay EMC02-B/C.

## Atomic acceptance

1. A1: validate additive wire/type contracts; independent MessageChannel and
   facade controls must fail on the old behavior. Implement only finite input,
   explicit unavailable input and correlated failure handling. Strict types,
   focused tests and unsuppressed touched-source lint must pass.
2. A2: execute a real public built SDK in isolated and non-isolated browser
   contexts. Check UTF-8/binary bytes and repeated EOF, empty input, unchanged
   wrong starter `4 -> 0\n` and correct solution `4 -> 8\n`, supplied callback
   input with isolation, explicit rejection without it, and disposal while
   waiting for input. Preserve IDE interactive compatibility and existing
   consumer tests. Only then qualify EMC02-A; original A3 remains separate.

Commands and exact results belong in the single shared implementation state.
Required case IDs use `EMC-STDIN-*`; generated browser evidence remains a
candidate, not canonical capability promotion. No new dependency, empty test
selection, suppression, source alias or weakened output oracle is allowed.
