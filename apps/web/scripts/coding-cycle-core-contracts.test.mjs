// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CODING_ACCESS_PHASES, CODING_COURSE_ACCESS_ACTORS } from './coding-access-closure-contracts.mts';
import { CODING_TENANT_AUTHORING_OPERATIONS } from './coding-navigation-contracts.mts';
import { CORE_CODING_CASE_IDS, CORE_CODING_PROOF_CASE_IDS, CORE_CODING_SUBMISSION_VARIANTS, assertCoreCodingEvidence, assertCoreCodingSnapshotUnchanged, invalidCoreCodingResponses } from './coding-cycle-core-contracts.mts';
import { coreCodingSubmissionSource, createCoreCodingDefinition } from './coding-learner-browser-proof.mts';
import { CODING_ACCESS_ACTORS, CODING_ACCESS_OPERATIONS, CODING_ACCESS_UI_ROUTES, CODING_NAVIGATION_LOCALES, CODING_INACTIVE_ACCESS_OPERATIONS } from './coding-navigation-contracts.mts';

function tenantAccessFixture() {
  return {
    role: /** @type {const} */ ('Member'), tenantDiffers: true, tokenTenantMatches: true,
    browserSessionMatches: true, membershipIdentityMatches: true, positiveApiStatus: 200, originalRuntimeStatus: 200, academicSnapshotsUnchanged: true,
    learnerDefinition: { status: 403, redactedDenial: true, academicSnapshotsUnchanged: true },
    authoring: CODING_TENANT_AUTHORING_OPERATIONS.map(operation => ({ operation, status: 403,
      redactedDenial: true, authoringUnchanged: true, academicSnapshotsUnchanged: true })),
    api: CODING_ACCESS_OPERATIONS.map(operation => ({ operation, status: 403, redactedDenial: true, instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, queueSnapshotUnchanged: true })),
    ui: CODING_NAVIGATION_LOCALES.flatMap(locale => [/** @type {const} */ ('activity'), ...CODING_ACCESS_UI_ROUTES].map(route => ({
      locale, route, status: route === 'activity' ? 200 : 403,
      denial: route === 'activity' ? /** @type {const} */ ('enrollment-required') : /** @type {const} */ ('forbidden'),
      destinationRetained: true, denialVisible: true, privateDataAbsent: true, privateControlsAbsent: true,
      noRuntimeWorkers: true, academicSnapshotsUnchanged: true,
    }))),
  };
}

