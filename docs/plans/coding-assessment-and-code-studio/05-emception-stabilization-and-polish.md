# Part 05. Archived stabilization and polishing proposal

Status: withdrawn from the active sequence; never executed.
Updated: 2026-12-03. Withdrawal: CS-ADR-062; current scheduling: CS-ADR-081.

The user clarified that necessary Emception improvements belong in the current
work, prioritizing the SDK and making surgical internal corrections where the
cause requires them. The former CS-ADR-043 schedule is superseded. This file
preserves references to that proposal; it does not schedule a polishing phase,
block parts 06/07 or defer current SDK defects.

## Active authority

- Follow the [SDK-first repair policy](./EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md#sdk-first-repair-policy).
  Emception stays independent and keeps its core/browser/terminal/IDE/artifact
  architecture. Generic repairs and their tests have standing authorization.
- The [part-03 ledger](./03-coding-surface/IMPLEMENTATION-STATE.md) is the active
  checkpoint. Follow [basic delivery](./CORE-DELIVERY.md) and affected regression
  obligations; full EMC02/03 remains open, not a blanket pause before UX05-A3.
- The [findings register](./emception-independence/FINDINGS.md) retains every ID,
  failure, owner and required oracle. Correct defects with the obligation they
  affect; record unverified behavior and explicitly unavailable capabilities.
- CS-ADR-050's global offline-preference investigation remains separately
  deferred to its owner. Removing this schedule neither fixes its failing
  report nor authorizes unrelated global source changes.
- Compound signatures, exercise RAM limits, assistance controls and new
  languages retain their separate product specifications and accepted scopes.

## Disposition of the former subplans

| Archived material | Current responsibility |
| --- | --- |
| [5.0 findings and triage](./05-emception-stabilization/00-findings-and-owner-triage.md) | shared findings register and EMC02-D/EMC03 review; no second backlog |
| [5.1 execution and capabilities](./05-emception-stabilization/01-execution-correctness-and-capability-contracts.md) | EMC02-A/B/D, EMC03 and the actual part-03/04 consumer gates |
| [5.2 graphics lifecycle](./05-emception-stabilization/02-graphics-lifecycle-and-cleanup.md) | EMC02-C1 now; preserve pixels/input/channels/listeners/workers/resource oracles |
| [5.3 resources and consumers](./05-emception-stabilization/03-resource-stability-and-preserved-consumers.md) | qualified C2/C3 evidence plus EMC03/affected host regressions; new failures stay with their owner |
| [5.4 acceptance](./05-emception-stabilization/04-acceptance-and-language-handoff.md) | parts 03/04 acceptance and each future language's own baseline |
| [former quality gates](./05-emception-stabilization/QUALITY-GATES.md) | historical reference; current commands live in the independence/consumer gates |
| [former state](./05-emception-stabilization/state.md) | archived planning history; no active execution row |

These documents cannot reactivate themselves through a link or a later session.
No `CODE-POL-*` gate is passed, pending as a prerequisite, or required by the
current sequence. This scheduling change does not waive any required runtime,
independence, security, grading, compatibility or human acceptance proof.

Keep parts 06/07 numbered as they are to preserve stable references. Any future
polishing program needs a newly scoped proposal based on remaining evidence;
it is not part of the current execution order.
