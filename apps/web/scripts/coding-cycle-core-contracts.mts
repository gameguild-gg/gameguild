import { isDeepStrictEqual } from 'node:util';
import { assertCodingAuthoringAccess, CODING_SAME_TENANT_ACCESS_CASE_IDS, type CodingAuthoringAccessEvidence } from './coding-access-closure-contracts.mts';
import { CODING_PRIVATE_PROJECTION_CASE_ID, assertCodingPrivateProjection, type CodingPrivateProjectionEvidence } from './coding-private-projection-contracts.mts';
import { assertCodingBasicGradebook, type CodingBasicGradebookEvidence } from './coding-basic-gradebook-contracts.mts';
import { assertCodingResultRecovery, type CodingResultRecoveryEvidence } from './coding-result-recovery-contracts.mts';
import { assertCodingReviewFeedbackEvidence, type CodingReviewFeedbackEvidence } from './coding-feedback-contracts.mts';
import { assertCodingReviewerStale, assertCodingReviewerConcurrent, type CodingReviewerStaleEvidence, type CodingReviewerConcurrentEvidence } from './coding-navigation-contracts.mts';
import { assertCodingStaffReview, type CodingStaffReviewEvidence } from './coding-navigation-contracts.mts';
import { assertCodingStaffRevocation, type CodingStaffRevocationEvidence } from './coding-navigation-contracts.mts';
import { assertCodingNavigationEvidence, assertCodingAccessEvidence, assertCodingReviewerThemes, assertCodingReviewerSelection, assertCodingReviewerViewport, assertCodingReviewerLocal, assertCodingAccessUiEvidence, assertCodingInactiveEnrollment, assertCodingOtherTenant, type CodingNavigationEvidence, type CodingAccessEvidence, type CodingReviewerThemeEvidence, type CodingReviewerSelectionEvidence, type CodingReviewerViewportEvidence, type CodingReviewerLocalEvidence, type CodingAccessUiEvidence, type CodingInactiveEnrollmentEvidence, type CodingOtherTenantEvidence } from './coding-navigation-contracts.mts';

// Deep assertion errors embed compared code/answer data in persisted messages.
export function assertCoreCodingSnapshotUnchanged(
  kind: 'course' | 'instructor' | 'learner' | 'queue' | 'authoring' | 'independent', actual: unknown, expected: unknown,
): void {
  if (!isDeepStrictEqual(actual, expected)) throw new Error(`Revoked staff ${kind} snapshot changed.`);
}

export const CORE_CODING_CASE_IDS = [
  'UX05-B-standard-io-capture-retry',
  'UX05-B-function-capture-retry',
  'UX05-C-standard-io-frozen-review',
  'UX05-C-function-frozen-review',
  'UX05-C-standard-io-withheld-release',
  'UX05-C-function-withheld-release',
  'UX05-BC-wrong-answer',
  'UX05-BC-context-isolation',
  'UX05-BC-cleanup',
] as const;

export const CORE_CODING_TECHNICAL_CASE_IDS = [
  'CG-FUNCTION-COMPILE-001',
  'CG-FUNCTION-RUNTIME-001',
  'CG-STANDARD-IO-COMPILE-001',
  'CG-STANDARD-IO-RUNTIME-001',
] as const;
export const CORE_CODING_SUBMISSION_CASE_IDS = ['CG-FUNCTION-SUBMISSION-001', 'CG-STANDARD-IO-SUBMISSION-001'] as const;
export const CORE_CODING_WORKER_CASE_IDS = ['CG-FUNCTION-WORKER-001', 'CG-STANDARD-IO-WORKER-001'] as const;
export const CORE_CODING_TIMEOUT_CASE_IDS = ['CG-FUNCTION-TIMEOUT-001', 'CG-STANDARD-IO-TIMEOUT-001'] as const;
export const CORE_CODING_CANCELLATION_CASE_IDS = ['CG-FUNCTION-CANCEL-001', 'CG-STANDARD-IO-CANCEL-001'] as const;
export const CORE_CODING_BASIC_GRADEBOOK_CASE_IDS = ['CG-FUNCTION-BASIC-GRADEBOOK-001', 'CG-STANDARD-IO-BASIC-GRADEBOOK-001'] as const;
export const CORE_CODING_TENANT_ACCESS_CASE_ID = 'CG-ACCESS-TENANT-001';
export const CORE_CODING_PROOF_CASE_IDS = [...CORE_CODING_CASE_IDS, ...CORE_CODING_TECHNICAL_CASE_IDS, ...CORE_CODING_SUBMISSION_CASE_IDS, ...CORE_CODING_WORKER_CASE_IDS, ...CORE_CODING_TIMEOUT_CASE_IDS, ...CORE_CODING_CANCELLATION_CASE_IDS, ...CORE_CODING_BASIC_GRADEBOOK_CASE_IDS, CODING_PRIVATE_PROJECTION_CASE_ID, CORE_CODING_TENANT_ACCESS_CASE_ID, ...CODING_SAME_TENANT_ACCESS_CASE_IDS] as const;

