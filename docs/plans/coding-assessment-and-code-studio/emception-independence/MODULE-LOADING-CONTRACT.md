# Generated browser module loading

Status: D3-B2-a/b/c qualified on 2026-12-02. D3-C and CODE-EMC-02 remain open.

## Boundary

Emception's browser adapter owns execution of its Emscripten JavaScript tools
from a VFS. Their module URLs are produced after bundling. Preserve native
browser `import()` for these URLs, just as the existing WASM glue loader does.
Vite and Turbopack must not replace that operation with a build-time module
context. Installed Next 16.4.5 documents `webpackIgnore: true` for this exact
runtime-only import behavior; this is a transport instruction, not a warning
filter or an optional missing dependency.

The public test composition is `ToolRunner` + `createVFSManager` + `LazyFS` +
volatile `IDBFS`, backed by core `OverlayFS`. Synthetic JavaScript tool sources
exercise the real module loader without loading a compiler, native artifacts,
grading types, accounts or host API. Public SDK imports resolve built packages;
no alias to SDK source or implementation substitute is allowed. The isolated
Next consumer stages unchanged public `package.json`/`dist` files into its own
node_modules in a temporary external project and copies only the test fixture.
Existing Next/React/terminal/type dependencies are linked through Next's
documented additional-root support. This avoids inheriting the SDK workspace's
development aliases or the host proxy; no package install is required.

## Required observations

Each Vite/Turbopack composition runs on the page and in a real module Worker:

| Case | Required result |
| --- | --- |
| `success` | relative module, Node fs shim, finite stdin and top-level await produce `loader:payload`; stderr stays separate |
| `exit` | explicit process exit 7 remains 7, preserving preceding stdout |
| `throw` | exception returns exit 1 and its diagnostic, never a successful empty value |
| `syntax` | invalid module returns exit 1 with a syntax diagnostic |
| `missing` | absent VFS dependency returns exit 1 naming the missing module |
| `repeat-1`, `repeat-2` | a new invocation after failures still produces the exact successful output |

After every case, original console/process/global shim registry are restored.
Every blob URL created for that invocation, including builtin shims and
partially constructed dependency graphs, is revoked after awaited module
evaluation completes. No revocation may prevent dependency evaluation or
top-level await. The caller's Worker is explicitly terminated by its owning
test launcher; browser observations require zero surviving Workers.

The source and built package must both preserve the native import directive.
Test callbacks wrap real `URL.createObjectURL`/`revokeObjectURL` and forward to
the browser; they do not mock native module execution. Missing entry/report,
unexpected result, live URL/Worker, uncaught page error or unresolved runtime
import diagnostic fails the affected gate. All build logs stay visible.

## Atomic sequence

| Slice | Specification | Contract / schema | Test | Minimum implementation | Quality gate |
| --- | --- | --- | --- | --- | --- |
| B2-a | execute runtime-created modules under supported bundlers | this document and private typed observation contract | actual public Vite/Turbopack page/Worker success/error cases | native import declaration at owning SDK call site only if reproduced | strict fixture contract plus both real compositions |
| B2-b | release per-invocation module resources | URL/global lifetime above | exact URL accounting after success, error and repetition | owning loader's finally cleanup; no unrelated cache rewrite | same real cases plus existing browser tests |
| B2-c | reconcile remaining ineffective SDK imports | preserve public entry exports and lazy external runtime acquisition | actual authoring bundle warning graph and existing facade/boot controls | remove only proven redundant internal dynamic edges, if compatible | no ineffective import diagnostic in the authoring oracle, six public typechecks/package tests and affected consumer gates |

No `eval`/`new Function` import workaround, warning suppression, fake SDK
runtime, dependency addition, compiler/preset change or external/default
artifact replacement is permitted. The actual Learning host and independent
IDE acceptance remain EMC03; this bounded test is not their substitute.

## Commands

```bash
pnpm --filter @gameguild/emception-browser exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler runtime-tests/module-loading-contract.ts
pnpm --filter @gameguild/emception-browser exec tsc --ignoreConfig --strict --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler runtime-tests/module-loading-contract.ts runtime-tests/module-loading-entry.ts runtime-tests/module-loading-launcher.ts runtime-tests/module-loading-worker.ts
EMCEPTION_MODULE_BUNDLER=vite node --test --test-isolation=none --test-concurrency=1 apps/web/scripts/emception-module-loading.test.mjs
EMCEPTION_MODULE_BUNDLER=turbopack node --test --test-isolation=none --test-concurrency=1 apps/web/scripts/emception-module-loading.test.mjs
```

Run the actual bundlers sequentially with four-CPU affinity and OS reserve.
Each run owns an ephemeral localhost server and evidence directory. It must
close its browser and server even when assertions fail. No user service is
stopped. Add exact changed-file lint and regression commands to QUALITY-GATES
when the implementation boundary is known. Preserve initial RED evidence.

## Qualified evidence and limits

- Initial actual SDK RED: `vite-YppNVG` executes correctly but revokes none of
  its module URLs. `turbopack-VW4J5C` returns exit 1 for valid modules on both
  threads with `Cannot find module as expression is too dynamic`. Earlier
  fixture setup failures (workspace aliases, inherited host proxy and missing
  local Next link) are retained separately; they are not SDK reproductions.
- Owning repair: `node-tool.ts` preserves native import with the same existing
  directives as the glue loader, revokes the invocation's dependency/shim URLs
  in `finally`, and releases its VFS/module references. Public types and result
  semantics do not change. No replacement evaluator or new SDK entry is added.
- Initial B2-c RED: the actual authoring graph still reports two ineffective
  imports. `boot.ts` now imports its already-present `WorkerClient` dependency
  directly; `createEmception.ts` directly imports the pure preset helpers
  already statically present in the public graph. External runtime acquisition
  in coding remains lazy. Existing Node facade tests still pass.
- Final actual proof: `vite-c0hrkJ` and `turbopack-MOLbA7`, Chrome
  158.0.8127.88/Linux, each pass seven cases on both threads. Each records one
  owned Worker, zero surviving Workers, exact output/error/global behavior and
  zero remaining module URLs. Public distribution/fixture/harness hashes are
  retained in the reports. There is no compiler or grading execution in these
  synthetic JavaScript-module cases.
- All six public builds/typechecks, public type tests and complete serial
  package regressions pass. The real independent IDE's `browser-QJO88U`
  passes all nine unchanged lifecycle/input/consumer-API cases. Coding's 448
  tests/typecheck, the retained UI's 27 tests and changed-file strict lint pass.
  The authoring graph has no ineffective dynamic import warning.
- The standalone IDE composition still reports its existing main-entry lazy
  self-import as ineffective when the IDE has already statically loaded that
  entry. That conditional import preserves the Node-loadable facade's terminal
  boot boundary; keep its diagnostic visible rather than rewriting boot solely
  for a bundler heuristic. Real IDE and Node facade compatibility both pass.
  Vite's client-directive and existing npm/framework advisories stay visible.
- Strict whole-SDK lint still fails at the same 105 files/25 errors/9 warnings;
  D3-C must repair the eight actual owners. This is not clean whole-SDK lint,
  whole-host/Next production acceptance, a native RAM improvement or a new
  explanation of the earlier compiler-memory finding. Frozen CDN/executor
  identities remain unchanged. Resume D3-C before the remaining D/EMC03 work.
