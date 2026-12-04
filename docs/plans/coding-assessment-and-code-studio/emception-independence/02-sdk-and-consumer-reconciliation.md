# SDK and consumer reconciliation

Active scheduling, 2026-12-04 (CS-ADR-084): retain the qualified actual-host,
official core and shared-lab proofs. Complete the remaining core negatives,
gradebook and human acceptance in [CORE-DELIVERY.md](../CORE-DELIVERY.md).
Additional environments/capabilities belong to new part 05, broader UI/UX to
06, new languages to 07 and conditional Code Studio discovery to 08.
The chronology and full EMC02
requirements below stay intact. Broader work is not a blanket prerequisite;
required-flow dependencies and affected independent-tool regressions still block
their acceptance. CODE-EMC-02/03 are not being declared complete.

Status: EMC02-A and EMC02-B qualified. Real public-browser/terminal, complete SDK/consumer,
native and actual backend regressions passed. EMC02-C is partial: C2 per-run
and shared-queue/subscription repairs qualified, including nine actual
standalone IDE observations. C3 bounded native lifetime/resources is qualified
by 39 oracle controls, ten real SDK observations and full consumer/native/
backend regressions, without another production repair. C1's source/candidate
proof passes all five cycles and the retained SDL remains a failing control.
The earlier RSS failures are not explained by that pass. EMC02-D1 now qualifies
the TAR writer/public-VFS source repair and bounded fixture/consumer regressions;
the retained catalog remains incomplete until regeneration from real sources.
EMC02-D2-A's diagnostic controls pass, while D2-B's traced pass does not waive
its nontraced RSS failure. D2-C1 records a complete compiler-only RSS failure
and a current canvas-only five-cycle pass; the current compiler replay stops
at the OS guard after two cycles. D2-C2 completes all 15 compiler-stage
observations: boot and linker pass, frontend alone fails RSS without an OS
refusal. D2-C3's matching archive/native-version controls both pass. D2-C4
reproduces the actual frontend RSS failure after identical verified preload,
with exact original command/object and no OS refusal. C5's offline attribution
corrects the late marker to page-origin notification, not active compiler
work in that older trace. The subsequent
[memory investigation](./MEMORY-INVESTIGATION.md) establishes ongoing native
optimization with a matched actual-work trace and native-only clang control.
The correction belongs to observer synchronization, not SDK disposal: bounded
CPU quiescence precedes retained-RSS measurement, with the original tolerance
and owned-cleanup limit. Frontend, full compiler/canvas isolation, actual coding
graphics and real retained-allocation controls pass, with public-package
typechecks/regressions. The retained SDL still fails its known listener check.
This bounded observer repair is qualified. EMC02-D3-A inventory and D3-B1's
consumer selection of existing core preset exports are now qualified by the
actual Vite graph and complete surface regressions. Follow
[ENTRY-POINT-CONTRACT.md](./ENTRY-POINT-CONTRACT.md). D3-B2's public native-module
loading, owned URL cleanup and redundant inner import repairs now pass both
actual bundlers, nine independent IDE cases and complete SDK/affected-consumer
regressions, per [MODULE-LOADING-CONTRACT.md](./MODULE-LOADING-CONTRACT.md).
EMC02-D3-C1 now qualifies core listener/filesystem types and cast-free overlay
capability dispatch under [STRICT-SDK-CONTRACT.md](./STRICT-SDK-CONTRACT.md),
with public type negatives, 303 core tests, full SDK/consumer regressions,
14 fresh public-SDK cases and nine fresh independent IDE cases. The same
105-file inventory after C1 fails at eight errors/eight warnings in five files.
D3-C2 now also qualifies typed native node/stream operations and the runner's
type-only composition, with signed/unsigned buffer controls, 25 VFS cases,
full regressions and fresh actual SDK/IDE proofs. D3-C3 now qualifies the
React/IDE lifecycle repairs and portable lint contract: 13 focused browser
controls, eight lint-policy controls, nine actual native IDE cases and complete
package/consumer regressions pass. All 105 production files lint with zero
errors/warnings. General rules/options retain exact parity; the independent
SDK no longer inherits Next-only rules. Directory-removal D4-A now repairs the
volatile oracle and rejects incomplete metadata without cache loss. D4-B1 now
qualifies persistent backend transactions with 17 real browser cases and nine
native IDE compatibility controls. B2-A now qualifies single-mutable-owner
overlay routing with 21 core and ten real persistence cases, plus retained
oracles and nine fresh native IDE controls. B2-B's coordination of independently
mutable namespaces and B3's native bridge remain mandatory before EMC03;
this is not full removal acceptance.
B2-B now has an eight-case real-browser coordination diagnosis, not a repair:
[coordination investigation](./DIRECTORY-COORDINATION-INVESTIGATION.md).
No production storage design has been selected. Prove a required dependency
before prioritizing broader persistence or mount-visibility changes; no new
generic permission is pending for the resumed basic flow.
Preserve the conditional standalone IDE boot advisory,
Node facade compatibility and the still-required actual host/EMC03 gates.
Historical failures, real transient memory demand and EMC03 stay explicit.
Remaining D work and CODE-EMC-03 stay required; do not
repeat C2/C3 or infer host/whole-IDE acceptance. CODE-EMC-02 is not passed.
Gate: `CODE-EMC-02`. Requires `CODE-EMC-01`, now qualified with actual backend
invocation, removal/migration checks and all 12 unchanged native controls.
Inherit the [checkpoint invariants](../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md).
Apply CS-ADR-062's SDK-first rule: investigate public behavior, then fix the
smallest actual SDK/internal owner with compatibility evidence. The retired
part-05 schedule is not a reason to retain a workaround or defer these rows.
Use the shared [findings register](../emception-independence/FINDINGS.md)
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
| `EMC02-D` | reconcile archive/resource findings and earlier accommodations; finish generic integration quality | existing archive/VFS, public export/transport contracts and explicit retained versus replaced compositions | full USTAR names/content, reproducible resource observations, independent consumer, strict SDK lint, supported Turbopack imports and scalar local/official parity | actual SDK/artifact owner for proven generic defects; pure coding and retained-UI/surface consumers in their own boundaries | G-EMC-SDK plus G-EMC-CONTRACT, G-EMC-CONSUMERS and G-EMC-EXECUTOR |

