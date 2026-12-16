# Manual basic coding grading walkthrough

The local grading validation lab prepares the same addition exercises used by
the automated official core proof. Scenario lifecycle operations belong to the
web interface, not a coding-specific CLI.

## Local prerequisites

Use the current public SDK outputs and matching frozen assets already prepared
by the coding work. No new Emception IDE release or build is required solely to
open the lab. Build the private integration when its output is absent or stale:

```bash
pnpm --filter @game-guild/grading-executor-code build
```

Configure the four existing server-only `CodeGradingWorker__*` paths in your
local root `.env`, as described in the executor's
[deployment boundary](../../../packages/features/grading-executor-code/README.md#deployment-boundary).
For this checkout, the CDN is `apps/web/public/emception`, the script is
`packages/features/grading-executor-code/dist/node/worker.mjs`, and the private
browser runtime is `packages/features/grading-executor-code/dist/runtime`.
Use absolute paths and your installed Node executable. Do not commit personal
paths, credentials or manifests, or serve the private runtime as public assets.

Start the regular fast development environment:

```bash
pnpm dev:fast
```

Changing those deployment settings requires restarting the API. Missing or
incompatible configuration fails explicitly during the official worker probe;
it is not a wrong learner answer and must not produce a zero grade.

## Prepare through the lab

For the generated lab credentials, choose password sign-in at
`http://localhost:3000/sign-in?method=password`; complete MFA when requested.

1. Sign in locally as SystemAdmin and open
   `http://localhost:3000/workspace/learning/grading-validation`.
2. Select **Coding grading**, then **Basic coding: function and input/output**.
3. Select **function**, **standard-io**, or both. Both creates two lessons in
   one course; selection cannot silently change an existing run. Explicitly
   reset/recreate it to choose a different set.
4. Choose **learner-ready** and **Prepare**. Wait for verified readiness.
   **authoring-ready** instead creates drafts only, without publication,
   enrollments or execution.
5. Use the persona credentials and per-exercise links shown by the protected
   lab. Open separate browser profiles/private sessions for instructor and
   learners. SystemAdmin prepares fixtures; it does not replace either persona.

Learner-ready publishes the exercises, checks the official executor using
instructor-owned test runs, and actively enrolls Learners A, B, C and D. It does
**not** start an academic attempt or answer/submit on behalf of any learner.
The outsider has no enrollment or course grant.

Learner-ready also creates one owned **100% grade group**, containing only the
selected assessments. Authoring-ready creates no group or placements. This
prepares the simple gradebook check below; it is not evidence that academic
scores, visibility or totals already pass that check.

The additional **Staff reviewer** is a separate ordinary Member with only the
exact course Review permission, without enrollment, ownership, Edit or Publish.
The current SystemAdmin web-lab session prepares this grant through the existing
Authorization API. Use the same **SpeedGrader** links with that persona to
inspect the staff workflow; this is not a new platform role. Automatic staff
review/release and group-flow qualification remain separate from preparation.

The lab also records a separate, uniquely marked access-test tenant. Learner A
has an ordinary active Member membership there; the instructor owns that tenant
only for fixture preparation. This separate membership must not transfer the
learner's course access across tenants or change the instructor's academic role
in the original tenant. Verifying this fixture is not yet approval of every
other-tenant UI/access path.

The automatic core uses A for correct work, B for wrong answers, C for a
compilation error and D for an unexpected program exit. All four remain
unanswered in the human `learner-ready` checkpoint and can be used manually.

The isolated accounts have role-named usernames and short run suffixes under
`cgs.test`. Their generated passwords are available only in the local protected
lab and its private ignored manifest. Do not add them to screenshots, issue
reports, repository files or CI artifacts.

## Solve, review and release

1. As Learner A, open each **Learner activity** link. Function asks for
   `add(left, right)`; input/output asks for two integers and their sum.
2. The starter deliberately returns/prints `999`. Run public tests first and
   observe the failure. Replace that expression with `left + right`, run the
   public tests again, then submit. Function does not require a student-written
   `main()`; the input/output exercise already includes its entry program.
3. As Learner B, leave the wrong starter and submit to check incorrect work.
4. As the instructor, open **SpeedGrader** for each exercise, select the
   attempt, inspect its frozen source and official technical result, and
   complete the instructor review with feedback.
5. Before release, refresh the learner activity: the withheld score/feedback
   must remain hidden. Release the reviewed result from SpeedGrader.
6. Refresh and sign in again as the learner. Confirm the released score and
   feedback correspond to that learner's submitted attempt, in both lessons.
7. Open the learner's **Grades** view. Compare each released assessment score
   and maximum with its official result; compute the course total independently
   from the fixture's declared simple weights. Repeat for correct and wrong
   work. Unreleased feedback and practice-only results must not appear as
   released academic grades. Record this as bounded basic-gradebook evidence,
   not proof of regrade/override or arbitrary weighted-group combinations.

When another finalized result in the same positive-weight group is still
withheld, the group and current course total show **Awaiting release**; already
released individual results remain visible. A released zero is still a real
numeric result. If the workspace API fails, use the existing error/retry state:
an empty assessment list must not be used to represent a failed gradebook read.

Interactive editing and public practice run in the learner's browser. Submit
uses the existing server-controlled official executor and backend grading.
Local practice output is never accepted as an academic verdict.

## Resume, verify and reset

- **Refresh** inspects retained local state. After reopening the page, use
  **Verify** for current API/publication/enrollment/worker and exact owned
  grade-group/placement checks; a manifest
  alone cannot prove readiness.
- Repeating **Prepare** resumes the same selection and recorded ownership.
  It does not answer for learners, silently discard failed resources or
  overwrite an already-ready exercise definition.
- **Reset** removes only the recorded course/content/assessment/grade-group resources
  after checking remote ownership, revokes the recorded staff Review permission
  and verifies denial before deletion, and archives the owned access-test tenant
  through its normal API. The inactive archive record and accounts remain;
  this is not physical tenant deletion, account or database cleanup. Failed
  cleanup preserves the manifest and diagnostic. Grade-group absence is
  verified before the course is deleted.
- The current fixture includes the staff persona, explicit grant intent and
  nullable owned grade-group identity.
  An older manifest is rejected without migration or deletion. Reset it using
  the checkout that created it before upgrading; do not erase its ownership
  record to force a new preparation.
- If the application was killed while an operation held `operation.lock`,
  the adapter refuses concurrent work. Confirm its process has stopped before
  removing that lock. Automatic stale-lock/environment-recreation recovery is
  not qualified by the current core slice.

The ignored manifest lives at
`apps/web/test-results/coding-grading-scenarios/basic-coding/manifest.json`.
Do not hand-edit resource identities to force reset, delete shared database
data, or erase a manifest merely to hide an operation failure.

## Acceptance boundary

The automated core command operates this same protected web lifecycle:

```bash
E2E_RUN=1 pnpm --filter @game-guild/web test:browser:coding-cycle:core
```

It refuses to replace an already-retained human scenario implicitly. Reset
that scenario explicitly in the lab before running the isolated automation.
Automated evidence does not sign off this human walkthrough, arbitrary weighted
course grades, all negative paths, graphics, additional languages or the full
plans. The [delivery scope](../../plans/coding-assessment-and-code-studio/GRADING-VALIDATION-SCOPE.md)
keeps the basic released-score/course-total check above in 03/04; groups, broad
review races, regrade/override and weighted permutations are owned by the later
[joint Code + Quiz program](../../plans/grading-cross-adapter-validation/README.md).
The current automatic oracle does not acquire those assertions merely because
this walkthrough lists them; pending automated gradebook proof stays explicit.

The actual-host commands also emit sanitized candidate reports under
`apps/web/test-results/coding-grading-validation/candidate-*/`. These reports
retain source identity and distinguish observations from unexecuted catalog
obligations; they never promote canonical acceptance automatically. See the
[coding validation protocol](./AGENT_PROTOCOL.md) for the cheap contract checks,
case inventory and evidence/privacy rules.
