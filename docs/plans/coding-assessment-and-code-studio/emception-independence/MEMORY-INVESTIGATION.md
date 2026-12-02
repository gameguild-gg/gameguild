# Compiler memory investigation

Status: observer defect reproduced and bounded repair qualified, 2026-12-02.
The investigation is complete for the reported retained-memory failure. Its
original handoff was EMC02-D3-A; current continuation is recorded in the shared
[implementation state](../03-coding-surface/IMPLEMENTATION-STATE.md). Do not
repeat this diagnostic sequence without new contradictory evidence. Earlier
failed reports and transient RAM demand remain explicit.

## Invariants

Emception remains independent. Execution stays in the browser. Production
changes require an identified owner and a failing regression first. Preserve
the original five-cycle, 128 MiB growth, worker/listener and cleanup oracles.
Diagnostic experiments may vary one stated measurement variable; their results
cannot silently replace the original acceptance run. The demonstrated observer
defect below requires an explicit acceptance-contract correction, retaining
all original early samples as diagnostics. Do not change native artifacts,
compiler arguments, engine flags, baselines or thresholds to obtain a pass.
Keep four-CPU affinity and the existing OS reserve. Run heavy experiments
serially, stop their owned processes on failure, and preserve failed reports.

## Questions and falsifiers

| Hypothesis | Distinguishing observation | Decision |
| --- | --- | --- |
| H1: RSS aggregation inflates the reported growth | Record process RSS, PSS, private and anonymous memory from Linux rollups alongside existing RSS | Shared-page inflation alone is insufficient if private memory and PSS exhibit the same growth |
| H2: the observer causes the residual work | Same built SDK, browser, inputs and five cycles; compare existing GC/critical-pressure interventions with passive OS observations | A repeatable difference requires isolating the responsible intervention before changing the observer |
| H3: native compilation outlives the public worker | Fixed post-disposal timeline and per-thread CPU; only then targeted native trace of an active interval | Worker closure or a delayed completion marker alone is not proof; identify actual work and its originating path |
| H4: application/SDK ownership retains objects | Reproduce using the narrowest public API, then a native-only control if H3 points outside SDK ownership | A source repair must remove a specific root/lifetime error and preserve outputs and affected consumers |

## Execution protocol

1. Audit existing measurements and inputs offline. Record known observations
   separately from interpretations. Do not repeat passed archive/version tests.
2. Validate the OS sampler contract and negative controls. Run one paired
   observer experiment, recording every sample at predetermined times. Follow
   the final disposal for a fixed 20 seconds; no waiting until a desired value.
3. Choose the next experiment from that result. Every follow-up must eliminate
   an alternative cause. No repeated favorable runs, unrelated D3 work or
   expanding diagnostic framework while the causal question remains open.
4. Write a failing owner regression, implement the smallest repair, then run
   original acceptance plus affected SDK/IDE compatibility checks. A harness
   correction is legitimate only if its causal defect is demonstrated and
   retained-allocation negative controls still fail.
5. Record the diagnosis, source fix, commands, original and repaired evidence,
   remaining limitations and next plan action. An unexplained RSS failure stays
   failed; it cannot be called a proven leak or silently deferred.

## Evidence ledger

- Existing C4: all five frontend compilations produce the same object; workers
  close and listeners stay at 15. RSS is 1812/3891/3917/1849/1788 MiB.
  Renderer CPU increases during the three-second post-disposal timeline.
- Existing C5: a late chunk notification belongs to a main-thread compilation;
  it does not prove worker compilation after termination. Its traced graphics
  workload and flags differ from C4 and cannot explain C4 by themselves.
- Measurement audit: existing snapshots sum all process mapping RSS but persist
  only mappings >=8 MiB. Those filtered mappings cannot establish ownership of
  all reported bytes. New observations must retain complete aggregate metrics.
