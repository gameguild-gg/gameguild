# Editor loading and retained-source recovery

Date: 2026-12-09. Slice: 03-B, essential editor recovery after E2E-01.
Source: `04ff1ca999` plus the captured worktree. Decisions: CS-ADR-105 /
D-04-22. Isolated production-component recovery is locally qualified;
authenticated regression and final acceptance are recorded separately below.

## Observed mechanism

The original `CodingWorkbench` rendered `Editor ready` unconditionally, while
the installed Monaco component initialized asynchronously. Its loader logged
transport errors and left the loading view indefinitely. The workbench had no
corresponding failure state or retained-source presentation.
This is an independently observed presentation/recovery gap; it does not prove
the cause of `CS-HOST-INITIAL-SOLVING-READINESS`, whose failed source is retained.

## Contract, ownership and acceptance

- Renderer states are `loading`, `ready` and `unavailable`. Only Monaco's real
  `onMount` can report ready, after the declared loader resolves.
- Dynamically import the host's already installed `monaco-editor@0.57.0` and
  supply it through public `loader.config({ monaco })` before mounting. The
  React component retains its normal public initialization/mount lifecycle.
  This avoids the installed AMD loader's unhandled rejection on failed remote
  assets. Declare that existing library as a package peer; add no new library,
  private loader reset, global error filter or vendor patch.
- Failure shows a static actionable error and exact read-only retained source.
  Loading/failure never mutates files, publishes, starts a compiler, computes a
  grade or hides the existing result/feedback panels.
- The file controller remains independent from visual editor mounting and
  runtime boot. A late settled initialization from an unmounted context has
  no effect on the next context or shared loader. Dynamic imports cannot be
  canceled; their obsolete settlements must be ignored before configuration.
- Do not offer a fake same-page retry of a failed module. A fresh page can
  restore an owned learner draft normally; retain private/protected-file and
  actor/context boundaries. Hosts keep their existing worker configuration.

Allowed product files: coding-surface `types.ts`, `coding-workbench.tsx`, the
local `monaco-loading.ts` boundary, package peer metadata and component tests.
Browser proof belongs in the existing web scripts and
package testing fixture, using real installed Monaco assets and runtime ports.
Emception SDK/IDE, API, schema, authorization and academic policy are unchanged.

The observed fatal route assertion additionally permits a scoped script helper
and independent controls: an interceptor failure must reject its awaited action
and remove only its own handler, allowing the outer fixture/worker/stack finally
blocks to run. No global unhandled-rejection hook, altered payload or fabricated
successful observation is allowed. Preserve full-code and exact-wire comparison.

The unchanged interactive browser control additionally exposes a preexisting
input-discovery defect: `resultKind === 'program'` hides input configuration
until the first program has already started. The bounded repair also allows
`coding-surface.tsx` and its tests: Results must expose batch/interactive input
before any run whenever the existing capability permits program execution.
Selecting or editing input starts no runtime, test or academic action. Retain
the original interactive/cancel/context-switch assertions; use the current
Results navigation before configuring input, without a priming execution.

## Atomic sequence and gates

1. Validate the renderer state type and documented controller contract using
   the existing package strict typecheck before implementing behavior.
2. Independently demonstrate REDs for pre-mount readiness, delayed success,
   loader rejection, retained exact files/results, obsolete-settlement and context
   recovery. No bootstrap failure counts as behavioral RED.
3. Implement only this renderer boundary, then run the complete package suite,
   affected web tests/types, exact unsuppressed lint and the existing catalog/
   original source-oracle contracts.
4. Use real browser transport controls over production components for delayed/
   failed Monaco assets and unavailable public runtime manifest; retain real
   errors, source hashes, captures and cleanup. Distinguish isolated transport
   proof from actual authenticated result-reading/official grading acceptance.
5. Regress complete real official/practice hosts when feasible. Preserve every
   original assertion, budget and source identity. Record actual gates and any
   remaining authenticated failed-module/boot qualification in both live states.

No pass is inferred for C3, cold-start causality, basic gradebook, Quiz, human
acceptance or final CI. Canonical capability status remains human-controlled.

