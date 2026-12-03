# @gameguild/emception-browser

Browser runtime adapter for Emception. It owns Web Worker boot, manifest/ABI
validation, workspace persistence, terminal stream adaptation, and canvas
artifact execution.

## Install

```bash
npm install @gameguild/emception-browser
```

Install `@gameguild/emception-xterm` and `@xterm/xterm` only when mounting an
interactive terminal.

## Headless usage

```ts
import { createEmception } from '@gameguild/emception-browser';

const emception = await createEmception({
  tty: 'none',
  onStdout: (text) => console.log(text),
});

const result = await emception.compileAndRun(
  '#include <stdio.h>\nint main(){puts("hello");}',
);
emception.dispose();
```

`compileAndRun(sourceOrFiles, { onPhase })` optionally reports `compile`,
`link`, then `run` synchronously before each stage. Multi-source builds report
`compile` once for the entire compilation stage. Failed stages do not emit
later starts. A callback that throws stops the pipeline before the next tool.
The callback does not change compiler arguments, results or timeout policy;
callers that omit it retain their existing behavior.

When `manifestUrl` is omitted, the Browser loads the matching version of
`@gameguild/emception-toolchain` from its pinned jsDelivr URL. To self-host,
copy that package's `cdn/` directory and pass the resulting manifest URL.

Metadata-only tooling can import the public manifest entry in Node or a
browser without loading worker bootstrap code or raw runtime assets:

```ts
import { parseManifest } from '@gameguild/emception-browser/manifest';

const manifest = parseManifest(metadata, {
  expectedRuntimeAbi: 'emception-browser-v1',
});
```

This entry preserves the same schema and ABI validation used by the browser
runtime. The existing package-root exports remain available.

## Standalone native execution

The native WASI path resolves only declared, supported WASI/environment imports.
Unknown names, namespaces or import kinds return a nonzero result before user
entry; they are not replaced with zero-return functions. A native executable
requires a function `_start` or `main`. Constructor failures stop execution;
constructor `proc_exit` and actual main exit codes are preserved.

`onPhase('run')` precedes artifact loading and WASM preparation. Optional
`onProgramStart` fires after preparation, immediately before constructors or
entry, only for a valid native executable. A consumer implementing separate
budgets must not charge preparation as program execution. The observer does
not itself implement timeouts, and old callers can omit it.

The linked Emscripten heap helper explicitly refuses growth with return zero.
Native abort terminates with an error. Catchable C++ exceptions and timezone
initialization are not implemented in this standalone path: their linked
runtime imports can be present, but calling them rejects through the existing
SDK error channel, without producing a program result. They must not become a
student wrong-answer/zero-grade estimate. Native abort/traps still return real
nonzero tool results. This does not affect the separate canvas glue/runtime.

`test:execution:browser` runs the same complete public-SDK proof as
`test:stdin:browser`, retaining all 20 input observations and nine independent
compiled native execution observations. They include valid C++ streams,
unresolved C/C++ calls, constructor trap/exit, abort, explicit unavailable
timezone initialization and compile/link failures. No toolchain release or
application service is started by that local test.

Interactive input pumping belongs to its pending `run` request. Completion,
failure or termination closes that request's shared channel and cancels its
SDK reader wait before returning. A late caller callback cannot feed a
completed run or release a newer terminal owner. Caller-created promises are
not force-resolved; terminal-owned readers settle through the existing exit
hook. Seven additional public-browser controls cover return before EOF,
repeated/nonzero execution, SDK error/recovery, shell return and disposal.
This does not certify every IDE-specific terminal queue or graphical cleanup.

`bootInWorker` owns its TTY bridge, not a supplied xterm terminal. Terminating
its client or rejecting startup releases that bridge's subscriptions and
pending readers. The shell consumes the bridge's normal queue once; foreground
input uses its separate exclusive queue. Internal `WorkerClient` composition
can provide an explicit third `releaseIO` callback; two-argument callers retain
IO ownership. The standalone IDE reuses the public boot result's bridge rather
than collecting another permanent copy of terminal input. The main-thread
`MiniShell` also stops on EOF, including incomplete escape sequences, without
executing an unfinished command or polling a disposed bridge.

The workspace's native lifecycle proof runs after building the public packages:

```bash
pnpm --filter @gameguild/emception-browser test:lifecycle:browser
```

It performs one warm-up and five full C++ builds/runs on the same worker,
then checks dispose/restart, replacement, late stdin and final unmount. Raw
browser RSS, page heap, listener and worker measurements are retained. Its
host-only control initializes automation and imports the SDK without booting
a session or fetching compiler assets; all host listeners remain counted.
This is a bounded SDK lifetime proof, not every runtime, graphical cleanup,
per-program RAM enforcement or a complete application workflow. It uses one
local browser with OS memory headroom, without an application/API stack.

## Archive-backed filesystem

