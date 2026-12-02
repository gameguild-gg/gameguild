# Renderer resource observation

Status: D2-A diagnostic controls qualified; D2-B actual evidence recorded.
D2-C1 bounded compiler/canvas isolation recorded. D2-C2 isolates frontend
reproduction from passing boot/linker controls. D2-C3 archive/native-version
controls pass; D2-C4 reproduces the actual frontend RSS failure after identical
verified preload. D2-C5 qualifies offline attribution and corrects the earlier
late-marker interpretation. The subsequent matched native-only reproduction
and actual-work trace identify an observer synchronization defect. The current
repair contract is [MEMORY-INVESTIGATION.md](./MEMORY-INVESTIGATION.md), which
supersedes the early-sampling acceptance below, not its recorded failures.
That observer repair is now qualified by frontend, isolated compiler/canvas,
actual coding graphics and real retained-allocation controls, plus public
package regressions. The retained default still fails its known SDL listener
check. No production RAM reduction, SDK repair or resource waiver is inferred.

## Invariants and Boundaries

- Emception remains an independent tool. Test-only Linux/CDP diagnostics live
  in its browser runtime tests, never in production SDK or product policy.
- The product graphics proof may consume that diagnostic helper. Dependencies
  point from the consumer test to independent tooling, never the reverse.
- Preserve every prior report, the same document and five full cycles, the
  first settled-cycle baseline, 128 MiB RSS and five-second owned-cleanup limits.
  Do not replace RSS with heap, subtract allocations or seed a higher baseline.
- Worker cleanup and native-engine settlement are independently bounded.
  After the preserved early observations, require the fixed CPU-quiescence
  contract before a new RSS leak sample. Never select samples by their RSS.
  Original C1-C5 reports retain the early-sampling contract that they tested;
  the historical sequence below is not an instruction to reintroduce it.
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

### D2-C Owner Isolation (Historical Early-Sampling Contract)

Before selecting a production repair, run two independent public-SDK controls.
Each has one browser/document, five cycles and the original first-cycle RSS
baseline, 128 MiB growth and five-second cleanup criteria. No native tracing
or modified compiler flags apply to this isolation batch.

1. Compiler only: build the original synthetic SDL calibration through
   `canvas.build`, export one exact artifact for the second control, then
   dispose the compiler. Never instantiate or start a canvas in this browser.
2. Canvas only: in a fresh browser load that artifact with verified identical
   bytes, start it through `startCanvasArtifact`, prove moving pixels and
   keyboard/stdout separation, then stop and remove the test-owned canvas.
   Never boot a compiler or request a toolchain bundle in this browser.
3. Observe raw page-GC and original cache-pressure RSS first. Additional
   main-realm WASM ownership observations and late samples are diagnostic,
   not replacements for the original sample. Capture only weak references at
   the public canvas dependency-injection boundary, with the original factory
   arguments/result/errors and URL ownership preserved. Do not scan the full
   live application's heap or read/copy linear memory. The small synthetic
   CDP control remains separate and releases every remote object group.
4. Retain both reports even if the first resource oracle fails. An unavailable
   build artifact is an explicit second-control failure, not a skip. Keep the
   compiler-only versus canvas-only distinction separate from production
   five-cycle acceptance and from the prior traced/nontraced observations.

Contract-first gate: strict test-only contracts compile; independent unit
controls reject lost workers, incomplete cycles, changed first baseline,
retained memory and unreleased diagnostic handles. Only then implement the
small browser fixture and run the real controls serially. Any repair requires
its own RED/GREEN reproducer plus unchanged consumer/SDK regressions.

The first isolation batch retained the exact compiled artifact but transferred
millions of individual numeric arguments through browser automation. Its live
canvas heap query subsequently stopped responding and the renderer disappeared.
Keep that failure; do not assign it to SDK disposal. Encode only artifact bytes
as base64 strings for transport and replace the full-heap canvas query with the
public weak observer. These are diagnostic harness repairs, not relaxed gates
or a browser/SDK workaround deployed to consumers.

### D2-C2 Compiler Stages

Split the sufficient compiler-only reproducer into three bounded controls,
using built public packages and the unchanged public SDL C++ preset. Each
control owns a fresh browser, one document and five create/dispose cycles.
The independent first-cycle RSS, listener/worker and cleanup oracle remains
unchanged. This is diagnosis, not another full product acceptance gate.

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| C2-A | separate boot, actual frontend compilation and actual linking | typed public factory/preset/probe, exact object transfer and output identity | boot runs no tool; frontend uses exact preset/source but no linker; linker consumes the exact object without running clang; failures and owned disposal preserved | test-only browser fixture; no SDK/runtime implementation | strict contract first, RED/GREEN controls, strict implementation types and lint |
| C2-B | observe the three native lifetimes independently | recorded source/build/manifest/object hashes, live and original post-disposal process samples | five cycles per owner; no canvas, zero orphan workers, same bounds and OS reserve; preserve every incomplete/failing report | opt-in independent browser harness, serial on four CPUs | actual browser reports, existing diagnostics and package regressions, unchanged original consumer oracle |

