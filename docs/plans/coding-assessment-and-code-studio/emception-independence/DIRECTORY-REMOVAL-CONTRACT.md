# Directory removal reconciliation

Status: EMC02-D4-A, D4-B1 and D4-B2-A qualified on 2026-12-03.
D4-B2-B/B3 remain mandatory for full removal/EMC03 closure. CS-ADR-081 does not
make them a prerequisite for the basic official flow without a proven dependency;
see [CORE-DELIVERY.md](../CORE-DELIVERY.md). Default mixed-layer removal remains
unsupported, not silently successful. No storage migration is selected.

## Invariants and boundaries

- Core owns the optional filesystem capability and overlay routing. Browser
  owns IDBFS, readonly manifest metadata and native errno translation.
  Neither may import product code or grading schemas.
- File deletion remains file-only. Directory removal is nonrecursive and must
  not remove roots, mount points, descendants, readonly entries or uncertain data.
- A synchronous cache miss is not proof of absence in persistent storage.
  Metadata completeness must be explicitly declared; its absence means unknown.
- Only a confirmed backend removal permits deletion of the native cached child.
  Errors preserve both views. No swallowed exceptions, async fire-and-forget,
  preloading file contents, weakened tests or edited frozen native artifacts.

## Atomic slices

| Slice | Specification / contract | Independent tests before repair | Minimal implementation | Gate |
| --- | --- | --- | --- | --- |
| D4-A | optional complete synchronous metadata and typed nonrecursive removal outcomes; unsupported partial stores fail closed | public positive/negative types, overlay routing/overlap, volatile IDBFS, partial persistent stores, native cache/errno and unchanged EMC-FS-RMDIR | core overlay and existing browser VFS owners only | strict types/lint, complete core/browser suites, unchanged oracle, real independent IDE and affected consumers |
| D4-B | persistent transactional removal, asynchronous syscall integration and honest error propagation | cold/reopened IndexedDB with uncached children, transaction failure/races, actual native persistent directory removal | SDK-first async capability; surgical native hook only if its actual ABI requires it | real persistent browser/native proof, compatibility suites, unchanged success/error oracles |

D4-A is not acceptance of persistent directory removal or all EMC02. D4-B is
mandatory before EMC03, not a deferred polishing task. It requires its own
contract before code. Existing partial-cache methods are not broadened here.

## D4-A contract

- `IFileSystem.syncMetadataComplete?: boolean` explicitly promises that
  `statSync` and `readdirSync` represent the complete namespace, not cached
  recently accessed entries. Omitted/false means unknown; no async I/O may be
  triggered by a synchronous removal. Existing async-only backends remain valid.
- `removeDirectorySync?` returns `removed`, `not-found`, `not-directory`,
  `not-empty`, `read-only`, `busy` or `unsupported`. Unexpected backend errors
  propagate. `removed` means authoritative deletion, not queued persistence.
- IDBFS declares completeness only in volatile mode. Persistent sync removal
  returns unsupported without opening a transaction or changing its cache.
- LazyFS has complete readonly manifest metadata. It rejects existing entries
  and never fetches CDN bytes to remove directories.
- Overlay first protects roots and mounts (including ancestor directories),
  then requires complete metadata in both visible layers. It checks all visible
  descendants before mutation. A directory present in both layers is explicitly
  unsupported: deleting one must not reveal another or permit a partial delete.
  A sole writable fallback entry can be removed by its owning layer, using its
  full normalized path; mounted backends receive mount-relative paths.
- VFSFS also protects process-local children and buffered files. Resolve aliases
  consistently. Preserve cache on refusal or exception; translate typed results
  to native ENOENT/ENOTDIR/ENOTEMPTY/EROFS/EBUSY/ENOSYS. No capability on a supplied
  VFSManager means ENOSYS, not a successful no-op.

## Evidence discipline

Preserve the historical failing report before rerunning the unchanged
`runtime-tests/vfsfs-directory-removal.test.mjs`. That oracle covers a real
volatile backend through the modeled native mount boundary, not real WASM or
persistent storage. Qualify those separately. Record all remaining limitations
in state/findings; do not claim the whole directory-removal finding resolved.

## D4-B execution contract

Complete these bounded gates in order; none substitutes for the final native
proof or reopens D4-A's qualified synchronous safety work:

1. **B1, persistent backend:** optional `IFileSystem.removeDirectory(path)`
   returns a promise of the existing outcome union. IDBFS checks the stored
   entry and all descendant keys and deletes only the empty directory in one
   readwrite transaction. Resolve `removed` and invalidate its cached entry
   only on transaction completion, not delete-request success. Rejections and
   refusals preserve cached and persisted data. Never preload descendant data.
2. **B2, overlay integration:** define authoritative cross-layer inspection and
   routing before implementation. Preserve mounts and reject ambiguous ownership
   or unsupported atomicity; ordinary cache-backed stat/readdir are insufficient.
   Prove the default persistent-write/volatile-mount composition explicitly.
