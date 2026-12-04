# Archived former part 05. Stabilization and polishing proposal

Status: withdrawn from the active sequence; never executed.
Updated: 2026-12-04. Withdrawal: CS-ADR-062; current scheduling: CS-ADR-084.

The new active [part 05](../../05-execution-environments-and-capabilities.md)
integrates environments and coding capabilities. It does not reactivate this
proposal or reuse CODE-POL IDs. UI/UX is now 06, languages 07 and Code Studio 08.

The user clarified that necessary Emception improvements belong in the current
work, prioritizing the SDK and making surgical internal corrections where the
cause requires them. The former CS-ADR-043 schedule is superseded. This file
preserves references to that proposal; it does not schedule a polishing phase,
block later phases or defer current SDK defects.

## Active authority

- Follow the [SDK-first repair policy](../../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md#sdk-first-repair-policy).
  Emception stays independent and keeps its core/browser/terminal/IDE/artifact
  architecture. Generic repairs and their tests have standing authorization.
- The [part-03 ledger](../../03-coding-surface/IMPLEMENTATION-STATE.md) is the active
  checkpoint. Follow [basic delivery](../../CORE-DELIVERY.md) and affected regression
  obligations; full EMC02/03 remains open, not a blanket pause before core acceptance.
- The [findings register](../../emception-independence/FINDINGS.md) retains every ID,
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
| [5.0 findings and triage](./00-findings-and-owner-triage.md) | shared findings register and EMC02-D/EMC03 review; no second backlog |
| [5.1 execution and capabilities](./01-execution-correctness-and-capability-contracts.md) | EMC02-A/B/D, EMC03 and the actual part-03/04 consumer gates |
| [5.2 graphics lifecycle](./02-graphics-lifecycle-and-cleanup.md) | EMC02-C1 now; preserve pixels/input/channels/listeners/workers/resource oracles |
| [5.3 resources and consumers](./03-resource-stability-and-preserved-consumers.md) | qualified C2/C3 evidence plus EMC03/affected host regressions; new failures stay with their owner |
| [5.4 acceptance](./04-acceptance-and-language-handoff.md) | parts 03/04 acceptance and each future language's own baseline |
| [former quality gates](./QUALITY-GATES.md) | historical reference; current commands live in the independence/consumer gates |
| [former state](./state.md) | archived planning history; no active execution row |

These documents cannot reactivate themselves through a link or a later session.
No `CODE-POL-*` gate is passed, pending as a prerequisite, or required by the
current sequence. This scheduling change does not waive any required runtime,
independence, security, grading, compatibility or human acceptance proof.

The disposition table above records the withdrawal, not the new phase sequence.
CS-ADR-084 assigns explicit product owners to retained work in 03/04 and new
05/06. Language/Code Studio links now point to 07/08. The old proposal remains
historical; no CODE-POL requirement is added to the new execution order.
