# Strict SDK owner reconciliation

Status: EMC02-D3-C1 qualified on 2026-12-02. C2/C3 pending; no whole-SDK
lint acceptance yet.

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
