# Archived part-03 execution plan

Archived: 2026-12-04 under CS-ADR-085, after an explicit request to rebuild
part 03 from current code and evidence. This directory is historical material,
not an execution queue. Current authority is the
[rebuilt coordinator](../../03-coding-surface-and-web-integration.md) and
[compact state](../../03-coding-surface/IMPLEMENTATION-STATE.md).

## Preserved documents

Seventeen Markdown documents were relocated with their content preserved,
apart from relative-link rebasing:

- The former [part-03 coordinator](./03-coding-surface-and-web-integration.md).
- Six original execution plans under `03-coding-surface/`.
- Seven nested refoundation/prototype iteration plans under
  `03-coding-surface/06-refoundation/`.
- The [complete execution ledger](./03-coding-surface/IMPLEMENTATION-STATE.md),
  including the previously uncommitted E2E-01 checkpoint.
- The [historical consumer map](./03-coding-surface/CONSUMER-MAP.md), including
  old path ownership and explicit retirement of 35 presentation tests.
- The [old gate recipes](./03-coding-surface/06-refoundation/QUALITY-GATES.md).

Historical commands may reference former paths. Use the active gate file for
current execution, or first resolve a specific historical recipe against its
recorded source. Do not treat an old next-action paragraph as today's task.

## What remains active

All ADR IDs stay in [DECISIONS.md](../../03-coding-surface/DECISIONS.md).
Governance, current gates and consumer map are beside the compact state.
Product/competitive evidence, all CS-REF requirements and the approved prototype
remain in [reference/](../../03-coding-surface/reference/README.md).

The [traceability map](../../03-coding-surface/TRACEABILITY.md) accounts for all
former gate IDs. The [shared findings register](../../emception-independence/FINDINGS.md)
retains every unresolved defect and accepted limitation. The executable catalog
and canonical capability status are unchanged by this move.

No old failure became a pass. In particular, authoring C3, full human acceptance
and official CI remain open. Generic SDK repairs stay authorized under the
current independent-tool policy; historical file whitelists, compulsory IDE
publication and the withdrawn polishing phase do not regain authority here.