## Independent failures and minimum repairs

1. The renderer contract typechecks before behavior. Six new controls fail
   against the original: premature readiness, missing mount-state separation,
   rejection/source/result retention, file switching, obsolete initialization
   and StrictMode replay. The minimum implementation retains all six assertions.
2. Catching public `loader.init()` is insufficient. Real
   `runtime/workbench-iGVhkh/report.json` retains two uncaught `Event` rejections
   after both family recovery controls. Installed `@monaco-editor/loader@1.7.0`
   forks a `.then()` promise without a rejection observer in `makeCancelable`.
   Catching the returned initialization cannot handle that internal fork.
   The local ESM boundary avoids this AMD path through the public namespace
   configuration; no dependency patch, private API or global suppression.
3. Preserve the unsuccessful fixture worker URL build and `workbench-bDd8Co`:
   the installed Monaco 0.57 export resolves to `esm/vs/index.js`, not the old
   `editor.main.js` assumption. The proof now resolves that real entry and
   uniquely identifies its emitted chunk before injecting a fault. Fixture
   worker setup uses its declared local peer. Production host workers are intact.
4. `workbench-J7J5ST` retains the failed public-boot observer. The actual product
   safely reports `Coding runtime acquisition failed: runtime-unavailable.`,
   not a raw HTTP/manifest diagnostic. Require that exact established message
   and independently exactly one intercepted manifest HTTP 503; no runtime
   contract or deadline is relaxed. Monaco's internal alerts also require
   scoping the error assertion to the real preview-results region.
5. `workbench-mDOr7p` passes both loading rows, public-boot control and five
   editor cycles but cannot locate Interactive before a first run. An independent
   component RED reproduces the missing `Program stdin` after Results navigation.
   Remove only the `resultKind` visibility condition; capability checks remain.
   The original browser control now navigates Results before configuration,
   with no priming execution, discarded assertion or injected session result.
6. Keep the failed mixed-config ESLint invocation. Explicit root configuration
   for package sources and explicit web configuration for its drivers remove
   the parser's conflicting tsconfig-root discovery, without a config change.
   Lint then rejects one unused test parameter; remove it using an explicitly
   typed deferred rejection callback. Strict types additionally reject a
   Playwright-only `exact` option used in Testing Library's role query. Use
   its installed string-name API, whose match remains exact, without a cast.
7. Complete official `host-official-Uf4diq` / `candidate-hKfZWm` exits 1 at
   the first exact-source assertion, after normal API build (4m36.26s, zero
   warnings/errors) and successful four-locale course-navigation preflight.
   Its frozen screenshot still shows the selected starter; owned reset/stack
   cleanup has zero errors. The second oracle error is the expected rejection
   of an incomplete whole report, not another observed product failure.
   `runtime/input-diagnostic-xfqvM8/report.json` then compares the installed
   Monaco in both Playwright's default Chromium and Chrome: the driver's
   synthetic `ClipboardEvent` applies nothing, while keyboard insertion stores
   the exact replacement. Both expose EditContext and have zero browser errors.
   The first attempted repair reuses the existing keyboard helper. Preserve
   that attempt separately: the subsequent multiline contrast rejects it below.
   The complete rendered-code oracle, source text, 50 polls/100-ms interval and
   every academic assertion remain unchanged throughout.
8. `host-official-pNMK0A` exits 1 in the standard-io unavailable-worker
   interceptor: `The failed submit changed the visible work.` Its Node route
   assertion escapes the awaited action, so normal finally cleanup does not
   execute and the raw report remains incomplete (not passing). The separate
   post-crash conversion creates nonpassing `candidate-mF2tr5`; it is not a
   fresh execution or a rewrite of that raw source. Private log:
   `/tmp/coding-editor-official-GlGSqr/host.log`. API build is warning-clean in
   9.43s. A property-checked web reset of only this report's `basic-coding`
   course succeeds, then SIGTERM to its verified dev-fast owner drains API/web.
   No headless browser survives; the removed empty fault directory contains
   no installed asset. This manual recovery does not make the run's original
   cleanup pass.
