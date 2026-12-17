// @ts-check
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { CORE_CODING_CASE_IDS, CORE_CODING_PROOF_CASE_IDS, CORE_CODING_SUBMISSION_VARIANTS } from './coding-cycle-core-contracts.mts';
import { LEARNER_HOST_CASE_IDS } from './coding-learner-browser-contracts.mts';
import { AUTHORING_HOST_CASE_IDS } from './coding-authoring-browser-contracts.mts';
import { createCodingValidationCandidate } from './coding-validation-evidence.mts';
import { writeCodingValidationReport } from './coding-validation-report.mts';
import { CODING_DIAGNOSTIC_STATES, CODING_FEEDBACK_THEMES } from './coding-feedback-contracts.mts';
import { CODING_ACCESS_ACTORS, CODING_ACCESS_OPERATIONS, CODING_NAVIGATION_LOCALES, CODING_ACCESS_UI_ROUTES, CODING_INACTIVE_ACCESS_OPERATIONS } from './coding-navigation-contracts.mts';

const hashes = Object.fromEntries([
  'apps/web/scripts/coding-access-closure-contracts.mts',
  'apps/web/src/instrumentation.ts',
  'apps/web/src/lib/server/request-error-report.ts',
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.API.dll',
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Assessments.CodeAdapter.dll',
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Assessments.dll',
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Courses.dll',
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Enrollments.dll',
  'apps/api/Source/Modules/GameGuild.Learning.Enrollments/EnrollmentModuleApi.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Enrollments/CourseEnrollmentAccessReader.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Courses/Authorization/CourseAccess.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Courses/Services/ProgramWriteService.cs',
  'apps/web/scripts/coding-authoring-browser-contracts.mts',
  'apps/web/scripts/coding-authoring-browser-proof.mts',
  'packages/features/coding-surface/src/authoring-surface.tsx',
  'packages/features/coding-surface/src/authoring-fields.tsx',
  'packages/features/coding-surface/src/authoring-types.ts',
  'apps/web/scripts/coding-learner-browser-contracts.mts',
  'apps/web/scripts/coding-learner-browser-proof.mts',
  'apps/web/scripts/coding-response-privacy.mts',
  'apps/web/scripts/coding-private-browser-observation.mts',
  'apps/web/scripts/coding-console-snapshot.mts',
  'apps/web/scripts/coding-private-projection-contracts.mts',
  'packages/features/coding-surface/src/storage.ts',
  'packages/features/coding-surface/src/workspace.ts',
  'apps/web/node_modules/playwright/package.json',
  'apps/web/src/lib/grading-scenarios/adapters/code/fixtures.mjs',
  'apps/api/Source/Modules/GameGuild.Learning.Courses/Services/CodingAssignmentContentService.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Assessments.CodeAdapter/CodeAssessmentTypeAdapter.cs',
  'apps/web/scripts/coding-cycle-core-contracts.mts',
  'apps/web/scripts/coding-result-recovery-contracts.mts',
  'apps/web/scripts/coding-basic-gradebook-contracts.mts',
  'apps/web/node_modules/next/package.json',
  'apps/web/scripts/coding-route-observation.mjs',
  'packages/features/coding-surface/src/monaco-loading.ts',
  'apps/web/src/components/learning/coding-activity-client.tsx',
  'apps/web/scripts/coding-cycle-core-browser-e2e.mjs',
  'apps/web/scripts/coding-cycle-worker-control.mts',
  'apps/web/scripts/coding-cycle-cancellation-control.mts',
  'apps/web/scripts/coding-feedback-contracts.mts',
  'apps/web/scripts/coding-feedback-browser-support.mts',
  'apps/web/scripts/coding-navigation-contracts.mts',
  'apps/web/scripts/coding-navigation-browser-support.mts',
  'apps/web/src/lib/learning/course-route.ts',
  'apps/web/src/i18n/routing.ts',
  'apps/web/src/components/learning/assessment-grading/assessment-grader.tsx',
  'apps/web/src/lib/learning/grading-runtime-actions.ts',
  'apps/web/src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/grading-panel.tsx',
  'apps/web/src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/speedgrader-workspace.tsx',
  'apps/api/Source/Modules/GameGuild.Learning.Assessments/Controllers/AssessmentsController.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/AssessmentGradingRuntimeService.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/GradingExecutionOrchestrator.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/GradingRuntimeDatabaseLock.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/InstructorReviewStageHandler.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/OfficialGradingFinalizationSink.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/AssessmentGradebookProjectionService.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Assessments/Grading/Runtime/AssessmentLearnerResultProjectionService.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Workspaces/Queries/LearnerWorkspaceMapper.cs',
  'apps/web/src/lib/learner/records.ts',
  'apps/web/src/app/[locale]/learn/courses/[slug]/grades/page.tsx',
  'packages/features/courses/src/components/learner/learner-records.tsx',
  'apps/web/src/lib/coding-assignment/coding-surface-bridge.ts',
  'packages/features/coding-surface/src/coding-surface.tsx',
  'packages/features/coding-surface/src/coding-workbench.tsx',
  'packages/features/coding-surface/src/workbench-session.ts',
  'packages/features/coding-surface/src/preview-runner.ts',
  'packages/features/coding-surface/src/local-execution.ts',
  'packages/features/coding-surface/src/execution-plan.ts',
  'packages/features/coding-surface/src/program-session.ts',
  'packages/features/coding-surface/src/program-output.tsx',
  'packages/features/coding-surface/src/test-results-panel.tsx',
  'apps/web/src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/submission-viewer.tsx',
  'apps/web/src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/speedgrader-shell.tsx',
  'apps/web/src/hooks/use-mobile.ts',
  'packages/ui/src/components/resizable.tsx',
  'apps/web/src/app/[locale]/(speedgrader)/speedgrader/assessments/[assessmentId]/page.tsx',
  'packages/ui/src/components/select.tsx',
  'apps/web/src/app/[locale]/learn/courses/[slug]/activities/[activityId]/page.tsx',
  'apps/web/src/components/learning/course-access-gate.tsx',
  'apps/web/src/lib/learner/courses.ts',
  'apps/web/src/lib/learning/queries/course.ts',
  'apps/web/src/app/[locale]/(dashboards)/workspace/learning/courses/[course]/layout.tsx',
  'apps/web/src/app/[locale]/(dashboards)/workspace/learning/courses/[course]/assessments/[assessmentSlug]/submissions/page.tsx',
  'apps/web/src/app/[locale]/(dashboards)/workspace/learning/courses/[course]/assessments/[assessmentSlug]/submissions/[submissionId]/grade/page.tsx',
  'apps/web/src/components/learning/authoring/coding-authoring-route.ts',
  'packages/features/coding-surface/src/learner-solving.css',
  'packages/ui/src/styles/globals.css',
  'apps/web/src/lib/grading-scenarios/adapters/code/contracts.ts',
  'apps/web/src/lib/grading-scenarios/adapters/code/api.server.ts',
  'apps/web/src/lib/grading-scenarios/adapters/code/adapter.server.ts',
  'apps/web/src/lib/grading-scenarios/adapters/code/lifecycle.server.ts',
  'apps/web/src/lib/grading-scenarios/adapters/code/storage.server.ts',
  'apps/web/src/lib/grading-scenarios/adapters/code/ports.ts',
  'apps/web/src/lib/grading-scenarios/adapters/code/staff-review.server.ts',
  'apps/web/src/lib/grading-scenarios/access.server.ts',
  'apps/web/src/lib/grading-scenarios/contracts.ts',
  'apps/web/src/lib/grading-scenarios/actions.ts',
  'apps/web/src/lib/grading-scenarios/service.server.ts',
  'apps/web/src/lib/grading-scenarios/registry.server.ts',
  'apps/web/src/components/learning/grading-validation/grading-scenario-lab.tsx',
  'apps/api/Source/Modules/GameGuild.Identity.Authorization/Controllers/TenantPermissionsController.cs',
  'apps/api/Source/Modules/GameGuild.Identity.Authorization/Commands/TenantPermissionCommands.cs',
  'apps/api/Source/Modules/GameGuild.Identity.Authorization/Services/FocusedPermissionServices.cs',
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Identity.Authorization.dll',
  'apps/web/scripts/coding-lab-browser-support.mjs',
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Identity.Tenants.dll',
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Identity.Authentication.dll',
  'apps/api/Source/Modules/GameGuild.Learning.Workspaces/Queries/GetLearnerDashboardQuery.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Workspaces/Queries/GetLearnerCourseWorkspaceQuery.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Workspaces/Queries/SearchLearnerWorkspaceQuery.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Workspaces/Controllers/LearnerWorkspaceController.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Assessments/Services/TasksService.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Courses/Controllers/ProgramCrudController.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Courses/Controllers/ProgramContentController.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Courses/Controllers/ProgramContentAuthoringController.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Courses/Authorization/RequireCourseCapabilityAttribute.cs',
  'apps/api/Source/Modules/GameGuild.Learning.Courses/Authoring/ProgramContentAuthoringService.cs',
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Workspaces.dll',
  'apps/web/src/lib/learning/queries/tasks.ts',
  'apps/web/src/app/[locale]/learn/page.tsx',
  'packages/infrastructure/client/src/runtime/auth/providers/credentials.ts',
  'apps/web/src/lib/coding-assignment/submission-intent.ts',
  'packages/features/grading-executor-code/dist/build-receipt.json',
  'apps/web/public/emception/manifest.json',
].map((path) => [path, 'a'.repeat(64)]));