- Paired observer experiments: `compiler-observer/browser-pFMCY3` (original
  pressure/GC) and `compiler-observer/browser-M8gnqK` (passive) both complete
  five identical compilations and fail the original early RSS oracle. PSS and
  private memory follow RSS; H1 cannot explain the growth. The passive arm
  reproduces it, rejecting H2 as the primary cause. Both retain zero workers,
  15 listeners and the original cleanup bound. No runtime flags change.
- The fixed final timeline is new diagnostic evidence, not replacement
  acceptance: pressure falls to 483 MiB by 20 seconds; passive falls to 493
  MiB, with renderer CPU unchanged between 15 and 20 seconds. High memory
  accompanies active renderer thread-pool work and then releases. Next H3:
  capture actual native execution scopes in this reproducer, without borrowing
  the old graphics trace's different workload/flags.
- H3 trace `compiler-observer/browser-80oYzY` reproduces the early failure:
  240,297 events, five deleted workers, ten worker-origin compilations, no
  main-thread WASM compilation. Three actual `wasm.TopTierCompilation`
  scopes overlap the final deletion and finish up to 14.963 seconds later.
  These are execution durations, not delayed notification markers. Next:
  standalone native control serving the unchanged, hash-verified clang glue
  and WASM, using browser Worker + Emscripten MEMFS directly. Compile a
  header-free C++ function five times; require actual WASM object bytes and
  successful exit before disposal. No Emception SDK/VFS/loader/brotli/browser
  artifact changes. This tests whether SDK ownership is necessary for H3.
- Native header-free control `native-compiler/browser-COL46z` completes five
  cycles with RSS 337/338/339/339/340 MiB and unchanged final timeline. This
  does **not** establish that the SDK causes the fault: its 470-byte object
  comes from a much smaller compilation. Before drawing that conclusion,
  repeat the native-only control with the original SDL source, exact preset
  arguments and hash-verified headers. Require the same 1,915-byte object and
  SHA-256 as the SDK experiment. All loading stays in MEMFS without SDK/VFS
  execution; no engine flags or compiler bytes change.
- Matched native control `native-compiler/browser-40KYHn` produces that exact
  object in all five cycles without importing the SDK in the browser. Early
  RSS is 1054/3739/3437/3889/3175 MiB; it reaches 5040 MiB five seconds after
  final Worker termination, then falls to 376 MiB at 15 and 20 seconds. CPU
  also stops increasing. H4 is not necessary to reproduce this failure.
  This is successful causal reproduction, **not** resource acceptance.

## Demonstrated defect and repair contract

Worker teardown and browser-native compilation completion are different
events. The original observer sampled RSS after two 200-ms waits, while the
same trace proves active V8 optimization lasting seconds after Worker deletion.
It compared different amounts of unfinished native work as retained memory.
The large transient demand is real, not a fake metric, but that early comparison
does not establish an SDK leak. No safe SDK cancellation API for this internal
engine work is demonstrated; do not invent one or disable compilation tiers.

Correct the **test observer**, not production execution. Preserve the five
cycles, first settled-cycle baseline, 128 MiB RSS growth limit, zero workers,
listener limit and five-second owned teardown. Separately require browser
native work to become idle within 30 seconds before collecting the final leak
sample. Idle means two continuous seconds with aggregate browser CPU growth
at most 5% of one core, sampled every 500 ms. These fixed parameters are not
selected using RSS. No retries until a favorable RSS, no minimum-of-samples,
and no subtraction. Record all CPU samples and original early RSS; an active
worker, missing/invalid/regressing counter, protocol error or idle timeout
fails. Process membership changes reset the idle window. Retained allocations
must still breach the original 128 MiB oracle even when CPU is idle.

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| M1 | distinguish native activity from idle retention | typed private CPU observer, no RSS input or mutation APIs | ongoing work, late burst, changed process set, malformed counters, timeouts, live workers | bounded CPU sampling in test infrastructure only | strict TypeScript, all controls and exact-file lint exit 0 |
| M2 | separate owned cleanup from native settlement | independent five-second disposal and 30-second observer budgets, early and settled evidence | retained ArrayBuffer/WASM still fail memory bound; live worker refused; early observations remain visible | integrate M1 after original observations, collect after native idle | actual retained-memory negative control and exact frontend five-cycle proof exit 0 |
| M3 | preserve actual consumer and independent IDE/SDK behavior | same pixel/input/channel/listener/worker/output contracts | candidate passes while historical default listener defect stays failed | use corrected observer, no SDK/IDE/toolchain/runtime changes | five-cycle candidate graphics proof and affected regressions exit 0 |

