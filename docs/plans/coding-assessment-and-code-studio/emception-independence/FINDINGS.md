# Emception findings register

Updated: 2026-12-10. CS-ADR-062 removes the scheduled part-05 polishing dependency;
CS-ADR-084 now scopes 03/04 to the functional official core and assigns later
capabilities, UI/UX and languages to 05/06/07. The old polishing proposal stays
archived; no finding ID or technical result changes through this assignment.

## Current phase ownership

Follow [CORE-DELIVERY.md](../CORE-DELIVERY.md). The older checkpoint mappings
below preserve technical obligations; the current delivery owner is:

| Findings / requirement | Phase owner and retained condition |
| --- | --- |
| Core execution/input, exact submissions, protected reads, official errors/grades/release, lab ownership/recovery and gradebook | 03/04; missing required behavior blocks current acceptance |
| `CS-REVIEW-EMPTY-DELTA-WARNING`, `CS-SURFACE-LIGHT-DIAGNOSTIC-CONTRAST` | 03/04 truthful/readable core feedback; broad interface redesign remains 06 |
| `CS-SURFACE-EDITOR-FAILURE-CONTRAST` | 03-B2 owned error-readability investigation; a confirmed required-message contrast defect is not deferred merely to close 03/04 |
| `CS-HOST-REQUEST-ERROR-PRIVACY` | shared web observability owner, tracked by 03-C/04 safety acceptance; unredacted request headers in error logs are not covered by the unrelated C3 deferral |
| `EMC-GAP-003`, `CS-RUNTIME-GRAPHICS`, expanded `CS-RUNTIME-CAPABILITY-MATRIX`, CS-REF-10 | 05 environment/graphics integration; affected existing SDK/IDE regressions still block any change that causes them |
| `CS-EMCEPTION-ARCHIVE-CATALOG`, `CS-RUNTIME-WASI-FILES`, unfinished directory-removal/ABI work | required owner in 03/04 if a core dependency is demonstrated, otherwise 05's relevant capability slice; unsupported operations stay explicit |
| `EMC-GAP-001`, `EMC-GAP-002`, `CS-INSTRUCTOR-OPTIONAL-CONTROLS` | 05 contract/feasibility inventory; existing accepted limitations remain until replacement is proved |
| Expanded layout/panel/navigation work under CS-REF-17 | 06; usable controls, keyboard access and no data loss/blocking overflow remain mandatory in core |
| `CS-SURFACE-DURATION-PRECISION` | 06 result presentation; excessive fractional digits are not an academic score or an execution-budget change |
| New language runtimes | 07 individual subplans; no automatic support inferred from a preset or SDK permission |

Preserve each independent oracle and failed report. User confirmation of code
execution in both accounts is not full human grading/UX acceptance. Do not
repeat qualified SDK investigations or call a transfer a fix. CS-ADR-050's
external/global preference exception remains explicitly with its owner.

This is the single authoritative mutable register for Emception and integration
findings, independent of any future polishing proposal. The
[part 03 ledger](../03-coding-surface/IMPLEMENTATION-STATE.md) retains original
commands/results; the [gap inventory](../03-coding-surface/EMCEPTION-CAPABILITY-GAPS.md)
retains public-API evidence; the [runtime audit](../03-coding-surface/RUNTIME-RISK-VALIDATION-2026-11-22.md)
is historical, not proof that subsequently corrected bugs remain broken.
New findings from parts 03/04 must be reconciled here before their handoff.

Current 03-B1 follow-up: [timeout qualification](../../../testing/coding-grading/timeout-application-evidence.md)
passes 19 official cases and eight unchanged practice cases. Its two
request-error log entries leave `CS-HOST-REQUEST-ERROR-PRIVACY` open; zero
practice entries are not a repair. Historical 13/15/17-case observations below
retain their earlier source scope and do not certify the new timeout contract.

## `CS-HOST-QUIZ-AUTHORING-RESET`

- Owner: shared web authoring/transport integration investigation, paired
  CS-ADR-110 / D-04-27; no Emception, authentication or grading cause established.
- The complete existing Quiz smoke exits 0 with ten passing browser tests and
  verified owned cleanup. Its authoring reopen section nevertheless prints ten
  `Error: aborted` headers, four tagged `uncaughtException`, with `ECONNRESET`
  and no attributable application frame. Header counts are not distinct request
  counts. The strengthened review/release/readback workflows pass separately.
- State: open, unclassified host observation. The bounded functional Quiz gate
  passes; error-free shared-host/final 03/04 acceptance does not follow.
  Preserve exact raw log/candidate hashes in the
  [Quiz ledger](../../../testing/quiz-grading/core-result-readback-evidence.md).
- Next: reproduce the existing reopen/close path, correlate actual request
  completion/cancellation with sanitized existing observability, establish owner
  and independent RED before any repair. Do not suppress logs, attribute this to
  the old preference/action-response finding by analogy, or expand SDK/auth scope.

## `CS-HARNESS-LAB-OPERATION-EOF`

- Owner: coding web-lab browser helper, CS-ADR-109 / D-04-26; not product
  grading, authorization policy, Emception or the older unattributed action error.
- `host-official-qlt2KX` stops progressing after sixteen valid gradebook rows:
  the operation returns HTTP 200 and UI success, but an unbounded transport EOF
  wait remains pending. The owned interruption leaves three source errors/two
  cleanup errors and a zero-pass candidate. Separate ownership-checked web
  cleanup succeeds; preserve both receipts without rewriting the failure.
- Three streaming Chrome controls compile before behavior; the old EOF order
  produces two assertion REDs and one passing non-200 control. The bounded
  HTTP-200-plus-UI-acknowledgement repair passes all three, then 158 native
  controls, strict types and sixteen-path unsuppressed lint.
- State: locally qualified harness repair and complete actual official/practice
  replays with exact evidence/cleanup audit. `host-official-7PY0XB` traverses
  both revoked/restored staff flows with no reported errors. Keep subsequent
  live capabilities/snapshots and every original oracle. No privacy error
  filtering, transport EOF claim or enlarged infrastructure budget.
- See the [academic ledger](../../../testing/coding-grading/basic-gradebook-evidence.md).

## `CS-HARNESS-GRADEBOOK-NAVIGATION-PRIVACY`

- Owner: the coding browser proof and completed-response privacy collector,
  CS-ADR-109 / D-04-26; not grading policy, platform authentication or Emception.
- `host-official-RzMMpK` records twenty actual gradebook rows satisfying their
  own strict contract, but six completed-body reads fail after navigation.
  Its whole oracle fails and `candidate-EiNoT1` passes zero cases; owned reset/
  archive succeeds without cleanup errors or surviving runtime workers.
- The new refresh path used goto plus immediate reload. The isolated old-order
  control measures three documents instead of two and a navigation command
  racing a pending body read. Four independent REDs precede seven passing
  Chrome controls; 155 native controls, strict types and fourteen-path exact
  unsuppressed lint pass after live draining and a same-page single reload.
- State: the synchronization repair and complete official/practice replay are
  locally qualified, with exact source/candidate/cleanup audit. The complete
  23-case/twenty-row official source has no completed-body read errors.
  Keep unreadable bodies as errors, private-marker detection active, original
  terminated-worker semantics and the unchanged thirty-second read budget.
- See the [academic ledger](../../../testing/coding-grading/basic-gradebook-evidence.md).

## `CS-HARNESS-WORKER-SNAPSHOT-LIFETIME`

- Owner: Coding browser privacy observer, CS-ADR-123 / D-04-40; not the SDK,
  IDE, compiler, grading policy or program execution budget.
- Actual `host-official-gLX2vq` fails after three academic flows on a pending
  `worker-snapshot-install`. A real held-module worker probe reproduces that
  exact phase after the worker closes, without application or Emception.
- State: minimal observer-only repair locally qualified at `54300ae566`.
  Bind only snapshot
  installation/restoration writes to their own worker lifetime; keep actual
  console/body reads and live pending writes mandatory under the original
  deadline. Count missed setup, retain strict event fallback and remove only
  the helper's own listener. Independent closed-worker REDs and live-operation/
  unreadable-read controls precede implementation. Fresh complete smoke passes
  all 36 cases, zero reported errors/leaks/cleanup errors/workers/setup fallbacks;
  all 36 observer controls also pass under Node 22. The original HTTP observer/
  five controls stay unchanged. Old failed reports never become passes.
- Evidence: [lifetime ledger](../../../testing/coding-grading/worker-snapshot-lifetime-evidence.md).
  Do not infer that every earlier unclassified finish failure has this cause.

## `CS-GRADEBOOK-ENROLLMENT-IDENTITY`

- Owner: Learning.Assessments gradebook read projection, CS-ADR-109 / D-04-26;
  not platform authentication, Emception, executor or AI review.
- Confirmed in `host-official-1JgOWl`: after official instructor finalization,
  the activity membership returns one captured contribution while the same
  learner/course's canonical enrollment returns none. Workspace reads prefer
  that canonical ID. An empty projection is not the student's actual zero.
- The exact original failure is followed by a consequential missing-stage
  assertion. Its candidate `candidate-yBzk3n` has zero passing cases; owned
  reset/archive succeeds with no cleanup errors or surviving runtime workers.
- State: the bounded read-only repair passes twenty domain regressions after
  thirteen independent REDs and the complete current-source 23-case/twenty-row
  official oracle, plus unchanged practice and exact paired audit.
  Preserve actual enrollment, assessment, submission and round identity;
  never duplicate academic writes, merge unrelated courses/users or guess a
  winner for ambiguous identities/contributions. No new authorization policy
  or schema/migration is implied by a read-only relation repair.
- See the [academic ledger](../../../testing/coding-grading/basic-gradebook-evidence.md).

## `CS-GRADEBOOK-PARTIAL-WITHHELD-TOTAL`

- Owner: courses learner-record UI, CS-ADR-109 / D-04-26; not Emception.
- An independent component counterexample confirms that released work plus
  withheld work in one group presents a partial total as available. The repair
  withholds the aggregate, not the released individual grade. A course total
  is unavailable only for withheld positive-weight groups; zero-weight
  withholding and released-zero controls stay valid.
- State: nine component tests pass after the RED and a separately caught
  wrong-counter edit. The complete actual official source qualifies the simple
  100%-group mixed-release UI, refresh, independent login and final totals.
  No mixed-correctness/weight/regrade policy-matrix proof follows.
- See the [academic ledger](../../../testing/coding-grading/basic-gradebook-evidence.md).

## `CS-LEARNER-WORKSPACE-ERROR-MASQUERADE`

- Owner: web learner-record adapter, CS-ADR-109 / D-04-26; not authorization
  policy or Emception. Failed reads returned empty assessments, disguising
  failures as an empty gradebook.
- Four network/403/404/500 controls fail before the repair. A static sanitized
  exception now reaches the existing route error/retry surface; no-auth and
  successful-empty responses remain distinct.
- State: sixteen adapter tests pass. This is not an actual transport-failure
  browser proof or a change to a permission decision.
- See the [academic ledger](../../../testing/coding-grading/basic-gradebook-evidence.md).

## `CS-HOST-SERVER-ACTION-RESPONSE`

- Owner: web Server Action response / browser orchestration, attribution
  unverified; a 03/04 core observation, not an Emception defect or a C3 waiver.
- `host-official-EoeHFr` / `candidate-7NQaEZ` is nonpassing. It completes all
  four ordinary/four technical flows and eight result-recovery rows, but one
  uncaught browser `An unexpected response was received from the server.`
  prevents the original zero-error/cleanup-case oracle from passing. Its
  remaining two assertion errors are consequential, not two additional bugs.
  No source row becomes a passing candidate. Owned reset/archive succeeds,
  with zero cleanup errors/workers and no retained fixture/lock or API/web port.
- The installed Next reducer emits that same message for a non-RSC action
  response without its accepted redirect; the retained observer does not
  correlate this occurrence with an action/context/response. Do not infer a
  status, token expiry, SDK error, offline-preference cause or fixed abort.
- State: open/unattributed. Current-source complete official and practice
  replays do not reproduce it and qualify only those replays, not a repair or
  attribution. Preserve the failed report and original error/HTTP collectors;
  do not filter it or accept partial academic rows as a full pass.
  See the [fixture ledger](../../../testing/coding-grading/basic-gradebook-fixture-evidence.md).

## `CS-LAB-PARTIAL-RESET-ASSESSMENT`

- Owner: Code scenario lifecycle, `CODE-E2E-02`, CS-ADR-108 / D-04-25;
  not the backend, grading policy or Emception.
- Confirmed by three independent unit assertions after aligning the fake
  with the existing real content-delete contract. That transaction soft-deletes
  its linked assessment; subsequent active course lists omit both resources.
  After a later group/course-delete failure, the retry incorrectly requires
  that already deleted assessment and refuses the remaining owned cleanup.
