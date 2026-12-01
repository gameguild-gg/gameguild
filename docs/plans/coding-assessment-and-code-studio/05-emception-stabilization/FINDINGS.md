# Emception findings register

Updated: 2026-12-01. Part 05 remains planned, not executed.

This is the authoritative mutable register for part 05 dispositions. The
[part 03 ledger](../03-coding-surface/IMPLEMENTATION-STATE.md) retains original
commands/results; the [gap inventory](../03-coding-surface/EMCEPTION-CAPABILITY-GAPS.md)
retains public-API evidence; the [runtime audit](../03-coding-surface/RUNTIME-RISK-VALIDATION-2026-11-22.md)
is historical, not proof that subsequently corrected bugs remain broken.
New findings from parts 03/04 must be reconciled here before their handoff.

## Independence checkpoint scheduling

CS-ADR-054 inserts the [independence checkpoint](../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md)
before UX05-A3 resumes. This remains the single findings register. The table
below advances repair/investigation ownership; existing part-05 references in
the evidence tables become later regression/remaining-work obligations for
those rows. No finding changes to fixed through rescheduling.

| Existing or new ID | Checkpoint action before resuming | Later obligation |
| --- | --- | --- |
| `CS-EMCEPTION-PRODUCT-COUPLING` | EMC00/01: extract worker/build/bindings into `grading-executor-code`, remove UI-internal imports and reconcile all consumers | 5.0/5.3: verify independent SDK and package boundaries on the reconciled branch |
| `CS-HOST-AUTHORING-STDIN-COI`, `CS-RUNTIME-STDIN-TRANSPORT` | EMC02-A: prove batch/interactive input contract, remove silent EOF degradation and repair required host capability configuration | unchanged A3, then 5.1/5.3 regression |
| `CS-RUNTIME-PROGRAM-START-BUDGET`, `CS-RUNTIME-UNRESOLVED-IMPORT` | EMC02-B: finish local/official timing parity and generic false-success/error handling | 5.1 regression, original expectations retained |
| `EMC-GAP-003`, `CS-RUNTIME-REPEATED-EXECUTION`, `CS-RUNTIME-WORKBENCH-OWNERSHIP` | EMC02-C: complete generic cleanup, repeated-run and shell/program input ownership proofs; repair confirmed defects | 5.2/5.3 regression and any newly identified scope |
| `CS-EMCEPTION-STRICT-LINT`, `CS-EMCEPTION-DYNAMIC-IMPORT`, `CS-SURFACE-PUBLIC-IDE-BARREL` | EMC02-D: reproduce actual impact, complete touched-file lint and necessary public export/bundler integration repairs | 5.3 broader performance/consumer regression |
| `CS-RUNTIME-WASI-FILES`, `CS-RUNTIME-FUNCTION-ABI`, `CS-EMCEPTION-DUPLICATION-REVIEW` | EMC00/02-D: review prior filesystem/framing/native-support accommodations, replace only where a justified generic contract improves retained requirements | 5.1/5.3 residual proposals and parity; unavailable capabilities are not enabled by documentation |
| `CS-RUNTIME-COMPILE-FAILURE`, `CS-RUNTIME-NATIVE-ENTRY`, `CS-RUNTIME-FUNCTION-PREPARATION-BUDGET`, `CS-RUNTIME-OUTPUT-CHANNELS` | EMC01/02/03: keep independent original negative controls across extraction and SDK repairs | existing 5.1/5.2 regressions |
| `CS-RUNTIME-GRAPHICS`, `CS-RUNTIME-CAPABILITY-MATRIX` | EMC00/02/03: certify retained/offered combinations, including local canvas where affected; unsupported official graphics remains explicit | 5.0-5.3 broaden only through an explicit capability decision |
| `CS-HOST-FAST-REFRESH-SUSPENSE`, `CS-HOST-PROTECTED-CODING-READ` | keep independent diagnosis and required host regressions; do not blame SDK or fix auth speculatively | affected A3/access gates still block; later 5.0/5.3 follow-up |
| `EMC-GAP-001`, `EMC-GAP-002`, `CS-INSTRUCTOR-OPTIONAL-CONTROLS` | EMC00 inventories accepted product limitations/proposals; SDK permission alone does not activate them | separate product specification/decision in part 05 |
| `CS-HOST-OFFLINE-PREFERENCES` | preserve explicit user deferral and nonpassing C3 evidence | unchanged CS-ADR-050 / 5.0 and 5.3 |