9. `runtime/multiline-input-bwI4Qz/report.json` isolates exact text transfer.
   Keyboard insertion changes leading whitespace from `[0,0,2,2,2,2,0,0]` to
   `[0,0,2,4,6,8,8,8]`. The installed active accessible textbox is Monaco's
   `DIV.native-edit-context`, not the obsolete textarea. Pasting through that
   semantic textbox retains the exact intended SHA-256
   `176884291b7d1f069461d05e44766674648bbab103d4c2b345ea9a9e743746bb`.
   Change only the official paste target to `getByRole('textbox')`, preserving
   the fixture, full-code oracle, exact frozen wire bytes and existing budgets.
   Do not disable EditContext/autoindent, normalize the submitted payload or
   derive its expected bytes from the response under test.
10. Three independent route-guard REDs precede its implementation; strict
    JSDoc contracts typecheck before logic. The small owned helper races the
    awaited action with handler failure and unregisters only its own handler.
    The existing worker/fixture/stack finally blocks can therefore run. Four
    final controls pass, including an actual Chromium intercept whose error
    is returned exactly, not emitted as an uncaught rejection; browser cleanup
    completes. The focused exact-render/core/candidate regression passes 66
    controls, zero skips. No global process error handler or relaxed oracle.

## Isolated browser qualification

`apps/web/test-results/coding-surface-refoundation/runtime/workbench-oclKw2/report.json`
passes, SHA-256
`3295bec453d14c4c4bef504b9a8d1e9aa45d734d933427add1b1ed4d6d2767f8`.
All 18 package source hashes match the final product; the report also records
the exact helper, harness, local Monaco chunk, SDK and manifest identities.

- Two family rows hold the actual module request before mount, prove loading,
  then edit/save normally. A fresh request returns HTTP 503 exactly once;
  read-only source, permissions and submission bytes remain exact. Reload
  after removing that fault restores the same owned draft and real editor.
- The function control fails the actual public manifest request once, shows
  the exact unavailable error, retains source and produces no test/grade panel.
  No compiler worker is created on either editor failure or this failed boot.
- All five original editor lifecycle controls and eight original compiler/
  interactive/cancel/context-switch/correct/wrong/compile-error controls pass.
  Every compiler control starts exactly one runtime worker and drains it.
  The original heap/DOM plateau assertions and budgets remain unchanged.
- Zero uncaught browser errors. Owned storage, contexts, browser and ephemeral
  server are cleaned. Inspected 1440x960 and 390x844 failure captures retain
  readable selectable source, bounded layout and reachable Code navigation.
  Horizontal source scrolling is legitimate; it is not a cropped code value.

Command, exit 0:

```bash
RAYON_NUM_THREADS=4 GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL=chrome node apps/web/scripts/coding-surface-workbench-e2e.mjs
```

The Vite-only fixture retains its existing `use client` bundling notices.
It is a client library proof, not a replacement Next deployment/build or API
proof. No editor or runtime failure is silently converted into academic zero.

## Local regression gates

Passed: complete package suite, 472 tests / 34 files; strict package and full
web types; strict learner-driver types; 113 original authoring/learner/official/
navigation/fault-control/catalog/report/legacy checks, zero skips. Package lint
uses nine explicit paths and web lint its two drivers plus the route helper/
test, `--no-inline-config`,
`--max-warnings 0` and the independently empty suppression file. No repo lint
config/baseline, compiler/SDK/IDE, API/schema or canonical status is changed.

The final focused package recheck passes all 33 workbench/surface tests. A
read-only audit verifies 25 package/SDK/harness/composer/manifest/chunk hashes,
nine capture files and byte-identical original eight-control definitions.
The first audit needs local subprocess permission for `git show`; rerunning
the same check with it passes. A later lint invocation from the wrong working
directory correctly fails on ignored outside-base paths; the explicit root
invocation actually lints all nine files and passes, rather than suppressing
that warning.

## Complete actual-host regression

