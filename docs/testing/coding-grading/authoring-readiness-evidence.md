# Authoring readiness and offline action attribution

Date: 2026-12-16. Source: `f876932a8c` plus the captured readiness/provenance
worktree. Decisions: CS-ADR-125 / D-04-42. Issue:
[#1571](https://github.com/gameguild-gg/gameguild/issues/1571).
Status: reproduced coding hydration defect repaired; complete C3 still fails.

Implementation commits: `fb9e926138` (surface and regression tests) and
`ced1b4fa92` (required owner provenance). Runtime receipts retain the original
`f876932a8c` plus captured worktree identity; committing does not constitute a
new execution or change any failed result below.

## Specification and boundary

An SSR authoring form cannot accept edits before its handlers are ready.
After hydration, the first replacement must be exact and the host's disabled
state must still win. Both exercise families retain their current draft,
publication, conflict, offline retry and layout assertions. No compiler or
academic command is permitted during this proof.

Only the owned authoring surface, its props documentation and tests change
product behavior. Existing evidence readers/proof capture gain three mandatory
owner hashes; four existing profile fixtures gain the same paths. No SDK/IDE,
React dependency, global preference component, persistence, schema/migration,
development command, canonical catalog or capability status changes.

## Retained reproduction

All invocations use the existing owned host controller, real non-admin Member
and original complete authoring proof. Temporary diagnostic adapters are not
a supported human lifecycle CLI. Humans still use the protected web lab.

| Controller report | Original source | Observed result |
| --- | --- | --- |
| `closure-authoring-ndRR3y` | `host-authoring-vgZZvO` | four rows, statement concatenation, exit 1 |
| `closure-authoring-J71cVH` | `host-authoring-MpU1zW` | same failure with input/selection measurements, exit 1 |
| `closure-authoring-ginIht` | `host-authoring-9o5snH` | same failure with native-setter forwarding stack, exit 1 |
| `closure-authoring-V8X5W0` | `host-authoring-x6NIY6` | eight functional rows; four uncaught offline errors; exit 1 |

Controller reports are under `apps/web/test-results/coding-grading-validation/`;
original reports/captures under `apps/web/test-results/coding-surface-refoundation/`.
All four retain zero compiler/academic requests, successful owned cleanup and
zero verified candidate cases. The first three stop before offline; they do
not attribute any global fetch error.

The third run identifies the exact input sequence: selection 0..25 before
`beforeinput`; React `initTextarea` / `prepareToHydrateHostInstance` assigns
`defaultValue` during hydration and collapses it to 0..0; insertion then yields
49 characters instead of the intended 24. This is initial form readiness, not
API concatenation. Two earlier runs reproduce it without setter instrumentation.
The last run uses no DOM/setter instrumentation and no changed action timing.

Three isolated Chrome controls prove that diagnostic observation preserves
caught/uncaught failures and exact input replacement without recording field
values, request bodies, cookies or authorization. Preserve the control fixture's
initial missing-HTML-Content-Type failure separately; correcting that synthetic
response is not a product repair. Diagnostics never filter source errors.

## Contract, RED and minimal repair

Strict contract types pass before implementation. Both independent SSR tests
then fail on the enabled statement textarea, while the original 22 focused
tests pass. The new tests require server controls disabled, matching hydration
without recoverable errors, exact first controlled edit, host lock/unlock and
no runtime boot. Tests use typed native DOM properties, not compiler/lint
relaxation or a global matcher-type workaround.

The surface now uses React's existing `useSyncExternalStore` hydration pattern,
already used in the Learning host. No timer, request wait or retry is introduced.
Host-disabled inputs stay disabled afterward; task/check controls become
interactive only after hydration. All 24 focused and 474 complete package
tests pass. The reader's missing-owner-hash RED precedes requiring the actual
surface, native-field and props sources. The old incomplete profile fixtures
fail closed until their three provenance paths are reconciled; expectations
and the eight-row source oracle are unchanged.

## Actual remaining offline owner

The final source completes conflict recovery, retained offline edits, actual
retry persistence, lesson switching and all eight layout captures. It still
correctly fails the whole oracle: four `pageerror` observations, zero verified
cases, candidate `candidate-EVPZZf`, successful cleanup and free 3000/8080 ports.

CDP failures are matched by exact request/action ID to the generated server
reference manifest, not inferred from a generic stack. Sequential dispatch can
retain another action's initiator frames. Current observations are:

| Actual action | Failed requests | Owning client |
| --- | --- | --- |
| `getAccessibilityPreferenceAction` | 2 | `apps/web/src/components/settings/accessibility-sync-initializer.tsx` |
| `getEditorGlobalPreferencesAction` | 2 | `apps/web/src/components/settings/editor-preferences-sync-initializer.tsx` |
| `saveAuthoringDraft` | 1 | owned Learning save handler; caught, Offline/Retry/persistence complete |

Both global initializers start promise chains without rejection handling. They
remain **unchanged and user-deferred** under CS-ADR-050/062. This bounded
read-only attribution is not permission to repair them. It does not assign
every older generic fetch error to these requests or establish theme robustness.
Do not repeat full behind this known blocker, suppress errors, wait out global
requests or narrow the browser-offline fault to obtain a pass.

## Terminal and audit evidence

Passing commands, all selected tests nonempty and without skips:

```bash
pnpm --filter @game-guild/coding-surface typecheck
pnpm --filter @game-guild/coding-surface test --maxWorkers=1
pnpm --filter @game-guild/web test:coding:validation:catalog
node --test --test-concurrency=1 apps/web/scripts/coding-authoring-browser-contracts.test.mjs
pnpm --filter @game-guild/web typecheck:coding:validation
pnpm --filter @game-guild/web exec vitest run src/components/learning/authoring/lesson-authoring-workspace.test.tsx src/lib/coding-assignment --maxWorkers=1
```

Counts: 474 surface, 188 catalog/controller, four original C3 and 309 host/bridge
tests. The focused 24 overlap the 474. Full web strict types pass with 8 GB heap
after the installed Next `typegen`; exact ten-file root-config ESLint passes
with an empty suppressions file. API project build passes with zero warnings/
errors through the supervisor. No whole-solution, production Web, browser Quiz,
new full profile, official CI or human acceptance is claimed by this slice.

Retain the sandbox pnpm database/subprocess failures, first test-matcher type
failures and wrong-working-directory `typegen` invocation as acquisition/setup
failures, not useful behavioral REDs. They were corrected without changing
pnpm, TypeScript, linter or application behavior.

Self-audit `/tmp/coding-c3-readiness-audit-20261216.mjs` exits 0 and preserves
its source and `attribution.json` in `closure-authoring-V8X5W0/diagnostics/`.
It verifies ten current source/built hashes, eight PNG hashes, the exact failed
candidate, action mappings, all four failed reports and unchanged canonical
files. It also proves the browser proof diff adds only three provenance paths.
The audit's zero exit verifies truthful evidence, **not** a passing C3 oracle.
All eight light-theme desktop/mobile captures were inspected; this is not
broader UI/UX, dark-theme or human academic approval.

G-DOC `/tmp/coding-readiness-doc-audit-20261216.mjs` exits 0: nine changed/new
documents, 364 valid local links, unique paired decisions and unchanged
protected/canonical owners. Its receipt is the adjacent `.json`; documentation
validation cannot turn the failed application oracle into a pass.

The issue uses native `Bug`, existing labels and the authenticated user's own
assignee. Project #6 membership/fields cannot be verified with the current token
(`read:project` absent); no board transition or native Development link is
claimed. The issue body references PR #1492; no PR description was overwritten.

Next: separately owned global rejection handling under an explicitly scoped
follow-up, then unchanged complete C3, final automatic/build/Quiz gates,
human walkthrough and official CI. The independent current dependency-audit
blocker remains in the [CI ledger](./ci-closure-evidence.md#published-head-dependency-blocker).
