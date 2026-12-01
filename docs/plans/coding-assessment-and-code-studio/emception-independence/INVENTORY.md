# Independence extraction inventory

Captured: 2026-11-30. Implementation baseline: `131d6d1462`; clean worktree
after committing the checkpoint plans. The local `origin/develop` reference
is eight commits ahead and 63 behind this branch; no fetch or merge was made.
This inventory describes inspected source, not new runtime acceptance.

## Current cutover note

The captured paths below are historical source inventory, not commands to run
after EMC01-C. The current executable owner is
`packages/features/grading-executor-code`; B qualifies its actual C# backend
invocation, and C retires the inventoried old sources after independent RED.
The two archived lock copies keep their captured hashes in the package.
Historical `artifacts/grading/runtime` bytes stay in place but are not a live
fallback. Current qualification, native reruns and remaining SDK obligations
are recorded in the shared implementation state.

## Ownership and dependency cut

`tools/emception/grading/browser.ts` imports UI-internal plan/preset/types and
two coding source files. The product worker is outside the SDK's published
packages, but its location/build and imports violate the intended ownership.
The public core/browser/IDE packages have no GameGuild feature/app dependency.
Their generic `emception/testing` engine remains upstream.

Target contracts:

- `coding/assessment-wire`: the existing pure PascalCase technical DTOs,
  extracted from UI without changing their public field types. They describe
  the existing wire format; they do not replace the canonical authoring model.
- `grading-executor-code/contracts`: existing schema-1 worker request,
  receipt, exact toolchain identity and sanitized failure protocol. It imports
  only the public pure coding types; no UI/host import is permitted.
- The package's later Node worker and private browser bundle own execution
  integration. The pure `grading-adapter-code` still owns academic translation.
- UI re-exports its existing public types from the pure owner. UI execution
  mapping remains a presentation integration, not the official worker's source.

No wire/adapter version, database schema or authentication change is needed
for this ownership move. Preserve optional fields and omitted/null semantics
of actual frozen payloads; validate technical requests in their real owner.

## Executable consumers to migrate in EMC01

| Consumer | Current dependency | Required cutover / oracle |
| --- | --- | --- |
| `tools/emception/grading/build.mjs` | source aliases, SDK manifest generator and output `artifacts/grading/runtime` | package-owned build from public built SDK exports; type/unit/bundle tests |
| `grading/browser.ts` | UI internals and coding `src` imports | package-owned mapping and public coding exports; unchanged current execution controls |
| `grading/worker.mjs` | local browser launch/bindings/diagnostics; absolute runtime/CDN arguments | package Node entry; bounded input, private network, sandbox and receipt/hash invariants |
| `grading/*.test.mjs`, `execution-budget.ts`, `frozen-toolchains/` | relative source/lock/backend paths | move tests/support/locks with the package; preserve independent assertions |
| `apps/api/.../CodeAdapter/CodeGradingWorker.cs` | deployment-configured script/runtime/CDN; current identity only | configured new package paths; existing launch/receipt/access tests, no feature in platform modules |
| `apps/web/scripts/coding-cycle-browser-e2e.mjs` | grading build cwd/relative command plus script/runtime paths in child configuration | package build and output paths; preflight before data creation and official browser proof |
| `coding-cycle-toolchain-support.mjs` and its test | old toolchain bindings | public package subpath; mismatch/receipt/manifest negatives |
| `coding-learner-browser-proof.mts` | old current identity module | public package technical binding import in harness only |
| `coding-surface-{authoring,program,workbench,exercise-validation,graphics}-e2e.mjs` | old browser launch helper | public Node helper; same Chrome/bundled sandbox policy |
| `.github/workflows/pr-verify.yml` | old worker build command | package build/types/tests; no exemption from real SDK provenance |
| `.github/workflows/emception.yml` | existing integrated coding-cycle consumer proof | preserve that proof, while package build is resolved through migrated harness |
| `tools/emception/scripts/tests/ci-release-policy.test.mjs` | repository CI assertions include the product coding-cycle diagnostic paths | keep repository integration coverage; review ownership in EMC01 so independent SDK tests need no app runtime/configuration |
| `scripts/ci/classify-release-changes.mjs` and tests | existing coding paths, no executor package prefix | worker changes select coding; SDK/recipe changes retain producer classification |
| `ui-emception/src/assessment/{types,plan,presets}.ts` | UI owns pure DTOs and presentation mapping | public pure type import/re-export; preserve UI exports, presets, terminal/canvas and unrelated consumers |
| shared state/gates/rationales and deployment documentation | old executable path examples | current commands use new paths; label retained historical links explicitly |

