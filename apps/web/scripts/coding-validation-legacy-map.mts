import type { CodingLegacyAssertionDisposition } from './coding-validation-contracts.mts';

function cases(caseIds: readonly string[], reason: string): CodingLegacyAssertionDisposition {
  return { kind: 'case', caseIds, reason, tracking: 'CODE-E2E-01:legacy-assertion-map' };
}
function diagnostic(reason: string): CodingLegacyAssertionDisposition {
  return { kind: 'diagnostic', caseIds: [], reason, tracking: 'CODE-E2E-01:legacy-diagnostic' };
}
const solve = ['UX05-A3-standard-io-solve', 'UX05-A3-function-solve'];
const capture = ['UX05-B-standard-io-capture-retry', 'UX05-B-function-capture-retry'];
const review = ['UX05-C-standard-io-frozen-review', 'UX05-C-function-frozen-review'];
const override = ['CG-STANDARD-IO-OVERRIDE-001', 'CG-FUNCTION-OVERRIDE-001'];

/** Requirement mapping only; the old mixed-family/rubric run proves neither new family on its own. */
export const LEGACY_CODING_ASSERTIONS: Readonly<Record<string, CodingLegacyAssertionDisposition>> = {
  'student browser credentials session': cases(['UX05-A3-context-isolation'], 'Real learner authentication remains required.'),
  'activity page mounts ide-fullwidth-mount': diagnostic('An old DOM mount ID is incidental and cannot require restoration of the old layout.'),
  'page is cross-origin isolated (SharedArrayBuffer available)': cases(['CG-EMCEPTION-CONSUMERS-001'], 'The actual selected runtime must meet its supported browser isolation contract.'),
  'IDE boots (status Ready)': diagnostic('An old readiness label is not a solving or grading verdict.'),
  "private test 'secret-exit' ABSENT from student view": cases(['CG-PROJECTION-PRIVATE-001'], 'Retain privacy checks across delivery, workspace and learner evidence.'),
  'run #1 produces 2 result rows': diagnostic('A fixed row count belongs to the old fixture, not the public execution contract.'),
  "public test 'prints-sum' ran": cases(['UX05-A3-standard-io-solve'], 'A separate input/output public execution must be observed.'),
  "public test 'add-fn' ran": cases(['UX05-A3-function-solve'], 'A separate function public execution must be observed.'),
  "starter code: 'prints-sum' FAILS": cases(['UX05-A3-standard-io-solve', 'UX05-BC-wrong-answer'], 'Wrong input/output work must fail locally and independently in official grading.'),
  "starter code: 'add-fn' FAILS": cases(['UX05-A3-function-solve', 'UX05-BC-wrong-answer'], 'Wrong function work must fail locally and independently in official grading.'),
  'typed corrected code into Monaco (complete rendered program matches)': cases(solve, 'The complete visible edited source is the submission input.'),
  "after fix: 'prints-sum' PASSES": cases(['UX05-A3-standard-io-solve'], 'Correct input/output work has independent expected output.'),
  "after fix: 'add-fn' PASSES": cases(['UX05-A3-function-solve'], 'Correct function work has independent typed expectations.'),
  'student Submit \u2192 success (redirect to activities)': cases(capture, 'Official acknowledgement must be causal and survive same-key retry, not inferred from navigation alone.'),
  'coding activity does not invoke the IDE during SSR': cases(['CG-EMCEPTION-CONSUMERS-001'], 'Supported host rendering must not execute a browser-only runtime on the server.'),
  'browser console/page errors (observation)': diagnostic('Retain raw diagnostics privately; the current host gates still require no browser errors.'),
  'student submission exists (status Submitted)': cases(capture, 'Use the official attempt and immutable response rather than a local success marker.'),
  'codePayload contains typed code': cases(capture, 'Exact frozen files replace substring-only response acceptance.'),
  'instructor browser credentials session': cases(review, 'A real authorized non-admin instructor performs review.'),
  'speedgrader header renders': diagnostic('A header alone does not prove review permissions or frozen content.'),
  'queue has 1 submission': cases(capture, 'Submission/retry must create exactly one owned attempt and review round.'),
  'code-grader-panel renders': cases(review, 'The real grading surface must inspect the frozen response.'),
  'grader IDE boots': diagnostic('An old IDE status is not an official technical result.'),
  'grader IDE shows student typed code': cases(review, 'The reviewer must see the complete submitted source after teacher republication.'),
  "'no-student-code' notice absent (student code present)": cases(review, 'Missing-code notices cannot replace exact source comparison.'),
  'full plan produces 3 result rows': diagnostic('The mixed-family fixture count is not a canonical case count.'),
  "private test 'secret-exit' visible to instructor": cases(['CG-PROJECTION-PRIVATE-001', ...review], 'Only authorized instructor evidence may contain private test details.'),
  "grader row '${name}' passes": cases(['UX05-BC-wrong-answer'], 'Require independent known correct/incorrect outcomes in both families.'),
  'rubric grid renders 2 criteria': diagnostic('The number of rubric fields is incidental to this old fixture.'),
  'rubric total = maxScore (100)': cases(override, 'Instructor score and maxScore must agree with the persisted official result.'),
  'canonical queue has no remaining staff review': cases(override, 'Official runtime/queue reads must confirm the instructor review effect.'),
  'submit grade \u2192 needs-grading drops to 0': cases(override, 'A visible queue badge must agree with the canonical resolved review.'),
  'grade mutation acknowledged with canonical queue': cases(override, 'Retain causal server acknowledgement, actor and round identity.'),
  'grading response transport (observation)': diagnostic('RSC transport completion is diagnostic; it cannot replace canonical grading acknowledgement.'),
  'instructor journey completed without throwing': diagnostic('Control-flow failure is preserved, but absence of an exception is not an academic oracle.'),
  'submission status Graded': cases(review, 'Use the persisted official active-round status.'),
  'submission score == 100': cases(['UX05-BC-wrong-answer'], 'Compare the expected canonical integer score in each independent correct/incorrect flow.'),
  'submission feedback non-null': cases(['UX05-C-standard-io-withheld-release', 'UX05-C-function-withheld-release'], 'Exact permitted feedback must remain withheld until release and survive a new learner session.'),
  'DB RubricScoresPayload non-null': diagnostic('Direct database inspection is prohibited as an acceptance oracle; official authorized result contracts must replace this transient probe.'),
};