The shell-to-program input residue recorded in the phase-extension rationale
must be included under `CS-RUNTIME-WORKBENCH-OWNERSHIP`; lack of a previous
standalone finding ID cannot omit its reproducer. EMC00 verifies this inventory
against all earlier phases and adds omissions without deleting old evidence.

## Classification rules

Keep separate: confirmed defect, unverified combination, unavailable extension,
product proposal and scoped correction awaiting regression. Record actual state
(`open`, `partial`, `unverified`, `unavailable`, `proposal`, `review-required`,
`regression-required`, `fixed`)
and owner approval independently. A planned fix or local pass is not full
production/official acceptance. Human review controls canonical capability status.

Every entry needs its existing/stable ID, expected versus observed behavior,
reproducer and evidence location/hash, affected personas/consumers, owner,
repair scope/authorization, subplan, independent oracle and final disposition.
Ignored local reports are not portable artifacts: preserve sanitized source
fixtures and acquisition commands in the existing harness before relying on
them in CI. If an archive is absent, reproduce it; do not fabricate prior proof.

Core grading errors, privacy/access failures, mutable frozen submissions,
incorrect release or overlapping/leaked active execution block the affected
03/04 gate immediately. Registering them here cannot waive that block.

## Confirmed defects and unfinished proof

| ID / state | Owner and observable finding | Required disposition / subplan |
| --- | --- | --- |
| `CS-EMCEPTION-PRODUCT-COUPLING` / partial, extraction qualified | GameGuild executor integration owner; EMC01-A/B/C qualify the worker/build/mapper in `grading-executor-code`, actual backend invocation, consumer/CI migration and old product-source retirement | Authentication's prior external failure was corrected separately in `bfdb5c5115`. Final native controls pass 12/12, backend probe 3/3, migration 28/28 and retained UI 27/27; archived identities are unchanged. CODE-EMC-01 passes. Complete independent-consumer/IDE acceptance remains EMC03; no actual host cycle or historical-backend support is inferred |
| `CS-RUNTIME-STDIN-TRANSPORT` / partial, SDK and owned batch repair verified | Emception browser SDK owner; finite input now travels as copied raw bytes without SAB; interactive input retains its shared channel and rejects unavailable transport explicitly | CS-ADR-057: strict contracts, 22 focused controls, 20 real browser observations with/without isolation and public IDE terminal/Enter proof pass. Preserve the initial CR normalization failure and subsequent raw repair. Original application A3 and complete independent-IDE workflows remain separate; no universal no-COI promise |
| `EMC-GAP-003` / open | Emception SDL artifact owner; three anonymous document mouse listeners survive each stopped graphical session | 5.2: approved disposal correction and unchanged five-cycle listener/pixel/input/worker/RSS proof; graphics cannot be advertised leak-free meanwhile |
| `CS-RUNTIME-UNRESOLVED-IMPORT` / EMC02-B bounded repair qualified | Emception SDK and coding integration owners; only declared native WASI/environment imports resolve, absent entry fails and constructor errors/exits are preserved | CS-ADR-058: 37 focused WASM controls, nine compiled execution observations, three actual no-receipt failures and all 12 frozen controls pass; actual backend also refuses unavailable capability after entry. Keep all earlier false-success/zero-grade receipts as failed evidence. 5.1 retains regression and broader capability review; no compiler/preset or arbitrary zero-return fallback |
| `CS-RUNTIME-GRAPHICS` / partial | coding-surface owner; public SDL canvas renders, but native WASI execution does not execute the required callbacks; local port is not production/official graphics acceptance | 5.2: use only public canvas lifecycle, preserve explicit unavailable official combinations and prove affected host UI before enabling; no invented visual judge |
| `CS-RUNTIME-REPEATED-EXECUTION` / partial, EMC02-C3 bounded native proof qualified | Emception SDK/runtime owners; 39 oracle controls and ten actual public-package observations prove one warm-up plus five full C++ builds on the same live worker, exact outcomes, bounded RSS/page heap, cancel/rerun/replacement/unmount and zero orphan workers. No additional SDK production repair was needed | CS-ADR-061: complete 36-command closing qualification passes. Keep C1's failed graphical listener/RSS oracle mandatory before resumption. 5.3 retains longer workloads, broader environments and actual product UX regressions; this is not general leak freedom, low absolute memory or a canonical capability promotion |
| `CS-RUNTIME-CAPABILITY-MATRIX` / broader matrix unverified | coding-surface owner; the full family/language/environment/output matrix is not certified by the bounded C++/WASI and SDL proofs. EMC02-B explicitly rejects unavailable catchable C++ exceptions/timezone through the SDK error channel, never a fake successful value or numeric grade | 5.0 inventory, then 5.1/5.2/5.3: actual checks for each offered combination; unverified options remain unavailable, not silently converted to WASI. Dormant known runtime imports may load valid C++ streams, but calling unavailable operations stays an error until a separately specified implementation exists |
| `CS-RUNTIME-PROGRAM-START-BUDGET` / EMC02-B bounded parity qualified | coding budget consumers with Emception SDK owner; owned program, preview and official guards use actual program entry, preserve pending stdin and reject invalid observations/timeouts; aggregate capture/stream bytes stay bounded without double counting | CS-ADR-055/058: contract-first RED/GREEN, 438 surface tests, 15 actual native controls, four backend controls and six real local-port cases pass, unchanged five-second fixtures and bounded 120-second preparation. Keep 5.1 regression and earlier old-worker 11/12/extracted-browser 9/12 failures; this is not full capability/IDE/A3 acceptance |
| `CS-EMCEPTION-STRICT-LINT` / partial, qualified repair files clean | Emception SDK owner; earlier lint inventories remain historical. C2 also exposes pre-existing render-time mutations and effect-driven draft restoration in its IDE owner | CS-ADR-060 repairs those owning paths with typed helpers and no rule suppression. All 19 C2 code/test files pass strict lint plus complete SDK/consumer qualification. Whole-SDK export/lint reconciliation remains EMC02-D; do not infer that every unchanged SDK file is warning-clean |
| `CS-EMCEPTION-DYNAMIC-IMPORT` / open, consumer impact unverified | Emception browser owner with coding integration owner; Turbopack repeatedly warns that the public browser `node-tool.js` dynamic `import(entryUrl)` cannot be statically resolved while mounting the authoring route | 5.0 reconcile the existing warning against upstream, then owner-approved bundler/runtime proof in 5.3; no bundler downgrade, private alias or upstream patch authorized by recording it |
| `CS-HOST-PROTECTED-CODING-READ` / unverified | Learning host/access owners; real non-admin course-owner authoring triggers server-side `/coding-assignment/full` requests returning 403, while the current draft/publication route succeeds | diagnose the protected read's caller, actor/tenant/policy and actual consumer impact; no relaxed authorization or assumption that null means absent data. Any required private-data read failure blocks its affected gate now, not after 04 |
| `CS-HOST-OFFLINE-PREFERENCES` / open; investigation explicitly deferred | global web preference owners; the real C3 offline control records uncaught Server Action fetch errors, although all eight functional authoring cases complete | user-approved CS-ADR-050: investigate in 5.0, agree owner/scope, then any approved consumer correction and unchanged full C3 regression in 5.3; retain exit 1 and do not declare C3 passed |
| `CS-HOST-FAST-REFRESH-SUSPENSE` / open, root cause unverified | web host/coding integration owners; real A3 canonical authoring repeatedly reloads with uncaught Suspense-boundary errors before required solving cases finish. It also fails with sufficient OS headroom; a fresh-cache anonymous control does not prove a durable correction | blocks A3 now: independently correlate HMR/navigation and server-render failures before an owner-scoped repair. Keep 5.0/5.3 follow-up and the final A3 regression, but do not defer required core acceptance, filter errors, relax authorization, downgrade Turbopack or edit upstream merely to make this run green |
| `CS-HOST-AUTHORING-STDIN-COI` / partial, original A3 still pending | Coding/Learning host routing owner; the original authoring run without COI observed silent EOF/empty stdout. The generic SDK and owned batch consumer now deliver exact finite input without requiring host isolation | Public real-browser `4 -> 0\n`/`4 -> 8\n` controls pass in both contexts; no new host route/headers were needed for batch transport. Original A3 must still pass after CODE-EMC-03. Interactive input retains explicit isolation requirements; no broad quiz/video isolation or universal host capability claim. Keep the original failed report and 5.0/5.3 regression |
| `CS-RUNTIME-WASI-FILES` / unavailable | Emception textual WASI owner; `path_open` explicitly returns ENOENT, so creating files inside a student WASI program is not equivalent to the public compiler workspace's file API. UX05-A2's first file-return observation design failed closed, rather than accepting exit zero as a return | 5.0 inventory/document the console-only native capability; any later filesystem extension requires owner approval and 5.1 lifecycle/security/parity proof. CS-ADR-052 uses an owned framed console record instead; no runtime repair or filesystem support is claimed |
| `CS-SURFACE-PUBLIC-IDE-BARREL` / open, production impact unverified | coding integration and public Emception IDE export owners; isolated UX05-A2 Vite bundling reports three ineffective dynamic imports because the public IDE barrel statically imports browser components. Editing still starts no compiler or toolchain fetch; the roughly 5.97-MB unminified diagnostic bundle is not a measured Next production payload | 5.0 reconcile the actual public export graph and production bundle; 5.3 may adopt a supported narrower export with owner approval. Preserve public API boundaries and Turbopack; no private path, copied runtime, warning suppression or premature performance claim |