No checked deployment default names a worker path: the backend requires
deployment-owned absolute settings. `.env` secrets were not read. Existing
launch-option and browser-channel settings remain supported.

## Frozen assets: actual scope

Current SDK/toolchain packages identify `4.5.2`, ABI `emception-browser-v1`,
lock `405e9f1fdd936ba31e11247fa1f901eaee24c4fcf641e343505df75c3d539b37`.
Both local CDN manifests are identical schema 2, with SHA-256
`f4b9f7944f4def6678cafa7895bb0f766255683e60b0abcd306196a01a581dd8`.
Receipt: `46dcafe28bfdd1f361067f539cf566387a3fca46801cb088f3fa7fd1fb573a66`.
Build fingerprint: `7b4c0339da1f21ed82fe7c3c31e696463b19adc6dea533c6a89c9e9c4fbfd145`.

| Existing file | SHA-256 at entry |
| --- | --- |
| `tools/emception/grading/browser.ts` | `98df2a51e0d0a0ec69d86d146e0e9f90d90096f47bd2bd214dbc5ac339a33dfd` |
| `tools/emception/grading/worker.mjs` | `ebc57e91e29590c866e812ae7718a4841f1a2fe82e202d311c5187a77d533b9a` |
| `tools/emception/grading/build.mjs` | `a09bc912b7ae08b8d82eab22d8431bfd8ec6d12f5784ca94cfcc2f6437c935f8` |
| retained v1 lock | `eb7e07aacb067ae32910fbebcb3762902da756b1a7ce64746f14f77a25057720` |
| retained v2 lock | `405e9f1fdd936ba31e11247fa1f901eaee24c4fcf641e343505df75c3d539b37` |
| built browser `dist/index.js` | `4964839f4585714f093d8aa41a994a3ca4c7fae0bd620505d8028cf618ff57bf` |
| existing grading bundle `grading.js` | `82c863ef812bf933d0b13aa7c8b5aa48556ed1b5c0949d1c71d1ae5e907c93d9` |

Historical bindings/lock files retain v1/4.4.0 and v2/4.4.1, 4.5.0, 4.5.1,
4.5.2 in the JavaScript helper. However, commit `43144e23ec` canonicalized the
backend: `CodeToolchainIdentity.Current`, adapter version 1 and the worker
configuration accept only the current identity. The older worker README's
Version1/Version2/HistoricalToolchains settings no longer exist in that API.
Do not fabricate historical backend support or reintroduce discarded aliases.
Preserve actual historical files/bundles and rejection behavior; new package
contracts distinguish current official input from retained binding metadata.
No archived historical deployment is certified by files or unit tests alone.

## Earlier phase reconciliation

Use the single [findings register](../emception-independence/FINDINGS.md)
for mutable status. Its 26 IDs map to checkpoint rows or explicit deferrals.
This table records the inspected design decisions rather than a second backlog.

| Source phase / ADRs | Constrained work / decision | Current disposition and required proof |
| --- | --- | --- |
| parts 01/02, ADR-031/032 | UI DTO ownership, private imports and artifact closure; backend canonicalization | extract pure wire types and worker; no SDK-to-product import; preserve current protocol and archived assets |
| ADR-028/029/030 | time/output and file limits; RAM explicitly deferred | keep frozen time/output/file enforcement; RAM remains unavailable, not a field without enforcement |
| ADR-033/034/035 | lazy acquisition, explicit phases, initial source versus `main`, capability eligibility | keep generic contracts and independent compile/link/run negatives; eligibility alone is not runtime proof |
| ADR-036 | C/C++ scalar support templates, weak startup/target, owned native ABI composition | retain valid owned source composition; review generic upstream need in EMC02-D with actual parity controls before replacement |
| ADR-037/046 | preparation/run stage separation and precise actual-program acknowledgement | EMC02-B closes standalone/official parity; keep 120-second bounded preparation, existing 30-second/output caps and unchanged timing oracles |
| ADR-038/039/040 | canvas channels/cleanup, remaining SDL listeners, deferred repeated runs and shell input residue | EMC02-C repairs generic lifecycle through canonical source/recipe; original five-cycle listener oracle and native repeated-run/cancel checks |
| ADR-041/042/043/062 | basic official core priority and lazy workbench; former polishing schedule withdrawn | SDK/internal repairs and regressions belong to this checkpoint and affected consumer gates; official submission/review/release stay mandatory |
| ADR-044/045 | offline author tasks, reference/incorrect candidates, redacted preview | preserve owned composition/private boundaries; no runtime boot from forms; same real-host controls |
| ADR-047/048/049 | current-contract document preparation, host cutover and authoritative publication version | preserve concurrency/private-data/acknowledgement contracts; migration has no authorization/schema shortcut |
| ADR-050/062 | global offline preferences exception; obsolete phase assignment removed | retain nonpassing authoring C3 and separate owner-scoped follow-up; no speculative global fix |
| ADR-051/052 | personal cases without an invented oracle; framed scalar return after WASI `path_open` failure | retain valid public-channel observation for now; generic filesystem/transport evaluation is EMC02-D, no automatic scope extension |
| ADR-053 / actual A3 | stdin silently becomes EOF without SAB; historical Suspense reload unresolved | EMC02-A fixes generic input semantics/host requirements; route isolation remains unselected; rerun original eight A3 cases after checkpoint |
| public import/lint audit | touched strict-lint debt, dynamic imports, IDE barrel size | EMC02-D proves actual effect, repairs owned source/exports and runs strict checks; no webpack downgrade or suppression |
| accepted optional product scope | scalar-only signatures, RAM, instructor assistance; future languages/Code Studio | keep explicit limitations; new product capabilities require their own specification and phases |

