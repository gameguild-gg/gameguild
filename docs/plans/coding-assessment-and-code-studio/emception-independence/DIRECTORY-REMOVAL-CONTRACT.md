# Directory removal reconciliation

Status: EMC02-D4-A qualified on 2026-12-03. D4-B remains mandatory before EMC03.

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