### Current A3 host acceptance blocker

2026-11-25 continuation: bounded current anonymous/owner/published-preview/native
startup controls do not reproduce the historical Suspense/reload. The unchanged
full harness reaches a different deterministic failure in
`host-solving-aFYhHO/report.json`: supplied stdio input produces EOF/empty output.
The actual worker warning plus read-only SDK/header inspection establish the
separate `CS-HOST-AUTHORING-STDIN-COI` gap above. The same run has no page errors,
successful owned cleanup and sufficient OS headroom. Do not claim that the
historical reload has been fixed, blame its warning, or weaken the stdout
expectation. Temporary source/acquisition/evidence paths, the historical routing
proposal and the reconciled older cleanup are recorded in the shared ledger.
CS-ADR-054 now selects SDK/host reconciliation before a route decision.

`CS-HOST-FAST-REFRESH-SUSPENSE` is distinct from the user-deferred offline
preference investigation below. It has no deferral approval. The 2026-11-24
actual-host proof preserves its failing reports under ignored
`apps/web/test-results/coding-surface-refoundation/`:

- `host-solving-FzoJLp`: real browser credential authentication succeeds, but
  canonical authoring reloads with Suspense errors and preview cannot stabilize.
- `host-solving-7bAXcr`: a fresh-cache run reaches native preview initialization
  and is interrupted by the unchanged OS reserve, with three failed cleanup
  obligations. This is neither a full runtime pass nor evidence of a leak.