`LazyFS` reads ordinary short-name TAR and POSIX USTAR prefix/name fields.
USTAR fields are measured in UTF-8 bytes (name 100, prefix 155), not JavaScript
character count. The canonical bundle writer preserves those full paths and
fails explicitly when a path cannot be represented; it does not emit PAX or
GNU long-name extensions. Older archives with lost name suffixes cannot be
reconstructed from their manifest: those files remain unavailable until a
verified build regenerates the archive from its source files.

Selected files must match their manifest size/hash. Invalid header checksums,
truncated data, unsafe/duplicate paths and unsupported long-name metadata
reject extraction before its IndexedDB batch is written. Other valid short
files in a retained archive remain readable when an unrelated historical entry
has no matching manifest path. Existing public filesystem APIs stay unchanged.

The independent `test:archive:browser` proof consumes built public packages
and actual IndexedDB without an application service. Python-generated USTAR
and the canonical writer are checked across cold reads, symlinks, reload-cache
reuse and invalid archives. These are bounded format/consumer checks, not a
certification of every file in a retained release or graphical memory stability.

### Resource Diagnostics

```bash
pnpm --filter @gameguild/emception-browser test:resources:browser
```

This Linux/CDP development control checks the read-only mapping collector and
bounded native trace against physically touched reachable memory, released
roots and a live worker. It requires a local Chrome installation (or an explicit
`EMCEPTION_BROWSER_CHANNEL`) and no application/API service. Missing metrics,
read failures and incomplete traces are errors, not zero measurements.

RSS, page heap/backing storage and zero-worker notifications describe different
things. Small page metrics do not exclude external WASM residency. A traced run
can change timing and cannot alone demonstrate a production memory repair.
These helpers are private test tooling, not SDK lifecycle guarantees or an
exercise memory limit.

```bash
pnpm --filter @gameguild/emception-browser test:resources:isolation
```

This separate control runs five compiler-only cycles, then five canvas-only
cycles in a fresh browser with the exact artifact from the first control.
It retains a failing compiler report and still checks the canvas. An optional
`EMCEPTION_RESOURCE_CANDIDATE_DIR` selects a verified same-lock local canvas
candidate; the retained release stays the default. Reports preserve original
RSS samples and bound checks alongside main-realm WASM memory observations.
All remote diagnostic handles are released; late samples cannot waive a peak.
This is cause isolation, not the consumer's full graphics acceptance test.

```bash
pnpm --filter @gameguild/emception-browser test:resources:compiler
```

This narrower diagnostic runs five boot-only, five frontend-only and five
linker-only cycles in separate browsers. It uses the unchanged public SDL C++
preset and source, transfers the exact frontend object as base64 and verifies
output hashes and exclusive tool requests. Original RSS/cleanup bounds and OS
headroom still apply. A failed owner retains its report without preventing
the next independent owner from running; a missing object fails linking
explicitly. This does not qualify full resource stability or change the SDK.

```bash
EMCEPTION_RESOURCE_COMPILER_MODE=preparation pnpm --filter @gameguild/emception-browser test:resources:compiler
```

The explicit preparation mode compares identical, hash-verified public reads
of the six frontend bundles with and without the real native clang version
query. Both retain five cycles, the first RSS baseline and all resource bounds.
It diagnoses preparation only, not actual source compilation. The default
`stages` mode remains boot/frontend/linker; unknown modes fail explicitly.

```bash
EMCEPTION_RESOURCE_COMPILER_MODE=preloaded-frontend pnpm --filter @gameguild/emception-browser test:resources:compiler
```

This mode runs only actual frontend compilation after the identical verified
bundle reads. Every cycle must use the original SDL source/public command and
produce the exact C2 object identity. It adds no version-query warm-up, linker
or canvas. Original five-cycle RSS/cleanup bounds and OS reserve remain; a
failed report is not promoted to a passing resource qualification.

Existing trace captures can also be inspected offline, without starting a
browser or changing the runtime:

```bash
EMCEPTION_NATIVE_TRACE_REPORT=/absolute/path/to/preserved/capture/report.json EMCEPTION_NATIVE_COMPILER_REPORT=/absolute/path/to/nontraced/frontend/report.json node --test --test-isolation=none --test-concurrency=1 tools/emception/packages/browser/runtime-tests/rss-trace-ownership-evidence.test.mjs
```

Run this command from the repository root. The private analyzer joins process
and compilation IDs to the initiating context, not the native pool emitting
a notification. It keeps unowned execution scopes separate and rejects missing
or ambiguous origins. Hash-bound analysis is not memory acceptance; a late
notification alone does not identify a compiler, live task or byte owner.

### Native Memory Observation

`dispose()` terminates the owned Worker; it does not control V8's internal
background optimization lifetime. A matched native-only clang reproduction
also continues using native CPU/RAM after Worker termination, then releases
the transient allocation. Worker count zero and page GC alone therefore do
not establish a settled RSS leak sample.

