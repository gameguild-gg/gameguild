# Strict SDK owner reconciliation

Status: EMC02-D3-C1/C2 qualified on 2026-12-02; C3 qualified on 2026-12-03.
All 105 production files pass strict lint. Complete filesystem/EMC02 acceptance
remains pending. Directory removal now proceeds under
[DIRECTORY-REMOVAL-CONTRACT.md](./DIRECTORY-REMOVAL-CONTRACT.md): D4-A repairs
the unchanged volatile reproducer; D4-B persistence/native integration remains
required. The C2 failure below is historical evidence, not a current pass claim.

## Invariants and boundaries

- Core owns runtime-independent filesystem and worker types. Browser owns the
  Emscripten adapter. React and IDE own their component subscriptions/lifetimes.
  Dependencies remain core -> adapters -> consumers, never product -> SDK.
- Preserve existing async-only backends, optional synchronous capabilities,
  mount-relative routing, full-path write-layer fallback and receiver binding.
  No unavailable synchronous operation may trigger an asynchronous operation.
- Worker listener removal must accept the same event-specific callbacks as
  registration. Keep compatibility with native browser workers.
- Headless echo remains a no-op: no terminal, input queue or emitted bytes.
- Do not add `any`, double casts, inline lint configuration, rule exemptions,
  a Next dependency, product schemas or native/compiler artifact changes.
- The existing 105-file lint inventory remains the RED quality oracle. Tests
  characterize compatible behavior before logic changes; negative type tests
  reject invalid capabilities and mismatched listener callbacks.

## Atomic sequence

Each row follows specification -> typed contract -> tests -> minimum repair ->
terminal gate. Update the shared state and findings register after each row.

| Slice | Contract | Tests before implementation | Owner-only repair | Gate |
| --- | --- | --- | --- | --- |
| D3-C1 | existing optional filesystem operations explicitly typed on `IFileSystem`; event-specific worker removal overloads | public `tsd` positive/negative cases; async-only, partial/full sync backends, routed/fallback writes, clear/error and headless controls | core interfaces, overlay and headless method only | core typecheck, full tests, public type tests and unsuppressed changed-file lint; affected browser typecheck/tests |
| D3-C2 | actual Emscripten node/stream operation signatures | typed adapter fixture and real existing VFS behavior controls | browser VFS adapter only | browser typecheck/tests, adapter strict lint, affected public builds/consumers |
| D3-C3 | independent React/IDE callback, ref, effect and portable image semantics | lifetime and retained IDE controls, current callback/reconfiguration/unmount negatives | smallest actual UI owner, preserving SDK independence | strict lint on all 105 production files, six typechecks/builds and package/consumer regressions |

Do not treat a passing C1/C2 slice as C3 or CODE-EMC-02 acceptance. Preserve the
conditional terminal boot import advisory, the qualified memory observer and
the original host/EMC03 requirements. No memory workload replay is needed for
these type/lifetime repairs without contradictory evidence.

## C1 qualification

- Initial public type tests fail with 19 diagnostics, including removal
  callbacks incorrectly accepted by `any`. Interface-only changes then pass
  public positive/negative controls before implementation changes.
- All 22 initial behavior controls pass against the old overlay/headless
  implementation. Final controls add empty-file shadowing and stronger clear
  assertions (23); all 303 core tests pass after the cast-free repair.
- `IFileSystem` documents existing optional operations; async-only and partial
  backends remain valid. Overlay method checks retain routing, receivers,
  fallbacks and propagated errors. Worker removal mirrors registration;
  native browser `Worker` assignment passes. Echo retains its boolean public
  parameter and explicitly discards it in the headless implementation.
- Six public typechecks/builds, serial SDK regressions, public `tsd`, strict
  changed-file lint, coding's typecheck/448 tests and retained UI's 27 tests
  pass. Initial full SDK suite has 302 core tests; the closing full core run
  includes the additional empty-file control (303). No skipped core case.
- Fresh independent IDE `browser-SsyXIF` passes nine cases, closes both
  owned/injected contexts with zero remaining workers; public SDK
  `vite-885EsR` passes 14 page/Worker cases with restored globals, released
  URLs and zero remaining workers. These are new compatibility runs, not
  replay claims about the earlier Turbopack or memory investigation.
- Full unsuppressed inventory still exits 1: 105 files, eight errors/eight
  warnings in the remaining five browser/React/IDE owners. C1 removes 17
  errors and one warning without modifying ESLint configuration. Existing
  framework/npm, standalone client-directive and conditional boot advisories
  remain visible. Frozen manifests/executor hashes are unchanged.
- Next is D3-C2: specify actual Emscripten operations and their adapter
  controls before modifying the browser owner. Do not combine that with the
  independent UI lifetime work or claim CODE-EMC-02 acceptance.