/** @type {Omit<import('./coding-cycle-core-contracts.mts').CoreCodingEvidence, 'authoringAccess' | 'accessAfterRelease' | 'accessUiAfterRelease' | 'inactiveAfterRelease'>} */
const prior = {
  kind: 'actual-host-coding-official-cycle', nextHost: true, realApi: true,
  authentication: 'real-browser-credentials-route', officialGrading: true,
  personas: ['non-admin-course-owner', 'enrolled-member', 'independent-enrolled-member'],
  cases: CORE_CODING_PROOF_CASE_IDS.map((id) => ({ id, passed: true })),
  privateProjection: /** @type {const} */ (['function', 'standard-io']).flatMap(family =>
    /** @type {const} */ (['delivery', 'after-practice', 'withheld', 'released', 'fresh-session']).map(stage => ({
      family, stage, memberSessionVerified: true, sameSubmissionRevision: true,
      ownerDefinitionStatus: 200, learnerDefinitionStatus: 403, publicDefinitionStatus: 200, runtimeStatus: 200,
      publicFileCount: 1, publicTestCount: 2, privateTestCount: 0, referenceSolutionCount: 0,
      ownerPrivateCanariesVerified: true, publicProjectionMatched: true, workspaceTabsMatched: true,
      documentScanned: true, responseReads: 1, browserLogObserverActive: true, browserLogRecords: 0,
      storage: { localRecords: stage === 'delivery' || stage === 'after-practice' ? 1 : 0, sessionRecords: 0,
        ownedWorkspaceRecords: stage === 'delivery' || stage === 'after-practice' ? 1 : 0,
        publicWorkspaceFiles: stage === 'after-practice' ? 1 : 0,
        workspaceMatchesScope: true, privateLeaks: 0 }, academicSnapshotsUnchanged: true, privateLeaks: 0,
    }))),
  basicGradebook: /** @type {const} */ (['function', 'standard-io']).flatMap(family =>
    /** @type {const} */ (['correct', 'incorrect']).flatMap(answer =>
      /** @type {const} */ (['withheld', 'released', 'refreshed', 'fresh-session', 'completed-course']).map(stage => ({
        family, answer, stage,
        instructorScoreUnits: answer === 'correct' ? 10_000 : 0, instructorMaxScoreUnits: 10_000,
        runtimeScoreUnits: stage === 'withheld' ? null : answer === 'correct' ? 10_000 : 0,
        runtimeMaxScoreUnits: stage === 'withheld' ? null : 10_000,
        projectionScoreUnits: stage === 'withheld' ? null : answer === 'correct' ? 10_000 : 0,
        projectionMaxScoreUnits: stage === 'withheld' ? null : 10_000,
        workspaceScoreUnits: stage === 'withheld' ? null : answer === 'correct' ? 10_000 : 0,
        coursePercentUnits: stage === 'withheld' ? null : answer === 'correct' ? 10_000 : 0,
        workspaceCoursePercentUnits: stage === 'withheld' ? null : answer === 'correct' ? 10_000 : 0,
        contributionCount: stage === 'withheld' ? 0 : stage === 'completed-course' ? 2 : 1,
        memberSessionVerified: true, enrollmentIdentityMatched: true, contributionIdentityMatched: true,
        feedbackMatched: true, uiScoreMatched: true, uiTotalMatched: true, practiceProjectionUnchanged: true, academicWrites: 0,
      })))),
  resultRecovery: /** @type {const} */ (['function', 'standard-io']).flatMap(family =>
    /** @type {const} */ (['editor-module', 'runtime-manifest']).flatMap(fault => /** @type {const} */ (['light', 'dark']).map(theme => ({
      family, fault, theme, failureContrast: 7, themePersistedAfterReload: true,
      transport: /** @type {const} */ ('network-aborted'), requestsFailed: fault === 'editor-module' ? 2 : 1,
      memberSessionVerified: true, releasedResultVisible: true, frozenSourceReadOnly: true,
      submitDisabled: true, explicitFailureVisible: true, academicSnapshotsUnchanged: true,
      academicWrites: 0, noFabricatedLocalResult: true, reloadRestoresEditorAndResult: true, runtimeWorkersDrained: true,
    })))),
  reviewFeedback: /** @type {const} */ (['function', 'standard-io']).map(family => ({ family,
    unchangedStarterIdentified: true, changedResponseNoteAbsent: true, frozenSourceReadOnly: true })),
  navigation: /** @type {const} */ (['function', 'standard-io']).flatMap(family => /** @type {const} */ (['en-US', 'pt-BR']).map(locale => ({
    family, locale, route: /** @type {const} */ ('reviewer'), listLinkActivated: true, destinationObserved: true,
    keyboardActivated: true, contextPreserved: true, returnedToList: true,
  }))),
  access: /** @type {const} */ (['function', 'standard-io']).flatMap(family => /** @type {const} */ (['outsider', 'independent-learner']).flatMap(actor =>
    /** @type {const} */ (['private-definition', 'foreign-runtime', 'foreign-start', 'foreign-submit', 'grading-queue', 'instructor-review', 'release']).map(operation => ({
      family, actor, operation, status: 403, redactedDenial: true, instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true,
    })))),
  reviewerThemes: /** @type {const} */ (['function', 'standard-io']).flatMap(family => /** @type {const} */ (['light', 'dark']).map(theme => ({
    family, theme, persistedAfterReload: true, scoreContrast: 7, feedbackContrast: 7,
  }))),
  reviewerSelection: /** @type {const} */ (['function', 'standard-io']).flatMap(family => /** @type {const} */ (['en-US', 'pt-BR']).map(locale => ({
    family, locale, closedLabelMatchesQueue: true, keyboardSelectionMatchesTarget: true,
    frozenSourceMatchesTarget: true, gradingScoreMatchesTarget: true, reloadPreservesTarget: true,
    returnRestoresOriginal: true, academicSnapshotsUnchanged: true,
  }))),
  reviewerViewport: /** @type {const} */ (['function', 'standard-io']).flatMap(family => CODING_NAVIGATION_LOCALES.map(locale => ({
    family, locale, width: /** @type {const} */ (390), height: /** @type {const} */ (844),
    controlsContained: true, controlsHitTested: true, frozenSourceReachable: true, idleOutputReachable: true,
    keyboardSelectionMatchesTarget: true, reloadPreservesTarget: true, returnRestoresOriginal: true,
    wideContextRestored: true, academicSnapshotsUnchanged: true,
  }))),
  reviewerLocal: /** @type {const} */ (['function', 'standard-io']).flatMap(family => CODING_NAVIGATION_LOCALES.flatMap(locale =>
    /** @type {const} */ (['correct', 'incorrect']).map(answer => ({
      family, locale, answer, publicCases: 2, privateCases: 1,
      passedCases: answer === 'correct' ? 3 : 0, failedCases: answer === 'correct' ? 0 : 3, localEstimate: answer === 'correct' ? 100 : 0,
      nonofficialLabelVisible: true, diagnosticsChecked: true, runtimeStartedAndReleased: true, frozenSourceReadOnly: true,
      diagnosticFormat: answer === 'correct' ? /** @type {const} */ ('none') : family === 'function' ? /** @type {const} */ ('test-summary') : /** @type {const} */ ('expected-actual'),
      frozenRevisionRetained: true, reviewFormUnchanged: true, academicSnapshotsUnchanged: true, mutatingRequests: 0,
      selectionClearedLocalOutput: true, reloadHasNoLocalResult: true,
      console: family === 'function' ? { kind: /** @type {const} */ ('function-harness') }
        : { kind: /** @type {const} */ ('standard-io'), emptyInputExitCode: 1, configuredInputExitCode: 0,
          inputApplied: true, stdoutMatches: true, stderrEmpty: true, channelsReachable: true },
    })))),
  reviewerStale: /** @type {const} */ (['function', 'standard-io']).flatMap(family => CODING_NAVIGATION_LOCALES.map(locale => ({
    family, locale, schedule: /** @type {const} */ ('overlapping-sessions-ordered-writes'), contexts: /** @type {const} */ (2),
    sameActorAndTenant: true, sameFrozenSubmissionAndRound: true, differentFeedback: true, firstReviewFinalized: true,
    staleErrorVisible: true, staleDraftRetained: true, staleApiStatus: 409, rejectedMutationUnchanged: true,
    independentSubmissionUnchanged: true, singleRoundRetained: true, resultWithheld: true, reloadCanonical: true, releasedAfterRecovery: true,
  }))),
  reviewerConcurrent: /** @type {const} */ (['function', 'standard-io']).flatMap(family => CODING_NAVIGATION_LOCALES.map(locale => ({
    family, locale, schedule: /** @type {const} */ ('barrier-released-browser-actions'), contexts: /** @type {const} */ (2),
    requestsHeldBeforeForwarding: 2, requestsForwarded: 2, clientRequestsOverlapped: true,
    sameActorAndTenant: true, sameFrozenSubmissionAndRound: true, differentFeedback: true,
    finalizedForms: 1, conflictingForms: 1, rejectedDraftRetained: true, canonicalMatchesWinner: true,
    independentSubmissionUnchanged: true, singleRoundRetained: true, resultWithheld: true,
    loserReloadCanonical: true, releasedAfterRecovery: true,
  }))),
  staffReview: /** @type {const} */ (['function', 'standard-io']).map(family => ({
    family, answer: /** @type {const} */ ('compile-error'), role: /** @type {const} */ ('Member'),
    independentActor: true, sameTenant: true, browserSessionMatches: true, reviewOnly: true,
    queueStatus: 200, frozenRuntimeStatus: 200, liveDefinitionStatus: 403, editStatus: 403, publishStatus: 403,
    frozenSubmissionUnchanged: true, reviewCompletedThroughUi: true, staffResultMatchesOwner: true,
    singleRoundRetained: true, withheldUntilRelease: true, releaseCompletedThroughUi: true,
    freshLearnerResultMatches: true, independentSubmissionUnchanged: true, otherQueueEntriesUnchanged: true,
  })),
  staffRevocation: /** @type {const} */ (['function', 'standard-io']).map(family => ({
    family, role: /** @type {const} */ ('Member'), sameActorAndTenant: true, courseRetained: true,
    allowedBefore: true, revokedThroughLab: true, staleReviewDenied: true, staleDraftRetained: true,
    academicSnapshotsUnchanged: true, authoringUnchanged: true, independentSubmissionUnchanged: true,
    restoredThroughLab: true, restoredFrozenAccess: true,
    api: /** @type {const} */ (['old-token', 'fresh-session']).flatMap(session =>
      /** @type {const} */ (['runtime', 'queue', 'review', 'release']).map(operation => ({ session, operation,
        status: 403, redactedDenial: true, academicSnapshotsUnchanged: true }))),
    ui: CODING_NAVIGATION_LOCALES.flatMap(locale => /** @type {const} */ (['submission-list', 'speedgrader']).map(route => ({
      locale, route, status: 403, denial: /** @type {const} */ ('forbidden'), destinationRetained: true,
      denialVisible: true, privateDataAbsent: true, privateControlsAbsent: true,
      noRuntimeWorkers: true, academicSnapshotsUnchanged: true,
    }))),
  })),
  accessUi: /** @type {const} */ (['function', 'standard-io']).flatMap(family => CODING_NAVIGATION_LOCALES.flatMap(locale =>
    CODING_ACCESS_ACTORS.flatMap(actor => (actor === 'outsider' ? [...CODING_ACCESS_UI_ROUTES, /** @type {const} */ ('activity')] : CODING_ACCESS_UI_ROUTES).map(route => ({
      family, locale, actor, route, status: route === 'activity' ? 200 : 403,
      denial: route === 'activity' ? /** @type {const} */ ('enrollment-required') : /** @type {const} */ ('forbidden'),
      destinationRetained: true, denialVisible: true, privateDataAbsent: true, privateControlsAbsent: true,
      noRuntimeWorkers: true, academicSnapshotsUnchanged: true,
    }))))),
  inactiveEnrollment: /** @type {const} */ (['function', 'standard-io']).map(family => ({
    family, sameActorAndTenant: true, activeBefore: true, canonicalPaused: true, courseMembershipRemoved: true,
    learningCapabilityDenied: true, restoredActive: true, membershipIdentityPreserved: true, academicSnapshotsUnchanged: true,
    api: CODING_INACTIVE_ACCESS_OPERATIONS.map(operation => ({ operation, status: 403, redactedDenial: true, academicSnapshotsUnchanged: true })),
    ui: CODING_NAVIGATION_LOCALES.flatMap(locale => [/** @type {const} */ ('activity'), ...CODING_ACCESS_UI_ROUTES].map(route => ({
      locale, route, status: route === 'activity' ? 200 : 403,
      denial: route === 'activity' ? /** @type {const} */ ('enrollment-required') : /** @type {const} */ ('forbidden'),
      destinationRetained: true, denialVisible: true, privateDataAbsent: true, privateControlsAbsent: true,
      noRuntimeWorkers: true, academicSnapshotsUnchanged: true,
    }))),
  })),
  otherTenant: /** @type {const} */ (['function', 'standard-io']).map(family => ({
    family, role: /** @type {const} */ ('Member'), tenantDiffers: true, tokenTenantMatches: true,
    browserSessionMatches: true, membershipIdentityMatches: true, positiveApiStatus: 200, originalRuntimeStatus: 200, academicSnapshotsUnchanged: true,
    aggregates: /** @type {const} */ (['dashboard', 'workspace', 'course-progress', 'search', 'tasks']).map(operation => ({ operation, status: operation === 'workspace' || operation === 'course-progress' ? 404 : 200, scoped: true })),
    homeEmptyStateVisible: true, homeDocumentRedacted: true, courseContentGated: true,
    learnerDefinition: tenantAccessFixture().learnerDefinition, ui: tenantAccessFixture().ui, authoring: tenantAccessFixture().authoring,
    postRelease: [{ ...tenantAccessFixture(), originalResultReleased: true }],
    api: /** @type {const} */ (['private-definition', 'foreign-runtime', 'foreign-start', 'foreign-submit', 'grading-queue', 'instructor-review', 'release']).map(operation => ({
      operation, status: 403, redactedDenial: true, instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, queueSnapshotUnchanged: true,
    })),
  })),
  otherTenantArchived: true,
  flows: /** @type {const} */ (['function', 'standard-io']).flatMap((family) =>
    /** @type {const} */ (['correct', 'incorrect']).map((answer) => ({
      family, answer, captureRequests: 2, sameResponseAndKey: true,
      attemptCount: 1, roundCount: 1, snapshotMatches: true, localDraftIgnored: true,
      frozenReview: true, withheldBeforeAndAfterReview: true, freshSessionFeedback: true,
      automatedScore: answer === 'correct' ? 10_000 : 0, finalScore: answer === 'correct' ? 10_000 : 0,
      releasedScore: answer === 'correct' ? 10_000 : 0, maxScore: 10_000,
    }))),
  technicalFlows: /** @type {const} */ (['function', 'standard-io']).flatMap((family) =>
    /** @type {const} */ (['compile-error', 'runtime-error']).map((outcome) => ({
      family, outcome, captureRequests: 2, sameResponseAndKey: true, attemptCount: 1, roundCount: 1,
      snapshotMatches: true, localDraftIgnored: true, frozenReview: true, withheldBeforeAndAfterReview: true,
      automatedScore: 0, finalScore: 0, releasedScore: 0, maxScore: 10_000, freshSessionFeedback: true,
      categoryVisibleToInstructor: true, categoryVisibleAfterRelease: true,
      observedContext: 'official-submission', observedHandlerKey: 'code-wasm-review', observedHandlerVersion: '1',
      sameSubmissionRevisionRound: true,
    }))),
  submissionNegatives: /** @type {const} */ (['function', 'standard-io']).map((family) => ({
    family, observedContext: 'official-submission', frozenIdentityUnchanged: true, attemptCount: 1, roundCount: 0,
    noResultBeforeOrAfterRejection: true, learnerCanSubmitAfterRejection: true, validSubmissionRecovered: true,
    rejections: CORE_CODING_SUBMISSION_VARIANTS.map((variant) => ({ variant, status: 400,
      instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, redactedProblem: true })),
  })),
  workerNegatives: /** @type {const} */ (['function', 'standard-io']).map((family) => ({
    family, observedContext: 'official-submission', unavailableStatus: 409,
    instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, frozenIdentityUnchanged: true,
    noResultBeforeOrAfterFailure: true, attemptCount: 1, roundCount: 0, errorVisible: true, retryVisible: true,
    captureRequests: 3, sameResponseAndKey: true, workerRestored: true, validSubmissionRecovered: true,
  })),
  timeoutNegatives: /** @type {const} */ (['function', 'standard-io']).map((family) => ({
    family, observedContext: 'official-submission', timeoutStatus: 409, reportedBudget: 'runtime', timeLimitMs: 5000,
    captureRequests: 1, sameRejectedResponseAndKey: true, instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true,
    frozenIdentityUnchanged: true, noResultBeforeOrAfterFailure: true, attemptCount: 1, roundCount: 0,
    errorVisible: true, retryVisible: true, editorPreserved: true, newIntentAfterReload: true, validSubmissionRecovered: true,
  })),
  cancellationNegatives: /** @type {const} */ (['function', 'standard-io']).map((family) => ({
    family, observedContext: 'official-submission', transport: 'authorized-runtime-submit-http',
    requestAborted: true, workerStartedBeforeAbort: true, browserStartedBeforeAbort: true,
    observedOwnedProcesses: 3, survivingOwnedProcesses: 0, instructorSnapshotUnchanged: true,
    learnerSnapshotUnchanged: true, frozenIdentityUnchanged: true, noResultBeforeOrAfterCancellation: true,
    attemptCount: 1, roundCount: 0, retryVisible: true, editorPreserved: true,
    sameResponseAndKey: true, validSubmissionRecovered: true,
  })),
  privateLeaks: 0, activeRuntimeWorkers: 0, errors: [], cleanupErrors: [],
};