function tenantAccessFixture() {
  return {
    role: 'Member', tenantDiffers: true, tokenTenantMatches: true, browserSessionMatches: true,
    membershipIdentityMatches: true, positiveApiStatus: 200, originalRuntimeStatus: 200, academicSnapshotsUnchanged: true,
    learnerDefinition: { status: 403, redactedDenial: true, academicSnapshotsUnchanged: true },
    authoring: ['read-draft', 'edit-draft', 'publish'].map(operation => ({ operation, status: 403,
      redactedDenial: true, authoringUnchanged: true, academicSnapshotsUnchanged: true })),
    api: CODING_ACCESS_OPERATIONS.map(operation => ({ operation, status: 403, redactedDenial: true, instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, queueSnapshotUnchanged: true })),
    ui: CODING_NAVIGATION_LOCALES.flatMap(locale => ['activity', ...CODING_ACCESS_UI_ROUTES].map(route => ({
      locale, route, status: route === 'activity' ? 200 : 403,
      denial: route === 'activity' ? 'enrollment-required' : 'forbidden',
      destinationRetained: true, denialVisible: true, privateDataAbsent: true, privateControlsAbsent: true,
      noRuntimeWorkers: true, academicSnapshotsUnchanged: true,
    }))),
  };
}

function official() {
  const source = {
    kind: 'actual-host-coding-official-cycle', nextHost: true, realApi: true,
    authentication: 'real-browser-credentials-route', officialGrading: true,
    personas: ['non-admin-course-owner', 'enrolled-member', 'independent-enrolled-member'],
    cases: CORE_CODING_PROOF_CASE_IDS.map((id) => ({ id, passed: true })),
    privateProjection: ['function', 'standard-io'].flatMap(family =>
      ['delivery', 'after-practice', 'withheld', 'released', 'fresh-session'].map(stage => ({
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
    basicGradebook: ['function', 'standard-io'].flatMap(family => ['correct', 'incorrect'].flatMap(answer =>
      ['withheld', 'released', 'refreshed', 'fresh-session', 'completed-course'].map(stage => ({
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
    otherTenant: ['function', 'standard-io'].map(family => ({ family, role: 'Member', tenantDiffers: true,
      tokenTenantMatches: true, browserSessionMatches: true, membershipIdentityMatches: true, positiveApiStatus: 200, originalRuntimeStatus: 200, academicSnapshotsUnchanged: true,
      aggregates: ['dashboard', 'workspace', 'course-progress', 'search', 'tasks'].map(operation => ({ operation, status: operation === 'workspace' || operation === 'course-progress' ? 404 : 200, scoped: true })),
      homeEmptyStateVisible: true, homeDocumentRedacted: true, courseContentGated: true,
      learnerDefinition: tenantAccessFixture().learnerDefinition, ui: tenantAccessFixture().ui, authoring: tenantAccessFixture().authoring,
      postRelease: [{ ...tenantAccessFixture(), originalResultReleased: true }],
      api: CODING_ACCESS_OPERATIONS.map(operation => ({ operation, status: 403, redactedDenial: true, instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, queueSnapshotUnchanged: true })),
    })),
    otherTenantArchived: true,
    resultRecovery: ['function', 'standard-io'].flatMap(family => ['editor-module', 'runtime-manifest'].flatMap(fault => ['light', 'dark'].map(theme => ({
      family, fault, theme, failureContrast: 7, themePersistedAfterReload: true,
      transport: 'network-aborted', requestsFailed: fault === 'editor-module' ? 2 : 1,
      memberSessionVerified: true, releasedResultVisible: true, frozenSourceReadOnly: true,
      submitDisabled: true, explicitFailureVisible: true, academicSnapshotsUnchanged: true, academicWrites: 0,
      noFabricatedLocalResult: true, reloadRestoresEditorAndResult: true, runtimeWorkersDrained: true,
    })))),
    reviewFeedback: ['function', 'standard-io'].map(family => ({ family,
      unchangedStarterIdentified: true, changedResponseNoteAbsent: true, frozenSourceReadOnly: true })),
    navigation: ['function', 'standard-io'].flatMap(family => CODING_NAVIGATION_LOCALES.map(locale => ({
      family, locale, route: 'reviewer', listLinkActivated: true, destinationObserved: true,
      keyboardActivated: true, contextPreserved: true, returnedToList: true,
    }))),
    access: ['function', 'standard-io'].flatMap(family => CODING_ACCESS_ACTORS.flatMap(actor => CODING_ACCESS_OPERATIONS.map(operation => ({
      family, actor, operation, status: 403, redactedDenial: true, instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true,
    })))),
    reviewerThemes: ['function', 'standard-io'].flatMap(family => ['light', 'dark'].map(theme => ({
      family, theme, persistedAfterReload: true, scoreContrast: 7, feedbackContrast: 7,
    }))),
    reviewerSelection: ['function', 'standard-io'].flatMap(family => CODING_NAVIGATION_LOCALES.map(locale => ({
      family, locale, closedLabelMatchesQueue: true, keyboardSelectionMatchesTarget: true,
      frozenSourceMatchesTarget: true, gradingScoreMatchesTarget: true, reloadPreservesTarget: true,
      returnRestoresOriginal: true, academicSnapshotsUnchanged: true,
    }))),
    reviewerViewport: ['function', 'standard-io'].flatMap(family => CODING_NAVIGATION_LOCALES.map(locale => ({
      family, locale, width: 390, height: 844, controlsContained: true, controlsHitTested: true,
      frozenSourceReachable: true, idleOutputReachable: true, keyboardSelectionMatchesTarget: true,
      reloadPreservesTarget: true, returnRestoresOriginal: true, wideContextRestored: true, academicSnapshotsUnchanged: true,
    }))),
    reviewerLocal: ['function', 'standard-io'].flatMap(family => CODING_NAVIGATION_LOCALES.flatMap(locale => ['correct', 'incorrect'].map(answer => ({
      family, locale, answer, publicCases: 2, privateCases: 1,
      passedCases: answer === 'correct' ? 3 : 0, failedCases: answer === 'correct' ? 0 : 3, localEstimate: answer === 'correct' ? 100 : 0,
      nonofficialLabelVisible: true, diagnosticsChecked: true, runtimeStartedAndReleased: true, frozenSourceReadOnly: true,
      diagnosticFormat: answer === 'correct' ? 'none' : family === 'function' ? 'test-summary' : 'expected-actual',
      frozenRevisionRetained: true, reviewFormUnchanged: true, academicSnapshotsUnchanged: true, mutatingRequests: 0,
      selectionClearedLocalOutput: true, reloadHasNoLocalResult: true,
      console: family === 'function' ? { kind: 'function-harness' }
        : { kind: 'standard-io', emptyInputExitCode: 1, configuredInputExitCode: 0,
          inputApplied: true, stdoutMatches: true, stderrEmpty: true, channelsReachable: true },
    })))),
    accessUi: ['function', 'standard-io'].flatMap(family => CODING_NAVIGATION_LOCALES.flatMap(locale =>
      CODING_ACCESS_ACTORS.flatMap(actor => (actor === 'outsider' ? [...CODING_ACCESS_UI_ROUTES, 'activity'] : CODING_ACCESS_UI_ROUTES).map(route => ({
        family, locale, actor, route, status: route === 'activity' ? 200 : 403,
        denial: route === 'activity' ? 'enrollment-required' : 'forbidden',
        destinationRetained: true, denialVisible: true, privateDataAbsent: true, privateControlsAbsent: true,
        noRuntimeWorkers: true, academicSnapshotsUnchanged: true,
      }))))),
    inactiveEnrollment: ['function', 'standard-io'].map(family => ({
      family, sameActorAndTenant: true, activeBefore: true, canonicalPaused: true, courseMembershipRemoved: true,
      learningCapabilityDenied: true, restoredActive: true, membershipIdentityPreserved: true, academicSnapshotsUnchanged: true,
      api: CODING_INACTIVE_ACCESS_OPERATIONS.map(operation => ({ operation, status: 403, redactedDenial: true, academicSnapshotsUnchanged: true })),
      ui: CODING_NAVIGATION_LOCALES.flatMap(locale => ['activity', ...CODING_ACCESS_UI_ROUTES].map(route => ({
        locale, route, status: route === 'activity' ? 200 : 403, denial: route === 'activity' ? 'enrollment-required' : 'forbidden',
        destinationRetained: true, denialVisible: true, privateDataAbsent: true, privateControlsAbsent: true,
        noRuntimeWorkers: true, academicSnapshotsUnchanged: true,
      }))),
    })),
    flows: ['function', 'standard-io'].flatMap((family) => ['correct', 'incorrect'].map((answer) => ({
      family, answer, captureRequests: 2, sameResponseAndKey: true, attemptCount: 1, roundCount: 1,
      snapshotMatches: true, localDraftIgnored: true, frozenReview: true, withheldBeforeAndAfterReview: true,
      automatedScore: answer === 'correct' ? 10_000 : 0, finalScore: answer === 'correct' ? 10_000 : 0,
      releasedScore: answer === 'correct' ? 10_000 : 0, maxScore: 10_000, freshSessionFeedback: true,
    }))),
    technicalFlows: ['function', 'standard-io'].flatMap((family) => ['compile-error', 'runtime-error'].map((outcome) => ({
      family, outcome, captureRequests: 2, sameResponseAndKey: true, attemptCount: 1, roundCount: 1,
      snapshotMatches: true, localDraftIgnored: true, frozenReview: true, withheldBeforeAndAfterReview: true,
      automatedScore: 0, finalScore: 0, releasedScore: 0, maxScore: 10_000, freshSessionFeedback: true,
      categoryVisibleToInstructor: true, categoryVisibleAfterRelease: true,
      observedContext: 'official-submission', observedHandlerKey: 'code-wasm-review', observedHandlerVersion: '1',
      sameSubmissionRevisionRound: true,
    }))),
    submissionNegatives: ['function', 'standard-io'].map((family) => ({
      family, observedContext: 'official-submission', frozenIdentityUnchanged: true, attemptCount: 1, roundCount: 0,
      noResultBeforeOrAfterRejection: true, learnerCanSubmitAfterRejection: true, validSubmissionRecovered: true,
      rejections: CORE_CODING_SUBMISSION_VARIANTS.map((variant) => ({ variant, status: 400,
        instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, redactedProblem: true })),
    })),
    workerNegatives: ['function', 'standard-io'].map((family) => ({
      family, observedContext: 'official-submission', unavailableStatus: 409,
      instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true, frozenIdentityUnchanged: true,
      noResultBeforeOrAfterFailure: true, attemptCount: 1, roundCount: 0, errorVisible: true, retryVisible: true,
      captureRequests: 3, sameResponseAndKey: true, workerRestored: true, validSubmissionRecovered: true,
    })),
    timeoutNegatives: ['function', 'standard-io'].map((family) => ({
      family, observedContext: 'official-submission', timeoutStatus: 409, reportedBudget: 'runtime', timeLimitMs: 5000,
      captureRequests: 1, sameRejectedResponseAndKey: true, instructorSnapshotUnchanged: true, learnerSnapshotUnchanged: true,
      frozenIdentityUnchanged: true, noResultBeforeOrAfterFailure: true, attemptCount: 1, roundCount: 0,
      errorVisible: true, retryVisible: true, editorPreserved: true, newIntentAfterReload: true, validSubmissionRecovered: true,
    })),
    cancellationNegatives: ['function', 'standard-io'].map((family) => ({
      family, observedContext: 'official-submission', transport: 'authorized-runtime-submit-http',
      requestAborted: true, workerStartedBeforeAbort: true, browserStartedBeforeAbort: true,
      observedOwnedProcesses: 3, survivingOwnedProcesses: 0, instructorSnapshotUnchanged: true,
      learnerSnapshotUnchanged: true, frozenIdentityUnchanged: true, noResultBeforeOrAfterCancellation: true,
      attemptCount: 1, roundCount: 0, retryVisible: true, editorPreserved: true,
      sameResponseAndKey: true, validSubmissionRecovered: true,
    })),
    reviewerStale: ['function', 'standard-io'].flatMap(family => CODING_NAVIGATION_LOCALES.map(locale => ({
      family, locale, schedule: 'overlapping-sessions-ordered-writes', contexts: 2,
      sameActorAndTenant: true, sameFrozenSubmissionAndRound: true, differentFeedback: true, firstReviewFinalized: true,
      staleErrorVisible: true, staleDraftRetained: true, staleApiStatus: 409, rejectedMutationUnchanged: true,
      independentSubmissionUnchanged: true, singleRoundRetained: true, resultWithheld: true, reloadCanonical: true, releasedAfterRecovery: true,
    }))),
    reviewerConcurrent: ['function', 'standard-io'].flatMap(family => CODING_NAVIGATION_LOCALES.map(locale => ({
      family, locale, schedule: 'barrier-released-browser-actions', contexts: 2,
      requestsHeldBeforeForwarding: 2, requestsForwarded: 2, clientRequestsOverlapped: true,
      sameActorAndTenant: true, sameFrozenSubmissionAndRound: true, differentFeedback: true,
      finalizedForms: 1, conflictingForms: 1, rejectedDraftRetained: true, canonicalMatchesWinner: true,
      independentSubmissionUnchanged: true, singleRoundRetained: true, resultWithheld: true,
      loserReloadCanonical: true, releasedAfterRecovery: true,
    }))),
    staffReview: ['function', 'standard-io'].map(family => ({
      family, answer: 'compile-error', role: 'Member', independentActor: true, sameTenant: true,
      browserSessionMatches: true, reviewOnly: true, queueStatus: 200, frozenRuntimeStatus: 200,
      liveDefinitionStatus: 403, editStatus: 403, publishStatus: 403,
      frozenSubmissionUnchanged: true, reviewCompletedThroughUi: true, staffResultMatchesOwner: true,
      singleRoundRetained: true, withheldUntilRelease: true, releaseCompletedThroughUi: true,
      freshLearnerResultMatches: true, independentSubmissionUnchanged: true, otherQueueEntriesUnchanged: true,
    })),
    staffRevocation: ['function', 'standard-io'].map(family => ({
      family, role: 'Member', sameActorAndTenant: true, courseRetained: true,
      allowedBefore: true, revokedThroughLab: true, staleReviewDenied: true, staleDraftRetained: true,
      academicSnapshotsUnchanged: true, authoringUnchanged: true, independentSubmissionUnchanged: true,
      restoredThroughLab: true, restoredFrozenAccess: true,
      api: ['old-token', 'fresh-session'].flatMap(session => ['runtime', 'queue', 'review', 'release'].map(operation => ({
        session, operation, status: 403, redactedDenial: true, academicSnapshotsUnchanged: true,
      }))),
      ui: ['en-US', 'pt-BR'].flatMap(locale => ['submission-list', 'speedgrader'].map(route => ({
        locale, route, status: 403, denial: 'forbidden', destinationRetained: true, denialVisible: true,
        privateDataAbsent: true, privateControlsAbsent: true, noRuntimeWorkers: true, academicSnapshotsUnchanged: true,
      }))),
    })),
    privateLeaks: 0, activeRuntimeWorkers: 0, errors: [], cleanupErrors: [], passed: true,
    commit: 'b'.repeat(40), hashes,
    environment: { webBaseUrl: 'http://localhost:3000', apiBaseUrl: 'http://localhost:8080' },
  };
  return { ...source, accessAfterRelease: structuredClone(source.access), accessUiAfterRelease: structuredClone(source.accessUi),
    inactiveAfterRelease: structuredClone(source.inactiveEnrollment),
    authoringAccess: ['function', 'standard-io'].flatMap(family => ['outsider', 'independent-learner', 'inactive-learner'].flatMap(actor =>
      ['before-release', 'after-release'].map(phase => ({ family, actor, phase, role: 'Member', sameActorAndTenant: true,
        independentOfOwner: true, membershipStatus: 200, capabilityStatus: 200, learningAllowed: actor === 'independent-learner',
        noStaffGrants: true, resultPhaseVerified: true, authoring: tenantAccessFixture().authoring,
      })))),
  };
}

test('basic gradebook cannot certify missing stages, identities, scores, UI or practice isolation', () => {
  const source = official();
  for (const basicGradebook of [undefined, [], source.basicGradebook.slice(1), [...source.basicGradebook, source.basicGradebook[0]],
    ...Object.keys(source.basicGradebook[0]).map(key => source.basicGradebook.map(row => ({ ...row, [key]: null }))),
  ]) {
    const candidate = createCodingValidationCandidate({ ...source, basicGradebook });
    assert.equal(candidate.sourceOraclePassed, false);
    assert.equal(candidate.cases.filter(row => row.status === 'pass').length, 0);
  }
  const sensitive = { ...source, basicGradebook: source.basicGradebook.map(row => ({ ...row,
    email: 'PRIVATE_GRADEBOOK_SENTINEL', files: { answer: 'PRIVATE_GRADEBOOK_SENTINEL' },
  })) };
  const candidate = createCodingValidationCandidate(sensitive);
  assert.equal(candidate.sourceOraclePassed, true);
  assert.equal(JSON.stringify(candidate).includes('PRIVATE_GRADEBOOK_SENTINEL'), false);
});

test('released result recovery candidates require every real transport observation and discard private metadata', () => {
  const input = official();
  const passes = (/** @type {unknown} */ value) => createCodingValidationCandidate(value).cases.filter(entry => entry.status === 'pass').length;
  assert.equal(passes(input), 28);
  for (const resultRecovery of [undefined, [], input.resultRecovery.slice(1), [...input.resultRecovery, input.resultRecovery[0]],
    ...Object.keys(input.resultRecovery[0]).map(key => input.resultRecovery.map(row => ({ ...row, [key]: null }))),
    ...Object.entries(input.resultRecovery[0]).filter(([, value]) => value === true)
      .map(([key]) => input.resultRecovery.map(row => ({ ...row, [key]: false }))),
    input.resultRecovery.map(row => ({ ...row, academicWrites: 1 })),
    ...[2.766144779174141, 4.49, NaN, Infinity, 21.01].map(failureContrast =>
      input.resultRecovery.map(row => ({ ...row, failureContrast }))),
  ]) assert.equal(passes({ ...input, resultRecovery }), 0);
  const sensitive = { ...input, resultRecovery: input.resultRecovery.map(row => ({ ...row,
    userId: 'recovery-private-user', token: 'recovery-private-token', source: 'recovery-private-source',
    feedback: 'recovery-private-feedback', url: 'recovery-private-url',
  })) };
  assert.equal(passes(sensitive), 28);
  assert.doesNotMatch(JSON.stringify(createCodingValidationCandidate(sensitive)), /recovery-private-/);
});

test('released result recovery requires the exact transport contract, loader, observer and activity owners', () => {
  const input = official();
  for (const path of ['apps/web/scripts/coding-result-recovery-contracts.mts',
    'apps/web/node_modules/next/package.json',
    'apps/web/scripts/coding-route-observation.mjs', 'packages/features/coding-surface/src/monaco-loading.ts',
    'apps/web/src/components/learning/coding-activity-client.tsx']) {
    const incomplete = { ...input.hashes };
    delete incomplete[path];
    assert.throws(() => createCodingValidationCandidate({ ...input, hashes: incomplete }), /hash/i);
  }
});

test('revoked staff candidates cannot pass without every denial, recovery and retained-resource observation', () => {
  const input = official();
  const passes = (/** @type {unknown} */ value) => createCodingValidationCandidate(value).cases.filter(entry => entry.status === 'pass').length;
  assert.equal(passes(input), 28);
  for (const staffRevocation of [undefined, [], input.staffRevocation.slice(1), [...input.staffRevocation, input.staffRevocation[0]],
    ...Object.keys(input.staffRevocation[0]).map(key => input.staffRevocation.map(row => ({ ...row, [key]: null }))),
    ...Object.entries(input.staffRevocation[0]).filter(([, value]) => value === true)
      .map(([key]) => input.staffRevocation.map(row => ({ ...row, [key]: false }))),
  ]) assert.equal(passes({ ...input, staffRevocation }), 0);
  const sensitive = { ...input, staffRevocation: input.staffRevocation.map(row => ({ ...row,
    userId: 'revoked-private-user', token: 'revoked-private-token', source: 'revoked-private-source',
    api: row.api.map(probe => ({ ...probe, response: 'revoked-private-body' })),
    ui: row.ui.map(probe => ({ ...probe, email: 'revoked-private-email' })),
  })) };
  assert.equal(passes(sensitive), 28);
  assert.doesNotMatch(JSON.stringify(createCodingValidationCandidate(sensitive)), /revoked-private-/);
});

test('staff review candidates require complete application observations and discard private actor metadata', () => {
  const input = official();
  const passes = (/** @type {unknown} */ value) => createCodingValidationCandidate(value).cases.filter(entry => entry.status === 'pass').length;
  assert.equal(passes(input), 28);
  for (const staffReview of [undefined, [], input.staffReview.slice(1), [...input.staffReview, input.staffReview[0]],
    input.staffReview.map(() => input.staffReview[0]),
    ...Object.keys(input.staffReview[0]).map(key => input.staffReview.map(row => ({ ...row, [key]: null }))),
    ...Object.entries(input.staffReview[0]).filter(([, value]) => value === true)
      .map(([key]) => input.staffReview.map(row => ({ ...row, [key]: false }))),
    ...['queueStatus', 'frozenRuntimeStatus', 'liveDefinitionStatus', 'editStatus', 'publishStatus'].flatMap(key =>
      [400, 401, 404, 500, NaN, Infinity].map(value => input.staffReview.map(row => ({ ...row, [key]: value })))),
  ]) assert.equal(passes({ ...input, staffReview }), 0);
  const sensitive = { ...input, staffReview: input.staffReview.map(row => ({ ...row,
    email: 'staff-secret@qgs.test', actorId: 'private-actor-id', token: 'private-bearer', source: 'private-student-code',
  })) };
  assert.equal(passes(sensitive), 28);
  assert.doesNotMatch(JSON.stringify(createCodingValidationCandidate(sensitive)), /staff-secret|private-actor-id|private-bearer|private-student-code/);
});

test('B3 candidate rejects incomplete competing actions instead of projecting row flags as passes', () => {
  const input = official();
  assert.equal(createCodingValidationCandidate(input).cases.filter(entry => entry.status === 'pass').length, 28);
  for (const reviewerConcurrent of [[], input.reviewerConcurrent.slice(1), [...input.reviewerConcurrent, input.reviewerConcurrent[0]],
    input.reviewerConcurrent.map(() => input.reviewerConcurrent[0]),
    ...Object.keys(input.reviewerConcurrent[0]).map(key => input.reviewerConcurrent.map(entry => ({ ...entry, [key]: null }))),
    ...Object.entries(input.reviewerConcurrent[0]).filter(([, value]) => value === true)
      .map(([key]) => input.reviewerConcurrent.map(entry => ({ ...entry, [key]: false }))),
    ...['requestsHeldBeforeForwarding', 'requestsForwarded', 'finalizedForms', 'conflictingForms'].flatMap(key =>
      [0, 3, NaN, Infinity].map(value => input.reviewerConcurrent.map(entry => ({ ...entry, [key]: value })))),
  ]) assert.equal(createCodingValidationCandidate({ ...input, reviewerConcurrent }).cases.filter(entry => entry.status === 'pass').length, 0);
});

test('B3 candidate refuses missing stale-session review evidence', () => {
  const input = official();
  Reflect.deleteProperty(input, 'reviewerStale');
  assert.equal(createCodingValidationCandidate(input).cases.filter(entry => entry.status === 'pass').length, 0);
});

test('B3 candidate rejects incomplete, duplicate or false stale-session review observations', () => {
  const input = official();
  assert.equal(createCodingValidationCandidate(input).cases.filter(entry => entry.status === 'pass').length, 28);
  for (const reviewerStale of [[], input.reviewerStale.slice(1), [...input.reviewerStale, input.reviewerStale[0]],
    input.reviewerStale.map(() => input.reviewerStale[0]),
    ...Object.keys(input.reviewerStale[0]).map(key => input.reviewerStale.map(entry => ({ ...entry, [key]: null }))),
    ...Object.entries(input.reviewerStale[0]).filter(([, value]) => value === true)
      .map(([key]) => input.reviewerStale.map(entry => ({ ...entry, [key]: false }))),
    ...[200, 400, 401, 403, 404, 500].map(staleApiStatus => input.reviewerStale.map(entry => ({ ...entry, staleApiStatus }))),
  ]) assert.equal(createCodingValidationCandidate({ ...input, reviewerStale }).cases.filter(entry => entry.status === 'pass').length, 0);
});

test('B3 candidate requires complete local reviewer execution and console evidence', () => {
  const input = official();
  for (const reviewerLocal of [undefined, [], input.reviewerLocal.slice(1), [...input.reviewerLocal, input.reviewerLocal[0]],
    ...Object.keys(input.reviewerLocal[0]).map(key => input.reviewerLocal.map(entry => ({ ...entry, [key]: null }))),
    ...Object.keys(input.reviewerLocal[4].console).map(key => input.reviewerLocal.map(entry => ({ ...entry, console: { ...entry.console, [key]: null } }))),
  ]) assert.equal(createCodingValidationCandidate({ ...input, reviewerLocal }).cases.filter(entry => entry.status === 'pass').length, 0);
});

test('B3 candidate requires complete narrow reviewer evidence without raw metadata', () => {
  const input = official();
  for (const reviewerViewport of [undefined, [], input.reviewerViewport.slice(1), [...input.reviewerViewport, input.reviewerViewport[0]],
    ...Object.keys(input.reviewerViewport[0]).map(key => input.reviewerViewport.map(entry => ({ ...entry, [key]: null }))),
  ]) assert.equal(createCodingValidationCandidate({ ...input, reviewerViewport }).cases.filter(entry => entry.status === 'pass').length, 0);
});

test('B3 candidate refuses an otherwise complete source without UI denial observations', () => {
  const input = official();
  for (const accessUi of [undefined, [], input.accessUi.slice(1), ...Object.keys(input.accessUi[0]).map(key => input.accessUi.map(entry => ({ ...entry, [key]: null })))]) {
    assert.equal(createCodingValidationCandidate({ ...input, accessUi }).cases.filter(entry => entry.status === 'pass').length, 0);
  }
});

test('B3 candidate refuses incomplete other-tenant identity, denials or archive cleanup', () => {
  const input = official();
  for (const otherTenant of [undefined, [], input.otherTenant.slice(1), [input.otherTenant[0], input.otherTenant[0]],
    ...Object.keys(input.otherTenant[0]).map(key => input.otherTenant.map(entry => ({ ...entry, [key]: null }))),
    input.otherTenant.map(entry => ({ ...entry, api: entry.api.slice(1) })),
    input.otherTenant.map(entry => ({ ...entry, api: entry.api.map(denial => ({ ...denial, status: 404 })) })),
  ]) assert.equal(createCodingValidationCandidate({ ...input, otherTenant }).cases.filter(entry => entry.status === 'pass').length, 0);
  for (const otherTenantArchived of [undefined, false, null]) assert.equal(createCodingValidationCandidate({ ...input, otherTenantArchived }).cases.filter(entry => entry.status === 'pass').length, 0);
});

test('B3 candidate refuses incomplete learner aggregate or home isolation observations', () => {
  const input = official();
  for (const patch of [
    { aggregates: [] }, { aggregates: input.otherTenant[0].aggregates.slice(1) },
    { aggregates: input.otherTenant[0].aggregates.map(read => ({ ...read, status: 403 })) },
    { aggregates: input.otherTenant[0].aggregates.map(read => ({ ...read, scoped: false })) },
    { aggregates: input.otherTenant[0].aggregates.map(read => ({ ...read, operation: 'unknown' })) },
    { homeEmptyStateVisible: false }, { homeDocumentRedacted: false }, { courseContentGated: false },
  ]) assert.equal(createCodingValidationCandidate({ ...input, otherTenant: input.otherTenant.map(row => ({ ...row, ...patch })) }).cases.filter(entry => entry.status === 'pass').length, 0);
});

test('B3 candidate requires every other-tenant denial before and after real result release', () => {
  const input = official();
  const row = input.otherTenant[0];
  const after = row.postRelease[0];
  for (const patch of [
    { ui: [] }, { ui: row.ui.slice(1) }, { learnerDefinition: { ...row.learnerDefinition, status: 404 } },
    { postRelease: [] }, { postRelease: [after, after] },
    ...Object.keys(after).map(key => ({ postRelease: [{ ...after, [key]: null }] })),
    { postRelease: [{ ...after, originalResultReleased: false }] },
    { postRelease: [{ ...after, api: after.api.slice(1) }] },
    { postRelease: [{ ...after, api: after.api.map(denial => ({ ...denial, status: 401 })) }] },
    { postRelease: [{ ...after, ui: after.ui.slice(1) }] },
    { postRelease: [{ ...after, ui: after.ui.map(denial => ({ ...denial, privateDataAbsent: false })) }] },
  ]) assert.equal(createCodingValidationCandidate({ ...input, otherTenant: input.otherTenant.map(value => ({ ...value, ...patch })) }).cases.filter(entry => entry.status === 'pass').length, 0);
});

test('B3 candidate refuses missing, incomplete or unverified inactive-enrollment evidence', () => {
  const input = official();
  for (const inactiveEnrollment of [undefined, [], input.inactiveEnrollment.slice(1),
    ...Object.keys(input.inactiveEnrollment[0]).map(key => input.inactiveEnrollment.map(entry => ({ ...entry, [key]: null }))),
    input.inactiveEnrollment.map(entry => ({ ...entry, api: entry.api.slice(1) })),
    input.inactiveEnrollment.map(entry => ({ ...entry, ui: entry.ui.slice(1) })),
    input.inactiveEnrollment.map(entry => ({ ...entry, api: entry.api.map(denial => ({ ...denial, status: 404 })) })),
    input.inactiveEnrollment.map(entry => ({ ...entry, ui: entry.ui.map(denial => ({ ...denial, noRuntimeWorkers: false })) })),
  ]) assert.equal(createCodingValidationCandidate({ ...input, inactiveEnrollment }).cases.filter(entry => entry.status === 'pass').length, 0);
});

test('candidate maps the full original official oracle and leaves missing cases unobserved', () => {
  const result = createCodingValidationCandidate(official());
  assert.equal(result.kind, 'coding-validation-candidate');
  assert.equal(result.canonicalStatusUpdated, false);
  assert.equal(result.commit, 'b'.repeat(40));
  assert.equal(result.expectedBinding.basis, 'harness-contract');
  assert.equal(result.expectedBinding.handlerId, 'code-wasm-review');
  assert.equal(result.expectedBinding.handlerVersion, 1);
  assert.equal(result.expectedBinding.artifactSha256, 'a'.repeat(64));
  assert.deepEqual(result.cases.filter((entry) => entry.status === 'pass').map((entry) => entry.id).sort(), [...CORE_CODING_PROOF_CASE_IDS].sort());
  const pending = result.cases.find((entry) => entry.id === 'CG-FUNCTION-GRADEBOOK-001');
  assert.deepEqual(pending, { id: 'CG-FUNCTION-GRADEBOOK-001', status: 'harness-gap', evidence: 'not-observed' });
});

test('delivery summaries keep incomplete coding and transferred grading explicitly pending', () => {
  const result = createCodingValidationCandidate(official());
  assert.ok(Array.isArray(result.deliveryScopes), 'The candidate must declare every delivery, independently of source status.');
  assert.equal(result.deliveryScopes.length, 5);
  const completion = result.deliveryScopes.find(entry => entry.delivery === 'coding-completion');
  const shared = result.deliveryScopes.find(entry => entry.delivery === 'shared-grading');
  assert.ok(completion && shared);
  assert.equal(completion.status, 'pending');
  assert.equal(completion.requiredCaseIds.length, 50);
  assert.deepEqual([...completion.passedCaseIds].sort(), [...CORE_CODING_PROOF_CASE_IDS].sort());
  assert.equal(completion.pendingCaseIds.length, 22);
  assert.deepEqual(completion.failedCaseIds, []);
  assert.ok(completion.passedCaseIds.includes('CG-FUNCTION-BASIC-GRADEBOOK-001'));
  assert.ok(completion.passedCaseIds.includes('CG-STANDARD-IO-BASIC-GRADEBOOK-001'));
  assert.equal(shared.status, 'pending');
  assert.deepEqual([...shared.requiredCaseIds].sort(), [
    'CG-FUNCTION-GRADEBOOK-001', 'CG-FUNCTION-OVERRIDE-001', 'CG-FUNCTION-REGRADE-001',
    'CG-STANDARD-IO-GRADEBOOK-001', 'CG-STANDARD-IO-OVERRIDE-001', 'CG-STANDARD-IO-REGRADE-001',
  ]);
  assert.deepEqual(shared.pendingCaseIds, shared.requiredCaseIds);
  assert.deepEqual(shared.passedCaseIds, []);
  assert.deepEqual(shared.failedCaseIds, []);
  assert.equal(result.cases.length, 59);
});

test('missing, unknown, duplicate or failed original evidence cannot pass its delivery summary', () => {
  const source = official();
  for (const defect of [
    { passed: false }, { cases: [] }, { cases: source.cases.slice(1) },
    { cases: [...source.cases, source.cases[0]] },
    { cases: [...source.cases.slice(1), { id: 'unknown', passed: true }] },
    { staffRevocation: [] },
  ]) {
    const result = createCodingValidationCandidate({ ...source, ...defect });
    assert.ok(Array.isArray(result.deliveryScopes));
    assert.equal(result.sourceOraclePassed, false);
    const completion = result.deliveryScopes.find(entry => entry.delivery === 'coding-completion');
    assert.ok(completion);
    assert.equal(completion.status, 'failed');
    assert.equal(completion.requiredCaseIds.length, 50);
    assert.equal(completion.failedCaseIds.length, 28);
    assert.deepEqual(completion.passedCaseIds, []);
    assert.equal(completion.pendingCaseIds.length, 22);
    assert.ok(result.deliveryScopes.every(entry => entry.status !== 'passed'));
  }
});

test('source-controlled scope claims cannot replace verified case ownership, privacy or pending results', () => {
  const source = official();
  const candidate = createCodingValidationCandidate({ ...source,
    deliveryScopes: [{ delivery: 'coding-completion', status: 'passed', token: 'PRIVATE-SCOPE-CLAIM' }],
    selection: { delivery: 'coding-completion', ids: [source.cases[0].id] },
  });
  assert.deepEqual(candidate, createCodingValidationCandidate(source));
  assert.doesNotMatch(JSON.stringify(candidate), /PRIVATE-SCOPE-CLAIM/);
});

test('partial, failed or structurally incomplete official proof cannot promote any source row', () => {
  for (const defect of [
    { passed: false }, { errors: ['secret failure'] }, { cleanupErrors: ['secret cleanup'] },
    { privateLeaks: 1 }, { activeRuntimeWorkers: 1 }, { nextHost: false }, { realApi: false },
    { officialGrading: false }, { personas: ['SystemAdmin'] },
    { cases: official().cases.slice(1) }, { cases: [...official().cases, official().cases[0]] },
    { flows: official().flows.slice(1) },
    { navigation: [] }, { access: [] }, { reviewerThemes: [] },
    { reviewerSelection: undefined }, { reviewerSelection: [] }, { reviewerSelection: official().reviewerSelection.slice(1) },
    ...Object.keys(official().reviewerSelection[0]).map(key => ({ reviewerSelection: official().reviewerSelection.map(entry => ({ ...entry, [key]: null })) })),
    { navigation: official().navigation.map(value => ({ ...value, contextPreserved: false })) },
    { access: official().access.map(value => ({ ...value, status: 400 })) },
    { flows: official().flows.map((flow) => ({ ...flow, finalScore: 1 })) },
    { flows: official().flows.map((flow) => ({ ...flow, frozenReview: false })) },
    { technicalFlows: undefined }, { technicalFlows: [] }, { technicalFlows: official().technicalFlows.slice(1) },
    { technicalFlows: official().technicalFlows.map((flow) => ({ ...flow, categoryVisibleToInstructor: false })) },
    { technicalFlows: official().technicalFlows.map((flow) => ({ ...flow, categoryVisibleAfterRelease: false })) },
    { technicalFlows: official().technicalFlows.map((flow) => ({ ...flow, observedHandlerKey: 'not-observed' })) },
    { submissionNegatives: undefined }, { submissionNegatives: [] },
    { submissionNegatives: official().submissionNegatives.slice(1) },
    { submissionNegatives: official().submissionNegatives.map((entry) => ({ ...entry, validSubmissionRecovered: false })) },
    { submissionNegatives: official().submissionNegatives.map((entry) => ({ ...entry, noResultBeforeOrAfterRejection: false })) },
    { submissionNegatives: official().submissionNegatives.map((entry) => ({ ...entry, rejections: entry.rejections.slice(1) })) },
    { submissionNegatives: official().submissionNegatives.map((entry) => ({ ...entry, rejections: entry.rejections.map((row) => ({ ...row, status: 200 })) })) },
    { workerNegatives: undefined }, { workerNegatives: [] }, { workerNegatives: official().workerNegatives.slice(1) },
    ...Object.keys(official().workerNegatives[0]).map((key) => ({ workerNegatives: official().workerNegatives.map((entry) => ({ ...entry, [key]: null })) })),
    { timeoutNegatives: undefined }, { timeoutNegatives: [] }, { timeoutNegatives: official().timeoutNegatives.slice(1) },
    ...Object.keys(official().timeoutNegatives[0]).map((key) => ({ timeoutNegatives: official().timeoutNegatives.map((entry) => ({ ...entry, [key]: null })) })),
    { cancellationNegatives: undefined }, { cancellationNegatives: [] }, { cancellationNegatives: official().cancellationNegatives.slice(1) },
    ...Object.keys(official().cancellationNegatives[0]).map((key) => ({ cancellationNegatives: official().cancellationNegatives.map((entry) => ({ ...entry, [key]: null })) })),
    { reviewFeedback: undefined }, { reviewFeedback: [] }, { reviewFeedback: official().reviewFeedback.slice(1) },
    ...Object.keys(official().reviewFeedback[0]).map(key => ({ reviewFeedback: official().reviewFeedback.map(entry => ({ ...entry, [key]: null })) })),
  ]) {
    const result = createCodingValidationCandidate({ ...official(), ...defect });
    assert.equal(result.cases.filter((entry) => entry.status === 'pass').length, 0);
    assert.equal(result.sourceOraclePassed, false);
    assert.ok(result.sourceFailure);
    assert.ok(result.cases.filter((entry) => CORE_CODING_CASE_IDS.some((id) => id === entry.id)).every((entry) => entry.evidence === 'failed-host-oracle'));
  }
});

test('candidate projection discards secrets, payloads, error text and arbitrary metadata', () => {
  const secret = 'PRIVATE-DO-NOT-EXPORT';
  const input = { ...official(), token: secret, cookies: secret, password: secret,
    instructorVisibleContent: secret, submittedResponse: secret, screenshots: [secret],
    ownedFixture: { key: secret }, runtimeWorkerUrls: [secret],
    apiSessionObservations: [{ token: secret, cookie: secret, enrollmentId: secret }],
    hashes: { ...hashes, [`private/${secret}`]: 'c'.repeat(64) } };
  Object.assign(input.technicalFlows[0], { privateDiagnostics: secret, submittedResponse: secret, cookie: secret });
  Object.assign(input.reviewerSelection[0], { displayName: secret, submissionId: secret, response: secret, cookie: secret });
  Object.assign(input.reviewerViewport[0], { displayName: secret, submissionId: secret, response: secret, cookie: secret });
  Object.assign(input.reviewerLocal[0], { displayName: secret, submissionId: secret, source: secret, cookie: secret });
  Object.assign(input.reviewerStale[0], { displayName: secret, submissionId: secret, feedback: secret, request: secret, cookie: secret });
  Object.assign(input.reviewerConcurrent[0], { displayName: secret, submissionId: secret, feedback: secret, request: secret, cookie: secret });
  Object.assign(input.reviewerLocal[4].console, { stdin: secret, stdout: secret, stderr: secret, workerUrl: secret });
  Object.assign(input.accessUi[0], { documentBody: secret, cookies: secret, url: secret, privateFiles: secret });
  Object.assign(input.inactiveEnrollment[0], { enrollmentId: secret, userId: secret, cookies: secret });
  Object.assign(input.inactiveEnrollment[0].api[0], { response: secret, headers: secret });
  Object.assign(input.inactiveEnrollment[0].ui[0], { documentBody: secret, url: secret });
  Object.assign(input.otherTenant[0], { tenantId: secret, userId: secret, token: secret, memberships: secret });
  Object.assign(input.otherTenant[0].api[0], { response: secret, cookie: secret });
  Object.assign(input.otherTenant[0].aggregates[0], { response: secret, token: secret });
  Object.assign(input.otherTenant[0].ui[0], { response: secret, cookie: secret });
  Object.assign(input.otherTenant[0].learnerDefinition, { response: secret, token: secret });
  Object.assign(input.otherTenant[0].postRelease[0], { response: secret, feedback: secret, token: secret, tenantId: secret });
  Object.assign(input.otherTenant[0].postRelease[0].api[0], { response: secret, token: secret });
  Object.assign(input.otherTenant[0].postRelease[0].ui[0], { response: secret, token: secret });
  Object.assign(input.submissionNegatives[0], { response: secret, authorization: secret });
  Object.assign(input.submissionNegatives[0]?.rejections[0], { problem: secret, cookies: secret });
  Object.assign(input.workerNegatives[0], { workerPath: secret, problem: secret, response: secret, idempotencyKey: secret });
  Object.assign(input.timeoutNegatives[0], { problem: secret, response: secret, idempotencyKey: secret, stderr: secret });
  Object.assign(input.cancellationNegatives[0], { processArgs: secret, pid: secret, response: secret, idempotencyKey: secret, authorization: secret });
  Object.assign(input.reviewFeedback[0], { source: secret, submittedResponse: secret });
  Object.assign(input.navigation[0], { url: secret, cookies: secret });
  Object.assign(input.access[0], { denialBody: secret, accessToken: secret });
  Object.assign(input.reviewerThemes[0], { preferences: secret, screenshot: secret });
  const serialized = JSON.stringify(createCodingValidationCandidate(input));
  assert.ok(!serialized.includes(secret));
  assert.doesNotMatch(serialized, /instructorVisibleContent|submittedResponse|password|token|cookies/);
  const failed = JSON.stringify(createCodingValidationCandidate({ ...input, errors: [secret] }));
  assert.ok(!failed.includes(secret));
});

test('current official candidate rejects missing competing review observations', () => {
  const input = official();
  Reflect.deleteProperty(input, 'reviewerConcurrent');
  assert.equal(createCodingValidationCandidate(input).cases.filter(entry => entry.status === 'pass').length, 0);
});

test('current official evidence requires both shared request-error owner hashes', () => {
  for (const path of ['apps/web/src/instrumentation.ts', 'apps/web/src/lib/server/request-error-report.ts']) {
    const source = official();
    const incomplete = { ...source.hashes };
    Reflect.deleteProperty(incomplete, path);
    assert.throws(() => createCodingValidationCandidate({ ...source, hashes: incomplete }), /hash/i);
  }
});

test('current official evidence requires exact staff-fixture grant and authorization owner provenance', () => {
  for (const path of [
    'apps/web/src/lib/grading-scenarios/adapters/code/staff-review.server.ts',
    'apps/web/src/lib/grading-scenarios/access.server.ts',
    'apps/api/Source/Modules/GameGuild.Identity.Authorization/Controllers/TenantPermissionsController.cs',
    'apps/api/Source/Modules/GameGuild.Identity.Authorization/Commands/TenantPermissionCommands.cs',
    'apps/api/Source/Modules/GameGuild.Identity.Authorization/Services/FocusedPermissionServices.cs',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Identity.Authorization.dll',
  ]) {
    const source = official();
    const incomplete = { ...source.hashes };
    Reflect.deleteProperty(incomplete, path);
    assert.throws(() => createCodingValidationCandidate({ ...source, hashes: incomplete }), /hash/i);
  }
});

test('source commit, required hashes, runtime artifact and loopback origin are mandatory', () => {
  for (const defect of [
    { kind: 'mock' }, { commit: '' }, { commit: 'not-a-commit' }, { hashes: {} },
    { hashes: { ...hashes, 'apps/web/public/emception/manifest.json': 'wrong' } },
    { hashes: { ...hashes, 'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Courses.dll': undefined } },
    { hashes: { ...hashes, 'apps/api/Source/Modules/GameGuild.Learning.Courses/Controllers/ProgramContentController.cs': undefined } },
    { hashes: { ...hashes, 'packages/features/coding-surface/src/workbench-session.ts': undefined } },
    { hashes: { ...hashes, 'apps/api/Source/Modules/GameGuild.Learning.Enrollments/EnrollmentModuleApi.cs': undefined } },
    { hashes: { ...hashes, 'apps/web/src/lib/grading-scenarios/adapters/code/contracts.ts': undefined } },
    { environment: { webBaseUrl: 'https://example.com', apiBaseUrl: 'http://localhost:8080' } },
    { environment: { webBaseUrl: 'http://user:secret@localhost:3000', apiBaseUrl: 'http://localhost:8080' } },
    { environment: { webBaseUrl: 'http://localhost:3000/?token=secret', apiBaseUrl: 'http://localhost:8080' } },
  ]) assert.throws(() => createCodingValidationCandidate({ ...official(), ...defect }), /source|commit|hash|origin|artifact/i);
});

test('authoring and solving keep their own gates and cannot certify academic cases', () => {
  const author = { ...official(), kind: 'actual-host-coding-authoring', officialGrading: false,
    persona: 'non-admin-course-owner', compilerRequests: 0, academicBrowserRequests: 0,
    cases: AUTHORING_HOST_CASE_IDS.map((id) => ({ id, passed: true })) };
  const solving = { ...official(), kind: 'actual-host-coding-solving', officialGrading: false,
    navigation: official().navigation.map(value => ({ ...value, route: 'learner' })),
    protectedDefinitions: ['function', 'standard-io'].map((family) => ({ family, ownerStatus: 200, learnerStatus: 403 })),
    academicMutationsDuringPractice: 0, authoringMutationsDuringPractice: 0,
    cases: LEARNER_HOST_CASE_IDS.map((id) => ({ id, passed: true })),
    diagnostics: ['function', 'standard-io'].flatMap(family => CODING_FEEDBACK_THEMES.flatMap(theme =>
      CODING_DIAGNOSTIC_STATES.map(state => ({ family, theme, state, contrastRatio: 7 })))) };
  for (const [source, ids] of /** @type {const} */ ([[author, AUTHORING_HOST_CASE_IDS], [solving, LEARNER_HOST_CASE_IDS]])) {
    const result = createCodingValidationCandidate(source);
    assert.deepEqual(result.cases.filter((entry) => entry.status === 'pass').map((entry) => entry.id).sort(), [...ids].sort());
    assert.ok(result.cases.filter((entry) => CORE_CODING_CASE_IDS.some((id) => id === entry.id)).every((entry) => entry.evidence === 'not-observed'));
  }
  assert.equal(createCodingValidationCandidate({ ...author, compilerRequests: 1 }).cases.filter((entry) => entry.status === 'pass').length, 0);
  for (const path of [
    'packages/features/coding-surface/src/authoring-surface.tsx',
    'packages/features/coding-surface/src/authoring-fields.tsx',
    'packages/features/coding-surface/src/authoring-types.ts',
  ]) {
    const incomplete = { ...author.hashes };
    Reflect.deleteProperty(incomplete, path);
    assert.throws(() => createCodingValidationCandidate({ ...author, hashes: incomplete }), /hash/i);
  }
  assert.equal(createCodingValidationCandidate({ ...solving, academicMutationsDuringPractice: 1 }).cases.filter((entry) => entry.status === 'pass').length, 0);
  for (const diagnostics of [undefined, [], solving.diagnostics.slice(1), solving.diagnostics.map(value => ({ ...value, contrastRatio: 1.9 }))]) {
    assert.equal(createCodingValidationCandidate({ ...solving, diagnostics }).cases.filter(entry => entry.status === 'pass').length, 0);
  }
  for (const navigation of [undefined, [], solving.navigation.slice(1), solving.navigation.map(value => ({ ...value, contextPreserved: false }))]) {
    assert.equal(createCodingValidationCandidate({ ...solving, navigation }).cases.filter(entry => entry.status === 'pass').length, 0);
  }
  for (const path of ['apps/web/src/instrumentation.ts', 'apps/web/src/lib/server/request-error-report.ts']) {
    const incomplete = { ...solving.hashes };
    Reflect.deleteProperty(incomplete, path);
    assert.throws(() => createCodingValidationCandidate({ ...solving, hashes: incomplete }), /hash/i);
  }
  const privateDiagnostics = solving.diagnostics.map(value => ({ ...value, rawSource: 'PRIVATE-B2-DIAGNOSTIC' }));
  assert.ok(!JSON.stringify(createCodingValidationCandidate({ ...solving, diagnostics: privateDiagnostics })).includes('PRIVATE-B2-DIAGNOSTIC'));
});

test('report writer creates private sanitized candidate artifacts with no canonical writes', async () => {
  const root = await mkdtemp(join(tmpdir(), 'coding-validation-report-'));
  try {
    const path = await writeCodingValidationReport({ ...official(), password: 'PRIVATE-DO-NOT-EXPORT' }, root);
    assert.equal((await readdir(root)).length, 1);
    assert.ok(path.startsWith(root + '/'));
    const json = await readFile(join(path, 'report.json'), 'utf8');
    const markdown = await readFile(join(path, 'report.md'), 'utf8');
    assert.equal(json, JSON.stringify(createCodingValidationCandidate(official()), null, 2) + '\n');
    assert.ok(!json.includes('PRIVATE-DO-NOT-EXPORT') && !markdown.includes('PRIVATE-DO-NOT-EXPORT'));
    assert.match(markdown, /candidate/i);
    assert.match(markdown, /CG-FUNCTION-GRADEBOOK-001.*harness-gap/);
    assert.match(markdown, /coding-completion.*pending.*28.*22.*0/);
    assert.match(markdown, /shared-grading.*pending.*0.*6.*0/);
    assert.match(markdown, /CG-FUNCTION-BASIC-GRADEBOOK-001.*pass/);
    assert.deepEqual((await readdir(path)).sort(), ['report.json', 'report.md']);
    if (process.platform !== 'win32') {
      assert.equal((await stat(path)).mode & 0o777, 0o700);
      assert.equal((await stat(join(path, 'report.json'))).mode & 0o777, 0o600);
    }
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('failed source writes a nonpassing candidate and rejects the command instead of returning success', async () => {
  const root = await mkdtemp(join(tmpdir(), 'coding-validation-failed-report-'));
  try {
    const source = { ...official(), passed: false };
    await assert.rejects(writeCodingValidationReport(source, root), /source.*oracle.*failed/i);
    const names = await readdir(root);
    assert.equal(names.length, 1);
    assert.equal(await readFile(join(root, names[0], 'report.json'), 'utf8'), JSON.stringify(createCodingValidationCandidate(source), null, 2) + '\n');
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('unidentifiable source is rejected before creating report artifacts', async () => {
  const root = await mkdtemp(join(tmpdir(), 'coding-validation-invalid-report-'));
  try {
    await assert.rejects(writeCodingValidationReport({ ...official(), commit: '' }, root), /source commit/);
    assert.deepEqual(await readdir(root), []);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('private projection candidate binds only the complete official host, never contract parity', () => {
  const candidate = createCodingValidationCandidate(official());
  assert.equal(candidate.sourceOraclePassed, true);
  assert.equal(candidate.cases.find(row => row.id === 'CG-PROJECTION-PRIVATE-001')?.evidence, 'passed-host-oracle');
  assert.equal(candidate.canonicalStatusUpdated, false);
});

test('same-tenant source cannot certify missing authoring or released-result denials', () => {
  for (const field of ['authoringAccess', 'accessAfterRelease', 'accessUiAfterRelease', 'inactiveAfterRelease']) {
    const input = official();
    Reflect.deleteProperty(input, field);
    assert.equal(createCodingValidationCandidate(input).sourceOraclePassed, false);
  }
});

test('same-tenant source rejects malformed contexts and discards all new private metadata', () => {
  const source = official();
  for (const field of /** @type {const} */ (['authoringAccess', 'accessAfterRelease', 'accessUiAfterRelease', 'inactiveAfterRelease'])) {
    const rows = source[field];
    for (const invalid of [[], rows.slice(1), [...rows, rows[0]], ...Object.keys(rows[0]).map(key => rows.map(row => ({ ...row, [key]: null })))]) {
      const changed = { ...source, [field]: invalid };
      assert.equal(createCodingValidationCandidate(changed).sourceOraclePassed, false);
      assert.equal(createCodingValidationCandidate(changed).cases.filter(row => row.status === 'pass').length, 0);
    }
    for (const row of rows) Object.assign(row, { token: 'PRIVATE_ACCESS_CLOSURE', source: 'PRIVATE_ACCESS_CLOSURE' });
  }
  for (const row of source.authoringAccess) for (const probe of row.authoring) Object.assign(probe, { payload: 'PRIVATE_ACCESS_CLOSURE' });
  const candidate = createCodingValidationCandidate(source);
  assert.equal(candidate.sourceOraclePassed, true);
  assert.equal(candidate.cases.filter(row => row.status === 'pass').length, 28);
  assert.doesNotMatch(JSON.stringify(candidate), /PRIVATE_ACCESS_CLOSURE/);
  assert.equal(candidate.canonicalStatusUpdated, false);
  const incomplete = { ...source.hashes };
  delete incomplete['apps/web/scripts/coding-access-closure-contracts.mts'];
  assert.throws(() => createCodingValidationCandidate({ ...source, hashes: incomplete }), /hash/i);
});

test('tenant source candidate cannot certify a source without both authoring phases', () => {
  for (const released of [false, true]) {
    const input = official();
    for (const row of input.otherTenant) Reflect.deleteProperty(released ? row.postRelease[0] : row, 'authoring');
    const candidate = createCodingValidationCandidate(input);
    assert.equal(candidate.sourceOraclePassed, false);
    assert.equal(candidate.cases.filter(row => row.status === 'pass').length, 0);
  }
});

test('tenant source requires the actual authoring controller, scoped gate and persistence owner hashes', () => {
  for (const path of [
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Controllers/ProgramContentAuthoringController.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Authorization/RequireCourseCapabilityAttribute.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Authoring/ProgramContentAuthoringService.cs',
  ]) {
    const input = official();
    const incomplete = { ...input.hashes };
    delete incomplete[path];
    assert.throws(() => createCodingValidationCandidate({ ...input, hashes: incomplete }), /hash/i);
  }
});

test('tenant source mapper rejects incomplete authoring rows and drops private nested metadata', () => {
  for (const released of [false, true]) {
    for (const patch of [
      { authoring: [] },
      { authoring: tenantAccessFixture().authoring.slice(1) },
      { authoring: [...tenantAccessFixture().authoring, tenantAccessFixture().authoring[0]] },
      ...['operation', 'status', 'redactedDenial', 'authoringUnchanged', 'academicSnapshotsUnchanged'].map(key => ({
        authoring: tenantAccessFixture().authoring.map(row => ({ ...row, [key]: null })),
      })),
      ...[200, 400, 401, 404, 409, 500].map(status => ({ authoring: tenantAccessFixture().authoring.map(row => ({ ...row, status })) })),
    ]) {
      const input = official();
      for (const row of input.otherTenant) Object.assign(released ? row.postRelease[0] : row, patch);
      const candidate = createCodingValidationCandidate(input);
      assert.equal(candidate.sourceOraclePassed, false);
      assert.equal(candidate.cases.filter(row => row.status === 'pass').length, 0);
    }
    const input = official();
    for (const row of input.otherTenant) for (const probe of (released ? row.postRelease[0] : row).authoring) {
      Object.assign(probe, { payload: 'PRIVATE_TENANT_AUTHORING', token: 'PRIVATE_TENANT_AUTHORING', response: 'PRIVATE_TENANT_AUTHORING' });
    }
    const candidate = createCodingValidationCandidate(input);
    assert.equal(candidate.sourceOraclePassed, true);
    assert.equal(candidate.cases.find(row => row.id === 'CG-ACCESS-TENANT-001')?.evidence, 'passed-host-oracle');
    assert.doesNotMatch(JSON.stringify(candidate), /PRIVATE_TENANT_AUTHORING/);
    assert.equal(candidate.canonicalStatusUpdated, false);
  }
});

test('private projection candidate rejects absent, partial, leaking or unscoped browser evidence', () => {
  const source = official();
  for (const privateProjection of [undefined, [], source.privateProjection.slice(1),
    source.privateProjection.map(row => ({ ...row, privateLeaks: 1 })),
    source.privateProjection.map(row => ({ ...row, ownerPrivateCanariesVerified: false })),
    source.privateProjection.map(row => ({ ...row, storage: { ...row.storage, workspaceMatchesScope: false } }))]) {
    const candidate = createCodingValidationCandidate({ ...source, privateProjection });
    assert.equal(candidate.sourceOraclePassed, false);
    assert.equal(candidate.cases.filter(row => row.status === 'pass').length, 0);
  }
});