- `host-solving-yCHX3G`: a command-only smaller test-server heap still yields
  Suspense/reload failure, with no resource interruption, 6711 MiB minimum
  available versus the 4772-MiB reserve, zero OOM kills and successful owned
  content/course cleanup. Zero of eight required A3 cases completed.

The short fresh-cache anonymous navigation control has no page errors/reloads;
later authenticated authoring still fails. Do not generalize that control into
a cache fix or attribute the issue to authentication, the SDK dynamic import,
protected-read 403s, the owned surface or a Next defect without correlation.
Retain those as separate hypotheses/findings. Required next oracle: a bounded
independent reproducer identifying the reload/render source, focused negatives
for the responsible approved owner change, and the unchanged eight-case A3
real-host/persona/runtime/layout/cleanup proof. Human approval and UX05-B/C
remain separate. No global auth, launcher, compiler or IDE edit is authorized.

### User-deferred global offline investigation

`CS-HOST-OFFLINE-PREFERENCES` remains **open**, with investigation explicitly
deferred to part 05 by the user on 2026-11-24 (CS-ADR-050). This replaces the
earlier instruction to wait for an immediate ownership decision; it does not
change the failed report. Independent core work in parts 03/04 may continue
with the named exception carried in its handoff, without a clean C3 claim.

Evidence: on 2026-11-24,
`host-authoring-AvKD2P/report.json` completes all eight authoring functional
cases but correctly exits 1 for three uncaught `TypeError: Failed to fetch`
observations in Next's `fetchServerAction` during the browser-offline control.
The owned save/retry retains and persists the authoring draft;
no compiler/academic call or cleanup failure is recorded. Do not call this a
passing C3 run, suppress browser errors or use timing to avoid a real failure.

