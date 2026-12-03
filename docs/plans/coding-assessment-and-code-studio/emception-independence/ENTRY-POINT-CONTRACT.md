# Public entry points and integration quality

Status: EMC02-D3-A/B and C1/C2 qualified on 2026-12-02; C3 qualified on
2026-12-03. CODE-EMC-02 is not passed.

## Invariants and dependency direction

- Core remains runtime independent. Browser, xterm, React, web component and
  IDE packages consume its public exports; core never imports those adapters.
- Consumers select existing public subpaths before adding another export.
  Workspace data must not load IDE components or a compiler runtime.
- Existing IDE, custom-element, bundled and browser entry points retain their
  exports and behavior. No private source alias, copied preset, compiler stub,
  global warning filter, lint suppression or runtime dependency addition is
  permitted. C3 may declare already-locked general lint plugins directly under
  the portable contract, replacing the inherited Next development preset.
- Browser-generated module URLs require native browser module loading. An
  unresolved bundler diagnostic is investigated separately from preset imports;
  removing an unrelated import does not certify that loader.
- SDK repairs require strict types, independent behavior controls and affected
  package/consumer regressions. Inventory success alone cannot pass CODE-EMC-02.

## Inventory

The installed packages are version 4.5.2. The six public packages expose:

| Package | Public entries | Observed dependencies |
| --- | --- | --- |
| `emception` | main, errors, build-presets, workspace-config, workspace-presets, testing, CDN files | runtime-independent core |
| `@gameguild/emception-xterm` | main | core; terminal types/adapter |
| `@gameguild/emception-browser` | main, manifest, coi, service worker, worker | core, xterm; worker/runtime/VFS implementation |
| `@gameguild/emception-react` | main | public core/browser and React |
| `@gameguild/emception-webcomponent` | main | public core/browser and DOM custom element |
| `@gameguild/emception-ide` | main, webcomponent, bundled, theme CSS | public core/browser, React, Monaco, panels; optional terminal adapter |

At entry, `coding-surface/src/workspace.ts` imported `PRESETS` as a value from the IDE
main entry. That entry statically re-exports `Ide` and its custom element,
which statically import browser boot, canvas and preset helpers. Those helpers
are also lazy imports in coding's runtime owners. The core already exports
the identical `PRESETS` object at `emception/workspace-presets` and its types
at `emception/workspace-config`. No new SDK entry is needed for workspace data.
Other coding imports of the IDE are types and disappear from JavaScript.

The browser runtime's `tool-runner -> node-tool` path now explicitly preserves
native `import(entryUrl)` for generated blob modules. The original Turbopack
failure and URL retention were reproduced through the public SDK; the bounded
repair passes both actual bundlers and independent IDE compatibility, per
[MODULE-LOADING-CONTRACT.md](./MODULE-LOADING-CONTRACT.md).

Initial strict source inventory uses the effective repository configurations,
without inline directives: 105 files, 25 errors, 9 warnings in eight files.
The machine-readable initial result is retained at
`apps/web/test-results/coding-surface-refoundation/bundling/sdk-lint-before.json`.

| Owner file | Errors | Warnings | Required disposition |
| --- | --- | --- | --- |
| browser `vfs/emscripten-vfsfs.ts` | 6 | 3 | type actual Emscripten operations; retain filesystem behavior |
| core `runtime/adapter.ts` | 1 | 0 | preserve typed message/error listener compatibility |
| core `tty/headless.ts` | 0 | 1 | preserve public echo method contract |
| core `vfs/overlay.ts` | 16 | 0 | use filesystem contracts, preserve forwarding/fallbacks |
| IDE `components/DockDropOverlay.tsx` | 0 | 1 | remove genuinely unused binding |
| IDE `components/DockGroup.tsx` | 1 | 1 | investigate render-time mutation and portable image semantics |
| IDE `components/TerminalPanel.tsx` | 0 | 1 | establish effect lifetime and current callbacks |
| React `index.tsx` | 1 | 2 | establish callback/ref/effect ownership; independent React tests |

