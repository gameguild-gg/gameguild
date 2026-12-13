# Worker snapshot installation lifetime

Date: 2026-12-12. Scope: 03-C1 / E2E-06, CS-ADR-123 / D-04-40.
Status: minimal repair, independent controls and fresh whole-source smoke
locally qualified at `54300ae566`; older failed reports remain failed.

## Facts and owner

Actual root smoke at `0a5cfd8deb` fails in `host-official-gLX2vq` after
three academic flows. The allowlisted diagnostic identifies only
`worker-snapshot-install`; cleanup records unfinished privacy inspection.
Practice passes eight cases. The official source and its candidate remain
failed, with zero verified official cases. Owned workers reach zero, the
scenario is removed and ports are free; that does not certify inspection.

The isolated public-Playwright probe in
`/tmp/coding-worker-setup-probe-SkO9AS/report.json` reproduces the same failure
without the application, SDK, compiler or scenario. Hold a module dependency,
observe the real worker, terminate it before initialization completes, observe
its close event, then call the original collector. Installation stays pending
and the unchanged 30-second drain rejects. No console read or private leak is
reported. The owner is the browser test observer's setup lifetime, not Emception
or an academic execution limit. This does not prove every historical finish
failure has the same cause.

## Contract and permitted change

- Only console-snapshot **installation/restoration writes** are bounded by
  their own worker's close event. Detach only the helper's own close listener.
- A closed worker cannot complete installation; count that as the existing
  snapshot-install miss. Strict console event inspection remains active and
  every actual log/body read still must finish and be readable.
- A live worker's unfinished installation/restoration remains a failure under
  the original 30-second budget. Closing another worker cannot waive that
  operation or an independent read. No blanket error filter or deadline increase.
- Preserve the original HTTP observer/five tests, every source oracle and
  canonical status. No SDK, Playwright, IDE, application, authorization, schema,
  runtime, data or development-command changes.

Dependency direction stays collector -> installed public Playwright APIs and
the existing console/HTTP observation contracts. Allowed behavior/test edits:
`coding-private-browser-observation.mts` and `coding-private-cleanup.test.mjs`.
Documentation records facts; no new package or lifecycle is introduced.

## Atomic gate

Validate the existing strict observer contract, add a real held-module/closed-
worker counterexample and live-worker/unreadable-read controls, reproduce the
intended RED, then implement only the worker-write lifetime. Require all old
and new observer/cleanup tests, strict validation/learner types, exact
unsuppressed lint and relevant Coding/Quiz/security gates. Freeze and execute
the complete actual smoke again; old failed sources are never relabeled.
Human, original C3 failure, final web/CI and whole-plan acceptance stay separate.

## Independent execution

The existing strict learner contract passes before behavior changes. Preserve
the first control run: its intended closed-module failure reproduces, but a
new auxiliary raw-log control waits because it accidentally emits through the
installed synchronous wrapper. The owned runner is stopped; its browser and
process cleanup are verified. Correct only that control to retain a real
pre-install console handle, so the deliberately held argument read actually
occurs. No production read or assertion is disabled.

`/tmp/coding-worker-lifetime-red-final-20261212.tap` completes seven tests:
six pass and the real closed-module case fails on `worker-snapshot-install`.
The live held installation, both live held restorations, original held read,
held read after another worker closes and context-finally cleanup remain
required. A separate restoration control then fails against the original
restoration path in `/tmp/coding-worker-restore-lifetime-red-20261212.tap`.
It also requires an unrelated real close listener to survive observer cleanup.

The minimal helper races only a snapshot write with its own worker's close
event, removes only its own listener in `finally`, and records missed setup.
Actual reads retain their independent pending promises and unchanged deadline.
The initial all-observer run passes 35 tests. The final restoration control is
included in all 125 adjacent controls in
`/tmp/coding-access-gates-Foke77/report.json`: all ten gates pass with 403
unchanged identities, strict validation/learner types, exact 32-path
unsuppressed lint, 738 Coding/66 lab/171 Quiz and AGENTS 587/833/8. No required
test is skipped. Fresh complete application sources must still qualify the
repair. No old failure or canonical outcome is promoted.

## Fresh whole-source qualification

At clean source `54300ae566`, all ten frozen gates pass again with 403 stable
identities in `/tmp/coding-access-gates-rh5r3y/report.json`. The complete 36
HTTP/privacy/cleanup controls also pass under Node 22.21.1 in
`/tmp/coding-worker-lifetime-node22-20261212.tap`; no selected skip or deadline
increase. This includes closed-module installation/restoration, retained
unrelated listeners, live held writes and unfinished real read negatives.

Actual `pnpm coding:validation:smoke` now exits 0: eight complete practice
cases and 28 complete official cases, eight academic flows, twenty gradebook
and ten privacy stages, twelve authoring contexts/36 denials. Both original
source oracles report zero errors, cleanup errors, private leaks, surviving
workers and snapshot-install fallbacks. No closed-worker fallback certifies
this actual run. Owned fixture/port cleanup and exact candidates/captures/
source identities pass read-only self-audit. See the
[profile ledger](./profile-entry-evidence.md) for receipts and hashes.

This qualifies the reproduced observer setup-lifetime defect and the affected
complete source at its exact revision. It is not proof that every earlier
unclassified finish failure shares that cause, or that the host has no server
diagnostics. The current full profile still fails authoring/C3; human and
official CI remain separate. No SDK/IDE/product/auth/schema or canonical change.