This repair makes retained-memory evidence meaningful. It does **not** claim
to remove transient compiler RAM demand or support unbounded concurrent
compilations. The OS reserve remains mandatory throughout every observation.

## Qualification evidence

- Strict contract compilation preceded the new implementation. The missing
  observer test was RED; all 25 CPU-quiescence controls now pass. Eighteen
  rollup parser controls and existing ownership/measurement controls also
  pass: 178 focused tests total, zero skips. Exact-file lint passes without
  suppressions; existing framework-configuration advisories remain visible.
- `leak-observer/browser-yZwLDd`: the real browser still retains and detects
  the physically touched 256-MiB ArrayBuffer plus 256-MiB WASM allocation
  after native-idle synchronization. Removing the roots reclaims it; a live
  Worker is refused without observer mutation and its heartbeat continues.
- `compiler-preloaded/browser-KHSVt7`: five original-command/object cycles,
  settled RSS 492.43/496.34/483.67/483.79/489.46 MiB, 15 listeners, zero workers,
  cleanup 28-36 ms and OS availability >=10031 MiB. The same report explicitly
  preserves `originalEarlyOracle.passed = false`; it is not erased or rerun.
- `resource-isolation/browser-polOoD`: five full compiler-only builds pass at
  648-667 MiB, then five separately owned canvas-only runs pass at 422-426 MiB.
  Exact transferred artifact, movement/input/output, zero Workers and 15
  listeners are preserved. No request is made for a compiler by the canvas arm.
- `graphics-dbruwR`: the actual coding consumer passes five original compiled
  graphics cycles at 744-774 MiB, teardown 15-68 ms and 15 listeners. Desktop
  and mobile screenshots, moving pixels, keyboard input, stdout/stderr checks
  and OS reserve all pass. Its early baseline was 3616 MiB and happened to
  pass, illustrating why a high unsettled baseline is not a sound leak oracle.
- Consumer setup/selection/editor tests: 32 pass unchanged. A restricted
  subprocess run first returned empty child stdout and failed one assertion;
  the same command outside the sandbox passes all 32. No launcher, fixture,
  environment budget or assertion was changed to obtain that result.
- Retained-default negative calibration `graphics-szIK43` completes five
  cycles and still exits 1 solely on listeners 18/21/24/27/30. Its settled
  RSS, output, worker cleanup and OS reserve pass. The corrected observation
  does not hide that known SDL defect. No default asset was replaced.
- Strict TypeScript/checkJs for the new diagnostic contracts/implementations,
  all six public-package typechecks and the complete serial `test:packages`
  command exit 0. Existing opt-in smoke skips and npm/framework advisories
  remain visible. No full API/Next build or fresh standalone IDE UI replay
  is claimed by those package regressions.
- These are Linux / Chromium 156.0.8078.4 observations, not a universal memory
  bound for all browser engines, projects or workloads. Native compilation's
  transient RAM demand remains real; this repair introduces no production wait
  or RAM reduction. The retained default SDL still has its separate listener
  defect, and no default artifact is promoted by these tests.

## Handoff

`CS-EMCEPTION-RSS-OBSERVATION` is qualified for the demonstrated test-observer
repair. Next is EMC02-D3-A's public export/bundler/lint inventory, not another
memory subphase. EMC03, original host UX05-A3 and part-04 official/human gates
remain required. Continue using the OS reserve and serial heavy tests; a new
post-quiescence failure must remain failed and receive its own causal analysis.