The frontend exports one object as base64 with verified length/hash. The linker
uses those exact bytes and the existing public linker arguments; its executable
hash must agree with the prior compiler-only SDL artifact. Record intermediate
live residency before disposal and late samples after the original observation;
neither replaces the first baseline or removes a peak. Assert that boot does
not request clang/lld bundles, frontend does not request lld, and linker does
not request clang. Keep the context and cache behavior within each owner.
Do not use version-only queries as proof of actual compilation/linking.

No production repair is authorized by correlation alone. If stage isolation
cannot establish a safe owning correction, leave RSS explicitly nonpassing
with its bounded evidence rather than invent a disposal promise or retry for
a favorable first sample. Any demonstrated repair gets its own negative
control and affected SDK/IDE/consumer regressions before qualification.

### D2-C3 Frontend Preparation

Use two controls with identical public workspace reads of the six frontend
bundles observed in C2. Select one nonempty, hash-declared file per bundle
from the verified manifest; prefer the actual `clang.wasm` for its bundle.
Verify every returned byte length/hash and retain only small metadata, never
the file buffers or a tool runtime. A bundle read extracts the actual archive
through the SDK, without instantiating the clang WASM module.

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| C3-A | distinguish identical archive loading from native clang preparation | typed manifest-selected bundle targets, public create/read/run/dispose contract and result metadata | missing/invalid bundle or file identity fails; archives calls no tool; clang-info adds only the real version query with the unchanged SDL preload hints; failures and disposal retained | private diagnostic fixture using built public APIs, no SDK/IDE implementation | strict contracts first, independent RED/GREEN controls, strict implementation types and lint |
| C3-B | observe both preparations through the unchanged owner harness | same first-baseline RSS/cleanup oracle, five cycles per owner, exact inputs and native-source/build identities | identical six-bundle request sets, no linker/canvas, meaningful actual clang version, zero disposed workers, stable listeners and original bounds | explicit preparation mode of the existing independent diagnostic harness; default C2 behavior preserved | actual serial browser reports, source/identity audit, package regressions; failed resource report remains failed |

`clang-info` is deliberately not actual source compilation or an alternative
to C2's failing compilation control. It includes native module preparation,
filesystem prewarming and its version entry point. A difference narrows that
whole additional path; it does not alone prove that one allocator, tiering or
the factory is the exact cause. Keep live/late diagnostics separate from the
original sample. No full live heap scan, compiler/browser flag, copied runtime,
production delay or retry for a favorable baseline. Historical C2 proof hashes
are verified against their committed source snapshot; new reports use current
source hashes. The original consumer acceptance remains unchanged.

### D2-C4 Actual Compilation After Identical Preload

Run only `frontend-preloaded`, not another boot/linker/version replay. Extend
the private preparation fixture with the same six verified workspace reads,
then write C2's unchanged SDL source to `/home/user/main.cpp` and call the
public SDL preset's exact frontend arguments. Do not add a version query,
linker, canvas, runtime copy, compiler flag, wait or warm-up cycle. Verify the
actual object against C2: 1,915 bytes, SHA-256
`09e679a4d8cc361be8b2aa25582f5bbb1cb0fb9e3713aa77b275e0232854963b`.

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| C4-A | compare actual frontend work with C3's identical verified preparation | extended private probe result includes exact public command and actual object identity; source remains C2's calibration | all target reads precede the one compile call; wrong source/arguments/object, tool failures, missing output and disposal failures reject; prior controls unchanged | private preparation contract/probe/entry and independent oracle only | strict contract before implementation, new control RED then GREEN, strict implementation types and exact-file lint |
| C4-B | observe that actual workload without a favorable baseline retry | opt-in preloaded-frontend harness mode, current source/build hashes, exact inputs, five cycles and original RSS/cleanup/OS limits | six-bundle requests and exact object on every cycle; no linker/canvas, zero disposed workers, stable listeners; retain passing or failing samples without promotion | existing serial owner harness, no production SDK/IDE change | one actual report, original resource oracle unchanged, focused/package regressions and identity audit |

A passing report would show a load/order-sensitive comparison, not prove a
production fix. A failing report narrows the sufficient path to actual
frontend compilation after controlled archive preparation; it still does not
identify a precise native allocator. Choose a further repair only from a
demonstrated owner, not from a hypothesis about V8 scheduling or disposal.