Split a row into independently tested repairs in the shared state when needed;
never implement all runtime changes before validating their contracts.

[ARCHIVE-CONTRACT.md](./ARCHIVE-CONTRACT.md) defines the qualified D1 source/
public-consumer slice. Preserve its malformed retained-archive control and
separate full-catalog regeneration from the independently open D2 RSS diagnosis.

[RESOURCE-OBSERVATION-CONTRACT.md](./RESOURCE-OBSERVATION-CONTRACT.md) defines
D2's read-only Linux/CDP diagnosis, preserves the original five-cycle oracle
and requires cause-specific evidence before any SDK or native repair.

[LIFECYCLE-CONTRACT.md](./LIFECYCLE-CONTRACT.md) splits EMC02-C into graphical
cleanup, terminal handoff and actual repeated execution, preserving the
original graphics oracle and frozen artifact identities.

[EXECUTION-CONTRACT.md](./EXECUTION-CONTRACT.md) splits EMC02-B into import/entry
semantics, owned clock parity and real native qualification. It preserves the
existing result/start types and legitimate imports; it is not a linker-policy
change or permission to manufacture unknown functions.

## Current stdin blocker

[STDIN-CONTRACT.md](./STDIN-CONTRACT.md) specifies EMC02-A1/A2, exact byte/EOF
semantics, explicit interactive unavailability, cancellation ownership and
the additive low-level protocol before implementation. Follow its atomic
order and preserve all required real-browser/IDE controls.

