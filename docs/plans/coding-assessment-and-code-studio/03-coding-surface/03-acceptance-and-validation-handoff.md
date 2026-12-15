# 03-C. Acceptance and part-04 handoff

Status: open. Preserved obligations: `CODE-UX-06`, `CODE-UI-07`, `CODE-E2E-00`.
Entry: 03-A/B obligations inspected and each unresolved gate explicitly owned.
Final completion requires the essential gates in
[GRADING-VALIDATION-SCOPE.md](../GRADING-VALIDATION-SCOPE.md), including basic
Quiz regression. The joint advanced grading matrix has its own pending owner;
no existing failure, full source oracle or canonical status is changed.

## Boundary

Accept the implemented two-family course and preserve affected independent
consumers. This slice reconciles evidence and closes remaining integration
obligations; it does not rebuild the lab, redesign the surface or invent another
capability/status registry.

The part-04 catalog owns executable IDs and candidate reports. The CS-REF matrix
owns requirements. This plan owns product completion; the shared findings
register owns defects. Keep those responsibilities distinct.

## Atomic sequence

| Row | Specification and contract | Test before implementation | Minimal change if needed | Terminal gate |
| --- | --- | --- | --- | --- |
| **03-C1: reconcile evidence** | current coding requirements and transferred shared obligations have explicit case/oracle, source identity, result and owner; basic gradebook is not a false pass of the broad weighted case | strict catalog/source mapper/legacy assertion tests; current 59-case inventory preserves the original 57 cases/25 host IDs and extends official proof to 28 source cases; reject incomplete, wrong-identity or failed-source promotion | retain CS-ADR-112's actual transport and failed authoring source; preserve qualified groups and truthful root commands, resolve the remaining required failure; never fabricate passes | `G-CATALOG`, `G-DOC`; applicable 03-A/B source gates |
| **03-C2: integrated human acceptance** | instructor creates/reopens/validates/publishes; separate learners submit correct/wrong work; instructor reviews/releases; refreshed/new sessions and basic gradebook agree | essential official/negative/access/gradebook checks, G-QUIZ-CORE and the existing manual walkthrough, both families, wide/narrow layout and recovery | fix the first demonstrated core blocker and rerun affected tests; retain broader UX proposals for 06 | `G-OFFICIAL-HOST`, `G-WEB`, `G-HUMAN`; failures or missing human review remain open |
| **03-C3: final branch and CI** | exact integration source, frozen assets and affected independent consumers; no mismatch between local core and selected CI coverage | existing classifier/preflight/required-gate tests; part-04 E2E-00 verifies the actual coding lane and required evidence | reconcile necessary CI/orchestration coverage in part 04, retaining legacy assertion obligations; no mandatory IDE publication for a UI-only change | `G-REGRESSION`, `G-FINAL`, E2E-00 official lane with run ID/source/artifact identity |

Every row uses Specification -> Contract/schema -> Test -> Minimal
implementation -> Quality gate. For evidence work the contract is report
shape, selection, provenance and exit behavior. Test failed sources/missing
cases as well as successful conversion before using generated reports.

## Ordering without a dependency cycle

### Shared request-error safety prerequisite

CS-ADR-097 addresses `CS-HOST-REQUEST-ERROR-PRIVACY` before further final
acceptance. The existing Next request-error hook currently forwards the raw
request to console and external telemetry. This is a shared web-host defect,
not an Emception, authentication or grading-policy change.

- Owners: `apps/web/src/instrumentation.ts`, a pure web-local report contract
  under `src/lib/server`, and their direct tests. The hook may import the report
  builder; neither imports product/domain packages, an SDK or Node-only APIs.
- Contract: one allowlisted JSON report for local console, telemetry and
  telemetry failure fallback. Keep event/time, known error category, a bounded
  SHA-256 diagnostic fingerprint, method and framework-supplied route/context.
  The route template comes only from Next's static `context.routePath`, never
  `request.path`. Do not include incoming URLs, headers, cookies, free-form
  error message/stack/digest/cause, submitted content or arbitrary metadata.
- Test first: invoke the real exported hook with synthetic secrets in request
  headers/path, error message/stack/digest/cause and extra metadata. Independently
  require absence from both console and telemetry, plus observable errors and
  equivalent safe fallback on transport failure. Preserve distinct fingerprints
  and known static context; do not "fix" the issue by dropping all error events.
- Then validate the typed report and minimal hook change; keep asynchronous
  work awaited and Node/Edge compatible. An unavailable fingerprint must fail
  closed without raw diagnostic fallback. Telemetry failures remain visible.
- Gate: actual negative tests fail against the original hook; direct tests,
  full web strict types, exact-path unsuppressed lint and affected regressions
  pass. Qualify the unchanged complete official/practice hosts and inspect their
  private request-error logs against the same contract. A zero-entry host log
  alone is not a privacy repair. Retain historical failed/unredacted evidence
  privately, never relabel old reports, and keep startup/C3/other gates open.

