# Part-03 gate traceability

CS-ADR-085 replaces the execution queue, not requirements, decisions, test IDs
or results. This is a mapping, not another mutable capability status register.
The executable catalog still owns case IDs; the shared finding register owns
defects. See [baseline](./BASELINE.md) and the compact state for current work.

CS-ADR-103 / D-04-20 refine delivery ownership without resetting requirements:
[the scope map](../GRADING-VALIDATION-SCOPE.md) lists essential 03/04 evidence
and each transferred grading obligation. The
[joint Code + Quiz program](../../grading-cross-adapter-validation/README.md)
owns the broad shared matrix. Existing complete source oracles, failed evidence
and canonical status remain unchanged; transferring a case is not passing it.

| Original gate | Disposition in the reconstructed plan |
| --- | --- |
| `CODE-UI-01` | characterization exists; current consumer map/baseline replace the old task to discover consumers again |
| `CODE-UI-02` | package/foundation implemented; architectural regressions retained in 03-B/C |
| `CODE-UI-03`, `CODE-UI-04` | two typed families/persona boundaries implemented; qualify remaining error/access behavior in 03-B and E2E-03/04 |
| `CODE-UI-05`, `CODE-UI-06` | host cutover implemented; 03-A2/B3/C verify current persistence/navigation and affected consumers |
| `CODE-UI-07` | still open; 03-C3 and part-04 E2E-00 own exact applicable artifact/official CI evidence |
| `CODE-CONTRACT-CANONICALIZATION` | single contract implemented; 03-A1 reuses it and qualifies cross-layer evidence without a V2/legacy path |
| `CODE-UX-01`, `UXP-01` through `UXP-07` | approved product/prototype foundation, including editor/file workflows; retain reference assets and human design approval, not production acceptance |
| `CODE-UX-02` | contracts/drafts/publication foundation implemented; retained parity/privacy/recovery obligations in 03-A1/A2 and E2E-03 |
| `CODE-UX-03` | bounded textual runtime implemented; affected lifetime/error/SDK regression in 03-B/C. CS-REF-10 and broader environments explicitly remain with 05 |
| `CODE-UX-04`, `UX04-C3` | authoring implemented; all eight functional C3 rows ran, full oracle failed. 03-A2/A3 retain validation/reset and the explicit global-owner exception |
| `CODE-UX-05`, `UX05-A3`, `UX05-B/C` | retain eight practice and the extended 21-case official evidence; essential recovery/access/frozen review/basic gradebook stay in 03-B and E2E-03/04; broader groups/races/regrade/override/weights transfer under CS-ADR-103 |
| `CODE-UX-06` | still open; basic integrated usability/human acceptance in 03-B3/C2, evidence/handoff in C1/C3; expanded UX owner is roadmap 06 |
| `CODE-E2E-00` | final source reconciliation/CI gate in part 04; authorized core preparation continues before its closure |
| `CODE-E2E-01/02/05` | catalog and shared lab already have bounded implementation/evidence; extend only their identified gaps in part 04 |
| `CODE-E2E-03/04/06/07` | part 04 owns remaining official oracles, human/catalog acceptance and integrated develop delivery |

All `CS-REF-01` through `CS-REF-22` remain in the
[acceptance matrix](./reference/ACCEPTANCE-MATRIX.md). CS-REF-18 retains its
accepted scalar-only limitation; CS-REF-10 is required in 05; CS-REF-17 keeps
basic core usability now and assigns wider refinement to 06. CS-REF-20 still
requires affected independent-consumer regressions in every phase.

The original 25 host cases are preserved by the executable catalog: eight
`UX04-C-*`, eight `UX05-A3-*`, nine `UX05-BC-*`. New `CG-*` cases identify gaps,
not renamed historical passes. All 39 legacy assertion dispositions remain in
`coding-validation-legacy-map.mts`; direct database inspection is diagnostic,
not a substitute academic oracle.

## History and current authority

| Material | Location / authority |
| --- | --- |
| Former coordinator, thirteen execution subplans, long ledger, consumer snapshot and gate recipes | [dated archive](../archive/part-03-before-rebuild-2026-12-04/README.md); historical only |
| Stable architectural decisions | [DECISIONS.md](./DECISIONS.md); current authorization summarized by governance and ADR-085 |
| Approved prototype, product model and competitive evidence | [reference/](./reference/README.md); supporting material, not another execution order |
| Current next step, selected gates and unresolved blockers | [IMPLEMENTATION-STATE.md](./IMPLEMENTATION-STATE.md) |
| Current Emception/integration findings | [shared register](../emception-independence/FINDINGS.md); no finding removed by archiving |

Historical mandatory-release, file-whitelist and automatic-polishing instructions
do not override CS-ADR-024/054/062/084/085/103. Original results and failures remain
valid evidence of their original scope. Read historical material for a specific
question, not as a queue to execute again.