Owner boundary: global web preference synchronization, outside coding/grading.
Source audit finds missing rejection handling in `ThemeSyncInitializer`,
`AccessibilitySyncInitializer` and `EditorPreferencesSyncInitializer`. Those
are candidate roots, not a proven one-to-one mapping of each anonymous stack;
an independent reproducer is required before a repair. The user chose to
postpone investigation, not authorize changes to these components; none was
modified. Triage at 5.0 must determine the exact rejected action/caller, compare
current upstream behavior, assign the responsible owner and record any later
repair approval. Keep separate controls for initial loading, connection loss,
restored connectivity and unmount; no swallowed failure or overwrite of
existing preferences is acceptable.

Required 5.3 closure oracle: actual offline save/retry and all eight required
C3 cases with zero uncaught browser errors, plus isolated unit/negative
regressions for every confirmed owner component changed. Diagnose the cause
before choosing a correction. Part 05 final acceptance must reconcile this
exception. Any newly demonstrated grading, privacy, authorization or worker
safety defect still blocks its affected core gate immediately; the deferral
cannot be generalized to those failures.

The same ignored `c3-current-dev.log` retains the dynamic-import warnings and
protected-read 403 responses above. Earlier ledgers already note upstream
dynamic-import warnings; this observation is not claimed as a new SDK
regression. Host publication correctness, warning-clean bundling, protected
read authorization and human UX acceptance remain distinct claims.

### Original evidence and constraints

- `EMC-GAP-003`: `runtime/graphics-gn3BMF` records the original 29-listener
  increase per cycle; `runtime/graphics-QKjfCF/report.json` records the remaining
  three after the authorized native cleanup. Counts after GC are
  18/21/24/27/30. Rendering, channels, worker release and RSS pass, but the
  listener oracle still fails with exit 1. Source diagnosis points to pinned
  `sdl3-runtime.mjs` registrations without removal handles. No global
  EventTarget/document monkey patch, unrelated-listener removal or manufactured
  artifact is permitted. CS-ADR-038 originally excluded recipe changes;
  CS-ADR-054 now permits the necessary generic correction through the canonical
  recipe/build/ABI process, never a manual generated-bundle edit.
  EMC02-C's unchanged replay, `runtime/graphics-gkGmUC/report.json`, again
  records 18/21/24/27/30 listeners and clean workers/correct output/input/pixels.
  It additionally fails the original RSS plateau: 3,725,979,648 bytes first,
  3,871,735,808 maximum. Memory root cause remains unverified. Source inspection
  confirms anonymous mouse handlers in the pinned glue and separately linked
  application's decoded SDL EM_ASM. Local emsdk/raw/staged sysroot is absent;
  do not patch retained bundles or declare the canonical repair complete.
- `CS-RUNTIME-UNRESOLVED-IMPORT`: retain the
  [original audit](../03-coding-surface/RUNTIME-RISK-VALIDATION-2026-11-22.md).
  The shared native composer catches an absent target, including expected
  zero, but that does not establish that an undefined import inside a present
  function fails. Test both and preserve legitimate imported functions.
- `CS-RUNTIME-GRAPHICS`: the local SDL port proves pixels, movement/input,
  desktop/mobile framing and bounded stop; its cleanup remains failed above.
  Do not infer support for raylib/Allegro or authoritative graphics grading.
