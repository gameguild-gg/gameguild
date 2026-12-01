# Session lifecycle and input ownership contract

Status: first C2 per-run input-lifetime repair qualified with independent
RED/GREEN, 36 public-browser observations and complete SDK/consumer/native/
backend regressions. C1 is reproduced and nonpassing; C2 remainder and C3 are
not qualified. The complete EMC02-C gate has not passed.
Inherit CS-ADR-054, the checkpoint dependency graph and existing limits.
The shared implementation ledger remains the only progress record.

## Invariants and boundaries

- An SDK session owns its workers, callbacks, animation frames, module URLs
  and registered event handlers. Disposal is idempotent and releases exactly
  those resources, including failed startup and cancellation.
- Cleanup may not remove another session's or the host's event handlers.
  No global EventTarget/document interception, generated-bundle edit or
  manufactured compiler identity is allowed.
- Generated runtime repairs belong in the canonical versioned glue recipe,
  with supported-shape/idempotence tests and build/provenance evidence.
  Existing frozen CDN, requests, locks and receipts retain their identities.
  A candidate artifact is not an automatically accepted deployment/release.
- Shell and program input have distinct ownership. A handoff releases pending
  readers and stale bytes from the previous owner without consuming new
  program input. Stop/dispose may not leave an unresolved exclusive reader.
  In C2's first atomic repair, a completed/failed RPC closes its own interactive
  channel, cancels SDK pumping and restores terminal ownership before returning.
  A late reader completion/rejection may not close a newer owner's input or
  change its echo. Arbitrary caller promises cannot be force-resolved; cancel
  the SDK wait and settle readers owned by the terminal through its existing
  exit hook. This does not yet certify IDE-specific shell queues.
- Repeated execution must be observed in a live context, not inferred from
  cold contexts or offline editor remounts. Preserve bounded cancellation,
  actual exits, exact output and private grading boundaries.
- Emception stays product-independent. Changes use existing public SDK and
  canonical build APIs; official integration remains in the owned executor.

## Atomic sequence and terminal arbiters

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| `EMC02-C1` | release graphical resources without affecting unrelated listeners | existing canvas stop/dispose contract; canonical runtime cleanup ownership if required | original five-cycle pixels, keyboard, channel, worker, listener and 128 MiB RSS plateau; explicit unsupported artifact remains a failure | public canvas lifecycle and proven canonical glue recipe dependency only | SDK strict types and tsd first; independent cleanup/recipe RED; original graphics proof; complete G-EMC-SDK and G-EMC-CI |
| `EMC02-C2` | make shell/program handoff deterministic | existing terminal/exclusive-stdin contract; only a demonstrated additive generic contract if necessary | stale shell bytes do not enter program; pending old readers settle; real terminal, Enter, cancel/dispose and no-input regressions | generic owning terminal bridge/SDK and their tests, no product shell special case | strict public types before behavior; focused independent unit RED/GREEN; actual public terminal proof and affected SDK packages |
| `EMC02-C3` | qualify repeated live native execution and context replacement | existing execution/result/cancellation/session contracts and observed resource ownership | five actual warmed run cycles, cancel then rerun, context switch and unmount; exact output, zero orphan workers and measured memory/listeners | existing owning lifecycle and runtime proof harnesses only | typed fixture contracts; independent negative controls; real sequential repeated-run proof plus original local/native regressions |

## Initial evidence and negative constraints

Reproduce the original unchanged graphics harness before selecting a repair:

```bash
GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL=chrome node apps/web/scripts/coding-surface-graphics-e2e.mjs
```

Its earlier residual listener counts were 18/21/24/27/30 after GC. Keep its
original source hash, report and failures. Do not weaken the plateau, remove
listener accounting, change expected pixels/input or infer full A3/IDE
acceptance from this isolated local proof.

Record allowed file expansion and exact commands before each implementation.
Do not introduce a new dependency, broaden timeouts, silently return success,
skip a required case or change the official compiler binding to pass C1.
An unavailable canonical build prerequisite is distinct from a behavioral
failure; unaffected C2/C3 work may proceed with C1 explicitly still open.