## Frozen extraction versus repair controls

G-EMC-BASELINE and the existing worker tests pass on this source: 162 tests,
zero failures, skips or todos. This includes toolchain mismatches, no-shell
launch/sandbox options, bounded output/deadline/phase controls, transient C/C++
support, receipt shape and safe worker diagnostics. The first sandboxed runs
could not capture child-process pipes (`EPERM`); the unchanged tests pass with
authorized local subprocess access. That environment failure was not patched.

EMC01 extraction controls retain all those assertions. The contract/mapper
tests may change import ownership but cannot weaken values or outcomes.
Native extraction controls use these frozen IDs/outcomes. They are EMC01 test
deliverables, not executed evidence in EMC00. Standard I/O uses C++ and two
groups: input `4` expects `8\n`; input `-3` expects `-6\n`, both exit 0.
Function controls use one scalar `twice(int)` call per group: public input 4
expects 8; private input 0 expects 0. Use the current explicit WASI configuration,
public `main.cpp` or `main.c`, matching initial file/toolchain, 5-second student
limit, 120-second preparation guard, 2,000,000-byte output and five-file maximum.

| Frozen case ID | Source / negative | Expected technical receipt |
| --- | --- | --- |
| `EMC-EX-STDIO-CORRECT` | read integer, emit twice its value and newline | `[true, true]` |
| `EMC-EX-STDIO-WRONG` | read integer, emit zero and newline | `[false, false]` |
| `EMC-EX-COMPILE-FAILURE` | invalid C++ syntax; same nonempty output expectations | `[false, false]`, no false approval |
| `EMC-EX-LINK-FAILURE` | two allowed source files define `main`, same expectations | `[false, false]`, no false approval |
| `EMC-EX-EMPTY-OUTPUT` | `int main(){return 0;}`, one group expecting empty stdout and exit 0 | `[true]` |
| `EMC-EX-NONZERO-EXIT` | `int main(){return 7;}`, one group expecting empty stdout and exit 7 | `[true]` |
| `EMC-EX-FUNCTION-C-CORRECT` | ordinary C `int twice(int x){return x*2;}` without main | `[true, true]` |
| `EMC-EX-FUNCTION-CPP-CORRECT` | ordinary C++ `int twice(int x){return x*2;}` without main | `[true, true]` |
| `EMC-EX-FUNCTION-C-WRONG` | C target always returns zero | `[false, true]` |
| `EMC-EX-FUNCTION-CPP-WRONG` | C++ target always returns zero | `[false, true]` |
| `EMC-EX-FUNCTION-C-MISSING` | only `int other(){return 0;}`; target `twice` absent | `[false, false]`, including zero expectation |
| `EMC-EX-FUNCTION-CPP-MISSING` | same absent target in C++ | `[false, false]`, including zero expectation |

Keep exact receipt schema/request/manifest hashes and child/browser cleanup
assertions for every case. Mocked engine tests do not substitute for executing
the packaged worker. A new failure remains failed and blocks its extraction
gate until diagnosed; adding this list does not certify existing runtime bytes.

Known repair controls remain failing/unproved separately: exact program-start
budget parity, undefined-import false success, supplied stdin without isolation,
SDL residual listeners, repeated native-run plateau, shell-to-program input,
strict SDK lint and the original A3 host cases. EMC01 must not mark these
passed through extraction. EMC02/03 must close the selected controls before
resuming UX05; CS-ADR-050 remains the named C3 exception.