const complete = {
  ...prior, accessAfterRelease: structuredClone(prior.access), accessUiAfterRelease: structuredClone(prior.accessUi),
  inactiveAfterRelease: structuredClone(prior.inactiveEnrollment),
  authoringAccess: /** @type {const} */ (['function', 'standard-io']).flatMap(family => CODING_COURSE_ACCESS_ACTORS.flatMap(actor =>
    CODING_ACCESS_PHASES.map(phase => ({ family, actor, phase, role: /** @type {const} */ ('Member'),
      sameActorAndTenant: true, independentOfOwner: true, membershipStatus: 200, capabilityStatus: 200,
      learningAllowed: actor === 'independent-learner', noStaffGrants: true, resultPhaseVerified: true,
      authoring: tenantAccessFixture().authoring,
    })))),
};

test('official released result recovery cannot be missing, partial, duplicated or false', () => {
  const absent = structuredClone(complete); Reflect.deleteProperty(absent, 'resultRecovery');
  assert.throws(() => assertCoreCodingEvidence(absent), /result recovery/i);
  for (const resultRecovery of [[], complete.resultRecovery.slice(1), [...complete.resultRecovery, complete.resultRecovery[0]],
    ...Object.keys(complete.resultRecovery[0]).map(key => complete.resultRecovery.map(row => ({ ...row, [key]: null }))),
    ...Object.entries(complete.resultRecovery[0]).filter(([, value]) => value === true)
      .map(([key]) => complete.resultRecovery.map(row => ({ ...row, [key]: false }))),
    ...[2.766144779174141, 4.49, NaN, Infinity, 21.01].map(failureContrast =>
      complete.resultRecovery.map(row => ({ ...row, failureContrast }))),
  ]) assert.throws(() => assertCoreCodingEvidence(Object.assign({}, complete, { resultRecovery })), /result recovery/i);
});