At entry the host lacked COI on generic authoring, and the SDK substituted EOF
when requested stdin required unavailable SharedArrayBuffer. These remain
distinct host-capability and SDK-input boundaries; preserve the initial failure.

EMC02-A implements copied finite input in the worker request, exact raw-byte
reads and explicit unavailable interactive input. Both document modes pass the
20 real-browser controls, including public terminal/Enter compatibility. The
owned batch consumer uses finite bytes rather than an interactive callback.
No host route/header change was needed for these finite native cases. Do not
promise that every runtime or interactive mode can operate without isolation.
Unsupported input remains an error, not an empty successful observation.

If isolation is still required, implement the smallest justified host solution
with non-Code embed/auth/navigation regression tests. The previously suggested
dedicated route is an option under investigation, not an accepted architecture.
Record a structural decision before introducing a new routing contract. Never
apply broad COI headers to unrelated quiz/video pages as a convenience.

The unchanged A3 teacher-preview oracle remains input `4` -> `0\n` for the
intentionally wrong starter. Its correct solution later produces `8\n`.
Neither value may be replaced by empty output to accommodate failed input.

## Previously narrowed work

[ENTRY-POINT-CONTRACT.md](./ENTRY-POINT-CONTRACT.md) splits public dependency
inventory, pure workspace consumption, generated-module bundling and strict
SDK lint into independent contract/test/repair/gate slices. D3-B1 requires no
new SDK entry; its bounded graph pass cannot waive D3-B2/C or EMC03.

Revisit shared native ABI/startup templates, console-framed function observation,
textual WASI filesystem limitations, editor export granularity, dynamic imports
and existing lint debt. A generic SDK solution must have a concrete use case,
public contract and own tests; it must not import our exercise schemas.

Full directory-removal acceptance remains mandatory before whole EMC03 closure,
not automatically before the CS-ADR-081 basic milestone. Follow
[DIRECTORY-REMOVAL-CONTRACT.md](./DIRECTORY-REMOVAL-CONTRACT.md) and
`CS-EMCEPTION-VFS-DIRECTORY-REMOVAL` in the shared register. D4-A's typed
capability and metadata-completeness contract fixes C2's unchanged volatile
oracle and proves cold persistent children survive unsupported synchronous
removal. B1's optional async capability now removes persistent IDBFS directories
transactionally, with real failure/race proofs and nine native IDE compatibility
controls. B2-A qualifies async routing against a complete immutable absent
counterpart, or an identical backend/path. The default independently mutable
layers remain unsupported, including `/tmp` and `/home` under the partial write
layer. B2-B must supply safe cross-layer coordination before B3's actual syscall
integration; do not waive these or widen file deletion.

Retaining the existing public-channel composition is valid when correct and
appropriately owned. Explain that decision with evidence instead of retaining
it merely because upstream edits used to be forbidden. Replace it only after
equivalent negative/parity tests protect actual submissions and private data.

Compound-value support and enforceable RAM caps require their product/runtime
specification before activation; prior explicit scope decisions remain visible.
New languages belong to part 07. No array-as-string workaround, invented memory
enforcement or UI checkbox without runtime support is allowed.

Generic bug repairs are authorized by CS-ADR-054; they do not require another
approval for each file. Canonical artifact recipe changes must follow Emception's
own build/ABI/provenance process. Never edit a generated published bundle or
silently change a compiler preset to make a test pass. A genuine compatibility
conflict or undeclared dependency pauses only the affected repair for a decision.

CS-ADR-062 also permits focused test/build improvements needed to validate an
internal repair. Record independent negative controls and the unchanged
behavioral/resource acceptance criteria. Source-file hashes document which
harness ran; they are not a permanent prohibition on modifying that harness.
Complete regressions with the repair and its affected consumers, not in a
compulsory future polishing batch.