- Keep the opposite guard: if the owned content is still active, a missing
  recorded assessment is inconsistent and must block destructive operations.
  Never accept a different active assessment or erase the failed manifest.
- State: owning guard repaired in `915b21805a`; independent controls, 92
  shared-lab tests and affected strict/type/lint/security gates pass. Complete
  current-source official/practice hosts, exact paired audit and owned cleanup
  pass. This is bounded local qualification: normal prepare/reset cannot
  establish actual partial-failure/crash recovery. See the
  [fixture ledger](../../../testing/coding-grading/basic-gradebook-fixture-evidence.md).

## `CS-LAB-NULL-CONTENT-OWNERSHIP`

- Owner: Code scenario reset ownership preflight, `CODE-E2E-02`,
  CS-ADR-108 / D-04-25; not platform authorization or Emception.
- An independent unit counterexample proves that matching an unlinked
  assessment's null content ID to an uncreated target's null content ID can
  incorrectly adopt it and permit course deletion. Both absent values are
  not an ownership relationship. No actual foreign resource was deleted.
- Require a real recorded target content identity before matching an active
  assessment. Preserve the manifest, actionable error and all-read-only
  preflight on refusal. Keep lost-create ownership recovery and every prior
  unknown/foreign/ambiguous-resource guard.
- State: the non-null ownership guard in `915b21805a` passes the independent
  counterexample and every retained ownership control. All affected local
  gates, complete current-source official/practice hosts, exact paired audit
  and owned cleanup pass. This is bounded qualification, not a claim that a
  real foreign resource was introduced or deleted. See the
  [fixture ledger](../../../testing/coding-grading/basic-gradebook-fixture-evidence.md).

## `CS-SURFACE-EDITOR-FAILURE-CONTRAST`

- State: bounded repair and complete paired local proofs qualified under
  CS-ADR-107 / D-04-24. Owner: coding-surface
  `.gg-coding-error`, not Emception or shared theme policy. This does not
  reopen the separately qualified practice passed/failed/stale contrast repair.
- CS-ADR-106 capture `host-official-rfPO0Z/function-released-editor-module-failed.png`
  shows the retained-source alert in the light host. The actual declared rule
  in `coding-workbench.tsx` was fixed `#f87171`, 12 px. The existing independent
  `codingTextContrast([248,113,113], [255,255,255])` returns 2.766144779174141:1.
  This initial declared CSS-pair estimate was not a computed host-color or
  pixel measurement; the later independent/actual REDs below establish it.
- The independent actual-stylesheet Chrome control and authenticated released
  function/module/light host both fail at exactly 2.766144779174141:1.
  Original `host-official-mbl4Xc` / `candidate-VNmcfD` retains the RED, capture,
  source identity and successful owned cleanup. The actual source, score and
  feedback stay present; this is a readability defect, not lost academic work.
- Repair: only the error foreground now uses the existing consumer semantic
  foreground and standalone fallback. All eight focused Chrome/recovery
  controls pass. Complete official `host-official-VnqHz4` / `candidate-cISQAZ`
  and practice `host-solving-X0C0Cn` / `candidate-kYolum` replays pass all
  original 21/eight cases. The supported-theme contract requires eight family/fault/
  theme rows with finite contrast >= 4.5:1 and every prior recovery guarantee.
  All eight actual rows pass at 19.798:1 light and 18.610:1 dark. Twelve local
  gates and the post-.NET paired audit pass with 139 hashes/266 PNG digests,
  exact candidates and owned cleanup. No canonical/full-UX promotion.
  Keep the original twelve diagnostic observations and the functional
  source/result-recovery proofs. No grading, runtime, platform or SDK change
  is justified by this finding. Broader visual polish remains phase 06.
- [Recovery evidence](../../../testing/coding-grading/released-result-recovery-evidence.md)
  keeps this finding distinct from verified frozen-work/grade preservation.
  The [contrast ledger](../../../testing/coding-grading/editor-failure-contrast-evidence.md)
  preserves the current execution and immutable failed receipts.

## `CS-HOST-INITIAL-SOLVING-READINESS`

- Owner: web/coding host startup, with harness/environment attribution still
  unverified; current 03-B3 core obligation, not phase-05/06 polishing.
- `host-official-DmcYAB` / `candidate-hk8GYk` fails the unchanged 120-second
  workspace-readiness assertion on the first function learner activity. The
  inspected screenshot remains on the IDE skeleton. The route returns HTTP
  200, but no runtime-start POST is recorded; no student Run or stale-review
  command is reached. Browser/private-marker/cleanup observations establish
  neither an SDK execution failure nor a concurrency/grading defect.
- Both a Chrome diagnostic and an exact-default-Playwright-browser diagnostic
  show the solving workspace on the first visit in about five seconds, with
  actual Server Action POSTs, isolation and no page/console/network errors.
  They do not reproduce the original complete navigation/preparation sequence,
  fully qualify the editor or identify a root cause. The installed Next
  version is unchanged. Preserve the failed source report, 82 matching
  hashes, exact nonpassing candidate and successful cleanup; no timeout,
  bundler, product or SDK change is justified by those contrasts alone.
- Continue correlated original-sequence/boot evidence. A complete unchanged
  replay is required for the stale-session slice; even a passing replay does
  not prove a durable startup repair. Do not call this the earlier Suspense
  or COEP failure without causal evidence, or waive it under C3's unrelated
  explicit deferral. See the
  [evidence ledger](../../../testing/coding-grading/reviewer-stale-session-evidence.md).

## `CS-HARNESS-INACTIVE-SESSION-RETENTION`

- Owner: 03-B3's existing coding browser proof, not platform authentication or
  Emception. Status: bounded harness repair locally qualified, not a policy change.
- CS-ADR-107's recovery-theme extension re-exposes the same lifetime mistake:
  `host-official-ZU127G` retains one learner API across additional real browser
  sign-ins and receives 401 after a current owner 200. The failed report and
  candidate stay nonpassing. A separate current-policy probe observes an
  unexpired retained 401, fresh same-Member/tenant 200, five active sessions
  and a fresh API/browser-session pair 200, then terminates only its synthetic
  Member's sessions. The recovery helper and final count now use the existing
  verified Member renewal; the complete 21/eight-case replays and twelve
  affected gates now pass, with exact paired provenance/cleanup. No auth source,
  token expiry, limits, schema or permission policy is changed. See the
  [contrast ledger](../../../testing/coding-grading/editor-failure-contrast-evidence.md).
- `host-official-5ZfXXE` / `candidate-fyXiiI` preserves the failed first inactive
  proof. The next family receives API 401 rather than required 403, and the
  recovery check also reuses that old session. No candidate case is promoted;
  ordinary lab reset removes only its owned course/resources.
- The repository's default session policy allows five active sessions; browser contexts use
  independent actual sign-ins. Retaining an older API session across those
  logins is not safe. Initial expiry attribution was premature: record the
  retained token's expiry flag and actual old/fresh self-enrollment responses
  separately before identifying session eviction. Those diagnostic 200/401
  observations are never permission-denial acceptance.
- Use the existing real Member renewal with actor/tenant/role checks for API
  probes, authorized snapshots and recovery checks. Keep all sixteen inactive
  permission probes strictly HTTP 403. Do not change auth policy, expiry,
  session limits, identity context, schema or product code. The failed report,
  actual source and final qualification remain in the
  [inactive-enrollment ledger](../../../testing/coding-grading/inactive-enrollment-evidence.md).
- The complete `host-official-J6G9vc` / `host-solving-hv3NOo` replays and final
  local gates pass. Both real controls observe a retained 401 before token
  expiry and fresh same-Member 200, corroborating session eviction rather than
  natural expiry or enrollment policy failure. All sixteen permission probes
  remain actual 403. The existing 55 session-management tests also pass;
  source/limits/expiry settings and product code remain unchanged. Other
  access scopes and shared instrumentation privacy remain separate.

## Independence checkpoint scheduling

CS-ADR-054 defines the [independence checkpoint](../EMCEPTION-INDEPENDENCE-AND-RECONCILIATION.md).
CS-ADR-062 prioritizes the SDK and permits surgical internal repairs. CS-ADR-081
supersedes the blanket pause before A3: [CORE-DELIVERY.md](../CORE-DELIVERY.md)
governs scheduling. This table retains each repair/evidence obligation, not a
requirement to finish every row before any core proof. No finding becomes fixed
through rescheduling. CS-ADR-084 assigns new phase owners explicitly above,
without reactivating the archived polishing gates.

| Existing or new ID | Checkpoint obligation | Consumer acceptance or separate disposition |
| --- | --- | --- |
| `CS-EMCEPTION-PRODUCT-COUPLING` | EMC00/01: retain qualified extraction and consumer migration | EMC03: independent SDK, IDE and package boundaries on the reconciled branch |
| `CS-HOST-AUTHORING-STDIN-COI`, `CS-RUNTIME-STDIN-TRANSPORT` | EMC02-A: retain exact batch/interactive input and unavailable-transport controls | retain qualified UX05-A3, affected regressions and whole EMC03 separately |
| `CS-RUNTIME-PROGRAM-START-BUDGET`, `CS-RUNTIME-UNRESOLVED-IMPORT` | EMC02-B: retain qualified local/official timing and error behavior | EMC03 and part-04 negative/parity controls |
| `EMC-GAP-003`, `CS-RUNTIME-REPEATED-EXECUTION`, `CS-RUNTIME-WORKBENCH-OWNERSHIP` | EMC02-C: complete C1 graphical cleanup; retain qualified C2 input and C3 bounded native proofs | EMC03 and affected UX/part-04 lifecycle controls; no blanket future regression batch |
| `CS-EMCEPTION-STRICT-LINT`, `CS-EMCEPTION-DYNAMIC-IMPORT`, `CS-SURFACE-PUBLIC-IDE-BARREL` | EMC02-D: reproduce impact, finish touched-file lint and necessary public export/bundler repairs | EMC03 and actual host compatibility; broader performance claims need measured evidence |
| `CS-EMCEPTION-ARCHIVE-CATALOG` | EMC02-D: repair the canonical TAR writer/reader boundary with exact long-path and content controls; retained releases remain immutable | regenerated candidate and public SDK/IDE consumer proof; current SDL candidate preserves and reports the base defect |
| `CS-EMCEPTION-RSS-OBSERVATION` | EMC02-D: bounded observer repair qualified by matched native reproduction, actual-work trace and independent CPU synchronization; no production RAM reduction | EMC03 and affected host lifecycle regressions retain original limits; all prior early-oracle failures and real transient RAM cost stay explicit |
| `CS-RUNTIME-WASI-FILES`, `CS-RUNTIME-FUNCTION-ABI`, `CS-EMCEPTION-DUPLICATION-REVIEW` | EMC02-D: review filesystem/framing/native support; fix proven limitations affecting retained requirements in the SDK/internal owner when appropriate | EMC03 parity; explicitly optional extensions remain unavailable pending their own specification |
| `CS-EMCEPTION-VFS-DIRECTORY-REMOVAL` | EMC02-D filesystem reconciliation after D3, before EMC03: specify directory removal and its persistent/volatile/readonly safety in the generic owner | independent `EMC-FS-RMDIR` must pass; preserving cached-child removal alone does not qualify backend removal; no polishing deferral |
| `CS-RUNTIME-COMPILE-FAILURE`, `CS-RUNTIME-NATIVE-ENTRY`, `CS-RUNTIME-FUNCTION-PREPARATION-BUDGET`, `CS-RUNTIME-OUTPUT-CHANNELS` | EMC01/02/03: preserve independent negative controls across repairs | part-04 official core; original outcomes retained |
| `CS-RUNTIME-GRAPHICS`, `CS-RUNTIME-CAPABILITY-MATRIX` | EMC02/03: prove each retained/offered combination and correct its defects | new part 05 capability proof; affected core/IDE regressions remain mandatory now; unsupported official graphics remains unavailable |
| `CS-HOST-FAST-REFRESH-SUSPENSE`, `CS-HOST-PROTECTED-CODING-READ` | independent host diagnosis; protected-read repair now qualified in its bounded scope | retain current A3/access regressions and historical HMR failures; a recurrence blocks the affected flow, not a speculative SDK redesign |
| `EMC-GAP-001`, `EMC-GAP-002`, `CS-INSTRUCTOR-OPTIONAL-CONTROLS` | preserve accepted product limitations/proposals; SDK permission alone does not activate them | new part 05 contract/feasibility inventory and explicit decisions, not automatic implementation or reactivated polishing |
| `CS-HOST-OFFLINE-PREFERENCES` | preserve CS-ADR-050's explicit unrelated-global deferral and nonpassing authoring C3 evidence | owner-scoped follow-up with no assigned phase; unchanged full C3 remains the closure oracle |