## C2 specification before implementation

- Scope: `browser/src/vfs/emscripten-vfsfs.ts` owns the minimal structural FS,
  node, stream and operation contracts. `tool-runner.ts` may consume that
  existing owner as a type only, retaining its additional process FS methods.
  No new source entry, dependency or filesystem implementation is needed.
- A newly created root accepts a null parent; the node's parent becomes itself.
  Mount root assignment follows the native `mount` callback. Fresh native
  nodes may have partial operation tables before VFSFS assigns its tables.
- Type the eight implemented node operations and seven stream operations,
  including numeric metadata/attributes, byte buffers, offsets, mmap allocation
  and seek results. Do not replace `any` with a loose callable record or
  broaden `unknown` through assertions. The filesystem registry remains an
  unknown-value registry, not an execution interface.
- The existing mkdir/mount/cwd, path alias/cache and async syscall hooks retain
  their behavior. Preserve errno results, protected process files, write-through
  semantics, mmap/msync byte offsets and explicit process-exit timer cleanup.
  Mapping flags/protection are still ignored by this adapter; do not claim new
  enforcement or alter its runtime ABI merely to remove unused-argument lint.
- Native stream buffers include both unsigned `Uint8Array` and signed `HEAP8`
  (`Int8Array`) views. Preserve raw bytes on read/write/msync; typed APIs must
  not reject the signed views used by the retained compiler glue.
- Order: public parameter-derived negative type checks on old declarations;
  validate the owner contracts and the runner's type-only composition; add and
  run behavioral/errno/cleanup controls against the pre-repair runtime; then
  remove obsolete casts/suppressions and explicitly discard ignored arguments.
- Terminal gates: strict type fixture, browser typecheck/tests, unsuppressed
  lint on both owners/tests, all public builds/typechecks/package regressions,
  independent real IDE and public-SDK browser controls, coding/retained UI
  regressions and unchanged frozen artifacts. Full-source lint must still
  report the separate UI debt instead of silently accepting it.

### Directory removal is not qualified by type cleanup

The C2 controls expose a separate existing defect: VFSFS `rmdir` removes the
local cached child, but its fallback to `deleteFileSync` cannot remove an IDBFS
directory. The backend still reports the directory. `EMC-FS-RMDIR` is an
independent expected-behavior test, not skipped or changed to accept this bug.
It currently exits 1; its report records backend presence and cache removal.

`CS-EMCEPTION-VFS-DIRECTORY-REMOVAL` is mandatory EMC02-D filesystem work after
the D3 owner sequence and before EMC03. Specify a generic directory-removal
contract, nonempty/error semantics and persistent-versus-volatile safety before
repair. Do not quietly broaden file deletion, weaken readonly backends or
consider unit characterization a functional directory-removal pass. It is not
deferred to a polishing phase.

## C2 qualification

- Contract RED: 20 diagnostics against the old public parameter/operation
  declarations. Interface-only changes compile and preserve identical
  normalized emitted JavaScript in both adapter and runner. Retained clang
  glue hash `6dedc42b...309c32` confirms null-parent/self-parented nodes, empty
  initial tables, node-valued mount return and actual signed `HEAP8` calls.
- A second primary-source review adds four failing signed-buffer type checks
  before accepting `Int8Array`; runtime signed-byte controls already pass.
  Final public type fixture passes, including optional cwd/registry contracts.
- Twenty-four pre-cleanup behavior controls pass after fixture corrections;
  final suite has 25, including signed reads/writes/msync. Initial fixture
  failures remain preserved, not counted as SDK behavior RED. All eight node
  and seven stream operations, errno/mapping/input/cache and timer ownership
  are covered without changing their expectations after implementation.
- Minimum repair removes obsolete assertions and suppressions, explicitly
  discards the three already ignored mapping arguments and shares the owner
  type with the runner. Normalized executable logic remains identical after
  removing only those three no-op statements. No native binary or ABI changes.
- Six public builds/typechecks, public type tests, serial SDK regressions
  (252 script, 303 core, 228 browser plus the existing opt-in skip, seven
  custom-element and 47 IDE cases), strict five-file lint and coding/retained
  UI regressions (448/27) pass. Fresh actual IDE `browser-i5DWxD` passes nine
  cases with zero remaining workers; public SDK `vite-4uIJOa` passes 14 cases.
- Full-source lint still exits 1: 105 files, two errors/five warnings in four
  React/IDE owners. No configuration or baseline changes. Framework/npm,
  standalone directive/boot and jsdom canvas advisories stay visible.