export const CORE_CODING_SUBMISSION_VARIANTS = [
  'missing-files', 'non-object-files', 'unknown-schema', 'foreign-content-type', 'foreign-payload-schema',
  'private-file-edit', 'student-created-file', 'aliased-paths', 'binary-file', 'traversal-path',
  'family-injection', 'missing-file-content',
] as const;

export function invalidCoreCodingResponses(family: 'function' | 'standard-io') {
  const file = { content: 'rejected submission marker', encoding: 'text' };
  const files = { '/home/user/main.cpp': file };
  const envelope = { schemaVersion: 1, contentType: 'coding-assignment', payloadSchema: 'code-files', payload: { files } };
  return [
    { variant: 'missing-files', response: { ...envelope, payload: {} } },
    { variant: 'non-object-files', response: { ...envelope, payload: { files: [] } } },
    { variant: 'unknown-schema', response: { ...envelope, schemaVersion: 99 } },
    { variant: 'foreign-content-type', response: { ...envelope, contentType: 'quiz' } },
    { variant: 'foreign-payload-schema', response: { ...envelope, payloadSchema: 'quiz-answers' } },
    { variant: 'private-file-edit', response: { ...envelope, payload: { files: { '/home/user/teacher-notes.txt': file } } } },
    { variant: 'student-created-file', response: { ...envelope, payload: { files: { '/home/user/extra.cpp': file } } } },
    { variant: 'aliased-paths', response: { ...envelope, payload: { files: { ...files, 'main.cpp': file } } } },
    { variant: 'binary-file', response: { ...envelope, payload: { files: { '/home/user/main.cpp': { ...file, encoding: 'base64' } } } } },
    { variant: 'traversal-path', response: { ...envelope, payload: { files: { '/home/user/../main.cpp': file } } } },
    { variant: 'family-injection', response: { ...envelope, payload: { files, exerciseType: family === 'function' ? 'standard-io' : 'function' } } },
    { variant: 'missing-file-content', response: { ...envelope, payload: { files: { '/home/user/main.cpp': { encoding: 'text' } } } } },
  ] as const;
}

export interface CoreCodingFlowEvidence {
  readonly family: 'function' | 'standard-io';
  readonly answer: 'correct' | 'incorrect';
  readonly captureRequests: number;
  readonly sameResponseAndKey: boolean;
  readonly attemptCount: number;
  readonly roundCount: number;
  readonly snapshotMatches: boolean;
  readonly localDraftIgnored: boolean;
  readonly frozenReview: boolean;
  readonly withheldBeforeAndAfterReview: boolean;
  readonly automatedScore: number;
  readonly finalScore: number;
  readonly releasedScore: number;
  readonly maxScore: number;
  readonly freshSessionFeedback: boolean;
}