test('official core cannot inherit a gradebook pass from missing or partial observations', () => {
  const missing = structuredClone(complete);
  Reflect.deleteProperty(missing, 'basicGradebook');
  assert.throws(() => assertCoreCodingEvidence(missing), /gradebook/i);
  for (const basicGradebook of [[], complete.basicGradebook.slice(1), [...complete.basicGradebook, complete.basicGradebook[0]]]) {
    assert.throws(() => assertCoreCodingEvidence({ ...complete, basicGradebook }), /gradebook/i);
  }
});

test('retained snapshot failures identify the role without embedding protected payloads in report messages', () => {
  for (const kind of /** @type {const} */ (['course', 'instructor', 'learner', 'queue', 'authoring', 'independent'])) {
    const before = { modelAnswer: 'PRIVATE_SNAPSHOT_SENTINEL', files: { private: 'PRIVATE_FILE_SENTINEL' } };
    assert.doesNotThrow(() => assertCoreCodingSnapshotUnchanged(kind, structuredClone(before), before));
    assert.throws(() => assertCoreCodingSnapshotUnchanged(kind, { ...before, modelAnswer: 'CHANGED_PRIVATE_SENTINEL' }, before), error => {
      assert.ok(error instanceof Error);
      assert.equal(error.message, `Revoked staff ${kind} snapshot changed.`);
      assert.doesNotMatch(`${error.message}\n${error.stack}\n${JSON.stringify(error)}`, /PRIVATE_.*SENTINEL/);
      return true;
    });
  }
});

