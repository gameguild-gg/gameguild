# Renderer resource observation

Status: D2-A diagnostic controls qualified; D2-B actual evidence recorded.
D2-C cause isolation and reproducible resource acceptance remain open.

## Invariants and Boundaries

- Emception remains an independent tool. Test-only Linux/CDP diagnostics live
  in its browser runtime tests, never in production SDK or product policy.
- The product graphics proof may consume that diagnostic helper. Dependencies
  point from the consumer test to independent tooling, never the reverse.
- Preserve every prior report, the same document and five full cycles, the
  original first-sample baseline, 128 MiB RSS and five-second cleanup limits.
  Do not replace RSS with heap, subtract allocations or seed a higher baseline.
- Read-only diagnostics do not terminate workers, remove application roots,
  replace the browser or enable a different compiler/tiering preset.
- A zero-worker notification does not prove all native memory was reclaimed.
  RSS, anonymous mappings, page heap/backing storage and worker events are
  different observations, not interchangeable success criteria.
- Main-page backing-storage metrics do not include every external WASM
  allocation: the independent retained-memory control observes about 256 MiB
  there while 512 MiB is physically touched. Do not use a small heap/backing
  number alone to rule out a canvas or other main-thread WASM owner.
- Missing/malformed metrics fail explicitly. A process that actually exited
  may be recorded as departed; permission/read errors must not become zero.
- No new dependencies, `any`, lint suppression, published artifact changes or
  generic platform/API changes. Repair production only after a failing owner
  control identifies a cause; SDK-first, surgical internals where necessary.

## Atomic Sequence

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| D2-A | distinguish retained allocations from resident native/browser work | typed Linux mapping diagnostics and original public CDP heap observations | exact byte conversion, distinct mappings, malformed metrics and read failures rejected; no mutation command | test-only parser/collector and optional consumer diagnostics, original oracle intact | strict contract compilation, parser tests, lint, unchanged harness check |
| D2-B | correlate one actual graphics replay with worker lifetime and allocation ownership | timestamped process/mapping/heap evidence plus exact source/build/artifact hashes | same five cycles, exact pixels/input/channels/listeners/workers and original resource checks; no retry for a favorable baseline | one diagnostic replay, then an independent bounded cause-specific control if evidence supports a hypothesis | real report persisted even on failure; owner control before any repair |
| D2-C | repair only a demonstrated owner or retain explicit unsupported resource acceptance | existing public disposal and consumer ownership contracts, with observed compatibility | reproducer must fail before repair; reachable-allocation and live-worker negatives still reject; actual consumer replay unchanged | actual SDK/consumer/native owner only, or explicit nonpassing finding with evidence when no safe repair is demonstrated | strict types/lint, focused and public/affected-consumer regressions; no fabricated full gate |

## Initial Evidence

`graphics-ITatmP` and `graphics-gnnb4G` fail RSS despite repaired SDL listeners
and zero workers. `graphics-yDKHU4` passes but begins with much higher RSS.
Its success cannot explain or supersede the earlier failures. Native work,
asynchronous teardown, allocator residency and SDK reachability are hypotheses,
not established causes. D1's archive repair does not resolve this finding.

CDP's public [heap metrics](https://chromedevtools.github.io/devtools-protocol/tot/Runtime/#method-getHeapUsage)
and [process metrics](https://chromedevtools.github.io/devtools-protocol/tot/SystemInfo/#method-getProcessInfo)
are diagnostic inputs only. V8 documents [background WASM compilation](https://v8.dev/docs/wasm-compilation-pipeline);
that makes it a hypothesis to test, not permission to disable tiering.

## Memory and Handoff

Update the active section of [implementation state](../03-coding-surface/IMPLEMENTATION-STATE.md)
after each qualified slice. Keep any new cause/decision in the decision ledger
and all failures in [FINDINGS.md](./FINDINGS.md). No archived part-05 gate applies.
Use serial compilers/browsers, leave at least two CPUs free, and keep the
existing OS-headroom guard. No fixed RAM/heap cap is added to development.