export interface CoreCodingEvidence {
  readonly kind: 'actual-host-coding-official-cycle';
  readonly nextHost: true;
  readonly realApi: true;
  readonly authentication: 'real-browser-credentials-route';
  readonly officialGrading: true;
  readonly personas: readonly ['non-admin-course-owner', 'enrolled-member', 'independent-enrolled-member'];
  readonly cases: readonly { readonly id: (typeof CORE_CODING_PROOF_CASE_IDS)[number]; readonly passed: boolean }[];
  readonly flows: readonly CoreCodingFlowEvidence[];
  readonly technicalFlows: readonly CoreCodingTechnicalFlowEvidence[];
  readonly submissionNegatives: readonly CoreCodingSubmissionNegativeEvidence[];
  readonly workerNegatives: readonly CoreCodingWorkerNegativeEvidence[];
  readonly timeoutNegatives: readonly CoreCodingTimeoutNegativeEvidence[];
  readonly cancellationNegatives: readonly CoreCodingCancellationNegativeEvidence[];
  readonly reviewFeedback: readonly CodingReviewFeedbackEvidence[];
  readonly resultRecovery: readonly CodingResultRecoveryEvidence[];
  readonly basicGradebook: readonly CodingBasicGradebookEvidence[];
  readonly privateProjection: readonly CodingPrivateProjectionEvidence[];
  readonly navigation: readonly CodingNavigationEvidence[];
  readonly access: readonly CodingAccessEvidence[];
  readonly reviewerThemes: readonly CodingReviewerThemeEvidence[];
  readonly reviewerSelection: readonly CodingReviewerSelectionEvidence[];
  readonly reviewerViewport: readonly CodingReviewerViewportEvidence[];
  readonly reviewerLocal: readonly CodingReviewerLocalEvidence[];
  readonly reviewerStale: readonly CodingReviewerStaleEvidence[];
  readonly reviewerConcurrent: readonly CodingReviewerConcurrentEvidence[];
  readonly staffReview: readonly CodingStaffReviewEvidence[];
  readonly staffRevocation: readonly CodingStaffRevocationEvidence[];
  readonly accessUi: readonly CodingAccessUiEvidence[];
  readonly inactiveEnrollment: readonly CodingInactiveEnrollmentEvidence[];
  readonly authoringAccess: readonly CodingAuthoringAccessEvidence[];
  readonly accessAfterRelease: readonly CodingAccessEvidence[];
  readonly accessUiAfterRelease: readonly CodingAccessUiEvidence[];
  readonly inactiveAfterRelease: readonly CodingInactiveEnrollmentEvidence[];
  readonly otherTenant: readonly CodingOtherTenantEvidence[];
  readonly otherTenantArchived: boolean;
  readonly privateLeaks: number;
  readonly activeRuntimeWorkers: number;
  readonly errors: readonly string[];
  readonly cleanupErrors: readonly string[];
}

export interface CoreCodingCancellationNegativeEvidence {
  readonly family: 'function' | 'standard-io';
  readonly observedContext: string;
  readonly transport: string;
  readonly requestAborted: boolean;
  readonly workerStartedBeforeAbort: boolean;
  readonly browserStartedBeforeAbort: boolean;
  readonly observedOwnedProcesses: number;
  readonly survivingOwnedProcesses: number;
  readonly instructorSnapshotUnchanged: boolean;
  readonly learnerSnapshotUnchanged: boolean;
  readonly frozenIdentityUnchanged: boolean;
  readonly noResultBeforeOrAfterCancellation: boolean;
  readonly attemptCount: number;
  readonly roundCount: number;
  readonly retryVisible: boolean;
  readonly editorPreserved: boolean;
  readonly sameResponseAndKey: boolean;
  readonly validSubmissionRecovered: boolean;
}

export interface CoreCodingTimeoutNegativeEvidence {
  readonly family: 'function' | 'standard-io';
  readonly observedContext: string;
  readonly timeoutStatus: number;
  readonly reportedBudget: string;
  readonly timeLimitMs: number;
  readonly captureRequests: number;
  readonly sameRejectedResponseAndKey: boolean;
  readonly instructorSnapshotUnchanged: boolean;
  readonly learnerSnapshotUnchanged: boolean;
  readonly frozenIdentityUnchanged: boolean;
  readonly noResultBeforeOrAfterFailure: boolean;
  readonly attemptCount: number;
  readonly roundCount: number;
  readonly errorVisible: boolean;
  readonly retryVisible: boolean;
  readonly editorPreserved: boolean;
  readonly newIntentAfterReload: boolean;
  readonly validSubmissionRecovered: boolean;
}