The shell-to-program input residue recorded in the phase-extension rationale
must be included under `CS-RUNTIME-WORKBENCH-OWNERSHIP`; lack of a previous
standalone finding ID cannot omit its reproducer. EMC00 verifies this inventory
against all earlier phases and adds omissions without deleting old evidence.

## Classification rules

Milestone impact is separate from technical state. Apply these dispositions
without deleting cases or relabeling unresolved requirements optional:

| Work / IDs | Basic-delivery disposition and next observable trigger |
| --- | --- |
| `CS-HOST-AUTHORING-STDIN-COI`, `CS-HOST-FAST-REFRESH-SUSPENSE`, `CS-HOST-PROTECTED-CODING-READ` | Closing `host-solving-QrGu39` passes the original eight runtime cases plus both families' owner 200/learner 403 protected reads. Separate `host-official-vuxUxn` qualifies the bounded official core; `host-official-7Dnuif` qualifies the shared lab path. Complete remaining core negatives/gradebook and the human academic walkthrough; preserve historical failures and broader gates, not a general HMR correction or completed human milestone |
| `CS-HOST-SUBMISSION-INTENT`, `CS-HOST-MONACO-WORKER-BOOTSTRAP`, `CS-HARNESS-MEMBER-SESSION-LIFETIME` | bounded host/harness corrections qualified by four real official flows; preserve the original failed candidates and affected regressions. No Emception or authentication policy change; full technical/access/concurrency negatives remain open |
| `CS-REVIEW-EMPTY-DELTA-WARNING` | bounded 03-B2 repair qualified: empty editable delta is explicitly an unchanged frozen starter; absent/malformed response is rejected by the existing adapter parser. Preserve the [feedback evidence](../../../testing/coding-grading/feedback-application-evidence.md), read-only/source/score guards and separate human/failed-editor acceptance |
| `CS-EMCEPTION-VFS-DIRECTORY-REMOVAL` | B2-B/B3 stay unfinished and mixed-layer removal unsupported; broader storage work is not the next action unless a required flow demonstrates the dependency; unsafe deletion is never a workaround |
| `EMC-GAP-003`, `CS-RUNTIME-GRAPHICS`, `CS-RUNTIME-CAPABILITY-MATRIX`, `CS-EMCEPTION-ARCHIVE-CATALOG`, `CS-RUNTIME-WASI-FILES`, `CS-RUNTIME-FUNCTION-ABI`, `CS-EMCEPTION-DUPLICATION-REVIEW` | keep broader gates open; selected function/I-O/artifact proof decides concrete impact. Missing required behavior or an affected IDE regression blocks immediately; unrelated combinations do not expand the core prerequisite list |
| already qualified input, budget, lifetime, imports, strict lint and memory-observer slices | preserve exact evidence and rerun affected regressions on changed source/artifacts; no repeat investigation solely because whole EMC03 remains open |
| `EMC-GAP-001`, `EMC-GAP-002`, `CS-INSTRUCTOR-OPTIONAL-CONTROLS`, `CS-HOST-OFFLINE-PREFERENCES` | retain existing explicit product deferrals and the nonpassing CS-ADR-050 exception; do not broaden that exception to submission, security, grades or core errors |

Full checkpoint/UX/E2E completion still requires its mandatory gates. The basic
milestone needs all required two-family cases, human evidence and safety gates;
it is not a synonym for completing this entire register.

Keep separate: confirmed defect, unverified combination, unavailable extension,
product proposal and scoped correction awaiting regression. Record actual state
(`open`, `partial`, `unverified`, `unavailable`, `proposal`, `review-required`,
`regression-required`, `fixed`)
and technical/human review independently. Generic in-scope repairs already have authorization. A planned fix or local pass is not full
production/official acceptance. Human review controls canonical capability status.

Every entry needs its existing/stable ID, expected versus observed behavior,
reproducer and evidence location/hash, affected personas/consumers, owner,
repair scope/authorization, subplan, independent oracle and final disposition.
Ignored local reports are not portable artifacts: preserve sanitized source
fixtures and acquisition commands in the existing harness before relying on
them in CI. If an archive is absent, reproduce it; do not fabricate prior proof.

Core grading errors, privacy/access failures, mutable frozen submissions,
incorrect release or overlapping/leaked active execution block the affected
03/04 gate immediately. Registering them here cannot waive that block.

## Confirmed defects and unfinished proof

Current 03-B1 official qualification: [cancellation evidence](../../../testing/coding-grading/cancellation-application-evidence.md)
passes all 21 cases/eight flows and eight unchanged practice cases. Its three
request-error log entries do not repair `CS-HOST-REQUEST-ERROR-PRIVACY` or prove
three separate disclosures. The earlier 19-case/native/backend rows retain
their original source/scope; they are not freshly rerun by this harness slice.