3. **B3, native integration:** verify the actual syscall/import ABI, add only the
   necessary generic async bridge and qualify a canonical local artifact.
   Current shared `ASYNCIFY_IMPORTS` does not include directory removal; a JS
   callback alone cannot qualify it. Never edit frozen generated binaries/glue.
   Preserve the independent IDE's real compile/input/cleanup controls.

### B1 semantics and negative restrictions

- Root returns `busy`; no initialized persistent database returns `unsupported`.
  Volatile stores delegate to the already qualified synchronous operation.
- Storage is authoritative. An uncached child prevents removal. A cached-only
  directory without a corresponding storage entry is `unsupported`, not success.
  Cached descendants also prevent removal, including pending local data.
- Concurrent overlapping asynchronous mutations already in progress return
  `busy` for removal. While removal is pending, overlapping writes/mkdir/delete/
  clear reject (or throw for sync calls) before cache or storage mutation.
  Unrelated paths remain usable. A second overlapping removal returns `busy`.
  Guards release on success, refusal and rejection; no public lock API is added.
- IndexedDB serializes external readwrite transactions. A child committed before
  the removal transaction is observed; a later writer may recreate an entry.
  Do not claim distributed cache coherence or cross-database atomicity.
- Transaction abort, request/storage error and database closure reject; they
  never become `not-found`, an empty listing or `removed`. Existing file deletion
  remains file-only; no new libraries, product dependencies or test-only SDK hooks.

### B2 safe routing contract

B2 has two separately qualified slices. **B2-A** routes operations with at most
one mutable namespace. **B2-B** must reconcile independently mutable namespaces
before the default mounted composition can claim asynchronous removal support.
The latter is not closed by a successful B2-A test or by the B3 native hook.

- Add optional `IFileSystem.metadataImmutable?: boolean`. True promises that
  the instance's namespace/type metadata cannot change for its lifetime. It
  does not imply completeness; both flags and sync stat/readdir are required.
  An ordinary readonly-looking cache or an absent flag is insufficient.
- LazyFS owns immutable manifest metadata. Snapshot its manifest and file
  entries on construction so later caller changes cannot invalidate that
  promise. Do not fetch file contents or change native assets.
- Async OverlayFS removal protects roots, mounts and mount ancestors first.
  Complete synchronous layers use the existing synchronous decision, without
  yielding between inspection and removal. An identical backend/path delegates
  once. Otherwise, only an immutable, complete, absent counterpart permits
  delegation to the sole owning backend's authoritative async operation.
- Never infer absence from ordinary async stat/readdir, a partial cache or a
  nonempty readonly layer. Never remove one layer to reveal another. Unknown
  ownership, two mutable namespaces and unsupported capabilities fail closed.
  Backend refusal/error propagates without retrying another layer.
- Pending async removals reserve their overlay paths against overlapping
  removal or mount replacement. Independent paths/mounts remain available.
  Reservations release on success, refusal and rejection. No global lock,
  cross-database atomicity or distributed cache coherence is implied.
- The default persistent write layer plus volatile `/tmp` or persistent
  `/home` must still return `unsupported`, retaining data, until B2-B supplies
  its own atomicity contract and proof. Do not weaken either original oracle.

B2-A sequence: public-type RED, contract-only type acceptance, unchanged new
behavior tests RED, minimal routing implementation, strict public/package
types and lint, full core/browser suites, real cold IndexedDB overlay tests,
unchanged B1/D4-A proofs and independent native IDE compatibility. Real tests
must cover cold children, commit abort/retry, both ownership directions,
mount-relative paths, mutable mixtures and manifest caller mutation. B3 and
native artifacts are outside this slice.

### B2-B investigation contract

Before selecting a coordination API, run isolated real-browser controls for
the current two-database topology. This is a diagnostic gate, not qualification
of a new removal implementation. No production interface or storage layout
changes are authorized by a passing diagnostic:

- An authoritative snapshot can become stale before another backend removes
  its directory. Reproduce both the volatile and persistent mount variants,
  keeping at least one visible child throughout the operation. Merely creating
  a new child during removal could be a valid ordering and is not sufficient.
- A transaction cannot include a store from another database. A committed
  deletion in one database is not rolled back by aborting another database.
- A transaction does not stay active merely because an application promise
  still refers to it. Do not add request-pumping keepalive loops as a shortcut.
- Web Locks serialize cooperating lock requests; holding one does not prevent
  a separate client from writing directly to IndexedDB.
- Positive control: one database transaction rolls back its changes to both
  stores. Negative production control: the current overlay refuses uncertain
  ownership and preserves both namespaces and child bytes.

Gate: all eight exact observations pass with real Chromium/IndexedDB, no
product imports, no mocked storage and no changed original removal oracles.
The report must say `coordinationQualified: false`. Record the alternatives
without choosing broader mutation coordination or a storage redesign. Under
CS-ADR-081, first establish any core-flow dependency; a destructive/incompatible
concrete proposal needs a decision, not a speculative pause of all delivery.
Do not present a storage redesign as a surgical removal-only fix.

### B2-A qualification (retained evidence)