- Separate `EMC-FS-RMDIR` still exits 1 and remains mandatory before EMC03.
  It is not counted as passing. Next is D3-C3, then the remaining generic
  filesystem/ABI/artifact reconciliation; no phase-05 deferral or host/official
  acceptance is inferred from this bounded type qualification.

## C3 specification before implementation

- React owns API acquisition by factory/skip generation. A changed factory or
  skip value immediately projects loading/idle, without exposing the disposed
  previous API. Completion from an aborted generation cannot replace current
  state; every acquired API is disposed exactly once. Rejections, including
  synchronous factory throws, become the original error. StrictMode replay and
  unmount must not leak or publish stale completions.
- DOM event handlers use current committed props and detach on removal/unmount.
  The supplied API remains caller-owned. Avoid a computed effect dependency
  list or a new minimum React peer version.
- Each terminal identity owns its xterm, scratch-input subscription, resize
  listener and timers. Callback changes must not reboot an existing terminal.
  A newly mounted/reconfigured terminal calls the current callback. Visibility
  changes fit the same terminal; unmount cancels pending fits before disposal.
- Dock drops preserve local/cross-panel movement and reordering. Remove only
  proven unused state/props; preserve image, editor and canvas rendering.
- Tests first use actual React/browser DOM with controlled deferred factories
  and timer observation, followed by the existing independent native IDE proof.
  These controls do not replace the compiler/terminal compatibility proof.
- Portable lint configuration may replace the inherited Next preset with the
  existing project's general TypeScript/React/hooks/import/accessibility plugins.
  This corrects framework ownership, not an exception for one source file.
  First capture and test parity of every enabled non-Next rule, including its
  severity/options; add negative type, effect, ref and missing-alt specimens.
  Native images are allowed in this standalone SDK. Actual Next hosts retain
  their own rules. No inline suppression, reduced general rule, ignored source
  file, product configuration import or new library is allowed.
- Gates: fixture strict types where applicable, all focused lifecycle controls,
  lint policy controls and the same 105-file source inventory with zero errors
  and warnings; six builds/typechecks, serial package/affected-consumer tests,
  fresh nine-case native IDE proof. Retain the separate failing directory-removal
  oracle and frozen artifact identities. Record evidence before advancing.

## C3 qualification

- Four behavioral failures reproduced before repair: a previous API appears
  on factory/skip transitions, a synchronous factory throw escapes, and an
  initial-fit timer survives terminal disposal. Preserve `browser-N0sMzi` and
  the earlier fixture setup failures separately; do not count setup errors as
  SDK failures. Existing public React/IDE contracts typecheck before repair.
- Tag async results by configuration, reconcile changed configuration state
  before commit, and clear its obsolete API reference. Late completions dispose
  themselves. An async acquisition boundary preserves synchronous errors in
  the hook result. DOM subscriptions use a literal dependency list. Public
  signatures and the React peer floor are unchanged.
- Terminals own and cancel their timers/subscriptions; a committed callback
  ref prevents callback changes from rebooting them. Remove the unused internal
  overlay prop and a fallback ref that was never populated. Actual drop,
  reorder and native image behavior remains covered.
- The portable lint contract replaces only framework ownership. All enabled
  non-Next rule severities/options captured from the old configuration remain
  identical for TS, TSX and MJS; negative controls reject loose types, stale
  dependencies, effect state, render ref access and missing image alternatives.
  All eight lint-policy tests pass. No general rule is weakened or suppressed.
- Only Emception's development-tool declarations/importer change. All seven
  added direct resolutions already existed in the lockfile; no package snapshot
  or other importer changes. Frozen offline install succeeds. The first normal
  offline resolution failed because cached registry metadata lagged installed
  versions; retain that log, not a dependency-upgrade claim.
- Fresh React/IDE fixture `lifecycle/browser-MEngR1` passes all 13 cases using
  actual React/DOM/xterm with controlled factory/timer observation. It rejects
  product/source imports. Fresh native IDE `input/browser-2UYoMO` passes nine
  unchanged scenarios and closes both owned/injected contexts with zero workers.
  Desktop/mobile screenshots remain usable; existing narrow mobile explorer/
  tab clipping is not reclassified as a UX pass.
- Six public builds/typechecks, final React rebuild, serial regressions
  (260 script, 303 core, 228 browser plus one existing opt-in skip, seven
  custom-element, 47 IDE), coding strict types/448 tests and retained UI's
  27 tests pass. Same 105-file inventory: zero errors and zero warnings.
- Native binaries/manifests/executor, IDE layout, presets and public exports
  are unchanged. Existing standalone directive/conditional-import advisories
  remain visible. No new memory, whole-host, Turbopack or official-grading
  qualification is claimed. Next: mandatory filesystem/ABI/artifact work and
  EMC03 before the paused A3/03/04 gates; directory removal remains nonpassing.
