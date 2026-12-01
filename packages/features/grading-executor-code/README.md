# Code grading executor

Private GameGuild integration package. EMC01-A adds the authoritative worker,
its technical mapper, budgets, frozen bindings and separate Node/browser builds.
The repository's coding-cycle launcher and browser-proof helpers now use this
package. EMC01-B consumer checks pass, but qualification remains incomplete on
an unchanged external Authentication test failure in G-EMC-API; see the shared
[implementation state](../../../docs/plans/coding-assessment-and-code-studio/03-coding-surface/IMPLEMENTATION-STATE.md).
The old `tools/emception/grading` source remains until EMC01-C. Do not remove
that source or its retained assets early. CS-ADR-055's budget repair passes strict package checks
and all 12 frozen native extraction controls. That qualifies EMC01-A only;
it does not complete consumer migration, SDK repairs or application acceptance.

`@game-guild/grading-executor-code/contracts` describes the existing schema-1
process protocol. Definition validation and academic policy remain in their
domain owners. The envelope schema checks transport shape and the current
official identity; it deliberately does not claim to validate the whole exercise.
The receipt guard verifies hashes/counts without calculating a grade or exposing
private source/output. This server integration must not enter learner bundles.

The generic compiler, workspace and technical test engine remain in the
independent Emception packages. Production imports are restricted to declared
public coding and SDK exports, required Node tooling and protocol dependencies.
The executor does not depend on UI, app routes, authentication or grading policy.

Compile, link and WASM preparation share a bounded 120-second infrastructure
allowance. The unchanged exercise timer starts only on the public runtime's
`onProgramStart` acknowledgement, not on entry to the `run` phase. Missing,
premature or duplicate acknowledgements fail closed. Streamed output remains
aggregate across preparation and execution, at most 2 MB; no time/output limit
was raised to make a native fixture pass.

## Build and checks

Use the existing public built `emception`, `emception/testing` and
`@gameguild/emception-browser` packages. Missing SDK outputs fail the build;
build those packages through their existing scripts first. This package never
builds/releases the IDE, toolchain or web app and uses no SDK source aliases.

```bash
pnpm --filter @game-guild/grading-executor-code typecheck
pnpm --filter @game-guild/grading-executor-code test:contracts
pnpm --filter @game-guild/grading-executor-code test:boundaries
pnpm --filter @game-guild/grading-executor-code test:consumers
pnpm --filter @game-guild/grading-executor-code test
pnpm --filter @game-guild/grading-executor-code build
pnpm --filter @game-guild/grading-executor-code test:runtime:extraction
```

`test` includes a fresh build, the retained worker assertions, malformed/input
byte-budget/binding rejection through the actual compiled process and build
integrity checks. `dist/node/worker.mjs` is JavaScript; deployments do not need
TypeScript execution support. The private browser bundle is `dist/runtime`.
`dist/build-receipt.json` records actual public SDK entry and output hashes.

The native command always runs all 12 frozen extraction controls serially in
sandboxed Chromium. A current matching local CDN is required at
`tools/emception/artifacts/toolchain/release/cdn`. Set deployment-owned
`GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL=chrome` to use installed Chrome; when
omitted the native harness uses Chrome locally. The worker itself preserves
the existing bundled-browser default and mandatory sandbox. Missing browser,
assets, OS headroom or required capability fails rather than skipping controls.
Reports under `test-results/extraction` contain only technical case outcomes,
hashes and cleanup state, never submitted source or private expectations.

The temporary baseline test mode uses `CODE_EXECUTOR_BASELINE=1` and the same
oracles against the retained original worker. Remove that test-only old-path
selector during EMC01-C after recording the comparison; do not retain a runtime
compatibility shim or treat historical metadata as supported backend execution.

## Deployment boundary

The coding-cycle harness configures deployment-owned absolute paths to
`dist/node/worker.mjs`, `dist/runtime` and the immutable toolchain CDN. The API
has no repository-relative default or old-path fallback. Other installations
must explicitly configure these server-only settings using their own paths:

```dotenv
CodeGradingWorker__NodeExecutable=/absolute/path/to/node
CodeGradingWorker__ScriptPath=/absolute/checkout/packages/features/grading-executor-code/dist/node/worker.mjs
CodeGradingWorker__RuntimeDirectory=/absolute/checkout/packages/features/grading-executor-code/dist/runtime
CodeGradingWorker__CdnDirectory=/absolute/verified/toolchain/cdn
```

Install the package's declared runtime dependencies beside the built worker,
and retain its matching browser bundle and build receipt. Do not expose those
private build outputs through web public assets. `GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL`
is internal to the child process; configure the API's reviewed
`CodeGradingWorker__BrowserChannel=chrome` only when using installed Chrome.
No setting disables the mandatory browser sandbox.

Request data never selects a script or artifact directory. The API owns authorized execution,
receipt verification, grading, review and release. Interactive code still runs
in the learner's browser, not in this server integration.

Clean CI builds the public SDK prerequisites before this package, using their
existing scripts, without building/releasing the IDE or compiler toolchain:

```bash
pnpm --filter emception run build:ts
pnpm --filter @gameguild/emception-xterm run build
pnpm --filter @gameguild/emception-browser run build
pnpm --filter @game-guild/grading-executor-code test
```

The web workspace declares this package as a development dependency for its
Node-only browser proofs. Consumer tests reject an executor import from web,
coding-surface or the retained UI runtime. CI selects coding checks for this
package; real SDK/toolchain changes still require exact-source provenance.