export interface CoreCodingWorkerNegativeEvidence {
  readonly family: 'function' | 'standard-io';
  readonly observedContext: string;
  readonly unavailableStatus: number;
  readonly instructorSnapshotUnchanged: boolean;
  readonly learnerSnapshotUnchanged: boolean;
  readonly frozenIdentityUnchanged: boolean;
  readonly noResultBeforeOrAfterFailure: boolean;
  readonly attemptCount: number;
  readonly roundCount: number;
  readonly errorVisible: boolean;
  readonly retryVisible: boolean;
  readonly captureRequests: number;
  readonly sameResponseAndKey: boolean;
  readonly workerRestored: boolean;
  readonly validSubmissionRecovered: boolean;
}

export interface CoreCodingSubmissionNegativeEvidence {
  readonly family: 'function' | 'standard-io';
  readonly observedContext: string;
  readonly frozenIdentityUnchanged: boolean;
  readonly attemptCount: number;
  readonly roundCount: number;
  readonly noResultBeforeOrAfterRejection: boolean;
  readonly learnerCanSubmitAfterRejection: boolean;
  readonly validSubmissionRecovered: boolean;
  readonly rejections: readonly {
    readonly variant: (typeof CORE_CODING_SUBMISSION_VARIANTS)[number];
    readonly status: number;
    readonly instructorSnapshotUnchanged: boolean;
    readonly learnerSnapshotUnchanged: boolean;
    readonly redactedProblem: boolean;
  }[];
}

export interface CoreCodingTechnicalFlowEvidence extends Omit<CoreCodingFlowEvidence, 'answer'> {
  readonly outcome: 'compile-error' | 'runtime-error';
  readonly categoryVisibleToInstructor: boolean;
  readonly categoryVisibleAfterRelease: boolean;
  readonly observedContext: string;
  readonly observedHandlerKey: string;
  readonly observedHandlerVersion: string;
  readonly sameSubmissionRevisionRound: boolean;
}

function assertFrozenFlow(flow: Omit<CoreCodingFlowEvidence, 'answer'>, expected: number): void {
  if (flow.captureRequests !== 2 || flow.sameResponseAndKey !== true || flow.attemptCount !== 1 || flow.roundCount !== 1 ||
      flow.snapshotMatches !== true || flow.localDraftIgnored !== true || flow.frozenReview !== true ||
      flow.withheldBeforeAndAfterReview !== true || flow.freshSessionFeedback !== true ||
      flow.automatedScore !== expected || flow.finalScore !== expected || flow.releasedScore !== expected || flow.maxScore !== 10_000) {
    throw new TypeError('An official coding flow did not preserve its snapshot, retry, review or released result.');
  }
}

function isList(value: unknown): value is readonly unknown[] {
  return Array.isArray(value);
}