test('retained-resource staff revocation is mandatory, including old/fresh API and both locale UI denials', () => {
  const missing = structuredClone(complete); Reflect.deleteProperty(missing, 'staffRevocation');
  assert.throws(() => assertCoreCodingEvidence(missing), /staff revocation/i);
  for (const staffRevocation of [[], complete.staffRevocation.slice(1), [...complete.staffRevocation, complete.staffRevocation[0]]]) {
    assert.throws(() => assertCoreCodingEvidence({ ...complete, staffRevocation }), /staff revocation/i);
  }
  for (const [index, row] of complete.staffRevocation.entries()) {
    for (const [key, value] of Object.entries(row)) {
      const absent = structuredClone(complete); Reflect.deleteProperty(absent.staffRevocation[index], key);
      assert.throws(() => assertCoreCodingEvidence(absent), /staff revocation/i);
      if (value === true) {
        const falseFlag = structuredClone(complete); Reflect.set(falseFlag.staffRevocation[index], key, false);
        assert.throws(() => assertCoreCodingEvidence(falseFlag), /staff revocation/i);
      }
    }
    for (const field of /** @type {const} */ (['api', 'ui'])) {
      for (const entry of row[field]) {
        for (const [key, value] of Object.entries(entry)) {
          const invalid = structuredClone(complete);
          Reflect.set(invalid.staffRevocation[index], field, row[field].map(candidate => candidate === entry
            ? { ...candidate, [key]: value === true ? false : null } : candidate));
          assert.throws(() => assertCoreCodingEvidence(invalid), /staff revocation/i);
        }
        for (const status of [400, 401, 404, 409, 500, NaN, ...(field === 'api' ? [200] : [])]) {
          const invalid = structuredClone(complete);
          Reflect.set(invalid.staffRevocation[index], field, row[field].map(value => value === entry ? { ...value, status } : value));
          assert.throws(() => assertCoreCodingEvidence(invalid), /staff revocation/i);
        }
      }
      const duplicate = structuredClone(complete);
      Reflect.set(duplicate.staffRevocation[index], field, row[field].map(() => row[field][0]));
      assert.throws(() => assertCoreCodingEvidence(duplicate), /staff revocation/i);
    }
  }
});

test('the complete official oracle cannot pass without distinct review-only staff acting on both families', () => {
  const missing = structuredClone(complete);
  Reflect.deleteProperty(missing, 'staffReview');
  assert.throws(() => assertCoreCodingEvidence(missing), /staff review/i);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, staffReview: [] }), /staff review/i);
  for (const [index, row] of complete.staffReview.entries()) {
    assert.throws(() => assertCoreCodingEvidence({ ...complete, staffReview: complete.staffReview.filter((_, key) => key !== index) }), /staff review/i);
    assert.throws(() => assertCoreCodingEvidence({ ...complete, staffReview: [...complete.staffReview, row] }), /staff review/i);
    for (const [key, value] of Object.entries(row)) {
      const absent = structuredClone(complete); Reflect.deleteProperty(absent.staffReview[index], key);
      assert.throws(() => assertCoreCodingEvidence(absent), /staff review/i);
      for (const invalid of [null, '', NaN, Infinity, typeof value === 'boolean' ? false : typeof value === 'number' ? value + 1 : 'owner']) {
        const changed = structuredClone(complete); Reflect.set(changed.staffReview[index], key, invalid);
        assert.throws(() => assertCoreCodingEvidence(changed), /staff review/i);
      }
    }
  }
});

test('B3 official oracle rejects missing competing review observations', () => {
  const missing = structuredClone(complete);
  Reflect.deleteProperty(missing, 'reviewerConcurrent');
  assert.throws(() => assertCoreCodingEvidence(missing), /reviewer concurrent/i);
});

test('B3 official oracle cannot certify a missing stale-session review observation', () => {
  const missing = structuredClone(complete);
  Reflect.deleteProperty(missing, 'reviewerStale');
  assert.throws(() => assertCoreCodingEvidence(missing), /reviewer stale/i);
});

test('same-tenant closure requires authoring and all post-release denials', () => {
  for (const field of ['authoringAccess', 'accessAfterRelease', 'accessUiAfterRelease', 'inactiveAfterRelease']) {
    const missing = structuredClone(complete);
    Reflect.deleteProperty(missing, field);
    assert.throws(() => assertCoreCodingEvidence(missing), /access|inactive|authoring|same-tenant UI denial/i);
  }
});

test('official core oracle requires every named case exactly once', () => {
  assert.doesNotThrow(() => assertCoreCodingEvidence(complete));
  assert.equal(CORE_CODING_CASE_IDS.length, 9, 'The original nine-case oracle must remain intact.');
  for (const id of CORE_CODING_PROOF_CASE_IDS) {
    assert.throws(() => assertCoreCodingEvidence({ ...complete, cases: complete.cases.filter((value) => value.id !== id) }), /case/);
    assert.throws(() => assertCoreCodingEvidence({ ...complete, cases: [...complete.cases, { id, passed: true }] }), /case/);
    assert.throws(() => assertCoreCodingEvidence({ ...complete, cases: complete.cases.map((value) => ({ ...value, passed: value.id !== id })) }), /case/);
  }
});

test('B3 official oracle requires narrow reviewer viewport observations', () => {
  const missing = structuredClone(complete);
  Reflect.deleteProperty(missing, 'reviewerViewport');
  assert.throws(() => assertCoreCodingEvidence(missing), /viewport/);
});

test('B3 official oracle cannot certify reviewer execution from idle output alone', () => {
  const missing = structuredClone(complete);
  Reflect.deleteProperty(missing, 'reviewerLocal');
  assert.throws(() => assertCoreCodingEvidence(missing), /reviewer local/i);
});

