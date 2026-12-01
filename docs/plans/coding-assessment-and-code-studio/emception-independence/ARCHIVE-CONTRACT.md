# Deterministic archive and public filesystem contract

Status: EMC02-D1 source and bounded public-consumer proof qualified. The
retained distribution is not regenerated or certified by this fixture.
Finding: `CS-EMCEPTION-ARCHIVE-CATALOG`. Decision: CS-ADR-064.

## Invariants and boundaries

- Emception remains independent. Archive recipes own encoding; the browser
  filesystem owns decoding. Neither imports product packages or grading policy.
- Preserve the existing `TarEntry`/`createDeterministicTar` and `LazyFS`
  contracts. No public method, dependency, runtime ABI or manifest schema changes.
- The canonical format is POSIX USTAR: name is at most 100 UTF-8 bytes; prefix
  is at most 155 bytes and is joined to name with `/`. Split only at a directory
  separator. A path not representable in those fields must fail, never truncate.
  All 9,740 retained real file paths fit this format; 16 exceed the name field,
  with a maximum of 110 bytes. PAX/GNU long-name support is not introduced.
- Ordinary short-name archives remain byte-for-byte identical. Order, content,
  executable bits, zero timestamps and deterministic checksums are preserved.
  Advance only the bundle recipe cache identity so an existing receipt cannot
  silently reuse archives produced by the truncating writer.
- Public `LazyFS.readFile` must retrieve the full USTAR path through normal
  bundle loading, IndexedDB persistence, cache reuse and manifest symlinks.
  Do not invent bytes or infer lost path suffixes in historical truncated TARs.
- Keep retained manifests, compressed archives, frozen bindings and published
  SDK assets immutable. Only generated test fixtures/local evidence may change.
- Reject unsafe/ambiguous writer paths and duplicate normalized entries, and
  refuse incomplete or malformed selected file data (size and manifest hash)
  rather than reporting a
  successfully loaded bundle. No partial IndexedDB write on extraction failure.
- Use the installed Node `tar` parser and Python's standard `tarfile` as
  independent oracles. Browser code cannot import either Node implementation.

The field boundary follows the [GNU tar format documentation](https://www.gnu.org/software/tar/manual/tar.html).
Recipe -> USTAR bytes -> browser VFS -> existing public consumers is the only
dependency direction. Fixtures may import the existing public built SDK, never
product code or source aliases. This contract does not change RSS acceptance.

## Atomic sequence

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| `D1-A` | preserve full names and reject unrepresentable input | existing `TarEntry`, USTAR byte fields and unchanged short output | installed `tar` parser checks content/mode/path; pinned short archive hash; UTF-8 and rejection controls fail first | canonical deterministic TAR writer only | strict contract compilation, focused writer tests and unsuppressed lint |
| `D1-B` | read standard prefixed archives with exact manifest identities | existing public `LazyFS.readFile`, batch extraction and cache contract | independent Python USTAR fixture, full-path reads and corrupt/truncated negative controls fail first | existing LazyFS TAR extraction only | browser package build/types and focused Node VFS tests |
| `D1-C` | prove public IndexedDB behavior without GameGuild | same SDK/format contracts, standalone browser fixture | real Chrome public-package reads, cold/cache/symlink and explicit old-truncated refusal; zero product imports | isolated upstream test harness; candidate regression fixture preserves old malformed archive independently | required browser archive proof, SDK/consumer regressions and local CI gates |

Specify -> typecheck contract -> independent RED -> minimum repair -> terminal
gate for each slice. Do not turn an old malformed fixture into a new well-formed
archive by regenerating it with the repaired writer. Keep that negative fixed.
The local SDL candidate still reports its inherited catalog defect; no automatic
catalog, default artifact, capability or release promotion follows from D1.

## Memory and handoff

Update the shared [implementation state](../03-coding-surface/IMPLEMENTATION-STATE.md),
[decisions](../03-coding-surface/DECISIONS.md) and [findings](./FINDINGS.md).
Record commands, RED/GREEN counts, fixture/source hashes and retained identities.
EMC02-D2 still owns RSS reproducibility; later D work owns exports/bundlers,
filesystem/function accommodations and actual consumer acceptance. D1 alone
cannot pass CODE-EMC-02, EMC03 or the paused A3/official/human gates.
