# Code grading executor

Private GameGuild integration package. EMC01-A adds the authoritative worker,
its technical mapper, budgets, frozen bindings and separate Node/browser builds.
The repository's coding-cycle launcher and browser-proof helpers now use this
package. EMC01-B is qualified, including the real C# backend-to-package proof;
the former external Authentication failure was corrected separately. See the shared
[implementation state](../../../docs/plans/coding-assessment-and-code-studio/03-coding-surface/IMPLEMENTATION-STATE.md).
EMC01-C retires the superseded product source from the independent tool and
removes the test-only baseline selector. Historical bundles and archived lock
identities remain intact. Retirement qualification is recorded in the state.
CS-ADR-055's budget repair passes strict package checks
and all 12 frozen native extraction controls. That qualifies EMC01-A only;
it does not complete SDK repairs or application acceptance.

`@game-guild/grading-executor-code/contracts` describes the existing schema-1
process protocol. Definition validation and academic policy remain in their
domain owners. The envelope schema checks transport shape and the current
official identity; it deliberately does not claim to validate the whole exercise.
The receipt guard verifies hashes/counts without calculating a grade or exposing
private source/output. This server integration must not enter learner bundles.

The current receipt carries `outcomes`, with exactly one closed category per
executed test group: `passed`, `wrong-answer`, `compile-error`, `link-error` or
`runtime-error`. There is no boolean-only fallback or parallel wire version.
The backend validates the same vocabulary before applying frozen weights;
only `passed` earns the group's weight. Student failure categories can appear
in sanitized feedback, never raw compiler output, private names or expectations.
Worker/capability unavailability, cancellation, incomplete execution evidence
and budget failures still yield no receipt or academic result. D-04-17 records
the user-approved distinction; this does not turn those failures into zeros.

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
pnpm --filter @game-guild/grading-executor-code test:migration
pnpm --filter @game-guild/grading-executor-code test
pnpm --filter @game-guild/grading-executor-code build
pnpm --filter @game-guild/grading-executor-code test:runtime:extraction
pnpm --filter @game-guild/grading-executor-code test:runtime:technical
pnpm --filter @game-guild/grading-executor-code test:runtime:api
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
`test:runtime` also preserves the three unavailable-capability controls and
runs both families' named compile/runtime/timeout native controls sequentially.
These native proofs do not replace the actual API/persona/grade-release oracles.

The old baseline comparison remains historical evidence only. Native tests now
always select this package; migration controls reject retired source/output
references and verify archived lock hashes. No runtime compatibility shim or
historical-backend execution support is inferred from retained metadata.

`test:runtime:api` compiles a test-only .NET 10 console probe that invokes the
real backend `CodeGradingWorker` with the package paths. It uses the API's
existing central dependency pins/framework, adds no production dependency and
requires no API/web server or database. Correct/wrong StdIO cases must retain
their technical outcomes, and missing deployment assets must fail without a
receipt. It also checks both families' categorized compile/runtime failures and
unavailable assets. This integration proof is distinct from the full official application
cycle. Run both native commands serially, after building the current package.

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