test('B3 official oracle requires other-tenant identity, complete API denials and verified archive cleanup', () => {
  const missing = structuredClone(complete);
  Reflect.deleteProperty(missing, 'otherTenant');
  assert.throws(() => assertCoreCodingEvidence(missing), /other-tenant/i);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, otherTenant: [] }), /other-tenant/i);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, otherTenantArchived: false }), /other-tenant/i);
  for (const row of complete.otherTenant) {
    assert.throws(() => assertCoreCodingEvidence({ ...complete, otherTenant: [row] }), /other-tenant/i);
    for (const field of /** @type {const} */ (['tenantDiffers', 'tokenTenantMatches', 'browserSessionMatches', 'membershipIdentityMatches', 'academicSnapshotsUnchanged'])) {
      assert.throws(() => assertCoreCodingEvidence({ ...complete, otherTenant: complete.otherTenant.map(value => ({ ...value, [field]: false })) }), /other-tenant/i);
    }
    assert.throws(() => assertCoreCodingEvidence({ ...complete, otherTenant: complete.otherTenant.map(value => ({ ...value, api: value.api.slice(1) })) }), /other-tenant/i);
    for (const patch of [{ ui: [] }, { postRelease: [] }, { learnerDefinition: { status: 404, redactedDenial: true, academicSnapshotsUnchanged: true } },
      { postRelease: row.postRelease.map(phase => ({ ...phase, originalResultReleased: false })) },
      { postRelease: row.postRelease.map(phase => ({ ...phase, ui: phase.ui.slice(1) })) },
      { postRelease: row.postRelease.map(phase => ({ ...phase, api: phase.api.slice(1) })) },
    ]) assert.throws(() => assertCoreCodingEvidence({ ...complete, otherTenant: complete.otherTenant.map(value => ({ ...value, ...patch })) }), /other-tenant/i);
  }
});

test('official core requires independent truthful frozen-review observations', () => {
  assert.throws(() => assertCoreCodingEvidence({ ...complete, reviewFeedback: [] }), /review/);
  for (const key of /** @type {const} */ (['unchangedStarterIdentified', 'changedResponseNoteAbsent', 'frozenSourceReadOnly'])) {
    assert.throws(() => assertCoreCodingEvidence({ ...complete, reviewFeedback: complete.reviewFeedback.map(value => ({ ...value, [key]: false })) }), /Frozen review/);
  }
});

test('B3 official oracle refuses missing natural navigation or authorization observations', () => {
  assert.throws(() => assertCoreCodingEvidence({ ...complete, navigation: [] }), /navigation/);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, access: [] }), /access/);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, reviewerThemes: [] }), /themes/);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, reviewerSelection: [] }), /selection/);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, reviewerSelection: complete.reviewerSelection.map(value => ({ ...value, reloadPreservesTarget: false })) }), /Reviewer/);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, access: complete.access.map(value => ({ ...value, status: 400 })) }), /Access/);
});

test('B3 official oracle cannot substitute API denials for browser UI denials', () => {
  assert.throws(() => assertCoreCodingEvidence({ ...complete, accessUi: [] }), /UI denial/);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, accessUi: complete.accessUi.slice(1) }), /UI denial/);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, accessUi: complete.accessUi.map(value => ({ ...value, denialVisible: false })) }), /UI access/);
});

test('B3 official oracle requires an inactive fixture and complete API/UI recovery evidence', () => {
  const missing = structuredClone(complete);
  Reflect.deleteProperty(missing, 'inactiveEnrollment');
  assert.throws(() => assertCoreCodingEvidence(missing), /inactive/i);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, inactiveEnrollment: [] }), /inactive/i);
  for (const entry of complete.inactiveEnrollment) {
    assert.throws(() => assertCoreCodingEvidence({ ...complete, inactiveEnrollment: [entry] }), /inactive/i);
    for (const field of /** @type {const} */ (['canonicalPaused', 'courseMembershipRemoved', 'learningCapabilityDenied', 'restoredActive', 'membershipIdentityPreserved', 'academicSnapshotsUnchanged'])) {
      assert.throws(() => assertCoreCodingEvidence({ ...complete, inactiveEnrollment: complete.inactiveEnrollment.map(value => ({ ...value, [field]: false })) }), /inactive/i);
    }
  }
});

test('official core fixtures are separate addition families with positive, zero and negative cases', () => {
  for (const family of /** @type {const} */ (['function', 'standard-io'])) {
    const definition = createCoreCodingDefinition(family, 'synthetic-private-marker');
    assert.equal(definition.ExerciseType, family);
    assert.equal(definition.Tests.Public.length, 2);
    assert.equal(definition.Tests.Private.length, 1);
    assert.equal(definition.Execution?.Limits.TimeLimitMs, 5000);
    assert.equal(definition.Execution?.EntryPoint.Symbol, family === 'function' ? 'add' : undefined);
    const tests = [...definition.Tests.Public, ...definition.Tests.Private];
    for (const [index, expected] of [5, 0, -5].entries()) {
      const value = tests[index];
      assert.ok(value);
      assert.equal(Object.keys(value)[0], 'kind');
      if (value.kind === 'functional') {
        assert.equal(family, 'function');
        assert.equal(value.Function.FunctionName, 'add');
        assert.equal(value.Function.Parameters.length, 2);
        assert.equal(value.Cases[0]?.Expected.Content, expected);
      } else {
        assert.equal(family, 'standard-io');
        assert.equal(value.Stdout, `${expected}\n`);
      }
    }
    assert.ok(definition.ValidationSolutions?.[0]?.Files[0]?.Content.includes('left + right'));
    assert.ok(definition.Data.Files['/home/user/main.cpp']?.Content.includes('999'));
    assert.equal(definition.Data.Files['/home/user/teacher-notes.txt']?.Visibility, 'Private');
  }
});

