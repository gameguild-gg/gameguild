# 5.2. Graphics lifecycle and cleanup

Archived by CS-ADR-062 on 2026-12-01; not an active execution plan or prerequisite.
The rows and commands below retain the former proposal only. Use the current
[SDK-first checkpoint](../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md) and
[findings register](../emception-independence/FINDINGS.md) for actual work.

Historical status: planned. Gate: `CODE-POL-02`. Depends on `CODE-POL-01`.
Inherit the [coordinator](../05-emception-stabilization-and-polish.md).

## Atomic execution

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| `POL02-A` | release canvas-owned listeners/resources completely without affecting other consumers | public stop/dispose semantics, ownership, idempotency and artifact identity | unchanged five-cycle proof retains the original failure and verifies the EMC02-C correction; unrelated page listeners survive | regress the checkpoint's generic disposal source/recipe correction; generated bundle manipulation is forbidden | G-POL-CONTRACT for affected ports + G-POL-GRAPHICS + G-POL-UPSTREAM |
| `POL02-B` | graphics uses actual canvas execution, with truthful available combinations | public canvas/output ports, separate diagnostic versus official support, stdout/stderr compatibility | pixels, motion, input, resize, channel routing, worker/listener/RSS plateau and stop-once pass; no WASI substitute | owned graphics/host integration and focused regressions; preserve IDE/UI/presets | G-POL-GRAPHICS + G-POL-CONSUMERS + affected G-POL-UPSTREAM |

## Repair scope

`EMC-GAP-003`, `CS-RUNTIME-GRAPHICS` and the channel regression are linked in
[FINDINGS.md](./FINDINGS.md). Start with the pinned actual SDL bundle and original
five-cycle oracle. The prior authorized fix removes 26 registrations, not the
remaining anonymous document listeners. Native stop working is not full disposal.

Review the smallest neutral lifecycle correction with the artifact owner before
touching a recipe or upstream source. Do not patch global event methods, erase
other consumers' listeners, rewrite downloaded glue/manifests or revive an iframe
redesign without a new decision. Use normal source/build/provenance controls for
an approved artifact change. Preserve frozen versions needed by past attempts.

The editor/terminal and canvas are separate execution capabilities, not separate
academic policies. Verify each retained graphical preset explicitly. Raylib and
Allegro are unverified here; SDL evidence cannot enable them. Official graphics
grading remains unavailable unless separately specified and authorized; this
phase does not invent screenshot grading or equate canvas pixels with a score.

## Exit

The original five-cycle required oracles return exit 0 without relaxed listener
or memory allowances. A failed cleanup stays open; unverified future profiles
stay explicitly unavailable. Actual affected production desktop/mobile and
instructor/learner views are inspected separately from the calibration fixture.
Regression tests preserve legacy single-sink callers, separate fd 1/2 output,
idempotent stop and the unaffected IDE/UI. Record owner/human acceptance.
