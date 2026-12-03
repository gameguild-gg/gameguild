# Mutable namespace coordination investigation

Date: 2026-12-03. Status: diagnostic qualified; production design not selected.
Scope: EMC02-D4-B2-B, not a completed removal implementation or EMC03 gate.
CS-ADR-081 resumes basic delivery; this diagnosis is not an immediate user
authorization request or a demonstrated blocker of both exercise flows.

## Invariants and ownership

Core owns overlay routing. Browser owns IndexedDB persistence and volatile
storage. Tests import their built independent packages, never product code.
Preserve all existing files, read precedence, mount-relative paths, failures
and public IDE behavior. Do not change schemas, mount semantics or mutation
coordination before defining their contract and preservation tests.

The actual compositions in `packages/browser/src/boot.ts` and
`packages/browser/src/worker-entry.ts` both use:

- `overlay-writes`: persistent fallback, queried before mounted storage.
- `/tmp`: volatile `tmp-fs`, with mount-relative paths.
- `/home`: persistent `user-files`, in a different database.

`OverlayFS.readdir` merges the fallback and mounted namespaces. Removing an
empty directory from one backend does not establish that the visible directory
is empty. Existing mount reads cannot simply ignore the fallback: that would
change visibility of previously stored files.

## Experimental Protocol

Specification preceded the new diagnostic implementation. Each case uses an
isolated Chromium context and unique databases. Storage is real, not mocked.
One control uses a separate Worker. The runner rejects product/source-bypass
imports, closes contexts/browser/server and records source hashes. Only the
deliberately rejected candidates bypass overlay refusal; production is unchanged.

| Observation | Exact evidence | Conclusion |
| --- | --- | --- |
| Volatile mount snapshot | An initial child remains until a fallback child commits; after deleting the initial child, the candidate removes its own directory although a visible child has existed throughout | An earlier authoritative read is not a stable absence guarantee |
| Persistent mount snapshot | Same ordering across two real databases; the mounted backend returns `removed` while the overlay remains nonempty | Awaited backend removal alone is insufficient |
| Transaction scope | A transaction on the first database cannot include a store belonging to the second: `NotFoundError` | The current databases do not share a native transaction |
| Independent abort | First database deletion commits; second database deletion aborts and only the second directory remains | Sequential mutations cannot provide all-or-nothing removal |
| Expired transaction | An operation on the finished transaction produces `TransactionInactiveError` | Retaining its JS handle does not hold the transaction open |
| Noncooperating writer | Separate Worker commits IndexedDB data while the page still holds its Web Lock | A new lock around removal alone does not guard existing writers |
| Shared transaction positive control | Delete requests on two stores in one database succeed, then abort restores both | One persistence transaction is a possible design direction, not yet a selected migration |
| Current overlay safety | Existing removal returns `unsupported`; both entries and child byte `42` survive | Keep the current fail-closed behavior until a real replacement is qualified |

Initial diagnostic `browser-N1BjPH` did not prove continuous nonemptiness in
the first two controls. A concurrent creation alone can be a legal ordering.
The strengthened `browser-CWiJ8R` adds the initial child and observes the
overlapping children before deleting it. All eight strengthened observations
pass; no production assertion or original oracle was relaxed.

The [IndexedDB transaction model](https://www.w3.org/TR/IndexedDB/#transaction-concept)
scopes transactions to a database connection and its stores. The
[Web Locks introduction](https://www.w3.org/TR/web-locks/#introduction) describes
cooperative coordination between agents. Neither specification promises a
distributed transaction across independent databases. These observations reject
the listed shortcuts, not every possible coordination algorithm.

## Design options, not the current delivery prerequisite

The prior recommendation was to expand B2-B into a storage-ownership design,
considering a common transaction for relevant persistent namespaces. Keep existing
data until import/preservation, interruption recovery, conflicts, concurrent
open clients and rollback have executable tests. A shared persistence domain
alone does not resolve coordination with volatile mounts; specify those
separately. No concrete schema or migration has been selected or implemented.

CS-ADR-081 instead prioritizes the agreed basic official flow. Keep cross-layer
removal explicitly unsupported and this feature unfinished. First demonstrate
whether a required flow needs it; a diagnostic of an unsafe deletion algorithm
does not establish that dependency. This is not a passing B2-B gate, deletion
of the requirement or an automatic polishing assignment.

Cooperative SDK-wide locks are not selected as a removal-only fix: they would
need all writers, existing sync/fire-and-forget operations and client lifetimes
to participate, with a documented contract for external clients. An exclusive
mount mode would likewise need an explicit visibility/preservation decision.
Do not silently choose either or assume the current data can be discarded.

Do not implement a storage redesign for this diagnosis alone. If a required
flow proves the dependency, specify the smallest generic remedy and its
compatibility tests; ask only if that concrete design introduces a destructive
or incompatible change. Scenario-owned test data does not require speculative
legacy migration, nor authorize erasing shared IDE storage. Resume A3 per
[CORE-DELIVERY.md](../CORE-DELIVERY.md); do not repeat B2-A or the closed memory
investigation. B2-B/B3 and full EMC03 remain pending, not waived.

## Evidence and Gate

- `directory-coordination/browser-CWiJ8R/report.json`: eight controls; no errors;
  `diagnosticOnly: true`, `coordinationQualified: false`.
- Unchanged B2-A: `overlay-directory-removal/browser-fneKk8/report.json`, ten cases.
- Unchanged B1: `persistent-directory-removal/browser-aXZL8W/report.json`, 17 cases.
- Unchanged D4-A: `directory-removal/browser-GfYISh/report.json` and `EMC-FS-RMDIR`.
- Serial retained regression invocation: 31 Node results pass, no skips/failures.
- Strict lint of both new files and `git diff --check` pass. No new production
  type surface, native build, SDK/IDE repair or grading qualification is claimed.

The qualified B2-A work was committed as `43cb05200e` and `e8acb38cc9` after
verifying all 35 recorded source/evidence/artifact hashes. The diagnostic was
then committed in `554600adb1`, its evidence in `0948f72dcb`, after verifying
the 16 closing audit hashes. No push performed.
