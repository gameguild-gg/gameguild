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

## Stable surface

Use `createEmception()` and the returned `BrowserEmceptionAPI` for application
code. Low-level Worker/VFS exports remain available for advanced runtime
adapters, but presentation packages should not wrap them.