| ID / state | Owner and observable finding | Required disposition / subplan |
| --- | --- | --- |
| `CS-SURFACE-FUNCTION-DIRECT-PROGRAM` / visible command, execution unqualified | Coding-surface capability/presentation owner: inspected function-only frozen responses still show an enabled standalone Run program command. CS-ADR-095 qualifies real function execution through the full test harness; it does not execute this separate command or prove standalone main composition | Phase 05: define the optional direct-program shape and truthful availability for function contexts, consuming public SDK behavior as appropriate. Do not infer success from the enabled control or invent a main in this proof. Basic function grading continues through the independently qualified test harness; any actual wrong result, unsafe mutation or leaked worker remains a current core defect, not covered by this limited scope |
| `CS-SURFACE-REVIEWER-LOCAL-OUTPUT-UX` / observed limited presentation follow-up | Coding-surface reviewer output, not the compiler: inspected `host-official-YcW604` views show long unrounded millisecond values, visually unseparated console channel buttons and a batch-input field revealed only after starting the program view. The header retains a computed preview value when switching to program output, where the test-results-only nonofficial footer is no longer displayed. Real controls/output and academic isolation still need the complete current oracle, not visual inference | Phase 06: make local estimate/nonacademic scope persistent and unambiguous, format durations, style/space the channel modes and expose input before the first run. Retain exact frozen source, real stdin/stdout/stderr, accessible tabs, worker cleanup and no automatic academic mutation. This is not a core failure waiver or human UX approval; blocked commands, wrong results, disclosure and leaked execution remain immediate 03/04 obligations |
| `CS-HOST-STALE-REVIEW-RECOVERY-UX` / observed limited presentation follow-up | Shared reviewer host: inspected `host-official-vRlSAF` conflict/reload captures expose the backend's technical evidence-key wording, a stale queue count/history until reload and no dedicated canonical-result recovery action. The conflict is visibly reported, unsaved feedback remains and actual browser reload recovers the first finalized result; exact academic/API acceptance belongs to the current complete oracle, not these images alone | Phase 06: provide understandable conflict context and an explicit recovery path without silently discarding edits, retrying altered feedback into another round or changing grading policy. Keep fail-closed conflict rejection, the first canonical result, one round, withholding and subsequent authorized release. This does not defer an overwrite, missing error, lost draft, inaccessible recovery or disclosure; those remain current 03/04 failures |
| `CS-SURFACE-FUNCTION-DIAGNOSTIC-DETAIL` / observed limited diagnostic presentation | Public SDK compact function harness, doctest parser and surface presentation: `host-official-DpbvB3` shows an exact failure-count summary rather than expanded actual/expected values. The harness prints a compact CHECK expression, while the parser consumes standard location/expansion lines. No wrong official score or missing failure outcome is observed | Phase 06: improve actionable function diagnostics through generic SDK contracts and presentation as needed, retaining scalar types, redaction and independent consumers. CS-ADR-095 must record summary versus value diagnostics truthfully and reject fabricated values; its first observer's unjustified `999` expectation remains a preserved failure. Actual compiler/runtime categories, scores, release and privacy are not waived or deferred by this limited UX finding |
| `CS-HOST-ID-ONLY-COURSE-POLICY` / bounded owning-domain repair locally qualified | Courses `ProgramContentController.AuthorizeCourseContentAsync`, not platform policy or Emception. Actual `host-official-vmg9ya` returns learner-definition HTTP 200 in the verified foreign Member context. The helper fabricated an ID-only Program, losing the stored tenant/creator before the existing contextual policy. No reference/private-test/released-score or other-user disclosure, nor an actual write bypass, is inferred from that GET | CS-ADR-094 / 03-B3: retain failed candidate/nine REDs. The stored-course helper denies missing resources and propagates source failures. All 1,257 Courses tests, strict solution build, 480 security selections and affected web gates pass. Complete official `host-official-iZT1Sf` / practice `host-solving-khGFkM` qualify 32 tenant API/40 UI denials before/after actual release, with final 66/31 hashes, exact private candidates and owned cleanup in the [ledger](../../../testing/coding-grading/other-tenant-release-evidence.md). Broader authoring/gradebook access, human/CI, C3 and shared logging remain open; no platform/auth rule, schema, SDK or canonical change |
| `CS-HOST-TENANT-LEARNER-AGGREGATE` / bounded owning-domain repair locally qualified | Learning.Workspaces projections, Assessments learner tasks and Courses' own-progress read, not Emception or a missing SSR header. The same Member's actual foreign-tenant API returned original dashboard/workspace/search/tasks with or without its header while canonical course access denied them. Natural content navigation separately used unguarded `GetMyProgress`. Independent REDs precede consuming the existing Learn port in these owners, retaining legitimate global courses, actor resolution and 401/404 contracts. No new tenant/auth policy, schema or SDK change; no released-score, other-user or reference-solution exposure is inferred from the answer-free diagnostic | CS-ADR-093 / 03-B3 / E2E-03/04: original `host-official-BRCvNF` / `host-solving-iT58Bo` retain 21/eight cases, scoped reads/home/content gates and 65/31 matching hashes. CS-ADR-094's [subsequent qualification](../../../testing/coding-grading/other-tenant-release-evidence.md) preserves these controls while adding the selected protected definition/API/UI and actual-release contrasts; it does not rewrite the earlier source. Public enrollment metadata remains distinct from academic progress; generic Join/Enroll is not new context-switch UX. Broader authoring/gradebook access, human/CI, C3, logging privacy and final 03/04 stay open. Preserve [the original observation](../../../testing/coding-grading/other-tenant-evidence.md#observed-learner-aggregate-scope-discrepancy) and [the causal ledger](../../../testing/coding-grading/learner-aggregate-tenant-evidence.md); no phase-06 access waiver |
| `CS-HARNESS-ACCESS-MEMBERSHIP-READ` / bounded self-read repair qualified | Code lab/harness owner; `host-official-EN5t1k` receives actual HTTP 403 while its preparation-only tenant Owner tries to discover another user's memberships. The current endpoint denies that operator read; no platform policy regression or broader intended operator contract is inferred | CS-ADR-092 uses the Member's own original-tenant self-read and confines Owner to the existing membership command. Learner A's original-runtime HTTP 200 versus actual second-tenant API-403 contrast passes in `host-official-MfuGef`, retaining all 21 cases/eight flows and ownership-checked archive cleanup. The isolated preparation guard distinguishes a retained human scenario from an owned failed prepare; broad crash/recovery acceptance stays open. [Evidence](../../../testing/coding-grading/other-tenant-evidence.md) retains the first failed source/candidate and separate real web reset; no authentication/authorization policy, schema or SDK change |
| `CS-HARNESS-CANCELLATION-PROCESS-IDENTITY` / bounded observer repair and application recovery qualified | official proof owner; `host-official-GYyUCy` cannot confirm its renderer because Chrome retitles child command lines into one argv field. A short actual-Chrome probe and independent retitled-process RED reproduce the harness defect; the selected worker/script and browser ancestor remain mandatory | 03-B1 / E2E-03/04: [evidence](../../../testing/coding-grading/cancellation-application-evidence.md). The observer recognizes a complete renderer flag beneath the owned browser, tracks PID/start identities and never sends signals or reads environments. Deadlines stay 30/10 seconds. Eight observer controls and the full 21-case `host-official-YDtkvA` pass; both authenticated cancels preserve academic state and recover the same intent through release. The unchanged eight-case practice replay and 42 source/built comparisons pass. Keep the failed report/nonpassing candidate. No new official Cancel button, SDK/backend/schema/dependency change, canonical/human promotion or privacy/C3 waiver |
| `CS-HARNESS-CANCELLATION-ARGV-FALSE-POSITIVE` / strict repair and whole-host replay qualified | official proof owner; the 03-B3 control sweep exposes `2 !== 3` because an eval argument contains renderer-looking text before a renderer exists. A deterministic no-renderer fixture independently reproduces acceptance instead of the expected rejection | [UI-access evidence](../../../testing/coding-grading/ui-access-evidence.md#cancellation-oracle-regression-found-by-the-auditor). Accept only an exact argv flag or the browser family's single retitled argv[0], preserving the actual ancestor, PID/start checks, process counts, deadlines and read-only observer. Nine controls and the final 78-control sweep pass. Both complete current hosts and 43/31 hash comparisons pass. Preserve the failed sweep, interrupted run and normal web-lab reset. No product/SDK/IDE, authorization or grading-policy change |
| `CS-HARNESS-PRIVACY-TEARDOWN` / finite lifecycle repair and whole-host replay qualified | official/practice harness owner; `host-official-WG4Atj` exposes previous-page body eviction and `host-official-kl274k` completes all 36 UI denials but reads a late body after context closure. Neither failed source becomes passing. An initial all-started barrier then fails practice on an unanswered fetch; its exact application initiator is unproved | [UI-access evidence](../../../testing/coding-grading/ui-access-evidence.md#practice-regression-and-finite-observation). Isolate each denied destination, end completed-response observation, drain registered body reads, then close. An unanswered request is not an inspected body. Three real-Chrome controls preserve delayed reads, marker detection, actual errors and terminated-worker behavior. All 78 controls and complete current `host-official-S9nYHu` / `host-solving-EtOp15` pass with 43/31 matched hashes. No exception filtering, product/SDK change or waiver of shared instrumentation privacy |
| `CS-HARNESS-EDITOR-READINESS-CLOCK` / independent RED, minimal repair and whole-host replay qualified | official/practice harness owner; `host-official-xWUrU3` stops at a five-second Monaco assertion on reload. The inspected capture shows lazy loading, not an observed module failure. A real-Chrome delayed-editor control independently fails at that default | [UI-access evidence](../../../testing/coding-grading/ui-access-evidence.md#lazy-editor-readiness-clock). Share the existing single 120-second preparation deadline across workspace, actual Monaco and enabled command. Never reset it per check, accept an absent editor or increase program/compiler/executor deadlines. All 78 controls and both complete current hosts pass. Eighteen real official observations take at most 1,519ms in this replay; do not infer when the earlier failed editor would have finished. Preserve the failed report/nonpassing candidate. No product/SDK/IDE/dependency change |
| `CS-HOST-DENIAL-RECOVERY-UX` / observed nonblocking UX follow-up | web route-boundary owner; inspected authorized-test captures show the existing default 403 page without contextual recovery links and English copy on an explicit Portuguese route. Access is denied; no private editor or grading controls are visible | Phase 06: assess contextual return navigation and localized denial copy without weakening access. [UI-access evidence](../../../testing/coding-grading/ui-access-evidence.md#final-current-source-qualification) records the inspected current captures; denial qualification is not human UX approval. Blocking reviewer identity, permission enforcement, narrow-layout issues and shared logging privacy cannot inherit this limited deferral |
| `CS-EXECUTOR-BUDGET-DIAGNOSTIC` / bounded repair and application recovery qualified | owned executor/CodeAdapter; the budget owner and Playwright error boundary previously reduced program/preparation/output overruns to a generic failure. D-04-18 now preserves a closed owner-issued category, never guessed from student text, and maps only validated pairs to safe no-grade messages | 03-B1 / E2E-03/04: [timeout evidence](../../../testing/coding-grading/timeout-application-evidence.md) records independent REDs, 21 native controls, ten actual C# transport controls and strict units. `host-official-pJ0SXz` passes all 19 cases/eight flows; both TIMEOUT cases preserve academic snapshots and complete corrected-code review/release. The unchanged eight-case practice regression, 77 source/built comparisons, full solution build, mandatory security, strict types/lint and owned cleanup pass at that source. CANCEL was still open there; its subsequent qualification is linked above. Shared-host privacy, failed C3 and human/CI closure remain open. No SDK/IDE, receipt-version, database-schema/migration or generic grading-policy change; no canonical promotion |
| `CS-HARNESS-LAB-PERSONA-OWNERSHIP` / bounded repair and host replay qualified | Code lab/harness owner; the preceding COMPILE/RUNTIME driver enrolled two Members outside the protected shared lifecycle, violating its unchanged architecture test. The lab now records/prepares/verifies all four learners in one manifest-owned course; the official driver only authenticates those accounts | 03-B1 / E2E-02/04: [evidence](../../../testing/coding-grading/timeout-application-evidence.md#shared-lifecycle-repair-found-by-adjacent-regression). All 44 lab controls and the actual 19-case official/8-case practice replays pass, including unchanged architecture, exact actor/course enrollment, outsider exclusion and fail-closed storage. No retained manifest existed; incomplete recorded ownership is preserved rather than automatically migrated/deleted. Keep the initial failure and current source identities; do not restore a second seeder or weaken the guard |
| `CS-EMCEPTION-VFS-DIRECTORY-REMOVAL` / partial, D4-A/B1/B2-A qualified | Typed removal preserves cache until backend confirmation. Original `EMC-FS-RMDIR` passes; its initial failure remains `emception-strict-sdk/d4-original-directory-failure.json`. B2-A adds single-mutable-owner routing: ten real cases in `overlay-directory-removal/browser-EVjRPE`, 21 core controls, retained 17-case B1 proof `persistent-directory-removal/browser-l3vEZV`, D4-A `directory-removal/browser-HJqZO9` and nine native IDE controls `input/browser-6oQRT4` | DIRECTORY-REMOVAL-CONTRACT.md / CS-ADR-077/078/079. Next B2-B must coordinate independently mutable namespaces; B3 must qualify the native bridge before EMC03. Default `/tmp` and `/home` remain explicitly unsupported and retain data. These SDK/IDE proofs do not qualify real WASM persistent rmdir. No false success, file-delete widening, frozen artifact edit or polishing deferral |
| `CS-EMCEPTION-PRODUCT-COUPLING` / partial, extraction qualified | GameGuild executor integration owner; EMC01-A/B/C qualify the worker/build/mapper in `grading-executor-code`, actual backend invocation, consumer/CI migration and old product-source retirement | Authentication's prior external failure was corrected separately in `bfdb5c5115`. Final native controls pass 12/12, backend probe 3/3, migration 28/28 and retained UI 27/27; archived identities are unchanged. CODE-EMC-01 passes. Complete independent-consumer/IDE acceptance remains EMC03; no actual host cycle or historical-backend support is inferred |
| `CS-RUNTIME-STDIN-TRANSPORT` / partial, SDK and owned batch repair verified | Emception browser SDK owner; finite input now travels as copied raw bytes without SAB; interactive input retains its shared channel and rejects unavailable transport explicitly | CS-ADR-057: strict contracts, 22 focused controls, 20 real browser observations with/without isolation and public IDE terminal/Enter proof pass. Preserve the initial CR normalization failure and subsequent raw repair. Original application A3 and complete independent-IDE workflows remain separate; no universal no-COI promise |
| `EMC-GAP-003` / partial, source/candidate cleanup verified | Emception SDL artifact owner; canonical SDL 3.4.2 source now owns and removes its exact three document mouse callbacks; unknown shapes fail and the source/port controls pass 14/14 | CS-ADR-063: candidate `graphics-yDKHU4` passes five cycles with 15 listeners, exact pixels/input/channels, zero workers and the original resource bounds; unchanged default `graphics-LzReND` still fails at 18/21/24/27/30. Preserve earlier failures and RSS-observation finding. This is a verified local candidate, not an updated default/release or broad leak-free graphics claim; EMC03/host/capability acceptance remains required |
| `CS-RUNTIME-UNRESOLVED-IMPORT` / EMC02-B bounded repair qualified | Emception SDK and coding integration owners; only declared native WASI/environment imports resolve, absent entry fails and constructor errors/exits are preserved | CS-ADR-058: 37 focused WASM controls, nine compiled execution observations, three actual no-receipt failures and all 12 frozen controls pass; actual backend also refuses unavailable capability after entry. Keep all earlier false-success/zero-grade receipts as failed evidence. EMC03 and part 04 retain regression and the relevant capability review; no compiler/preset or arbitrary zero-return fallback |
| `CS-RUNTIME-GRAPHICS` / partial | coding-surface owner; public SDL canvas renders, but native WASI execution does not execute the required callbacks; local port is not production/official graphics acceptance | EMC02-C1/EMC03 and affected part-03 host gates: use public canvas lifecycle, preserve explicit unavailable official combinations and prove affected host UI before enabling; no invented visual judge |
| `CS-RUNTIME-REPEATED-EXECUTION` / partial, EMC02-C3 bounded native proof qualified | Emception SDK/runtime owners; 39 oracle controls and ten actual public-package observations prove one warm-up plus five full C++ builds on the same live worker, exact outcomes, bounded RSS/page heap, cancel/rerun/replacement/unmount and zero orphan workers. No additional SDK production repair was needed | CS-ADR-061: complete 36-command closing qualification passes. Keep C1's failed graphical oracle for affected graphics/full-checkpoint acceptance, not as a blanket textual-core prerequisite (CS-ADR-081). EMC03 and part-03/04 consumer gates retain required regressions; longer workloads or new environments need their own stated scope; this is not general leak freedom, low absolute memory or a canonical capability promotion |
| `CS-RUNTIME-CAPABILITY-MATRIX` / broader matrix unverified | coding-surface owner; the full family/language/environment/output matrix is not certified by the bounded C++/WASI and SDL proofs. EMC02-B explicitly rejects unavailable catchable C++ exceptions/timezone through the SDK error channel, never a fake successful value or numeric grade | EMC02-D inventory and EMC03/part-03/04 gates: actual checks for each offered combination; unverified options remain unavailable, not silently converted to WASI. Dormant known runtime imports may load valid C++ streams, but calling unavailable operations stays an error until a separately specified implementation exists |
| `CS-RUNTIME-PROGRAM-START-BUDGET` / EMC02-B bounded parity qualified | coding budget consumers with Emception SDK owner; owned program, preview and official guards use actual program entry, preserve pending stdin and reject invalid observations/timeouts; aggregate capture/stream bytes stay bounded without double counting | CS-ADR-055/058: contract-first RED/GREEN, 438 surface tests, 15 actual native controls, four backend controls and six real local-port cases pass, unchanged five-second fixtures and bounded 120-second preparation. Keep EMC03/part-04 regression and earlier old-worker 11/12/extracted-browser 9/12 failures; this is not full capability/IDE/A3 acceptance |
| `CS-EMCEPTION-STRICT-LINT` / qualified, D3-C1/C2/C3 | Emception SDK owner; initial 105-file inventory (25 errors/9 warnings) and C1/C2 evidence remain intact. C3 repairs React acquisition/subscription and terminal ownership, removes an unused dock fallback, and assigns lint to a portable SDK configuration. Current same 105 files: zero errors/warnings. Every enabled non-Next rule and option retains exact parity | STRICT-SDK-CONTRACT.md and CS-ADR-076: 13 real-browser lifecycle controls, eight lint-policy controls, six builds/typechecks, full SDK regressions, nine fresh native IDE cases, 448 surface/27 retained-UI tests pass. No inline suppression, weaker general rule or new runtime dependency. Separate directory-removal, filesystem/ABI/artifact and EMC03 work remains mandatory; lint qualification is not full SDK behavior acceptance |
| `CS-EMCEPTION-DYNAMIC-IMPORT` / D3-B2 bounded repair qualified | Emception browser owner; actual public ToolRunner reproduces Turbopack's failed valid-module execution and Vite's unreleased runtime URLs. The owning loader now preserves native import and releases its own URL graph/VFS references after awaited evaluation | CS-ADR-073: 28 actual Vite/Turbopack page/Worker cases, all SDK regressions and nine real IDE cases pass. Two redundant inner dynamic imports are removed; actual authoring has no ineffective-import diagnostic. Preserve the visible standalone IDE main-entry composition advisory and Node facade compatibility. No module-cache/RAM promise, original host or EMC03 acceptance is inferred |
| `CS-EMCEPTION-ARCHIVE-CATALOG` / partial, source/public-consumer repair qualified | Emception artifact/VFS owners; D1 corrects UTF-8 USTAR name/prefix encoding and reading, invalidates the bundle recipe cache and validates selected file integrity before cache/module side effects. The retained `emscripten-core` still has its 16 lost names; the SDL candidate explicitly reports that old defect | CS-ADR-064/ARCHIVE-CONTRACT: original RED 28/32; focused 63/63; seven real public IndexedDB observations including all 16 affected names with synthetic exact-content fixtures; complete SDK/consumer and fresh 37 SDK/nine IDE/15 official native controls pass. Retained manifests/bundles and historical C1 sources stay intact. Regenerate from verified actual canonical sources before claiming a complete catalog or selecting a replacement release; no suffix/content inference, automatic default promotion or RSS acceptance |
| `CS-EMCEPTION-RSS-OBSERVATION` / bounded observer repair qualified | Emception browser proof owners; matched native-only clang reproduces post-Worker RAM growth without SDK imports. Actual V8 optimization scopes continue up to 14.963 seconds after deletion. Early samples measured unfinished native work, not comparable idle retention | CS-ADR-071: fixed CPU-only idle synchronization, no RSS-selected timing. Exact frontend, full compiler/canvas isolation and actual graphics pass five cycles with original 128-MiB and owned-cleanup bounds; reachable 512-MiB allocations still fail, live Workers are refused, retained SDL still fails listeners. Original early failures remain intact. Transient compiler RAM is not reduced; EMC03 and host lifecycle regression remain required |
| `CS-HOST-SUBMISSION-INTENT` / bounded host repair qualified | Learning submission owner; the old state-only guard permitted delayed duplicate capture, and unconfirmed retries could recapture changed files. Host now freezes the canonical response/key once, matches the exact receipt, invalidates late actor/context callbacks and disables submitted local-draft restore | CS-ADR-082 / UX05-B/C: behavioral RED precedes the repair; 326 host regressions and `host-official-vuxUxn` qualify four real lost-ack/retry flows, one attempt/round, frozen review after republication, withholding and new-session released results. No backend/schema/SDK change. Preserve `host-official-eDDjNx`'s byte-input failure and broader concurrency/access negatives; no canonical capability promotion |
| `CS-EXECUTOR-STUDENT-OUTCOME-CATEGORY` / bounded repair and application recovery qualified, full 03-B1 open | owned executor/CodeAdapter; the old boolean receipt lost compile/link/runtime categories before released feedback. D-04-17 preserves their score contribution while requiring closed student outcomes; unavailable/cancelled/incomplete execution produces no receipt | [Technical/recovery evidence](../../../testing/coding-grading/technical-recovery-evidence.md): independent RED, TS/C# contracts, 21 native and ten C#-transport controls pass. The [application evidence](../../../testing/coding-grading/technical-application-evidence.md) qualifies both families' COMPILE/RUNTIME; the [submission extension](../../../testing/coding-grading/submission-application-evidence.md) adds both SUBMISSION cases with 24 HTTP rejections and valid recovery. The [worker extension](../../../testing/coding-grading/worker-application-evidence.md) qualifies both WORKER cases in its recorded 17-case oracle; retain its failed attempts/source identities. The subsequent [timeout extension](../../../testing/coding-grading/timeout-application-evidence.md) qualifies both TIMEOUT cases in its recorded 19-case oracle. The current cancellation qualification linked above adds both CANCEL cases while retaining all preceding flows and unchanged practice. No new Emception/IDE, platform/database-schema or generic grading production change; no canonical promotion or full-B1/03-B closure |
| `CS-HOST-REQUEST-ERROR-PRIVACY` / bounded shared-hook repair locally qualified | shared web observability owner; the original `instrumentation.ts` logs/forwards the whole request, and a destination-stream error during `host-official-Limng6` exposes a synthetic session cookie in raw local output. Browser/academic oracles pass but do not audit all server logs; the stream-abort cause remains unproved | Preserve [original sanitized evidence](../../../testing/coding-grading/technical-recovery-evidence.md#additional-host-observation-not-waived): `host-official-WQZOlo` passes 13 academic cases with five request-error entries, `host-official-ufB165` passes 15 with four, `host-official-Eb0I09` passes 17 with three, and `host-official-yhJAJq` requalifies 17 with four. Those sources did not repair or waive the leak. CS-ADR-097's [current qualification](../../../testing/coding-grading/request-error-privacy-evidence.md) records independent console/telemetry REDs, the typed allowlisted report and identical safe delivery-failure fallback, 22 hook tests, actual browser portability, 104 controls and 380 web regressions. Complete official `host-official-xR7fUx` / practice `host-solving-t8YBWx` and exact audit/re-audit retain 21/eight cases, 84/33 hashes, 188/40 captures and owned cleanup. Three actual hook events keep known kind/fingerprint/static context without raw request or diagnostic values. This qualifies the identified hook, not unrelated loggers, a stream-cause attribution, C3 or whole-03/04 safety acceptance. Historical raw logs remain private mode 0600; no canonical promotion or environment/UI deferral |
| `CS-HOST-MONACO-WORKER-BOOTSTRAP` / bounded host repair qualified | Learning editor/grader owners; `host-official-orozFN` records eight browser errors because default Monaco blob imports root-relative Next worker assets. Existing authoring configuration already supplies explicit module workers, but learner/grader did not install it | Reuse the existing bootstrap before those consumers mount. Worker-config RED/GREEN, shared contracts, full/isolated types and closing `host-official-vuxUxn` plus unchanged A3 `host-solving-QrGu39` pass with zero browser errors. No Emception/IDE/assets/bundler fallback or authentication change; full failed-worker transport settlement remains a separate finding |
| `CS-HARNESS-MEMBER-SESSION-LIFETIME` / bounded harness correction qualified | Real-host test owner; repeated independent browser credentials exceed the existing five-concurrent-session cap and revoke the test's oldest raw API session. `host-official-orozFN` retains its genuine 401, not evidence of a platform authentication defect | Renew the owned API credentials at phase boundaries and revalidate the same Member actor/tenant/role; do not retry a failed 401, raise the cap or alter auth/MFA. Closing four-flow official proof passes with this test lifecycle. Authentication 4,763 and Authorization 2,815 regressions pass unchanged |
| `CS-LAB-PRIVATE-EXECUTOR-IMPORT` / bounded correction qualified | Code lab owner; the first server fixture/preflight imported executor-only metadata from app source, violating the existing consumer boundary even though the module was server-only | CS-ADR-083: preserve `/tmp/coding-lab-boundary-red.log` and interrupted `host-official-JuopOR`; consume public `@game-guild/coding/contracts`, never relax the rule. All 19 unchanged consumer controls and `host-official-7Dnuif` pass; no SDK or dependency change |
| `CS-LAB-OWNED-RESET-RECOVERY` / bounded correction qualified | Code lab owner; a lost course-create receipt could orphan owned resources, and a corrupted assessment pointer could target another content | Independent RED controls precede exact creator/marker/slug recovery and whole-graph remote ownership validation before destructive API commands. Strict private manifests and exclusive locks retain partial failures. Twenty-three Code controls and closing protected-lab reset pass; broader crash/environment-recreation cases remain separate |
| `CS-LAB-RESET-DIALOG` / bounded host correction qualified | Shared grading lab owner; the confirmation stayed open after reset and left the success/error alert in an inert region. The interrupted run's owned course was removed, but its observer could not see that result | Preserve `/tmp/coding-lab-owned-recovery.log` and dialog RED. Control open state in the lab and close on dispatch; do not modify shared UI primitives or bypass accessibility locators. All 42 lab regressions and the final real UI reset pass; broader WCAG/human approval is not inferred |
| `CS-LAB-INTERRUPTION-RECOVERY` / partial | Code lab owner; normal operation/error locks release and the observed owned SIGINT left no lock, but arbitrary process death or local tenant/database recreation does not yet have a qualified automatic recovery path | E2E-02: retain strict manifest/actor/tenant guards and actionable stale-lock diagnostics. Confirm a dead owner before any lock removal; do not erase a manifest, adopt a different actor, recreate accounts on verify/reset or silently abandon remote resources to produce a pass |
| `CS-REVIEW-EMPTY-DELTA-WARNING` / bounded repair qualified | Learning reviewer host owner; the original `host-official-vuxUxn/standard-io-incorrect-ready.png` warning mislabels valid unchanged starter code. An independent copy/reader RED precedes neutral wording and reuse of the strict current adapter parser; deliberately empty changed files remain changed | `host-official-Vofdje` passes all 21 cases/eight flows and both families' changed/unchanged/read-only observations, with actual note captures in both themes. Source/score/round/release guards remain intact. [Evidence](../../../testing/coding-grading/feedback-application-evidence.md); no SDK repair, canonical/human/full-host theme or actual failed-module transport acceptance is inferred |
| `CS-REVIEW-READ-REJECTION` / component repair qualified; real failed-read transport unqualified | Learning reviewer host owner; an independently rejected runtime read leaves the old viewer loading and produces an unhandled rejection. The accepted current reader must expose a failure instead of treating it as an empty response | 03-B2 adds a guarded rejection handler after a selected RED and passes the complete reviewer/host regression. This is no retry, grading-policy change, global preference repair or real failed-module/transport acceptance. [Evidence](../../../testing/coding-grading/feedback-application-evidence.md) |
| `CS-HOST-GRADER-DARK-CAPTURE` / not reproduced in bounded supported-theme path; no general cause/fix | Learning reviewer host/theme control owners; the earlier weak dark text followed temporary root-class switching without updating provider/preference context | `host-official-PlCsTr` uses supported menu actions and reload in the actual authenticated context: enabled score/feedback foreground contrast is 19.798:1 light and 17.106:1 dark in both families; inspected history is legible. [B3 evidence](../../../testing/coding-grading/navigation-access-evidence.md). No shared theme repair, placeholder/disabled-control/full-host or human accessibility approval is inferred; retain the original controlled observation |
| `CS-HOST-REVIEW-BACKLINK` / bounded repair qualified | Learning reviewer navigation owner; normal/empty SpeedGrader and queue-error links target the removed dashboard submissions route | Three independent component REDs precede changing only their targets to the existing workspace route; all 15 shell/route controls pass with capability and missing-context guards retained. `host-official-PlCsTr` proves normal actual Grade/Back/reopen for both families/locales within the complete 21-case oracle. Actual empty/error UI acceptance is not inferred. [B3 evidence](../../../testing/coding-grading/navigation-access-evidence.md); no SDK or proxy repair |
| `CS-HARNESS-REVIEW-NAVIGATION` / bounded repair qualified | Existing official browser driver; three retained nonpassing entries reveal a public-versus-author-qualified slug expectation, a streamed-redirect race and persisted locale between course journeys | CS-ADR-087 consumes the actual route helper, exact supported locale variants, redirect settlement and explicit locale entry. Independent Chrome RED/GREEN includes English -> Portuguese -> English in one context. Final `host-official-PlCsTr` passes all 21 cases/eight flows; `host-solving-VOlgmH` passes all eight practice cases at the same captured sources. Preserve the failed reports and early preflight; no product alias/locale/auth contract change or isolated-fixture academic acceptance |
| `CS-HOST-REVIEW-PICKER-LABEL` / bounded repair qualified | Reviewer shell owner; `host-official-PlCsTr` exposes raw queue indices in the closed picker. Independent individual/group/keyboard component REDs confirm the missing value/label mapping required by the installed Base UI Select | CS-ADR-088 supplies `items` in the existing shell without changing the shared Select. `host-official-gnUab3` passes all 21 cases/eight flows and four family/locale selection rows with real queue actor, frozen source/score, keyboard, reload and unchanged academic snapshots. Inspected names are identifiable; fixed-width metadata can truncate and broader group/narrow/human UX remains unqualified. [Evidence](../../../testing/coding-grading/reviewer-selection-evidence.md); no grading/permission/SDK change or broad phase-06 deferral of core identity |
| `CS-HOST-REVIEW-SELECTION-RELOAD` / bounded repair qualified | Reviewer shell owner; independent next/keyboard REDs preserve the previous `submission` while changing `nav`. The server prioritizes submission identity, so a direct-link reload can return to the previous learner; no wrong academic mutation is claimed from the earlier reports | Keep an existing submission query aligned with the selected queue item and preserve positional/context parameters. Server priority and authorization stay unchanged. `host-official-gnUab3` proves both families/locales' keyboard switch to distinct frozen code/score, reload and return with both snapshots and queue unchanged in the whole 21-case oracle. Component controls retain previous/next wrapping, missing optional ID, empty/error and route guards. [Evidence](../../../testing/coding-grading/reviewer-selection-evidence.md); full concurrent-queue, narrow/console and human acceptance are not inferred |
| `CS-HOST-REVIEW-NARROW-CONTAINMENT` / bounded repair qualified | Reviewer shell owner, not the SDK. The preserved first narrow application capture shows compressed side-by-side source/grading panels; its hit-test failure does not identify an exact locator. An independent component RED confirms the shell's fixed horizontal orientation | The existing mobile hook, same panel instances, bounded header controls and contained viewer scrolling pass 20 shell controls and four actual narrow family/locale identity/reload/recovery observations. `host-official-flamV3` retains all 21 cases and `host-solving-3SMHKT` all eight practice cases, with 51/31 source/built hashes audited after final regressions. [Viewport evidence](../../../testing/coding-grading/reviewer-viewport-evidence.md); no grading policy, authorization, Emception change or broad human UX approval |
| `CS-HARNESS-REVIEWER-GEOMETRY` / bounded observation repair qualified | Owned browser observation. A whole Monaco source line may legitimately exceed the editor width, so source-line rectangle fitting is not a valid editor-frame oracle. The first failed run did not identify its obscured locator; do not retrospectively claim this exact target caused that failure | Complete rendered source comparison remains; a contained editor frame and hit-testable source token are required. Real-Chrome counterfactuals and the complete actual 21/eight-case host replays pass. Static role labels identify failed command observations without copying code or user identity. Preserve the first failed candidate and exact source identities; isolated controls do not independently establish application acceptance |
| `CS-HOST-NARROW-FLOATING-CHROME` / observed nonblocking UX follow-up | Shared web-host/development chrome owner, not Emception. Inspected current narrow captures show floating global/development controls over lower-edge labels; this is not a measured obstruction of the separately hit-tested form/command centers | Phase 06: review reserved space and overlay integration without hiding controls from tests. Current narrow scroll/hit-test assertions pass, but do not imply all labels or human UX are approved. Any actually blocked required command remains blocking in 03/04, not covered by this limited follow-up. [Viewport evidence](../../../testing/coding-grading/reviewer-viewport-evidence.md) retains the captures and exact scope |
| `CS-SURFACE-DURATION-PRECISION` / observed presentation defect, repair pending | coding-surface results owner; `host-official-ufB165/function-submission-rejected.png` displays local durations such as `16550.305000007153ms`, exposing raw fractional precision rather than a scannable value. No claim about the duration's preparation/program components is inferred from the screenshot | 06 result presentation: define readable units/precision and regress finite/zero/large durations in both themes and narrow layouts without changing measured values, runtime budgets, expected output or official scores. Retain the [application evidence](../../../testing/coding-grading/submission-application-evidence.md); this is not an SDK defect, core grading failure or human UX approval |
| `CS-HOST-PROTECTED-CODING-READ` / bounded read repair qualified | Learning host/access owners; the old CourseContentManage rule excluded creator access, unlike the draft's contextual Edit gate. Full read now uses that same existing capability. The client requires token/selected tenant, forwards both together and preserves access/transport/malformed-data failures | 1,239 Courses tests include the real evaluator/filter controls for owner, editor, enrolled learner, outsider, publisher/reviewer-only and cross-tenant denial. `host-solving-QGoLuh` proves actual Member owner 200/learner 403 for both families, plus eight unchanged solving cases. Full solution build, web types and affected security regressions pass. Retain failed candidates and baseline lint; no platform policy/SDK/schema change, full UX05/06 or official grading acceptance is inferred |
| `CS-HOST-TURBOPACK-WORKER-COEP` / bounded host repair verified | Web configuration owner; isolated learner routes could not boot the Turbopack shared worker bootstrap because its HTTP 200 response lacked COEP. The old named-worker-only header rule missed this asset | Bootstrap-only COEP rule, actual HTTP control and seven config controls pass; old worker headers and nonisolated login/video routes remain unchanged. Closing `host-solving-RBdSya` passes all eight original cases with actual public/personal execution. Retain earlier boot failures; no SDK, artifact, bundler or timeout change, and no claim about every failed-boot path |
| `CS-HOST-LEARNER-HEADER-320` / bounded host repair verified | Learning shell owner; `host-solving-DiliWd` measures a 349 px document at a 320 px viewport. The mobile text brand competes with fixed header controls | Compact mobile brand retains accessible name and all header controls; 19 shell/accessibility controls and all 24 actual-host layouts in `host-solving-RBdSya` pass at 1440/390/320. No overflow suppression, hidden commands or relaxed assertions. This does not close the separate feedback-contrast finding or human visual acceptance |
| `CS-HOST-PUBLIC-ESTIMATE-CONTRAST` / partial; light-theme host repair visually verified | Learning feedback owner; original `host-solving-RBdSya` captures show nearly white estimate text on pale blue. PublicTestEstimateBanner now uses dark foregrounds in light mode and retains light foregrounds in dark mode, including the unavailable state | Actual light-theme mobile/desktop captures in `host-solving-QGoLuh` are legible. Separate dark-theme contrast measurement remains pending in the existing feedback/accessibility gate; this is not full visual acceptance. Keep estimates distinct from released grades. Do not infer the separate surface diagnostic colors were repaired |
| `CS-SURFACE-LIGHT-DIAGNOSTIC-CONTRAST` / bounded repair qualified | coding-surface owner; original fixed colors measure 1.74/1.90/1.53 against white. A first class-based repair exposes an independent 2.79:1 standalone-fallback regression. Final text mixes the consumer foreground with its semantic accent, preserving the original dark fallback when no token is supplied | All host/standalone stylesheet controls and `host-solving-KuLqnx` pass: eight original cases, twelve actual family/theme/state observations, minimum 6.96:1 and 36 captures. [Evidence](../../../testing/coding-grading/feedback-application-evidence.md) preserves both REDs and separates the final stylesheet qualification from official-source scope. No full-host/human UX approval, hidden failure, shared theme rewrite or SDK change |
| `CS-RUNTIME-BLOCKED-BOOT-SETTLEMENT` / observed failure, transport diagnosis pending | Browser runtime acquisition owner; under the missing-COEP host configuration, SDK acquisition had reached manifest parsing but did not settle before the 180-second host assertion. Cancellation/disposal waiting for that acquisition did not produce a visible failure before the browser context closed | The host header repair removes this demonstrated trigger, not every blocked-worker failure. Include a controlled worker-boot transport failure/cancellation in the existing UX05/part-04 technical negatives; diagnose the public SDK owner before proposing a generic fix. Do not increase student execution time, invent a zero grade or claim bounded failed-boot cleanup from successful runs |
| `CS-HOST-OFFLINE-PREFERENCES` / open; investigation explicitly deferred | global web preference owners; the real C3 offline control records uncaught Server Action fetch errors, although all eight functional authoring cases complete | user-approved CS-ADR-050: retain separate owner-scoped investigation; CS-ADR-062 removes its phase-05 assignment. Any later correction must pass the full authoring C3 regression; retain exit 1 and do not declare C3 passed |
| `CS-HOST-FAST-REFRESH-SUSPENSE` / historical failure, not reproduced in current A3; root cause unverified | web host/coding integration owners; earlier A3 canonical authoring repeatedly reloaded with uncaught Suspense-boundary errors, even with sufficient OS headroom. Current real owner/learner replays `host-solving-RBdSya` and `host-solving-QGoLuh` pass all eight original cases without these errors | Retain the actual-host regression and original failures. A recurrence blocks the affected core flow and needs correlated HMR/navigation/server evidence; do not claim a general durable HMR fix, filter errors, relax authorization or downgrade Turbopack. The protected-read repair is separately qualified in `host-solving-QGoLuh` |
| `CS-HOST-AUTHORING-STDIN-COI` / bounded batch repair and original A3 verified | Coding/Learning host routing owner; the original authoring run without COI observed silent EOF/empty stdout. The generic SDK and owned batch consumer now deliver exact finite input without requiring host isolation | Public real-browser `4 -> 0\n`/`4 -> 8\n` controls pass in both contexts; current `host-solving-RBdSya` also passes original teacher-preview and both learner-family cases. No authoring route isolation was added; the separate learner worker-header fix does not change batch transport. Interactive input retains explicit isolation requirements, EMC03/full capability gates stay open, and original failures remain recorded |
| `CS-RUNTIME-WASI-FILES` / unavailable | Emception textual WASI owner; `path_open` explicitly returns ENOENT, so creating files inside a student WASI program is not equivalent to the public compiler workspace's file API. UX05-A2's first file-return observation design failed closed, rather than accepting exit zero as a return | EMC02-D: review the actual SDK/runtime contract and retained requirements. A necessary generic filesystem repair is authorized with lifecycle/security/parity proof; an optional new filesystem capability needs a separate specification. CS-ADR-052 uses an owned framed console record instead; no runtime repair or filesystem support is claimed |
| `CS-SURFACE-PUBLIC-IDE-BARREL` / D3-B1/B2 bounded repairs qualified; host impact unverified | coding integration owner; existing core workspace subpaths avoid the IDE graph, and the two already-static inner SDK dependencies use direct imports. Actual authoring keeps external browser runtime acquisition dynamic and passes its ineffective-import oracle | CS-ADR-072/073: all 448 surface tests, strict types/lint and the public graph controls pass; retained UI passes 27 tests and independent IDE nine real cases. No payload/startup performance promise or public IDE export removal. The standalone IDE's conditional facade boot advisory remains visible; EMC03 and actual host regressions remain required |

### Current public entry and lint qualification

[ENTRY-POINT-CONTRACT.md](./ENTRY-POINT-CONTRACT.md) owns D3-A/B1/B2/C.
D3-A inventory, the minimum D3-B1 consumer repair and D3-B2 are qualified. Reports in
`apps/web/test-results/coding-surface-refoundation/bundling` preserve before
and after graphs, all Vite diagnostics and the failing 105-file SDK lint result.
The generic SDK module loader and two redundant internal import edges are now
repaired. Final module reports `vite-c0hrkJ`/`turbopack-MOLbA7` retain all 28
passing cases and exact hashes; original actual failures remain separate.
Independent IDE `browser-QJO88U` passes all nine cases. Its existing conditional
main-entry advisory, Vite's standalone client directives and npm/framework
advisories remain visible. D3-C1 now qualifies core types/capability dispatch,
with 303 core tests, public `tsd`, complete SDK/consumer regressions and fresh
real reports `browser-SsyXIF` (nine IDE cases) / `vite-885EsR` (14 SDK cases).
The C1 inventory is preserved under `emception-strict-sdk/c1-source-lint.json`.
D3-C2 now qualifies the browser filesystem types and runner composition with
26 public type assertions, 25 VFS controls and fresh `browser-i5DWxD` (nine
IDE cases) / `vite-4uIJOa` (14 SDK cases), plus complete SDK/consumer regressions.
Frozen native artifacts remain unchanged; the C2 full-source lint exits 1 with
two errors/five warnings in four React/IDE owners (`c2-source-lint.json`).
At that historical C2 checkpoint, the directory-removal oracle still failed
and was not counted as a passing compatibility control. D4-A's later repair
and the original failure report are recorded separately above.

D3-C3 is now qualified: `input/browser-2UYoMO` passes nine actual native IDE
cases with zero remaining workers, `lifecycle/browser-MEngR1` passes 13
independent React/IDE controls, and all eight portable lint-policy controls
pass. Complete SDK/affected-consumer regressions pass. Current full-source
lint has zero errors/warnings across the same 105 files, without weaker general
rules. Native/compiler artifacts remain unchanged. The initial and C1/C2
lint reports remain evidence, not overwritten by the new passing report.

Actual A3/protected reads, the bounded official core and shared human
course/lifecycle pass in scope; next close the named core acceptance gaps.
Full host/official qualification,
broader negatives and the findings above remain open. Do not restart the
qualified protected-read repair or a speculative storage migration.
D4-B2-B's [coordination diagnosis](./DIRECTORY-COORDINATION-INVESTIGATION.md)
remains valid and the full filesystem/ABI/artifact/EMC03 work remains open.
Eight real diagnostic controls in `directory-coordination/browser-CWiJ8R`
reject unsafe coordination candidates; no production repair is claimed.
All 31 retained runtime results pass unchanged. No coordination protocol is
selected; B2-B/B3 follow when their required dependency is established or the
broader checkpoint resumes. D4-A repairs
the volatile reproducer and protects incomplete caches; B1 now qualifies real
persistent IDBFS transactions, failures and races. The default mixed overlay
is still unsupported for removal. The memory
investigation below is qualified historical evidence, not the next action.

### Current memory investigation and qualification

The [systematic investigation](./MEMORY-INVESTIGATION.md) records hypotheses,
falsifiers, matched inputs and the complete evidence chain. Pressure/passive
observations reject forced collection and shared-page double counting as the
primary cause. Actual native duration scopes, followed by the same source,
arguments, headers and object bytes without a browser SDK import, establish
the premature-observation defect. This is not a favorable-baseline rerun.

The test-only repair preserves five cycles, the first settled baseline,
128 MiB growth, five-second owned teardown, zero Workers and listener limits.
CPU-quiescence has a separate fixed bound and no RSS input. `browser-KHSVt7`
retains its failed early comparison while passing at 484-496 MiB settled RSS;
`browser-polOoD` passes isolated full compiler and canvas cycles;
`graphics-dbruwR` passes actual graphics at 744-774 MiB. `browser-yZwLDd`
still detects 512 MiB of reachable allocations and rejects a live Worker;
`graphics-szIK43` still fails solely on the default SDL's listener leak.
All 178 focused and 32 consumer controls, strict diagnostic types/lint, six
public-package typechecks and serial package regressions pass. Existing smoke
skips/advisories remain visible. No SDK/IDE source, native artifacts, runtime
flags, platform/API or production execution changes are needed for this fix.

This closes the bounded observer finding, not all memory/performance concerns
or EMC03/host acceptance. Transient native compilation RAM remains real.
Its original handoff was EMC02-D3-A; use the current D3 continuation above.
The D2 sections below are chronological historical
evidence; their old open statuses are not the current handoff.

### D2 resource observation evidence

CS-ADR-065 and [RESOURCE-OBSERVATION-CONTRACT.md](./RESOURCE-OBSERVATION-CONTRACT.md)
qualify diagnostic tooling, not a repair of `CS-EMCEPTION-RSS-OBSERVATION`.
`graphics-ZFwMeW` completes all five cases and fails only the unchanged RSS
check, with stable listeners and zero workers. `graphics-ldrEYy` passes with
native tracing enabled. Its late marker was initially interpreted as ongoing
compilation work; D2-C5 corrects that to a page-origin notification, not proof
of active compiler work after worker deletion. This is not proof of the peak's cause, and a
traced pass cannot supersede the nontraced failure. Main-page heap/backing
storage does not include every external WASM allocation.

Twenty-one focused controls plus `rss-diagnostics/browser-f7XQ5i` demonstrate
that the diagnostic preserves reachable 512-MiB memory and a live worker,
reclaims released roots and records actual native events. Preserve the
headroom-interrupted `graphics-m6Uy3P`, trace-selection `graphics-I6y4kx` and
the initial missing-compilation-event `rss-diagnostics/browser-dQ16lq` failures.
Next D2-C must separate compiler-only disposal from a retained canvas artifact
and establish actual memory ownership before choosing an SDK/internal repair.
All resource acceptance, remaining D, EMC03 and original host gates stay open.

### D2-C1 Compiler and Canvas Isolation

CS-ADR-066 narrows the reproduction, not the resource acceptance criterion.
`resource-isolation/browser-dhWwp1/compiler.json` completes five compiler-only
cycles and fails RSS with stable listeners, zero workers and no canvas. Its
canvas observation becomes unresponsive during a heavy full-heap diagnostic;
retain that failure without calling it SDK cleanup evidence. Exact base64
artifact transport and a public weak observer replace only that instrumentation.

Current `resource-isolation/browser-7oDWYP/canvas.json` passes all five cycles:
exact retained artifact, no compiler/toolchain requests, moving pixels, keyboard,
channels, cleanup, 15 listeners and RSS 421.81-426.36 MiB. One 256-KiB program
memory stays weakly observable after stop without accumulating. Its producer
replay is explicitly incomplete: two cycles, then OS-headroom refusal during
the third build. The command still exits 1. The first complete failure and
all previous graphics RSS failures remain open. No production SDK/IDE repair,
toolchain promotion, universal leak-free claim or canonical status change.

Next D2-C2 isolates compiler boot/frontend/linker native lifetime and requires
a demonstrated owning cause plus RED/GREEN compatibility controls before a
repair. Native teardown/caches and observer timing remain hypotheses; neither
an extra wait nor a higher first baseline is a correction.

### D2-C2 Compiler Stages

CS-ADR-067 records `compiler-owner/browser-eBuL1N`: all five boot, five frontend
and five linker cycles finish on the same verified candidate and Chromium
156.0.8078.4. Boot/linker pass the unchanged resource oracle. Actual frontend
compilation alone fails at 1727.15/1686.66/3721.54/2420.80/1488.11 MiB RSS,
with 15 listeners, zero disposed workers and at least 10461.04 MiB available
OS memory. The overall command exits 1, not a skip or successful full gate.

The exact 1,915-byte object is transferred to a fresh linker-only browser;
every 5,201,213-byte executable matches C1's original hash. Tool request logs
confirm the separation. Twenty-one new independent controls and previous
diagnostics pass; no SDK/IDE/preset or production artifact is changed. This
narrows reproduction to the frontend path, not a specific native allocator.
Next D2-C3 separates frontend bundle loading from compiler instantiation.
`CS-EMCEPTION-RSS-OBSERVATION` and all original graphics/host obligations stay
open. No retry for a favorable baseline, threshold increase or release claim.

### D2-C3 Archive and Native Preparation

CS-ADR-068 records `compiler-preparation/browser-z8BpXK`: five archive-only and
five archive-plus-native-clang-version cycles pass unchanged bounds, with the
same six verified bundles, 15 listeners, zero disposed workers and at least
14140.60 MiB OS headroom. RSS is respectively 450.81-453.10 MiB and
488.18-511.41 MiB. The real compiler reports clang 23.0.0git; no source build,
linker or canvas is substituted into this diagnostic comparison.

Preserve its executed harness snapshot and the explicitly recorded lint-only
identifier rename; current source is not claimed as a fresh replay. Twenty-two
new controls plus the prior 70 pass. No production SDK/IDE repair, artifact
promotion or full memory acceptance follows. Actual compilation in C2 still
fails. Next D2-C4 isolates real frontend work after the same verified preload;
background native compilation and preparation/order interactions remain
hypotheses, not demonstrated causes or permission to change runtime flags.

### D2-C4 Actual Compilation After Identical Preload

CS-ADR-069 records `compiler-preloaded/browser-jrNiJk`: all five cycles produce
the exact original 1,915-byte object with the unchanged public SDL command,
after the same six verified reads as C3. RSS still fails at
1812.02/3890.98/3917.20/1849.29/1787.74 MiB; listeners stay at 15, workers
reach zero and cleanup is 6-36 ms. Minimum OS headroom is 8631.84 MiB. The
command exits 1, zero skipped, with only the original RSS assertion failing.
All four recorded browser processes are confirmed gone.

The additional source-compilation path is sufficient to reproduce variation
even after controlled archive preparation. Renderer CPU/RSS continue changing
after disposal, but this does not prove which native owner retains memory or
that a safe SDK repair exists. Nine new controls plus the previous 92 pass;
strict types/lint and complete public-package regressions pass. No production
source, preset, runtime flag or frozen/default artifact changes. Keep the
original resource finding open. Next C5 analyzes existing native-task/trace
ownership evidence before another narrowly justified control or correction.

### D2-C5 Offline Ownership and Interpretation Correction

CS-ADR-070 and `rss-trace-ownership/analysis-9ZmTYi` preserve the exact original
50,821,475-byte trace, SHA-256
`8a9df1c7341f95d8f3b1ced6a68df802a5f963c2cc3139d1d0f44aff19b3bfc5`.
All five worker lifetimes, 20 origins and 39 chunk notifications are accounted
for. The 38 worker-origin notifications precede worker deletion; the sole late
notification belongs to compilation ID 3 initiated on renderer-main thread 1,
not to a worker or its emitting pool thread. None of the 628 captured unowned
native compilation scopes overlaps/follows the last worker deletion.

This corrects the earlier marker-as-active-work statement; it is not evidence
that every native task has ended or every byte has been released. The original
traced pass and C4's independent nontraced RSS failure retain separate hashes
and outcomes. Thirty independent attribution controls plus the previous 101,
strict types/lint and the actual offline evidence test pass. No browser replay,
SDK/IDE source, runtime flag, preset or frozen/default artifact change.

`CS-EMCEPTION-RSS-OBSERVATION` remains open and nonpassing under D2-C's explicit
finding disposition: no exact retaining allocation owner or safe correction
has been demonstrated. Further runtime experiments require a discriminating
hypothesis, not another favorable-baseline attempt. Independent D3 public
entry/export/bundler/lint work may continue; this does not pass D2, EMC03 or
an affected final lifecycle gate, and does not revive archived part 05.

### Current A3 host acceptance blocker

2026-11-25 continuation: bounded current anonymous/owner/published-preview/native
startup controls do not reproduce the historical Suspense/reload. The unchanged
full harness reaches a different deterministic failure in
`host-solving-aFYhHO/report.json`: supplied stdio input produces EOF/empty output.
The actual worker warning plus read-only SDK/header inspection establish the
separate `CS-HOST-AUTHORING-STDIN-COI` gap above. The same run has no page errors,
successful owned cleanup and sufficient OS headroom. Do not claim that the
historical reload has been fixed, blame its warning, or weaken the stdout
expectation. Temporary source/acquisition/evidence paths, the historical routing
proposal and the reconciled older cleanup are recorded in the shared ledger.
CS-ADR-054 now selects SDK/host reconciliation before a route decision.

`CS-HOST-FAST-REFRESH-SUSPENSE` is distinct from the user-deferred offline
preference investigation below. It has no deferral approval. The 2026-11-24
actual-host proof preserves its failing reports under ignored
`apps/web/test-results/coding-surface-refoundation/`:

- `host-solving-FzoJLp`: real browser credential authentication succeeds, but
  canonical authoring reloads with Suspense errors and preview cannot stabilize.
- `host-solving-7bAXcr`: a fresh-cache run reaches native preview initialization
  and is interrupted by the unchanged OS reserve, with three failed cleanup
  obligations. This is neither a full runtime pass nor evidence of a leak.
- `host-solving-yCHX3G`: a command-only smaller test-server heap still yields
  Suspense/reload failure, with no resource interruption, 6711 MiB minimum
  available versus the 4772-MiB reserve, zero OOM kills and successful owned
  content/course cleanup. Zero of eight required A3 cases completed.

The short fresh-cache anonymous navigation control has no page errors/reloads;
later authenticated authoring still fails. Do not generalize that control into
a cache fix or attribute the issue to authentication, the SDK dynamic import,
protected-read 403s, the owned surface or a Next defect without correlation.
Retain those as separate hypotheses/findings. Required next oracle: a bounded
independent reproducer identifying the reload/render source, focused negatives
for the responsible owner change, and the unchanged eight-case A3
real-host/persona/runtime/layout/cleanup proof. Human approval and UX05-B/C
remain separate. Do not change global auth or launchers speculatively. A proven
SDK/internal cause follows the standing SDK-first repair policy.

### User-deferred global offline investigation

`CS-HOST-OFFLINE-PREFERENCES` remains **open**, with investigation explicitly
deferred by the user on 2026-11-24 (CS-ADR-050). CS-ADR-062 withdraws the
former part-05 schedule, so this remains an external owner-scoped follow-up
without an assigned phase. It does not change the failed report. Independent core work in parts 03/04 may continue
with the named exception carried in its handoff, without a clean C3 claim.

Evidence: on 2026-11-24,
`host-authoring-AvKD2P/report.json` completes all eight authoring functional
cases but correctly exits 1 for three uncaught `TypeError: Failed to fetch`
observations in Next's `fetchServerAction` during the browser-offline control.
The owned save/retry retains and persists the authoring draft;
no compiler/academic call or cleanup failure is recorded. Do not call this a
passing C3 run, suppress browser errors or use timing to avoid a real failure.

2026-12-16 follow-up, CS-ADR-125 / D-04-42:
[exact current action attribution](../../../testing/coding-grading/authoring-readiness-evidence.md)
matches two failed accessibility and two editor-global preference reads to the
generated action manifest; the separate owned save is caught and recovered.
All eight functional rows complete but the whole oracle still fails for four
uncaught rejections. These global consumers remain unchanged/user-deferred;
no general attribution of older stacks, theme repair or SDK defect is inferred.
The separate owned pre-hydration statement-corruption defect (#1571) has a
minimal readiness guard and regressions, not a workaround for these rejections.

Current-code rerun on 2026-12-05: `host-authoring-vMJTDX/report.json` again
completes all eight functional rows with zero compiler requests, academic
commands and cleanup errors, but records three uncaught offline Server Action
fetch failures and exits 1. Candidate `candidate-M29Z8v` has
`sourceOraclePassed: false` and no promoted case. The
[03-A2 qualification](../../../testing/coding-grading/authoring-evidence.md)
retains the original arbiter, source/report hashes and the separate passing
contract/native-runtime checks. No global synchronizer or offline timing was
changed. The exact caller-to-stack mapping still needs the owner investigation
below; this rerun confirms the observation, not its precise root cause.

Owner boundary: global web preference synchronization, outside coding/grading.
Source audit finds missing rejection handling in `ThemeSyncInitializer`,
`AccessibilitySyncInitializer` and `EditorPreferencesSyncInitializer`. Those
are candidate roots, not a proven one-to-one mapping of each anonymous stack;
an independent reproducer is required before a repair. The user chose to
postpone investigation, not authorize changes to these components; none was
modified. The separate owner investigation must determine the exact rejected action/caller, compare
current upstream behavior, assign the responsible owner and record any later
repair approval. Keep separate controls for initial loading, connection loss,
restored connectivity and unmount; no swallowed failure or overwrite of
existing preferences is acceptable.

2026-12-15 closure replay: `host-authoring-meiHFq` at integrated `192f598364`
plus captured worktree completes all eight functional rows, but one uncaught
`fetchServerAction` failure still invalidates C3. The owning save/retry recovers;
compiler/academic requests and cleanup errors remain zero. No global component
was investigated or changed. The different count is not attribution or repair
of an earlier cause. The [closure ledger](../../../testing/coding-grading/ci-closure-evidence.md)
retains the failed candidate, acquisition prerequisite and exact limited scope.

Required closure oracle: actual offline save/retry and all eight required
C3 cases with zero uncaught browser errors, plus isolated unit/negative
regressions for every confirmed owner component changed. Diagnose the cause
before choosing a correction. The affected host acceptance must continue to
report this exception until that proof passes. Any newly demonstrated grading, privacy, authorization or worker
safety defect still blocks its affected core gate immediately; the deferral
cannot be generalized to those failures.

The same ignored `c3-current-dev.log` retains the dynamic-import warnings and
protected-read 403 responses above. Earlier ledgers already note upstream
dynamic-import warnings; this observation is not claimed as a new SDK
regression. Host publication correctness, warning-clean bundling, protected
read authorization and human UX acceptance remain distinct claims.

### Original evidence and constraints

- `EMC-GAP-003`: `runtime/graphics-gn3BMF` records the original 29-listener
  increase per cycle; `runtime/graphics-QKjfCF/report.json` records the remaining
  three after the authorized native cleanup. Counts after GC are
  18/21/24/27/30. Rendering, channels, worker release and RSS pass, but the
  listener oracle still fails with exit 1. Source diagnosis points to pinned
  `sdl3-runtime.mjs` registrations without removal handles. No global
  EventTarget/document monkey patch, unrelated-listener removal or manufactured
  artifact is permitted. CS-ADR-038 originally excluded recipe changes;
  CS-ADR-054 now permits the necessary generic correction through the canonical
  recipe/build/ABI process, never a manual generated-bundle edit.
  EMC02-C's unchanged replay, `runtime/graphics-gkGmUC/report.json`, again
  records 18/21/24/27/30 listeners and clean workers/correct output/input/pixels.
  It additionally fails the original RSS plateau: 3,725,979,648 bytes first,
  3,871,735,808 maximum. Memory root cause remains unverified. Source inspection
  confirms anonymous mouse handlers in the pinned glue and separately linked
  application's decoded SDL EM_ASM. Local emsdk/raw/staged sysroot is absent;
  do not patch retained bundles or declare the canonical repair complete.
- `CS-RUNTIME-UNRESOLVED-IMPORT`: retain the
  [original audit](../03-coding-surface/RUNTIME-RISK-VALIDATION-2026-11-22.md).
  The shared native composer catches an absent target, including expected
  zero, but that does not establish that an undefined import inside a present
  function fails. Test both and preserve legitimate imported functions.
- `CS-RUNTIME-GRAPHICS`: the local SDL port proves pixels, movement/input,
  desktop/mobile framing and bounded stop; its cleanup remains failed above.
  Do not infer support for raylib/Allegro or authoritative graphics grading.
- Repeated execution: `runtime/program-8GqP4D` stopped under resource pressure;
  `runtime/program-ljMk66/report.json` passes six cold controls.
  `runtime/workbench-90ZCGr/report.json` passes eight actual-package controls,
  including one executing-context replacement and five offline editor cycles.
  It explicitly records `compilerMemoryPlateau: false`. These are not five
  same-context compiler executions. Retain all reports and measure afresh.
  `runtime/exercise-check-sQbj1J` also stops under the OS headroom guard during
  I/O incorrect-solution preparation, after the function and I/O reference
  controls pass: 7537 MiB owned peak, 4574 MiB minimum available, 4772 MiB
  reserve, 816 MiB paging, no OOM. This is a resource refusal, not proof of a
  leak or a passing complete proof. With sufficient headroom, the unchanged
  complete rerun `runtime/exercise-check-6gYJ2l` passes: 6897 MiB owned peak,
  10429 MiB minimum available, no PSI/OOM and 83 MiB system paging. Do not
  reduce the reserve or infer a warmed compiler plateau from cold contexts.
  EMC02-C3 now provides the distinct native warmed proof at
  `tools/emception/packages/browser/test-results/lifecycle/browser-7OfsgC/report.json`:
  ten required observations, five full warm cycles on one worker, exact native
  results and no overlapping/orphan workers. Subsequent RSS samples stay below
  the 4892.375-MiB warmed baseline; page heap grows at most 183,288 bytes and
  listeners remain constant. Minimum available OS memory is 9835.12 MiB.
  Two earlier failed reports retain the harness's premature host baseline;
  read-only CDP identifies static automation/module observers, not an SDK leak.
  Independent zero-worker/zero-CDN setup controls and all 39 oracle negatives/
  positives pass without filtering listeners or changing thresholds. Preserve
  the separate C1 accumulation and unverified RSS cause. Details and unchanged
  consumer/native/backend regressions are in the shared ledger; no whole-IDE/
  product acceptance or broad memory-efficiency claim follows from this pass.
- Capability matrix: the new program port currently proves one C++/WASI source
  plus headers/assets; the test/official paths have separate scalar C/C++
  multi-source evidence. Do not silently drop other source units. Enumerate
  C interactive input and graphical presets rather than generalizing a pass.
- Program-start budget: `runtime/exercise-check-DA2oLK/report.json` records a
  correct I/O solution's first executed case and its second case timing out
  while the worker is still compiling WASM, before any `main()` entry event.
  The same five-second limit and exact verdicts were retained. The attempt
  reports zero memory PSI/OOM and no resource stop, so this observation is not
  classified as an OS termination or incorrect-answer/scanf failure. The
  owned cleanup-budget correction and public run-phase exit subscription have
  separate independent tests; neither makes the earlier start signal precise.
  The existing stage contract is not itself wrong: the consumer needs a more
  precise start acknowledgement. User explicitly approved CS-ADR-046; its
  optional SDK callback and owned consumer pass the independent contract/Node
  tests, including default behavior and actual constructor ordering. The
  real I/O reference passes in `runtime/exercise-check-sQbj1J`; after its
  resource refusal, the unchanged full proof passes in
  `runtime/exercise-check-6gYJ2l`. Neither the standalone
  `program-session.ts` nor the official-worker budget consumer was changed.
  Parts 03/04 must independently close those timing/parity gates before claiming
  complete execution/core grading. Preserve that obligation, not just the local
  fix, when reconciling this entry.
  Reproduce with the existing exercise-validation harness, both default
  families for acceptance; an I/O-only diagnostic report cannot close the gate.
- Strict lint: the [phase-extension rationale](../03-coding-surface/EMCEPTION-PHASE-EXTENSION-RATIONALE.md)
  and original ledger record six warnings in `createEmception.ts` and one in
  `core/test-d/index.test-d.ts`, reproduced against both HEAD and changed source.
  This is baseline debt, not a regression introduced by the phase extension.
  It remains a nonpassing strict gate until actually rechecked/corrected; a
  CS-ADR-054 now assigns the required generic cleanup to EMC02-D; it is not a
  retrospective waiver or a passing strict-lint result.
  The authorized CS-ADR-046 expansion now also touches `worker-entry.ts` and
  `tool-runner.ts`: exact unsuppressed HEAD/current comparison adds seven
  already-existing any/this-alias errors, while retaining those seven warnings.
  `program-start-sdk-lint-baseline.json` in the same evidence root records
  identical rule/message/severity lists and zero findings in the new tests.
  None is introduced or suppressed by the optional start signal; strict
  whole-file lint still fails and is not promoted by a zero-delta audit.

All `runtime/*` references above are relative to ignored
`apps/web/test-results/coding-surface-refoundation/`. Their limits and hashes
remain in the source ledger; this document does not rerun or promote them.

## Unavailable capabilities and optional proposals

| ID / state | Owner and accepted limitation | Required decision / subplan |
| --- | --- | --- |
| `EMC-GAP-001` / unavailable | coding and Emception owners; arrays/matrices/compound function transport are not supported; scalar-only initial scope was explicitly accepted (CS-ADR-015) | Separate product scope: implement only after scoped approval of public typed transport and browser/official parity; otherwise keep an explicit owner-reviewed follow-up; no string encoding workaround |
| `EMC-GAP-002` / unavailable | runtime owner; no configurable per-program RAM enforcement; user approved deferral (CS-ADR-029) | Existing explicit deferral: preserve historical values and rejection of newly configured unsupported limits; any implementation needs actual runtime enforcement, not a Node/build/OS memory cap |
| `CS-INSTRUCTOR-OPTIONAL-CONTROLS` / proposal | coding UX owner; supplied versus required student code, file freedom and assistance controls need product specification | Separate product specification and linked follow-up: reuse existing file policies; no new promise of snippets/AI/correctors or typed settings without contracts and enforcement |
| `CS-EMCEPTION-DUPLICATION-REVIEW` / review-required | coding and Emception owners; intentional composition copies are recorded in the duplication register | EMC02-D: review divergence and ownership; preserving duplication is valid; no automatic shared abstraction, source removal or IDE decomposition |

These entries are tracked here, not automatically included as implementation.
An explicit implement/defer/reject decision must name owner, user-visible scope
and acceptance/follow-up. A confirmed safety/correctness defect cannot be moved
into this table merely to release the phase. Additive languages are now part 07.

## Scoped corrections retained as regression obligations

These are not newly open bugs. Their earlier proof is scoped; final host,
official E2E, repeated-execution and human acceptance remain distinct.

| ID / state | Recorded correction | Regression owner / oracle |
| --- | --- | --- |
| `CS-RUNTIME-COMPILE-FAILURE` / regression-required | CS-ADR-034: explicit terminal phase and official missing-phase guard | EMC03 and part 04; compile/link failures never pass empty-stdout/matching-exit assertions; legitimate empty and explicit nonzero-exit programs stay valid |
| `CS-RUNTIME-NATIVE-ENTRY` / regression-required | CS-ADR-034: initial editor file is not a mandatory location for main | EMC03 and part 04; main in another allowed source works, duplicate/absent main fails linking, source order and bytes remain intact |
| `CS-RUNTIME-FUNCTION-ABI` / regression-required | CS-ADR-036: shared owned native C/C++ composition; scalar preview/final-worker parity passes | EMC02-D/EMC03 and part 04; ordinary function-only solutions need no transport boilerplate; helpers, four scalar types, wrong/missing/zero controls agree in preview and official execution |
| `CS-RUNTIME-FUNCTION-PREPARATION-BUDGET` / regression-required | CS-ADR-028/037: bounded preparation separate from student-run timeout and output | EMC03 and part 04; cold valid compile/link, finite/infinite student program, run-start/missing-phase and aggregate byte/channel controls; no blanket timeout increase |
| `CS-RUNTIME-OUTPUT-CHANNELS` / regression-required | CS-ADR-038: canvas fd 1/2 routing and native cleanup of 26 listener registrations per cycle | EMC02-C1/EMC03 and affected host gates; stdout/stderr stay separate, single-sink callers remain compatible, native stop runs once; residual EMC-GAP-003 stays open independently |
| `CS-RUNTIME-WORKBENCH-OWNERSHIP` / partial, C2 input/queue and C3 native lifetime qualified | CS-ADR-040/042/059/060/061: completed/error RPC releases its input, the IDE reuses one shared TTY queue, owned subscriptions/readers end on disposal and main-thread shell stops on EOF. C2's 67 focused/37 SDK/nine IDE observations remain hash-qualified; C3 adds 39 oracle/ten real native observations, one-worker warm cycles and bounded cancellation/replacement/unmount with complete regressions. Caller-owned APIs/terminals survive IDE cleanup | C1 graphics remains a separate open obligation; CS-ADR-081 resumes the textual core without certifying graphics. EMC03 and affected part-03/04 gates retain one-owner/cross-scope cleanup, offline editor and actual UX regressions. Existing unwired IDE options and narrow mobile explorer/tab clipping remain documented, not certified UX. Do not repeat qualified C2/C3 or promote these bounded results to whole-workbench/A3 acceptance |

## Updating an entry

Before implementation, link the spec/ADR, exact file set and RED test.
Afterward record command, cases/counts/exits, commit and source/artifact identity,
original and corrected evidence, affected-consumer regressions and owner/human
review. CS-ADR-054/062 authorize SDK-first generic and necessary surgical internal repairs; actual scope/API conflicts
or undeclared dependencies require a decision. A lack of
memory, artifact provenance or a required executable test is an open gate.
Only reviewed passing evidence may change `open` to `fixed`; optional deferral
retains `unavailable` and never becomes `pass` by document editing.