- Repeated execution: `runtime/program-8GqP4D` stopped under resource pressure;
  `runtime/program-ljMk66/report.json` passes six cold controls.
  `runtime/workbench-90ZCGr/report.json` passes eight actual-package controls,
  including one executing-context replacement and five offline editor cycles.
  It explicitly records `compilerMemoryPlateau: false`. These are not five
  same-context compiler executions. Retain all reports and measure afresh.
  `runtime/exercise-check-sQbj1J` also stops under the OS headroom guard during
  I/O incorrect-solution preparation, after the function and I/O reference
  controls pass: 7537 MiB owned peak, 4574 MiB minimum available, 4772 MiB
  reserve, 816 MiB paging, no OOM. This is a resource refusal, not proof of a
  leak or a passing complete proof. With sufficient headroom, the unchanged
  complete rerun `runtime/exercise-check-6gYJ2l` passes: 6897 MiB owned peak,
  10429 MiB minimum available, no PSI/OOM and 83 MiB system paging. Do not
  reduce the reserve or infer a warmed compiler plateau from cold contexts.
  EMC02-C3 now provides the distinct native warmed proof at
  `tools/emception/packages/browser/test-results/lifecycle/browser-7OfsgC/report.json`:
  ten required observations, five full warm cycles on one worker, exact native
  results and no overlapping/orphan workers. Subsequent RSS samples stay below
  the 4892.375-MiB warmed baseline; page heap grows at most 183,288 bytes and
  listeners remain constant. Minimum available OS memory is 9835.12 MiB.
  Two earlier failed reports retain the harness's premature host baseline;
  read-only CDP identifies static automation/module observers, not an SDK leak.
  Independent zero-worker/zero-CDN setup controls and all 39 oracle negatives/
  positives pass without filtering listeners or changing thresholds. Preserve
  the separate C1 accumulation and unverified RSS cause. Details and unchanged
  consumer/native/backend regressions are in the shared ledger; no whole-IDE/
  product acceptance or broad memory-efficiency claim follows from this pass.
- Capability matrix: the new program port currently proves one C++/WASI source
  plus headers/assets; the test/official paths have separate scalar C/C++
  multi-source evidence. Do not silently drop other source units. Enumerate
  C interactive input and graphical presets rather than generalizing a pass.
- Program-start budget: `runtime/exercise-check-DA2oLK/report.json` records a
  correct I/O solution's first executed case and its second case timing out
  while the worker is still compiling WASM, before any `main()` entry event.
  The same five-second limit and exact verdicts were retained. The attempt
  reports zero memory PSI/OOM and no resource stop, so this observation is not
  classified as an OS termination or incorrect-answer/scanf failure. The
  owned cleanup-budget correction and public run-phase exit subscription have
  separate independent tests; neither makes the earlier start signal precise.
  The existing stage contract is not itself wrong: the consumer needs a more
  precise start acknowledgement. User explicitly approved CS-ADR-046; its
  optional SDK callback and owned consumer pass the independent contract/Node
  tests, including default behavior and actual constructor ordering. The
  real I/O reference passes in `runtime/exercise-check-sQbj1J`; after its
  resource refusal, the unchanged full proof passes in
  `runtime/exercise-check-6gYJ2l`. Neither the standalone
  `program-session.ts` nor the official-worker budget consumer was changed.
  Parts 03/04 must independently close those timing/parity gates before claiming
  complete execution/core grading. Preserve that obligation, not just the local
  fix, when reconciling this entry.
  Reproduce with the existing exercise-validation harness, both default
  families for acceptance; an I/O-only diagnostic report cannot close the gate.
- Strict lint: the [phase-extension rationale](../03-coding-surface/EMCEPTION-PHASE-EXTENSION-RATIONALE.md)
  and original ledger record six warnings in `createEmception.ts` and one in
  `core/test-d/index.test-d.ts`, reproduced against both HEAD and changed source.
  This is baseline debt, not a regression introduced by the phase extension.
  It remains a nonpassing strict gate until actually rechecked/corrected; a
  CS-ADR-054 now assigns the required generic cleanup to EMC02-D; it is not a
  retrospective waiver or a passing strict-lint result.
  The authorized CS-ADR-046 expansion now also touches `worker-entry.ts` and
  `tool-runner.ts`: exact unsuppressed HEAD/current comparison adds seven
  already-existing any/this-alias errors, while retaining those seven warnings.
  `program-start-sdk-lint-baseline.json` in the same evidence root records
  identical rule/message/severity lists and zero findings in the new tests.
  None is introduced or suppressed by the optional start signal; strict
  whole-file lint still fails and is not promoted by a zero-delta audit.

All `runtime/*` references above are relative to ignored
`apps/web/test-results/coding-surface-refoundation/`. Their limits and hashes
remain in the source ledger; this document does not rerun or promote them.

## Unavailable capabilities and optional proposals