Official `host-official-4OZVxG` / `candidate-5UAmPx` passes all 21 cases:
four original correct/incorrect flows plus four technical flows, eight in
total. It retains eight local reviewer observations, four competing/four stale
reviews, both Review-only staff review/release/revocation rows, all previous
API/UI/tenant negatives, private withholding and fresh learner results.
There are zero browser errors, cleanup errors or remaining runtime workers.
The normal API-project build passes in 8.31s with zero warnings/errors.
Private log: `/tmp/coding-editor-official-WmjIQ4/host.log`, driver `3744864`.
The owned scenario is reset and API/web listeners are released.

Raw report:
`apps/web/test-results/coding-surface-refoundation/host-official-4OZVxG/report.json`.
SHA-256: `7f204057a9f43d8f89a0e35af9278ee2814a01507d165c072a057bbc5f5bff7d`.
A read-only audit invokes the unchanged full oracle, checks all 99 current
source/built/manifest hashes and 210 capture files, and compares the persisted
candidate exactly with the current converter. Inspected wide local-review and
narrow frozen-source captures retain real Monaco, exact source and reachable
grading controls. Legitimate horizontal code scrolling and the already recorded
phase-06 duration-precision issue are not hidden or reclassified as blockers.

Independent practice `host-solving-wK9mpV` / `candidate-MahAxd` passes all eight
original cases, 38 matching hashes and 40 captures. Both families retain actual
owner-200/learner-403 protected reads, theme/navigation/keyboard observations,
scratch/context isolation and zero academic/authoring mutations. Browser errors,
cleanup errors and remaining compiler workers are zero. Normal API build:
8.80s, zero warnings/errors. Private log:
`/tmp/coding-editor-practice-H2FCkW/host.log`, driver `3790221`.

Raw report:
`apps/web/test-results/coding-surface-refoundation/host-solving-wK9mpV/report.json`.
SHA-256: `bd6dc8e628ff19c2a6222c2d8abd14572797424a97da86825749f55743325fa9`.
Final paired audit compares all 137 current source/artifact entries and 250
capture files, both exact candidates, absent owned manifest/operation lock and
idle API/web ports. Each report retains `04ff1ca9993847112c809572b93a02f97f5946a4`
and its captured worktree; later commits must not relabel it.

## Final gates and handoff

- Complete package: 472 tests / 34 files; final affected recheck: 33 tests.
- G-WEB consumers: 440 tests / 26 files, including shared grading viewers and
  retained-result/error paths. No required skips.
- Final native/catalog/source-oracle/actual-route selection: 125 tests, zero
  skips. This includes the four guard and eight exact-render controls rather
  than adding overlapping focused runs to the total.
- Strict package, complete web, learner-driver and catalog proof types pass.
  Exact unsuppressed lint covers nine package paths and four web script/test
  paths. The independently empty suppression file is used; no config is relaxed.
- AGENTS security selections compile with `--no-restore -m:1 -nr:false
  -warnaserror`, four logical .NET processors and
  `RunConfiguration.MaxCpuCount=1`. Logs are mode 0600 under
  `/tmp/coding-editor-security-YwK1wb/`. All exits are 0, without warnings or
  skipped tests: Authorization 587 (`Security|Tenant|AdminSystemPermissionsTests|
  GuestAccessAuthorizationTests` fully-qualified-name filters), Authentication
  833 (`Security|Tenant|Mfa`) and API 8 (`ModuleDependencyDirectionTests|
  ControllerAuthorizationArchitectureTests`). Each alternative is a separate
  `FullyQualifiedName~...` VSTest condition. No managed source changes.
- G-DOC verifies current local links, exact original workbench control
  definitions, protected-source/canonical-status boundaries and clean whitespace.

This closes the bounded isolated loading/recovery repair and its complete
healthy-host regressions, not all of 03-B or 03/04. Next: actual authenticated
frozen/released-result reading with failed editor/public runtime, retained
initial-startup/C3 owner obligations, then bounded gradebook, G-QUIZ-CORE and
human/build/CI acceptance. The broader Code + Quiz matrix stays with its joint
owner. No human or canonical capability promotion is inferred.