export function assertCoreCodingEvidence(evidence: CoreCodingEvidence): void {
  if (evidence.kind !== 'actual-host-coding-official-cycle' || evidence.nextHost !== true || evidence.realApi !== true ||
      evidence.authentication !== 'real-browser-credentials-route' || evidence.officialGrading !== true) {
    throw new TypeError('The official coding proof requires the real host and grading scope.');
  }
  const personas = ['non-admin-course-owner', 'enrolled-member', 'independent-enrolled-member'];
  if (evidence.personas.length !== personas.length || personas.some((value, index) => evidence.personas[index] !== value)) {
    throw new TypeError('The official coding proof requires independent Member personas.');
  }
  assertCodingBasicGradebook(evidence.basicGradebook);
  if (!isList(evidence.cancellationNegatives) || evidence.cancellationNegatives.length !== 2) {
    throw new TypeError('Both coding families require official cancellation application observations.');
  }
  for (const family of ['function', 'standard-io'] as const) {
    const matches = evidence.cancellationNegatives.filter((value) => value.family === family);
    if (matches.length !== 1) throw new TypeError('An official cancellation family is missing or duplicated.');
    const observation = matches[0];
    if (observation.observedContext !== 'official-submission' || observation.transport !== 'authorized-runtime-submit-http' ||
        observation.requestAborted !== true || observation.workerStartedBeforeAbort !== true || observation.browserStartedBeforeAbort !== true ||
        !Number.isSafeInteger(observation.observedOwnedProcesses) || observation.observedOwnedProcesses < 2 ||
        observation.survivingOwnedProcesses !== 0 || observation.instructorSnapshotUnchanged !== true ||
        observation.learnerSnapshotUnchanged !== true || observation.frozenIdentityUnchanged !== true ||
        observation.noResultBeforeOrAfterCancellation !== true || observation.attemptCount !== 1 || observation.roundCount !== 0 ||
        observation.retryVisible !== true || observation.editorPreserved !== true || observation.sameResponseAndKey !== true ||
        observation.validSubmissionRecovered !== true) {
      throw new TypeError('Official cancellation lost its owned start/cleanup, unchanged academic state or same-intent recovery.');
    }
  }
  if (!isList(evidence.timeoutNegatives) || evidence.timeoutNegatives.length !== 2) {
    throw new TypeError('Both coding families require program-timeout application observations.');
  }
  for (const family of ['function', 'standard-io'] as const) {
    const matches = evidence.timeoutNegatives.filter((value) => value.family === family);
    if (matches.length !== 1) throw new TypeError('A timeout family is missing or duplicated.');
    const observation = matches[0];
    if (observation.observedContext !== 'official-submission' || observation.timeoutStatus !== 409 ||
        observation.reportedBudget !== 'runtime' || observation.timeLimitMs !== 5000 || observation.captureRequests !== 1 ||
        observation.sameRejectedResponseAndKey !== true || observation.instructorSnapshotUnchanged !== true ||
        observation.learnerSnapshotUnchanged !== true || observation.frozenIdentityUnchanged !== true ||
        observation.noResultBeforeOrAfterFailure !== true || observation.attemptCount !== 1 || observation.roundCount !== 0 ||
        observation.errorVisible !== true || observation.retryVisible !== true || observation.editorPreserved !== true ||
        observation.newIntentAfterReload !== true || observation.validSubmissionRecovered !== true) {
      throw new TypeError('A program timeout lost its category, unchanged academic state, visible retry or corrected-code recovery.');
    }
  }
  if (!isList(evidence.workerNegatives) || evidence.workerNegatives.length !== 2) {
    throw new TypeError('Both coding families require unavailable-worker application observations.');
  }
  for (const family of ['function', 'standard-io'] as const) {
    const matches = evidence.workerNegatives.filter((value) => value.family === family);
    if (matches.length !== 1) throw new TypeError('An unavailable-worker family is missing or duplicated.');
    const observation = matches[0];
    if (observation.observedContext !== 'official-submission' || observation.unavailableStatus !== 409 ||
        observation.instructorSnapshotUnchanged !== true || observation.learnerSnapshotUnchanged !== true ||
        observation.frozenIdentityUnchanged !== true || observation.noResultBeforeOrAfterFailure !== true ||
        observation.attemptCount !== 1 || observation.roundCount !== 0 || observation.errorVisible !== true ||
        observation.retryVisible !== true || observation.captureRequests !== 3 || observation.sameResponseAndKey !== true ||
        observation.workerRestored !== true || observation.validSubmissionRecovered !== true) {
      throw new TypeError('An unavailable worker lost its real rejection, unchanged academic state, usable retry or recovery.');
    }
  }
  if (!isList(evidence.submissionNegatives) || evidence.submissionNegatives.length !== 2) {
    throw new TypeError('Both coding families require complete submission rejection observations.');
  }
  for (const family of ['function', 'standard-io'] as const) {
    const matches = evidence.submissionNegatives.filter((value) => value.family === family);
    if (matches.length !== 1) throw new TypeError('A submission rejection family is missing or duplicated.');
    const observation = matches[0];
    if (observation.observedContext !== 'official-submission' || observation.frozenIdentityUnchanged !== true ||
        observation.attemptCount !== 1 || observation.roundCount !== 0 || observation.noResultBeforeOrAfterRejection !== true ||
        observation.learnerCanSubmitAfterRejection !== true || observation.validSubmissionRecovered !== true ||
        !isList(observation.rejections) || observation.rejections.length !== CORE_CODING_SUBMISSION_VARIANTS.length ||
        CORE_CODING_SUBMISSION_VARIANTS.some((variant) => observation.rejections.filter((entry) => entry.variant === variant &&
          entry.status === 400 && entry.instructorSnapshotUnchanged === true && entry.learnerSnapshotUnchanged === true &&
          entry.redactedProblem === true).length !== 1)) {
      throw new TypeError('A submission rejection lost its HTTP rejection, unchanged academic state or recovery.');
    }
  }
  if (!isList(evidence.technicalFlows) || evidence.technicalFlows.length !== 4) {
    throw new TypeError('Both coding families require complete technical flows.');
  }
  for (const family of ['function', 'standard-io'] as const) for (const outcome of ['compile-error', 'runtime-error'] as const) {
    const matches = evidence.technicalFlows.filter((value) => value.family === family && value.outcome === outcome);
    if (matches.length !== 1) throw new TypeError('An official technical flow is missing or duplicated.');
    const flow = matches[0];
    assertFrozenFlow(flow, 0);
    if (flow.categoryVisibleToInstructor !== true || flow.categoryVisibleAfterRelease !== true ||
        flow.observedContext !== 'official-submission' || flow.observedHandlerKey !== 'code-wasm-review' ||
        flow.observedHandlerVersion !== '1' || flow.sameSubmissionRevisionRound !== true) {
      throw new TypeError('An official technical flow lost its category or persisted identity.');
    }
  }
  if (evidence.cases.length !== CORE_CODING_PROOF_CASE_IDS.length || CORE_CODING_PROOF_CASE_IDS.some((id) =>
    evidence.cases.filter((value) => value.id === id && value.passed === true).length !== 1)) {
    throw new TypeError('Every required official coding case must pass exactly once.');
  }
  if (evidence.flows.length !== 4) throw new TypeError('Both coding families need correct and incorrect official flows.');
  for (const family of ['function', 'standard-io'] as const) for (const answer of ['correct', 'incorrect'] as const) {
    const matches = evidence.flows.filter((value) => value.family === family && value.answer === answer);
    if (matches.length !== 1) throw new TypeError('An official coding flow is missing or duplicated.');
    assertFrozenFlow(matches[0], answer === 'correct' ? 10_000 : 0);
  }
  assertCodingReviewFeedbackEvidence(evidence.reviewFeedback);
  assertCodingPrivateProjection(evidence.privateProjection);
  assertCodingResultRecovery(evidence.resultRecovery);
  assertCodingNavigationEvidence(evidence.navigation, 'reviewer');
  assertCodingReviewerSelection(evidence.reviewerSelection);
  assertCodingReviewerViewport(evidence.reviewerViewport);
  assertCodingReviewerLocal(evidence.reviewerLocal);
  assertCodingReviewerStale(evidence.reviewerStale);
  assertCodingReviewerConcurrent(evidence.reviewerConcurrent);
  assertCodingStaffReview(evidence.staffReview);
  assertCodingStaffRevocation(evidence.staffRevocation);
  assertCodingAccessEvidence(evidence.access);
  assertCodingAccessUiEvidence(evidence.accessUi);
  assertCodingInactiveEnrollment(evidence.inactiveEnrollment);
  assertCodingAuthoringAccess(evidence.authoringAccess);
  assertCodingAccessEvidence(evidence.accessAfterRelease);
  assertCodingAccessUiEvidence(evidence.accessUiAfterRelease);
  assertCodingInactiveEnrollment(evidence.inactiveAfterRelease);
  assertCodingOtherTenant(evidence.otherTenant);
  if (evidence.otherTenantArchived !== true) throw new TypeError('Other-tenant cleanup must verify the owned tenant archive.');
  assertCodingReviewerThemes(evidence.reviewerThemes);
  if (evidence.privateLeaks !== 0 || evidence.activeRuntimeWorkers !== 0 || evidence.errors.length || evidence.cleanupErrors.length) {
    throw new TypeError('The official coding proof has a leak, surviving worker, error or failed cleanup.');
  }
}