| ID / state | Owner and accepted limitation | Required decision / subplan |
| --- | --- | --- |
| `EMC-GAP-001` / unavailable | coding and Emception owners; arrays/matrices/compound function transport are not supported; scalar-only initial scope was explicitly accepted (CS-ADR-015) | 5.1: implement only after scoped approval of public typed transport and browser/official parity; otherwise keep an explicit owner-reviewed follow-up; no string encoding workaround |
| `EMC-GAP-002` / unavailable | runtime owner; no configurable per-program RAM enforcement; user approved deferral (CS-ADR-029) | 5.1: preserve historical values and rejection of newly configured unsupported limits; any implementation needs actual runtime enforcement, not a Node/build/OS memory cap |
| `CS-INSTRUCTOR-OPTIONAL-CONTROLS` / proposal | coding UX owner; supplied versus required student code, file freedom and assistance controls need product specification | 5.0 decision and linked follow-up: reuse existing file policies; no new promise of snippets/AI/correctors or typed settings without contracts and enforcement |
| `CS-EMCEPTION-DUPLICATION-REVIEW` / review-required | coding and Emception owners; intentional composition copies are recorded in the duplication register | 5.3: review divergence and ownership; preserving duplication is valid; no automatic shared abstraction, source removal or IDE decomposition |

These entries are tracked here, not automatically included as implementation.
An explicit implement/defer/reject decision must name owner, user-visible scope
and acceptance/follow-up. A confirmed safety/correctness defect cannot be moved
into this table merely to release the phase. Additive languages remain part 06.

## Scoped corrections retained as regression obligations

These are not newly open bugs. Their earlier proof is scoped; final host,
official E2E, repeated-execution and human acceptance remain distinct.

| ID / state | Recorded correction | Regression owner / oracle |
| --- | --- | --- |
| `CS-RUNTIME-COMPILE-FAILURE` / regression-required | CS-ADR-034: explicit terminal phase and official missing-phase guard | 5.1; compile/link failures never pass empty-stdout/matching-exit assertions; legitimate empty and explicit nonzero-exit programs stay valid |
| `CS-RUNTIME-NATIVE-ENTRY` / regression-required | CS-ADR-034: initial editor file is not a mandatory location for main | 5.1; main in another allowed source works, duplicate/absent main fails linking, source order and bytes remain intact |
| `CS-RUNTIME-FUNCTION-ABI` / regression-required | CS-ADR-036: shared owned native C/C++ composition; scalar preview/final-worker parity passes | 5.1; ordinary function-only solutions need no transport boilerplate; helpers, four scalar types, wrong/missing/zero controls agree in preview and official execution |
| `CS-RUNTIME-FUNCTION-PREPARATION-BUDGET` / regression-required | CS-ADR-028/037: bounded preparation separate from student-run timeout and output | 5.1; cold valid compile/link, finite/infinite student program, run-start/missing-phase and aggregate byte/channel controls; no blanket timeout increase |
| `CS-RUNTIME-OUTPUT-CHANNELS` / regression-required | CS-ADR-038: canvas fd 1/2 routing and native cleanup of 26 listener registrations per cycle | 5.2; stdout/stderr stay separate, single-sink callers remain compatible, native stop runs once; residual EMC-GAP-003 stays open independently |
| `CS-RUNTIME-WORKBENCH-OWNERSHIP` / partial, C2 input/queue and C3 native lifetime qualified | CS-ADR-040/042/059/060/061: completed/error RPC releases its input, the IDE reuses one shared TTY queue, owned subscriptions/readers end on disposal and main-thread shell stops on EOF. C2's 67 focused/37 SDK/nine IDE observations remain hash-qualified; C3 adds 39 oracle/ten real native observations, one-worker warm cycles and bounded cancellation/replacement/unmount with complete regressions. Caller-owned APIs/terminals survive IDE cleanup | C1 graphics remains mandatory before resumption; C3 does not qualify its failed listener/RSS oracle. 5.3 retains one-owner/cross-scope cleanup, offline editor and broader actual UX regressions. Existing unwired IDE options and narrow mobile explorer/tab clipping remain documented, not certified UX. Do not repeat qualified C2/C3 or promote these bounded results to whole-workbench/A3 acceptance |

## Updating an entry

Before implementation, link the spec/ADR, exact file set and RED test.
Afterward record command, cases/counts/exits, commit and source/artifact identity,
original and corrected evidence, affected-consumer regressions and owner/human
review. CS-ADR-054 authorizes in-scope generic repairs; actual scope/API conflicts
or undeclared dependencies require a decision. A lack of
memory, artifact provenance or a required executable test is an open gate.
Only reviewed passing evidence may change `open` to `fixed`; optional deferral
retains `unavailable` and never becomes `pass` by document editing.