test('technical fixture programs exercise source compilation and a deliberate unexpected exit', () => {
  for (const family of /** @type {const} */ (['function', 'standard-io'])) {
    const compile = coreCodingSubmissionSource(family, 'compile-error');
    const runtime = coreCodingSubmissionSource(family, 'runtime-error');
    assert.ok(compile.includes(family === 'function' ? 'return left + ;' : 'return ;'));
    assert.ok(runtime.includes(family === 'function' ? 'std::_Exit(7)' : 'return 7'));
    assert.ok(runtime.includes(family === 'function' ? 'int add(int, int)' : 'int main()'));
    assert.notEqual(compile, coreCodingSubmissionSource(family, 'incorrect'));
    assert.notEqual(runtime, coreCodingSubmissionSource(family, 'incorrect'));
    assert.notEqual(coreCodingSubmissionSource(family, 'correct'), coreCodingSubmissionSource(family, 'incorrect'));
    const timeout = coreCodingSubmissionSource(family, 'timeout');
    assert.ok(timeout.includes('volatile int running = 1; while (running) {}'));
    assert.ok(timeout.includes(family === 'function' ? 'int add(int, int)' : 'int main()'));
    assert.notEqual(timeout, compile);
    assert.notEqual(timeout, runtime);
  }
});

test('official core oracle refuses missing/duplicated families and false flow observations', () => {
  assert.throws(() => assertCoreCodingEvidence({ ...complete, flows: complete.flows.slice(1) }), /flow/);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, flows: [complete.flows[0], complete.flows[0], ...complete.flows.slice(2)] }), /flow/);
  for (const [key, value] of Object.entries(complete.flows[0])) {
    if (key === 'family' || key === 'answer') continue;
    const broken = { ...complete.flows[0], [key]: typeof value === 'boolean' ? false : -1 };
    assert.throws(() => assertCoreCodingEvidence({ ...complete, flows: [broken, ...complete.flows.slice(1)] }), /flow/);
  }
});

test('official core oracle does not accept local solving, admin substitution or leaked resources', () => {
  for (const defect of [
    { nextHost: false }, { realApi: false }, { officialGrading: false }, { authentication: 'mock' },
    { personas: ['SystemAdmin', 'enrolled-member', 'independent-enrolled-member'] },
    { privateLeaks: 1 }, { activeRuntimeWorkers: 1 }, { errors: ['failed'] }, { cleanupErrors: ['failed'] },
  ]) assert.throws(() => assertCoreCodingEvidence(Object.assign({}, complete, defect)), /host|persona|leak|worker|error|cleanup/);
});

test('official technical extension rejects unobserved academic failure categories', () => {
  for (const technicalFlows of [undefined, [], [{ family: 'function', outcome: 'compile-error' }]]) {
    assert.throws(() => assertCoreCodingEvidence(Object.assign({}, complete, { technicalFlows })), /technical/i);
  }
});

test('official technical extension rejects duplicate families and every false observation', () => {
  const first = complete.technicalFlows[0];
  assert.ok(first);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, technicalFlows: [first, first, ...complete.technicalFlows.slice(2)] }), /technical/i);
  for (const [key, value] of Object.entries(first)) {
    const invalid = { ...first, [key]: typeof value === 'boolean' ? false : typeof value === 'number' ? -1 : 'not-observed' };
    assert.throws(() => assertCoreCodingEvidence({ ...complete, technicalFlows: [invalid, ...complete.technicalFlows.slice(1)] }), /technical|flow/i, key);
  }
});

test('official oracle cannot certify submission rejection without application observations', () => {
  for (const submissionNegatives of [undefined, [], [{ family: 'function', rejections: [] }]]) {
    assert.throws(() => assertCoreCodingEvidence(Object.assign({}, complete, { submissionNegatives })), /submission/i);
  }
});

test('official oracle cannot certify unavailable workers without application observations', () => {
  for (const workerNegatives of [undefined, [], [{ family: 'function' }]]) {
    assert.throws(() => assertCoreCodingEvidence(Object.assign({}, complete, { workerNegatives })), /worker/i);
  }
});

test('official oracle cannot certify program timeouts without application observations', () => {
  for (const timeoutNegatives of [undefined, [], [{ family: 'function' }]]) {
    assert.throws(() => assertCoreCodingEvidence(Object.assign({}, complete, { timeoutNegatives })), /timeout/i);
  }
});

test('official oracle cannot certify cancellation without an observed official request', () => {
  for (const cancellationNegatives of [undefined, [], [{ family: 'function' }]]) {
    assert.throws(() => assertCoreCodingEvidence(Object.assign({}, complete, { cancellationNegatives })), /cancel/i);
  }
});

test('official cancellation oracle requires both families, owned cleanup and every recovery observation', () => {
  const first = complete.cancellationNegatives[0];
  assert.ok(first);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, cancellationNegatives: [first, first] }), /cancel/i);
  for (const [key, value] of Object.entries(first)) {
    const invalid = { ...first, [key]: typeof value === 'boolean' ? false : typeof value === 'number' ? -1 : 'not-observed' };
    assert.throws(() => assertCoreCodingEvidence({ ...complete, cancellationNegatives: [invalid, ...complete.cancellationNegatives.slice(1)] }), /cancel/i, key);
  }
  for (const observedOwnedProcesses of [0, 1]) {
    assert.throws(() => assertCoreCodingEvidence({ ...complete, cancellationNegatives: [{ ...first, observedOwnedProcesses }, ...complete.cancellationNegatives.slice(1)] }), /cancel/i);
  }
  assert.throws(() => assertCoreCodingEvidence({ ...complete, cancellationNegatives: [{ ...first, survivingOwnedProcesses: 1 }, ...complete.cancellationNegatives.slice(1)] }), /cancel/i);
});

test('official timeout oracle requires both families, an actual budget failure and every recovery observation', () => {
  const first = complete.timeoutNegatives[0];
  assert.ok(first);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, timeoutNegatives: [first, first] }), /timeout/i);
  for (const [key, value] of Object.entries(first)) {
    const invalid = { ...first, [key]: typeof value === 'boolean' ? false : typeof value === 'number' ? -1 : 'not-observed' };
    assert.throws(() => assertCoreCodingEvidence({ ...complete, timeoutNegatives: [invalid, ...complete.timeoutNegatives.slice(1)] }), /timeout/i, key);
  }
});