Actual `compiler-preloaded/browser-jrNiJk` completes all five cycles with the
exact original command/object, 15 listeners and zero disposed workers. RSS
fails at 1812.02/3890.98/3917.20/1849.29/1787.74 MiB, cleanup is 6-36 ms and
the OS reserve remains intact (minimum 8631.84 MiB available). The command
exits 1; no favorable retry. Renderer CPU and RSS still change after worker
closure. Next C5 first analyzes existing native-task/trace ownership evidence;
do not repeat archive, version, boot or linker controls merely for more data.

### D2-C5 Existing Trace Ownership

Analyze the preserved trace offline before another runtime experiment. Join
WASM creation and chunk-notification events by process plus compilation ID,
not by the nearest worker deletion or the native pool thread emitting the
notification. Record the actual initiating thread's category. Distinguish
notifications from executing native compilation scopes and from allocated
bytes; an event supplies neither a retaining heap path nor an allocator.

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| C5-A | prevent false native-work ownership in existing traces | strict unknown-input analyzer, process-scoped compilation IDs, initiating thread/deletion and separate unowned native scopes | a late page-origin notification never becomes worker compilation; identical IDs in different processes stay separate; malformed, ambiguous and incomplete attribution rejects | private offline parser/contracts/controls, no browser or SDK code | strict contract first, independent RED/GREEN controls, strict implementation types and exact-file lint |
| C5-B | reconcile the actual preserved trace with the nontraced compiler failure | derived hash-bound summary, original capture completeness and report identities, no mixed clock domains | all five worker deletions retained; distinguish late page versus worker notifications and anonymous native scopes; never infer bytes, memory stability or a correction | read-only analysis of existing reports, new ignored derived report only | actual offline analysis, historical/frozen-identity audit and unchanged original resource gate |

This parser does not certify capture completeness: verify the original
capture report's completed trace with no capture failure before using it.
Unknown native scopes remain unowned. Missing starts/metadata, duplicate
process-scoped IDs, reused/ambiguous worker lifetimes and invalid clocks fail
instead of becoming zero work. No full live heap scan, new browser replay,
compiler/engine flag, modified source, timeout increase or production cache.
Any proposed next experiment needs a concrete discriminating hypothesis and
its own negative control. Keep the nontraced compiler RSS finding open.

Actual `rss-trace-ownership/analysis-9ZmTYi` analyzes the original 317,242
events, retaining five worker deletions and 20 compilation origins. Fifteen
originate in workers, five on the renderer main thread. All 38 worker-origin
chunk notifications precede their respective worker deletion. The only late
notification is compilation ID 3, originally initiated on renderer-main thread
1, emitted by native pool thread 4 at +1351.880 ms. None of the 628 captured
unowned native compilation scopes overlaps or follows the final worker
deletion. This corrects the earlier marker-as-active-work interpretation;
neither trace coverage nor a precise allocation owner is established by it.

V8's [compilation callback implementation](https://chromium.googlesource.com/v8/v8/+/refs/heads/lkgr/src/wasm/module-compiler.cc)
can emit `wasm.CompilationChunkFinished` through delayed cache notification.
Its [engine creation events](https://chromium.googlesource.com/v8/v8/+/0c1f779c1b44c3d2b987d24fc910e49d91d8acdb/src/wasm/wasm-engine.cc)
provide compilation IDs. These are semantic references, not a version-matched
source or allocator proof for the captured Chromium binary. The trace itself
establishes the initiating context, not an exact clang/lld/program byte owner.

Use D2-C's existing explicit-nonpassing disposition when no safe owning repair
is demonstrated. Continue independent D3 entry/export/bundler/lint inventory;
do not invent another heavy browser replay from this negative causal result.
RSS remains open and cannot pass EMC03 or an affected lifecycle gate by
rescheduling. This is not a part-05 deferral or a qualified full D2 repair.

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
Its description of lazy per-function compilation and background optimization
also prevents treating a version query as full source-compilation equivalence.
After C3's two passing controls, C4 must retain C2's original failure and compare
actual frontend work after the same verified preload before choosing a repair.

## Memory and Handoff

Update the active section of [implementation state](../03-coding-surface/IMPLEMENTATION-STATE.md)
after each qualified slice. Keep any new cause/decision in the decision ledger
and all failures in [FINDINGS.md](./FINDINGS.md). No archived part-05 gate applies.
Use serial compilers/browsers, leave at least two CPUs free, and keep the
existing OS-headroom guard. No fixed RAM/heap cap is added to development.