Core E2E-01/02/03/04/05 preparation and qualification are already authorized
alongside part 03. Use them to produce 03-A/B/C evidence. The final E2E-00 gate
then consumes local acceptance and closes `CODE-UI-07` on the reconciled branch.
Only after its green official evidence may the full 03/04 delivery and integrated
PR readiness be claimed. Do not wait for E2E-00 to begin the proofs it needs.

The recorded `PR Verify` coding run uses the historical cycle. D-04-41 wires
both current workflows to the complete automatic full profile, retaining the
39-assertion audit and independent runtime guards. Part 04 must still qualify
this integrated source and record the actual official run; a green configuration
test, old cycle or local report alone is insufficient. The contract-only root entry is registered under CS-ADR-113;
see its [ledger](../../../testing/coding-grading/contract-entry-evidence.md).
CS-ADR-114 connects the complete original six-case real Monaco/WASM source
only to `CG-AUTHOR-VALIDATE-001`; see its
[runtime ledger](../../../testing/coding-grading/runtime-source-evidence.md).
Runtime-only evidence cannot close C3, host persistence, official grading or
human acceptance. CS-ADR-115 adds `CG-AUTHOR-RESET-001` only with its complete
[six real transactions](../../../testing/coding-grading/authoring-transactions-evidence.md)
and exact confirmed host edit port, not API persistence. CS-ADR-116 adds only
`CG-CONTRACT-PARITY-001` through the complete actual TS/C#
[contract source](../../../testing/coding-grading/parity-source-evidence.md).
Keep its first failed xUnit-label attempt; test IDs, original rows, no skips
and exact hashes qualify separately, without host/runtime or academic claims.
CS-ADR-117's [identity extension](../../../testing/coding-grading/identity-source-evidence.md)
requires the real backend SubmitAsync boundary, two canonical positives and
32 no-grade negatives in both families, retaining every original row in the
72/316 complete suites. This is service integration, not HTTP/auth or runtime.
CS-ADR-118's [privacy extension](../../../testing/coding-grading/private-projection-evidence.md)
qualifies the complete 24-case official/eight-case practice sources, preserving
every prior obligation and requiring ten actual private-projection stages.
The independent HTTP/learner observers and owning verified sessions retain
their original error oracle. Its four aborted server headers/eight uncaught
labels remain unclassified. CS-ADR-119's
[tenant-source extension](../../../testing/coding-grading/tenant-access-source-evidence.md)
qualifies the complete 25-case official/eight-case practice sources, every
original 24 obligation and twelve actual draft read/edit/publish HTTP-403
denials across both families before/after release, with exact owner/academic
snapshots and provenance. At that tenant-source baseline, five completion
obligations remained unmapped: four automated access/consumer sources and
the manual walkthrough. Preserve its
three aborted headers/six uncaught labels/two sanitized request-error events
alongside the original findings; this is not clean-host/C3 or whole-plan approval.
CS-ADR-120/121/122/123 now qualify complete 28-case official/eight-case practice
smoke plus five obligations through isolated runtime/parity/consumer groups at
`54300ae566`. Both full builds, required security/strict/lint and basic Quiz
regression pass. Actual full still fails authoring/C3; 41/49 locally qualified
automatic obligations are not a single passing full profile. Use the
[profile ledger](../../../testing/coding-grading/profile-entry-evidence.md),
not those historical counts, for current receipts and the remaining failure.
Human acceptance remains not observed; CI coverage reconciliation and actual
official execution remain open. Contracts cannot sign off the human tasks.

## Closure checklist

- Essential coding cases have reviewed source-matching evidence for both
  families, including wrong answers, technical/access negatives and basic
  gradebook agreement. Transferred advanced matrix cases retain their separate
  owner and pending status. G-QUIZ-CORE has current passing evidence.
- Instructor and learner human academic tasks are explicitly accepted. Their
  earlier report of code execution is not this acceptance.
- Basic navigation, keyboard/focus, readable feedback and no blocking overflow
  are proved with inspected captures. Broad UI redesign remains phase 06.
- Private-data isolation, exact submissions, frozen review and release
  remain correct; affected SDK/IDE/executor/Quiz consumers pass regression.
- Required source checks, warning-clean backend checks when applicable, final
  web build and official lane evidence are recorded separately from runtime.
- C3 has its unchanged error-free proof. If the named global-preference
  exception persists, record that gate as nonpassing and do not announce full
  part-03 completion. Independent progress does not erase the exception.
- No canonical capability status was automatically promoted by a report.
- Open later-scope findings keep IDs, evidence, owners and triggers in the
  shared register; nothing becomes fixed by moving to 05/06/07.

## Handoff

Update [state](./IMPLEMENTATION-STATE.md), [consumer map](./CONSUMER-MAP.md),
relevant ADRs and the part-04 state with exact evidence and the remaining action.
Part 04's [acceptance/integration plan](../04-end-to-end-validation/06-acceptance-and-develop-integration.md)
owns the integrated 01-04 PR gate. Commit/push/PR actions follow the user's
request; this documentation rewrite does not execute them.
