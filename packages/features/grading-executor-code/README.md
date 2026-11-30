# Code grading executor

Private GameGuild integration package. EMC01-A adds the authoritative worker,
its technical mapper, budgets, frozen bindings and separate Node/browser builds.
The application still uses `tools/emception/grading` until native acceptance
and EMC01-B/C consumer cutover. Do not remove that source or its retained assets
early. CS-ADR-055's program-start budget repair passes strict package checks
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

EMC01-B will configure deployment-owned absolute paths to `dist/node/worker.mjs`,
`dist/runtime` and the immutable toolchain CDN. Request data never selects a
script or artifact directory. The API continues to own authorized execution,
receipt verification, grading, review and release. Interactive code still runs
in the learner's browser, not in this server integration.