Next's pages-directory advisory belongs to its inherited lint configuration.
Do not insert a Next dependency into the independent IDE to satisfy an image
recommendation. Specify an appropriate portable lint contract before changing
configuration. The above initial findings remain failures until their owning
repairs and compatibility controls pass. D3-C1 now qualifies the three core
owners and the additive filesystem contract, with public types, 303 core
tests, complete SDK regressions and fresh independent IDE compatibility. The
same 105-file selection now reports eight errors/eight warnings in the five
browser/React/IDE files. See [STRICT-SDK-CONTRACT.md](./STRICT-SDK-CONTRACT.md);
whole-SDK lint still fails and no rule configuration changes.

D3-C2 now qualifies the browser filesystem owner and type-only runner
composition, with actual signed/unsigned native buffers, 25 VFS controls,
fresh SDK/IDE proofs and complete package/consumer regressions. The same
105-file selection has two errors/five warnings in four React/IDE owners,
still exit 1. The separately reproduced directory-removal defect remains
mandatory filesystem reconciliation before EMC03; typing does not fix it.

D3-C3 now qualifies the React/IDE owners: four reproduced lifecycle failures
are repaired and all 13 focused browser controls pass. Nine unchanged actual
native IDE scenarios and full package/consumer regressions pass. The portable
lint contract retains every enabled non-Next rule and option with eight policy
controls. The same 105-file selection now has zero errors and zero warnings;
initial/C1/C2 inventories remain historical evidence. This does not repair or
waive the separate directory-removal, native ABI or artifact findings.

## Atomic sequence

| Slice | Specification | Contract / schema | Test before implementation | Minimum implementation | Terminal gate |
| --- | --- | --- | --- | --- | --- |
| D3-A | inventory actual public dependency and lint graph | this document, existing package exports and effective ESLint rules | actual unsuppressed source inventory and public build graph | documentation only | reproducible inventory with counts/paths; no passing lint claim |
| D3-B1 | workspace data must stay independent of IDE/runtime | existing core preset values and workspace type | real Vite module graph rejects an IDE/browser edge; preset content and clone isolation controls | coding consumer selects existing core public subpaths | bundle test, coding strict typecheck/tests, changed-file strict lint |
| D3-B2 | preserve native generated-module execution across supported bundlers | public browser loader behavior and URL ownership | actual Vite/Turbopack generated-module execution, failure and cleanup controls | smallest generic browser-loader repair if necessary | browser strict typecheck/tests and both actual bundlers; no ignored diagnostics |
| D3-C | reconcile strict SDK lint and correct lifecycle defects while preserving supported behavior | owner-specific types, UI lifetime and portable lint contracts | negative/behavior controls before each owning repair | affected core/browser/React/IDE and independent lint owners only | all 105 source files lint with no suppressions, all six typechecks and package regressions |

## B1 oracle and commands

The bundler test examines Vite's actual resolved module graph, including
parsed but tree-shaken modules. A superficially small output that still loads
the IDE graph fails. The authoring entry separately checks static reachability
of the runtime and records all diagnostics and emitted chunks; bytes are diagnostic, not a Next.js
production-size promise. No runtime/compiler boot is required by these tests.
The B2-c oracle now also rejects ineffective dynamic import diagnostics; its
two internal offending edges are repaired. Vite's client-directive warnings
stay visible. A standalone browser fixture does not
test preservation of Next.js server/client boundaries.

```bash
node --test --test-isolation=none --test-concurrency=1 apps/web/scripts/coding-surface-bundling.test.mjs
pnpm --filter @game-guild/coding-surface typecheck
pnpm --filter @game-guild/coding-surface test --maxWorkers=1
pnpm exec eslint --no-inline-config --max-warnings=0 packages/features/coding-surface/src/workspace.ts packages/features/coding-surface/src/workspace.test.ts packages/features/coding-surface/src/coding-surface.test.tsx
pnpm --dir apps/web exec eslint --no-inline-config --max-warnings=0 scripts/coding-surface-bundling.test.mjs
```

Record RED/GREEN evidence, report path and remaining D3 work in the shared
implementation state and findings register. Preserve the qualified memory
observer and avoid rerunning compiler/memory workloads for a data-only import.

[STRICT-SDK-CONTRACT.md](./STRICT-SDK-CONTRACT.md) splits D3-C into core,
browser VFS and independent UI owner slices. Each must retain its public
behavior controls; the original unsuppressed inventory is not waived.
