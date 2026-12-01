# SDK and consumer reconciliation

Status: ready for EMC02-A contract/RED; implementation not started.
Gate: `CODE-EMC-02`. Requires `CODE-EMC-01`, now qualified with actual backend
invocation, removal/migration checks and all 12 unchanged native controls.
Inherit the [checkpoint invariants](../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md).
Use the shared [findings register](../05-emception-stabilization/FINDINGS.md)
for dispositions; this is an execution sequence, not another backlog.

CS-ADR-055 advances only the extracted executor's consumer accounting repair
from EMC02-B into EMC01-A, using the existing public `onProgramStart` contract.
It does not complete EMC02-B, change SDK source or waive local/official parity,
execution-error controls or the rest of this checkpoint.

## Atomic sequence

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| `EMC02-A` | make input availability and errors explicit for batch and interactive execution | generic stdin/capability contract, UTF-8/EOF/cancellation and required browser isolation | supplied input is read exactly, empty differs from unavailable, absent SAB cannot silently turn supplied bytes into EOF; IDE interactive input remains functional | public SDK worker transport/runtime plus owned host configuration when required | G-EMC-SDK plus focused real input proof and G-EMC-CONSUMERS |
| `EMC02-B` | complete retained execution/error and timing semantics | compile/link/run/start/error/result contract, bounded preparation and program deadlines | missing target/undefined import cannot falsely pass; valid imports/exits preserved; cold preparation does not consume the student's program budget | generic SDK fixes and local/official consumers in their respective owners | G-EMC-SDK plus G-EMC-EXECUTOR and native parity proofs |
| `EMC02-C` | complete session cleanup and input ownership | generic idempotent disposal, terminal handoff, cancellation and observed resource ownership | original five-cycle canvas listener oracle; repeated native runs/cancels/context switches; shell input never leaks into a later program | runtime cleanup and canonical artifact recipe when proven necessary; existing owning consumer lifecycle | G-EMC-SDK plus original graphics/stability oracles and G-EMC-CI |
| `EMC02-D` | reconcile earlier accommodations and finish generic integration quality | public export/transport contracts and explicit retained versus replaced compositions | standalone consumer works without GameGuild; touched SDK strict lint and supported Turbopack imports pass; scalar function outputs agree locally/officially | required SDK exports, pure coding support and `ui-emception`/surface integration only | G-EMC-SDK plus G-EMC-CONTRACT, G-EMC-CONSUMERS and G-EMC-EXECUTOR |

Split a row into independently tested repairs in the shared state when needed;
never implement all runtime changes before validating their contracts.

## Current stdin blocker

The observed host lacks COI on generic authoring, and the SDK substitutes EOF
when requested stdin requires unavailable SharedArrayBuffer. Treat these as
two boundaries: host capability configuration and SDK input semantics.

First characterize batch input already known before execution versus ongoing
interactive input. Prefer a supported generic batch transport when it can be
implemented correctly with the current runtime. Do not promise that every
runtime or interactive mode can operate without isolation. Unsupported input
must produce a clear error, not an empty successful observation.

If isolation is still required, implement the smallest justified host solution
with non-Code embed/auth/navigation regression tests. The previously suggested
dedicated route is an option under investigation, not an accepted architecture.
Record a structural decision before introducing a new routing contract. Never
apply broad COI headers to unrelated quiz/video pages as a convenience.

The unchanged A3 teacher-preview oracle remains input `4` -> `0\n` for the
intentionally wrong starter. Its correct solution later produces `8\n`.
Neither value may be replaced by empty output to accommodate failed input.

## Previously narrowed work

Revisit shared native ABI/startup templates, console-framed function observation,
textual WASI filesystem limitations, editor export granularity, dynamic imports
and existing lint debt. A generic SDK solution must have a concrete use case,
public contract and own tests; it must not import our exercise schemas.

Retaining the existing public-channel composition is valid when correct and
appropriately owned. Explain that decision with evidence instead of retaining
it merely because upstream edits used to be forbidden. Replace it only after
equivalent negative/parity tests protect actual submissions and private data.

Compound-value support and enforceable RAM caps require their product/runtime
specification before activation; prior explicit scope decisions remain visible.
New languages belong to part 06. No array-as-string workaround, invented memory
enforcement or UI checkbox without runtime support is allowed.

Generic bug repairs are authorized by CS-ADR-054; they do not require another
approval for each file. Canonical artifact recipe changes must follow Emception's
own build/ABI/provenance process. Never edit a generated published bundle or
silently change a compiler preset to make a test pass. A genuine compatibility
conflict or undeclared dependency pauses only the affected repair for a decision.
