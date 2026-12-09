# Shared grading validation state

Updated: 2026-12-09. Plan: [README.md](./README.md).
Decisions: CS-ADR-103 / D-04-20. Status: planned, not executed.

## Current checkpoint

The user approved separating coding-core completion from the broad shared
grading matrix. Ownership is recorded in the
[scope table](../coding-assessment-and-code-studio/GRADING-VALIDATION-SCOPE.md).
No runtime, canonical status or existing test oracle was changed. Code's
preparatory E2E-01 [delivery contract](../../testing/coding-grading/delivery-scope-evidence.md)
now identifies the six transferred cases and reports them pending. That local
catalog/selection qualification is not a GV-01 run or a new runtime result.

The latest retained Code evidence has 21 official cases/eight flows and eight
practice cases, including distinct staff review and revoke/restore. See the
[source ledger](../../testing/coding-grading/staff-review-revocation-evidence.md).
Those observations are reusable only for their actual source/scope and do not
qualify groups, wider races, advanced policies or current Quiz behavior.

## Queue

| Phase | State | Remaining work |
| --- | --- | --- |
| GV-01 | planned | reconcile existing case IDs/capabilities and compose cross-adapter oracles; no runner exists merely because this plan does |
| GV-02 | pending | real groups/collective work and broader distinct-actor/release/regrade contention |
| GV-03 | pending | advanced review, override/history, scheduling, attempts and weighted gradebook policies |
| GV-04 | pending | mixed course, shared review/result UX, human acceptance and CI |

## Next action and dependencies

Finish coding's essential 03/04 acceptance first, including the basic Quiz
regression. E2E-01's delivery selection/reporting is locally qualified; actual
basic-gradebook evidence remains in coding. Then start GV-01's broader adapter matrix using the existing
catalogs and web lab. Parts 05-08 are separate and do not gate this program.

No requirement is technically passed by transfer. C3/offline preferences,
initial solving readiness and actual failed-editor/boot qualification retain
their current coding/host owners; do not silently move those blockers here.

## Planning validation

G-DOC passes for the initial scope update: `git diff --check` and the local
read-only Node audit `/tmp/grading-plan-scope-audit-20261209.mjs` over all 30
changed Markdown files exit 0. It checks 424 local links, six Code and five
Quiz transfer IDs, seven existing commands and the two unique scope decisions.
No application tests, builds, runtime or capability promotion occurred.

After each phase replace this checkpoint with source identity, selected cases,
actual gate exits, findings, human/CI state and the next exact action.