test('official worker oracle requires both families, no academic mutation and complete visible recovery', () => {
  const first = complete.workerNegatives[0];
  assert.ok(first);
  assert.throws(() => assertCoreCodingEvidence({ ...complete, workerNegatives: [first, first] }), /worker/i);
  for (const [key, value] of Object.entries(first)) {
    const invalid = { ...first, [key]: typeof value === 'boolean' ? false : typeof value === 'number' ? -1 : 'not-observed' };
    assert.throws(() => assertCoreCodingEvidence({ ...complete, workerNegatives: [invalid, ...complete.workerNegatives.slice(1)] }), /worker/i, key);
  }
});

test('official submission oracle requires every rejection, both families, unchanged state and recovery', () => {
  const first = complete.submissionNegatives[0];
  assert.ok(first);
  /** @param {unknown} observation */
  const check = (observation) => assert.throws(() => assertCoreCodingEvidence(Object.assign({}, complete, {
    submissionNegatives: [observation, ...complete.submissionNegatives.slice(1)],
  })), /submission/i);
  check(complete.submissionNegatives[1]);
  for (const [key, value] of Object.entries(first)) {
    if (key === 'rejections') continue;
    check({ ...first, [key]: typeof value === 'boolean' ? false : typeof value === 'number' ? -1 : 'not-observed' });
  }
  for (const row of first.rejections) {
    check({ ...first, rejections: first.rejections.filter((value) => value.variant !== row.variant) });
    check({ ...first, rejections: [...first.rejections, row] });
    for (const [key, value] of Object.entries(row)) {
      check({ ...first, rejections: first.rejections.map((entry) => entry === row
        ? { ...row, [key]: typeof value === 'boolean' ? false : typeof value === 'number' ? 200 : 'not-observed' } : entry) });
    }
  }
});

test('submission fixtures cover malformed envelopes and protected workspace edits, not an unchanged starter', () => {
  for (const family of /** @type {const} */ (['function', 'standard-io'])) {
    const cases = invalidCoreCodingResponses(family);
    assert.deepEqual(cases.map((value) => value.variant), [...CORE_CODING_SUBMISSION_VARIANTS]);
    assert.deepEqual(cases[0].response.payload, {});
    assert.deepEqual(cases[1].response.payload, { files: [] });
    assert.equal(cases[2].response.schemaVersion, 99);
    assert.equal(cases[3].response.contentType, 'quiz');
    assert.equal(cases[4].response.payloadSchema, 'quiz-answers');
    assert.ok('/home/user/teacher-notes.txt' in cases[5].response.payload.files);
    assert.ok('/home/user/extra.cpp' in cases[6].response.payload.files);
    assert.deepEqual(Object.keys(cases[7].response.payload.files), ['/home/user/main.cpp', 'main.cpp']);
    assert.equal(cases[8].response.payload.files['/home/user/main.cpp'].encoding, 'base64');
    assert.ok('/home/user/../main.cpp' in cases[9].response.payload.files);
    assert.equal(cases[10].response.payload.exerciseType, family === 'function' ? 'standard-io' : 'function');
    assert.deepEqual(cases[11].response.payload.files['/home/user/main.cpp'], { encoding: 'text' });
    assert.ok(cases.every((value) => JSON.stringify(value.response.payload) !== '{"files":{}}'),
      'An empty editable delta is valid and must not be treated as a malformed submission.');
  }
});

test('private projection requires all five distinct stages for both families, not a historical row flag', () => {
  assert.doesNotThrow(() => assertCoreCodingEvidence(complete));
  for (const privateProjection of [undefined, [], complete.privateProjection.slice(1),
    [...complete.privateProjection, complete.privateProjection[0]]]) {
    const invalid = structuredClone(complete); Reflect.set(invalid, 'privateProjection', privateProjection);
    assert.throws(() => assertCoreCodingEvidence(invalid), /private.*projection/i);
  }
  for (const row of complete.privateProjection) {
    const invalid = structuredClone(complete);
    Reflect.set(invalid, 'privateProjection', complete.privateProjection.map(value => value === row ? { ...value, stage: 'not-observed' } : value));
    assert.throws(() => assertCoreCodingEvidence(invalid), /private.*projection/i);
  }
});

test('private projection rejects every missing channel, positive boundary, leak and changed snapshot', () => {
  for (const row of complete.privateProjection) {
    for (const [key, value] of Object.entries(row)) {
      if (key === 'storage') continue;
      const invalid = { ...row, [key]: typeof value === 'boolean' ? false : typeof value === 'number' ? -1 : 'not-observed' };
      assert.throws(() => assertCoreCodingEvidence({ ...complete,
        privateProjection: complete.privateProjection.map(entry => entry === row ? invalid : entry),
      }), /private.*projection/i, key);
    }
    for (const [key, value] of Object.entries(row.storage)) {
      const storage = { ...row.storage, [key]: typeof value === 'boolean' ? false : -1 };
      assert.throws(() => assertCoreCodingEvidence({ ...complete,
        privateProjection: complete.privateProjection.map(entry => entry === row ? { ...row, storage } : entry),
      }), /private.*projection/i, key);
    }
    for (const [key, value] of Object.entries({ learnerDefinitionStatus: 200, privateTestCount: 1,
      referenceSolutionCount: 1, privateLeaks: 1, responseReads: 0 })) {
      assert.throws(() => assertCoreCodingEvidence({ ...complete,
        privateProjection: complete.privateProjection.map(entry => entry === row ? { ...row, [key]: value } : entry),
      }), /private.*projection/i, key);
    }
    for (const storage of [{ ...row.storage, privateLeaks: 1 }, { ...row.storage, ownedWorkspaceRecords: row.storage.ownedWorkspaceRecords === 0 ? 1 : 0 },
      { ...row.storage, ownedWorkspaceRecords: 2 }, { ...row.storage, publicWorkspaceFiles: 2 }]) {
      assert.throws(() => assertCoreCodingEvidence({ ...complete,
        privateProjection: complete.privateProjection.map(entry => entry === row ? { ...row, storage } : entry),
      }), /private.*projection/i);
    }
  }
});
