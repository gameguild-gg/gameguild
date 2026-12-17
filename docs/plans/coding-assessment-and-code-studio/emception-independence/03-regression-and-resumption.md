# Regression and resumption

Status: planned. Gate: `CODE-EMC-03`. Requires `CODE-EMC-02`.
Inherit the [checkpoint invariants](../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md).

CS-ADR-081 distinguishes full checkpoint closure from basic delivery: A3 and
the scoped parts-03/04 core work resume under [CORE-DELIVERY.md](../CORE-DELIVERY.md)
without waiting for every EMC02 item. This document still defines full EMC03
acceptance. Its affected SDK/IDE/executor regression obligations apply during
each repair; they are not postponed until the entire checkpoint closes.

## Atomic sequence

| Slice | Specification | Contract / schema | Independent test oracle | Minimum implementation boundary | Terminal quality gate |
| --- | --- | --- | --- | --- | --- |
| `EMC03-A` | prove the independent tool and integrated executor on the final source | exact source/artifact bindings and mandatory compatibility case list | SDK-only consumer runs without product imports/config; IDE/UI retain editing/input/canvas; both exercise families agree in local and official technical execution | existing regression harnesses and missing focused independence controls | G-EMC-SDK, G-EMC-EXECUTOR, G-EMC-CONSUMERS, G-EMC-API and G-EMC-CI |
| `EMC03-B` | hand back the paused phase without losing failures or broadening acceptance | each finding has final state, evidence, owner and next gate; explicit A3/B/C resume point | no selected repair is left unproved; no historical failing run is relabeled; all original A3 IDs and later official/human obligations retained | shared state, ADRs, findings, consumers and documentation | G-EMC-DOC plus verification of all required recorded command exits |

## Required evidence

- Run one independent SDK consumer using public built packages and controlled
  fixtures, without app aliases, GameGuild domain modules, tenant, API or auth.
  Check dependencies/re-exports as well as actual compile/run/dispose behavior.
- Prove existing IDE and `ui-emception` behavior after SDK/contract changes,
  including terminal input and canvas where affected. Package unit tests alone
  cannot certify the interactive runtime.
- Prove current `function` and `standard-io` correct/wrong/error cases through
  the extracted official worker and local consumer. Validate frozen identities,
  private boundaries, budgets, receipt integrity and owned process cleanup.
- Keep graphical/local support separate from official graphics grading. No new
  visual judge is introduced by fixing canvas cleanup.
- Use the existing supported Turbopack/dev-fast workflow for host checks.
  Sequence compiler/browser work, preserve OS headroom and leave two CPUs free
  where possible. Infrastructure refusal is an incomplete check, never success.

## Resume record

Record qualified slices, remaining failures and source/artifact identities in
the single part-03 ledger. CS-ADR-084 retains the qualified A3/core/lab evidence;
next complete its named negatives, gradebook, human and final CI acceptance.
Reuse a checkpoint run as
A3 evidence only if it executed that exact full harness on the final source;
an isolated native parity proof is not a substitute. No API/DB reset or persona
replacement with SystemAdmin is allowed.

`CS-HOST-FAST-REFRESH-SUSPENSE` remains a separate finding until diagnosed or
retested with an explicit disposition. The retained global offline exception
CS-ADR-050 remains a nonpassing authoring C3 result with a separate owner-scoped
follow-up; CS-ADR-062 removes its former part-05 assignment. Neither becomes
fixed because the executor moved or stdin was corrected.

Part 04 keeps the full official submission/review/release/learner-result proof.
The former polishing proposal is archived. New part 05 integrates existing
environments/capabilities, 06 improves UI/UX, 07 expands languages and 08 owns
Code Studio discovery. Required repair regressions still close in the affected
consumer phase; transferring scope never excuses a caused regression. Update future
command paths and ownership references so a later session cannot return to the
retired executor or old blanket read-only policy.

Keep SDK fixes, product extraction/integration and evidence in reviewable
commits. PR targets and release policy remain as previously agreed; this
checkpoint does not itself publish, push or deploy anything.