The private resource proofs preserve early RSS measurements, then require
bounded browser CPU quiescence before collecting their retained-memory sample.
The five-cycle, first-settled-cycle 128 MiB bound, listener checks and five-second
Worker cleanup remain. CPU that never settles, malformed metrics or live
workers fail explicitly; reachable ArrayBuffer/WASM allocations still fail
the memory bound. This is test synchronization, not a production delay or a
claim of low peak RAM. No SDK API, compiler tier or native artifact changes.

## Canvas API

The public `canvas` surface keeps generated glue and raw WebAssembly concerns
out of UI packages:

```ts
import { ToolchainPreset } from 'emception';

const session = await emception.canvas.buildAndStart({
  toolchain: ToolchainPreset.SDL_CPP,
  sourcePath: '/home/user/main.cpp',
  wasmPath: '/home/user/main.wasm',
}, {
  canvas: document.querySelector('canvas')!,
});

if ('phase' in session) {
  const failure = session.phase === 'compile' ? session.compile : session.link;
  console.error(failure.stderr);
} else {
  session.stop();
}
```

`build`, `start`, `buildAndStart`, and `stop` select a manifest profile, load
its matched runtime factory, construct browser imports, and manage lifecycle.

## Cross-origin isolation

Finite native WASI input does not require `SharedArrayBuffer`: pass a string
or Uint8Array as `stdin`. Strings use UTF-8; bytes, CR/LF and the absence of
a trailing newline are preserved. No newline is appended. Empty input,
omitted input and the existing `'none'` sentinel reach EOF immediately. Use
bytes to send the literal word `none` rather than selecting that sentinel.

Interactive byte-reader callbacks require `SharedArrayBuffer` and reject with
`CrossOriginIsolationError` if unavailable; they never silently become EOF.
The existing terminal CR-to-LF behavior remains the default for interactive
WASI readers. Low-level runtime callers can opt into `stdinMode: 'raw'`;
finite worker payloads always use raw mode. Browser chunk callbacks, streams
and async iterables are not implemented by this facade and are not silently
discarded; `compileAndRun` accepts finite input only.

Interactive input and threaded runtimes still need isolation. Serve
`Cross-Origin-Opener-Policy: same-origin` and
`Cross-Origin-Embedder-Policy: require-corp`, or use the supplied preflight and
service worker:

```ts
import { ensureCrossOriginIsolated } from '@gameguild/emception-browser';

await ensureCrossOriginIsolated();
```

Do not infer that every tool or graphics mode can operate without isolation.
Dispose the API to cancel an owned worker waiting for interactive input.
Per-run AbortSignal/timeouts are not implemented by this browser facade.

The standalone local compiler/input proof consumes the public built SDK with
the existing toolchain at `tools/emception/artifacts/toolchain/release/cdn`:

```bash
pnpm --filter @gameguild/emception-browser test:stdin:browser
```

It covers both isolated and non-isolated documents plus the public xterm input
transport used by the IDE. It does not certify every IDE UI workflow or change
the installed toolchain/release. Build the current public core/browser packages
first; the test starts only an ephemeral local asset server and Chrome.

## Runtime-created JavaScript modules

The public `ToolRunner` executes Emscripten's JavaScript tools from the VFS
as native browser ES modules. Its runtime import is preserved by Vite and
Webpack/Turbopack, using the same transport declaration as the WASM glue
loader. Tool exceptions, syntax errors and absent dependencies return failed
results; explicit process exit codes and separate stdout/stderr are retained.

Each invocation owns its dependency and builtin-shim blob URLs. They remain
valid through awaited module evaluation, then are revoked on success or
failure. The temporary console/process registry is restored and per-invocation
VFS/module references are released. This applies to main-thread and Worker
compositions; the caller still owns the enclosing Worker and filesystem.
This releases SDK-owned resources; it does not promise eviction of evaluated
modules from the browser's module cache or a measured reduction in process RAM.

## Emscripten filesystem bridge

Advanced runtime callers may use `mountVFSFS(FS, moduleConfig, vfs, options)`
after module instantiation and before `callMain()`. Its structural FS contract
types the node/stream operations, byte buffers, offsets, metadata and mappings
the bridge actually uses. Root creation accepts a null parent; newly created
native nodes may have empty operation tables until mounted. Optional `cwd()`
and an initially absent filesystem registry retain their existing fallbacks.

The process runner consumes the same filesystem type without changing the
generated Emscripten module or its ABI. Mapping protection/flags remain ignored;
these types do not introduce protection or memory-limit enforcement.

Known limitation: `rmdir` removes the process-local cached child, but the
shared backend has no directory-removal operation and retains its metadata.
The independent `EMC-FS-RMDIR` reproducer remains failing until the generic
filesystem capability and its backend/consumer semantics are implemented.
Do not infer complete directory mutation support from the type qualification.

## Stable surface

Use `createEmception()` and the returned `BrowserEmceptionAPI` for application
code. Low-level Worker/VFS exports remain available for advanced runtime
adapters, but presentation packages should not wrap them.