- Three public-type RED diagnostics precede interface-only acceptance. The
  ten-case real Chromium/IndexedDB RED is `overlay-directory-removal/browser-hRxAL4`.
  The first direct core RED run had no useful sandbox diagnostic; a temporary
  committed-overlay build then confirms all 21 new controls fail on the missing
  method. Final same controls pass. One initial GREEN assertion used an already
  resolved mock promise on retry; correcting that fixture did not change the
  expected operation or weaken a production assertion.
- `overlay-directory-removal/browser-EVjRPE` passes all ten required cases.
  Cold empty removal survives reopen; unseen children retain byte 42; real
  abort after deletion rolls back storage and retains cache; retry succeeds.
  Caller manifest edits do not change LazyFS namespace/type metadata.
- Complete regressions pass: 339 core tests, 243 browser tests plus its existing
  one opt-in skip, six public typechecks, public types and strict seven-file
  lint. Unchanged B1 proof `persistent-directory-removal/browser-l3vEZV` passes
  all 17 controls; D4-A `directory-removal/browser-HJqZO9` and EMC-FS-RMDIR pass.
- Independent native IDE `input/browser-6oQRT4` passes nine controls with no
  page errors and zero workers after both context closures. Its bundled worker
  includes the new routing and LazyFS metadata ownership. Native manifests and
  the frozen executor remain unchanged. Existing bundler advisories remain.
- `emception-strict-sdk/d4b2-closing-audit.json` records source/report hashes.
  Default `/tmp` and `/home` still deliberately refuse two-mutable-layer removal;
  B2-B remains mandatory and is the next action. No actual native rmdir, full
  host/API build, official grading or EMC02 acceptance is inferred.

### B1 blind gate

Before implementation, validate positive/negative public types and capture the
real-browser RED with the same required assertions. Then require strict core and
browser builds/typechecks, public type tests, complete core/browser unit suites,
strict changed-file lint and these independent tests against built SDK output:

```bash
pnpm --filter emception test:types
node --test --test-concurrency=1 tools/emception/packages/browser/runtime-tests/persistent-directory-removal.test.mjs
node --test --test-concurrency=1 tools/emception/packages/browser/runtime-tests/directory-removal.test.mjs tools/emception/packages/browser/runtime-tests/vfsfs-directory-removal.test.mjs
```

The persistent proof must use real cold/reopened IndexedDB, retain child bytes,
check root/file/missing/nonempty outcomes, abort after delete-request success,
storage failure and retry, local mutation/removal overlap, unrelated operations,
and external writers ordered before/after the transaction. No required skip or
mocked persistence qualifies it. Existing native behavior remains fail-closed
until B3; record B1 as backend-only, not end-to-end directory removal.

### B1 qualification

- Four public-type RED diagnostics precede interface-only acceptance. The real
  browser RED `persistent-directory-removal/browser-Sv3VKX` fails all initial
  15 cases because the operation is absent, not because of infrastructure.
- Final `persistent-directory-removal/browser-mMxzW9` passes 17 cases. The
  adversarial audit adds real request-error propagation and post-refusal guard
  release. Aborting after delete-request success retains the cached directory
  and rolls back storage; retry succeeds. Cold children retain byte 42.
- Full core/browser unit suites pass (318 and 243; browser retains one existing
  opt-in skip). Six public typechecks, public type tests and strict changed-file
  lint pass. Unchanged safety/original oracles pass; the safety report is
  `directory-removal/browser-K9zo9L`.
- Actual independent IDE `input/browser-tDjWyl` passes all nine controls, no
  page errors, both contexts close with zero workers. Its build uses the current
  browser SDK. Native manifests and the frozen executor remain unchanged.
- CS-ADR-078 and `emception-strict-sdk/d4b-closing-audit.json` record boundaries
  and evidence. This qualifies the IDBFS backend, not the default overlay,
  native removal, official grading, full host build or all EMC02.

## D4-A qualification

- Six public-type RED diagnostics precede interface-only acceptance. The first
  behavior command was sandbox-blocked; a temporary isolated HEAD compilation
  subsequently confirms 31 RED / 24 compatible cases. Final same 55 controls
  pass; no original expectation is weakened.
- Original `EMC-FS-RMDIR` now passes: backend and cached directory both absent.
  Initial report remains `emception-strict-sdk/d4-original-directory-failure.json`.
- Actual cold IndexedDB proof `directory-removal/browser-AEOeP3` retains byte
  42 in an uncached child and both directories after unsupported removals.
  Volatile removal passes; default mixed-layer removal explicitly refuses.
- Six public builds/typechecks, public types, full SDK tests, 105 production
  plus five test files under strict lint, 448 coding/27 retained-UI tests and
  nine native IDE cases (`input/browser-ZhW51o`, zero remaining workers) pass.
  Existing one opt-in browser skip and standalone/jsdom advisories remain.
- Runtime source only; frozen manifests/compiler/executor hashes unchanged.
  D4-B must supply real persistent deletion and its native bridge. In the
  current default mixed overlay, even `/tmp` rmdir returns ENOSYS because its
  persistent write layer is incomplete. This is a visible limitation, not a
  supported no-op or complete resolution of the directory-removal finding.
