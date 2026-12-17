import { AUTHORING_HOST_CASE_IDS, assertAuthoringHostEvidence } from './coding-authoring-browser-contracts.mts';
import { LEARNER_HOST_CASE_IDS, assertLearnerHostEvidence } from './coding-learner-browser-contracts.mts';
import type { LearnerHostEvidence } from './coding-learner-browser-contracts.mts';
import { CORE_CODING_PROOF_CASE_IDS, CORE_CODING_SUBMISSION_VARIANTS, assertCoreCodingEvidence } from './coding-cycle-core-contracts.mts';
import type { CoreCodingEvidence, CoreCodingFlowEvidence, CoreCodingTechnicalFlowEvidence, CoreCodingSubmissionNegativeEvidence, CoreCodingWorkerNegativeEvidence, CoreCodingTimeoutNegativeEvidence, CoreCodingCancellationNegativeEvidence } from './coding-cycle-core-contracts.mts';
import { CODING_VALIDATION_CASES, assertCodingValidationCatalog } from './coding-validation-catalog.mts';
import { CODING_VALIDATION_DELIVERIES } from './coding-validation-contracts.mts';
import { CODING_RUNTIME_SOURCE_PATHS, assertCodingRuntimeValidationEvidence } from './coding-validation-runtime-contracts.mts';
import { CODING_PARITY_SOURCE_PATHS, assertCodingParityEvidence } from './coding-validation-parity-contracts.mts';
import { CODING_CONSUMER_SOURCE_PATHS, assertCodingConsumerEvidence } from './coding-validation-consumers-contracts.mts';
import type { CodingProofKind, CodingValidationCandidate, CodingValidationDeliverySummary, CodingValidationObservation } from './coding-validation-contracts.mts';
import type { CodingDiagnosticEvidence, CodingReviewFeedbackEvidence } from './coding-feedback-contracts.mts';
import type { CodingResultRecoveryEvidence } from './coding-result-recovery-contracts.mts';
import { CODING_BASIC_GRADEBOOK_STAGES, type CodingBasicGradebookEvidence } from './coding-basic-gradebook-contracts.mts';
import { CODING_PRIVATE_PROJECTION_STAGES, type CodingPrivateProjectionEvidence } from './coding-private-projection-contracts.mts';
import { CODING_TENANT_AUTHORING_OPERATIONS } from './coding-navigation-contracts.mts';
import { CODING_ACCESS_PHASES, CODING_COURSE_ACCESS_ACTORS, type CodingAuthoringAccessEvidence } from './coding-access-closure-contracts.mts';
import type { CodingReviewerStaleEvidence, CodingReviewerConcurrentEvidence } from './coding-navigation-contracts.mts';
import type { CodingStaffReviewEvidence } from './coding-navigation-contracts.mts';
import { CODING_STAFF_REVOKED_OPERATIONS, CODING_STAFF_REVOKED_SESSIONS, CODING_STAFF_REVOKED_ROUTES, type CodingStaffRevocationEvidence } from './coding-navigation-contracts.mts';
import { CODING_ACCESS_ACTORS, CODING_ACCESS_OPERATIONS, CODING_ACCESS_UI_ROUTES, CODING_INACTIVE_ACCESS_OPERATIONS, CODING_LEARNER_AGGREGATES, type CodingNavigationEvidence, type CodingAccessEvidence, type CodingReviewerThemeEvidence, type CodingReviewerSelectionEvidence, type CodingReviewerViewportEvidence, type CodingReviewerLocalEvidence, type CodingAccessUiEvidence, type CodingInactiveEnrollmentEvidence, type CodingOtherTenantEvidence, type CodingOtherTenantAccessEvidence } from './coding-navigation-contracts.mts';

const artifactPath = 'apps/web/public/emception/manifest.json';
const hostPaths = [
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.API.dll',
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Assessments.CodeAdapter.dll',
];
export const CODING_VALIDATION_SOURCE_PATHS: Readonly<Record<CodingProofKind, readonly string[]>> = {
  'actual-runtime-coding-authoring-validation': CODING_RUNTIME_SOURCE_PATHS,
  'actual-contract-coding-parity': CODING_PARITY_SOURCE_PATHS,
  'actual-runtime-coding-consumers': CODING_CONSUMER_SOURCE_PATHS,
  'actual-host-coding-authoring': [
    ...hostPaths,
    'apps/web/scripts/coding-authoring-browser-contracts.mts',
    'apps/web/scripts/coding-authoring-browser-proof.mts',
    'packages/features/coding-surface/src/authoring-surface.tsx',
    'packages/features/coding-surface/src/authoring-fields.tsx',
    'packages/features/coding-surface/src/authoring-types.ts',
  ],
  'actual-host-coding-solving': [
    ...hostPaths,
    'apps/web/src/instrumentation.ts',
    'apps/web/src/lib/server/request-error-report.ts',
    'apps/web/scripts/coding-learner-browser-contracts.mts',
    'apps/web/scripts/coding-learner-browser-proof.mts', artifactPath,
    'apps/web/scripts/coding-response-privacy.mts',
    'apps/web/scripts/coding-private-browser-observation.mts',
    'apps/web/scripts/coding-console-snapshot.mts',
    'apps/web/scripts/coding-private-projection-contracts.mts',
    'packages/features/coding-surface/src/storage.ts',
    'packages/features/coding-surface/src/workspace.ts',
    'apps/web/node_modules/playwright/package.json',
    'apps/web/scripts/coding-feedback-contracts.mts',
    'apps/web/scripts/coding-feedback-browser-support.mts',
    'apps/web/scripts/coding-navigation-contracts.mts',
    'apps/web/scripts/coding-navigation-browser-support.mts',
    'apps/web/src/lib/learning/course-route.ts',
    'apps/web/src/i18n/routing.ts',
    'packages/features/coding-surface/src/learner-solving.css',
    'packages/ui/src/styles/globals.css',
  ],
  'actual-host-coding-official-cycle': [
    'apps/web/scripts/coding-access-closure-contracts.mts',
    ...hostPaths,
    'apps/web/src/instrumentation.ts',
    'apps/web/src/lib/server/request-error-report.ts',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Assessments.dll',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Courses.dll',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Enrollments.dll',
    'apps/api/Source/Modules/GameGuild.Learning.Enrollments/EnrollmentModuleApi.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Enrollments/CourseEnrollmentAccessReader.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Authorization/CourseAccess.cs',
    'apps/api/Source/Modules/GameGuild.Learning.Courses/Services/ProgramWriteService.cs',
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
    'packages/ui/src/styles/globals.css',
    'apps/web/src/lib/coding-assignment/submission-intent.ts',
    'packages/features/grading-executor-code/dist/build-receipt.json', artifactPath,
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function object(value: unknown): Record<string, unknown> {
  if (!isRecord(value)) throw new TypeError('The coding source evidence requires an object.');
  return value;
}
function list(value: unknown): readonly unknown[] {
  if (!Array.isArray(value)) throw new TypeError('The coding source evidence requires an array.');
  return value;
}
function text(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError('The coding source evidence requires text.');
  return value;
}
function integer(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) throw new TypeError('The coding source evidence requires a nonnegative integer.');
  return value;
}
function boolean(value: unknown): boolean {
  if (typeof value !== 'boolean') throw new TypeError('The coding source evidence requires a boolean.');
  return value;
}
function flag(value: unknown, expected: boolean): void {
  if (value !== expected) throw new TypeError('The coding source evidence has an invalid proof scope.');
}
function messages(value: unknown): readonly string[] {
  return list(value).map(text);
}
function kind(value: unknown): CodingProofKind {
  if (value !== 'actual-host-coding-authoring' && value !== 'actual-host-coding-solving' && value !== 'actual-host-coding-official-cycle' && value !== 'actual-runtime-coding-authoring-validation' && value !== 'actual-contract-coding-parity' && value !== 'actual-runtime-coding-consumers') {
    throw new TypeError('Unknown coding source kind.');
  }
  return value;
}
function origin(value: unknown): string {
  try {
    const url = new URL(text(value));
    if (!['http:', 'https:'].includes(url.protocol) ||
      !(url.hostname === 'localhost' || url.hostname.endsWith('.localhost') || url.hostname === '127.0.0.1' || url.hostname === '[::1]') ||
      url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new TypeError();
    return url.origin;
  } catch {
    throw new TypeError('Coding evidence requires a credential-free loopback origin.');
  }
}
function hash(value: unknown): string {
  if (typeof value !== 'string' || !/^[a-f\d]{64}$/.test(value)) throw new TypeError('A coding evidence hash must be SHA-256.');
  return value;
}
function sourceCases<T extends string>(value: unknown, ids: readonly T[]): { id: T; passed: boolean }[] {
  return list(value).map((raw) => {
    const entry = object(raw);
    const id = ids.find((candidate) => candidate === entry.id);
    if (!id) throw new TypeError('Unknown coding source case.');
    return { id, passed: boolean(entry.passed) };
  });
}
function personas(value: unknown): CoreCodingEvidence['personas'] {
  const expected = ['non-admin-course-owner', 'enrolled-member', 'independent-enrolled-member'] as const;
  const actual = list(value);
  if (actual.length !== expected.length || expected.some((entry, index) => actual[index] !== entry)) {
    throw new TypeError('Coding source personas must be independent real Members.');
  }
  return expected;
}
function flowFields(entry: Record<string, unknown>): Omit<CoreCodingFlowEvidence, 'answer'> {
  if (entry.family !== 'function' && entry.family !== 'standard-io') {
    throw new TypeError('The coding source flow requires its actual family.');
  }
  return {
    family: entry.family,
    captureRequests: integer(entry.captureRequests), sameResponseAndKey: boolean(entry.sameResponseAndKey),
    attemptCount: integer(entry.attemptCount), roundCount: integer(entry.roundCount),
    snapshotMatches: boolean(entry.snapshotMatches), localDraftIgnored: boolean(entry.localDraftIgnored),
    frozenReview: boolean(entry.frozenReview), withheldBeforeAndAfterReview: boolean(entry.withheldBeforeAndAfterReview),
    automatedScore: integer(entry.automatedScore), finalScore: integer(entry.finalScore),
    releasedScore: integer(entry.releasedScore), maxScore: integer(entry.maxScore),
    freshSessionFeedback: boolean(entry.freshSessionFeedback),
  };
}
function flow(value: unknown): CoreCodingFlowEvidence {
  const entry = object(value);
  if (entry.answer !== 'correct' && entry.answer !== 'incorrect') throw new TypeError('The coding source flow requires its actual answer.');
  return { ...flowFields(entry), answer: entry.answer };
}

function otherTenantAccess(value: unknown): CodingOtherTenantAccessEvidence {
  const entry = object(value);
  if (entry.role !== 'Member') throw new TypeError('Other-tenant evidence requires the actual Member.');
  const definition = object(entry.learnerDefinition);
  return { role: entry.role, tenantDiffers: boolean(entry.tenantDiffers), tokenTenantMatches: boolean(entry.tokenTenantMatches),
    browserSessionMatches: boolean(entry.browserSessionMatches), membershipIdentityMatches: boolean(entry.membershipIdentityMatches),
    positiveApiStatus: integer(entry.positiveApiStatus), originalRuntimeStatus: integer(entry.originalRuntimeStatus), academicSnapshotsUnchanged: boolean(entry.academicSnapshotsUnchanged),
    authoring: list(entry.authoring).map(raw => {
      const probe = object(raw);
      const operation = CODING_TENANT_AUTHORING_OPERATIONS.find(value => value === probe.operation);
      if (!operation) throw new TypeError('Other-tenant authoring requires a known operation.');
      return { operation, status: integer(probe.status), redactedDenial: boolean(probe.redactedDenial),
        authoringUnchanged: boolean(probe.authoringUnchanged), academicSnapshotsUnchanged: boolean(probe.academicSnapshotsUnchanged) };
    }),
    learnerDefinition: { status: integer(definition.status), redactedDenial: boolean(definition.redactedDenial), academicSnapshotsUnchanged: boolean(definition.academicSnapshotsUnchanged) },
    ui: list(entry.ui).map(raw => {
      const denial = object(raw);
      const route = (['activity', ...CODING_ACCESS_UI_ROUTES] as const).find(route => route === denial.route);
      if (!route || (denial.locale !== 'en-US' && denial.locale !== 'pt-BR') ||
          (denial.denial !== 'forbidden' && denial.denial !== 'enrollment-required')) throw new TypeError('Other-tenant evidence requires its known UI destination.');
      return { locale: denial.locale, route, status: integer(denial.status), denial: denial.denial,
        destinationRetained: boolean(denial.destinationRetained), denialVisible: boolean(denial.denialVisible), privateDataAbsent: boolean(denial.privateDataAbsent),
        privateControlsAbsent: boolean(denial.privateControlsAbsent), noRuntimeWorkers: boolean(denial.noRuntimeWorkers),
        academicSnapshotsUnchanged: boolean(denial.academicSnapshotsUnchanged) };
    }),
    api: list(entry.api).map(raw => {
      const denial = object(raw);
      const operation = CODING_ACCESS_OPERATIONS.find(value => value === denial.operation);
      if (!operation) throw new TypeError('Unknown other-tenant API operation.');
      return { operation, status: integer(denial.status), redactedDenial: boolean(denial.redactedDenial),
        instructorSnapshotUnchanged: boolean(denial.instructorSnapshotUnchanged), learnerSnapshotUnchanged: boolean(denial.learnerSnapshotUnchanged),
        queueSnapshotUnchanged: boolean(denial.queueSnapshotUnchanged) };
    }),
  };
}

function otherTenant(value: unknown): CodingOtherTenantEvidence {
  const entry = object(value);
  if (entry.family !== 'function' && entry.family !== 'standard-io') throw new TypeError('Other-tenant evidence requires the actual family.');
  return { ...otherTenantAccess(entry), family: entry.family,
    homeEmptyStateVisible: boolean(entry.homeEmptyStateVisible), homeDocumentRedacted: boolean(entry.homeDocumentRedacted),
    courseContentGated: boolean(entry.courseContentGated),
    aggregates: list(entry.aggregates).map(raw => {
      const read = object(raw);
      const operation = CODING_LEARNER_AGGREGATES.find(value => value === read.operation);
      if (!operation) throw new TypeError('Unknown learner aggregate operation.');
      return { operation, status: integer(read.status), scoped: boolean(read.scoped) };
    }),
    postRelease: list(entry.postRelease).map(raw => ({ ...otherTenantAccess(raw), originalResultReleased: boolean(object(raw).originalResultReleased) })),
  };
}

function diagnostic(value: unknown): CodingDiagnosticEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') || (entry.theme !== 'light' && entry.theme !== 'dark') ||
      (entry.state !== 'passed' && entry.state !== 'failed' && entry.state !== 'stale') || typeof entry.contrastRatio !== 'number') {
    throw new TypeError('A diagnostic observation requires its family, theme, state and numeric contrast.');
  }
  return { family: entry.family, theme: entry.theme, state: entry.state, contrastRatio: entry.contrastRatio };
}

function reviewFeedback(value: unknown): CodingReviewFeedbackEvidence {
  const entry = object(value);
  if (entry.family !== 'function' && entry.family !== 'standard-io') throw new TypeError('Frozen review feedback requires its actual family.');
  return { family: entry.family, unchangedStarterIdentified: boolean(entry.unchangedStarterIdentified),
    changedResponseNoteAbsent: boolean(entry.changedResponseNoteAbsent), frozenSourceReadOnly: boolean(entry.frozenSourceReadOnly) };
}
function resultRecovery(value: unknown): CodingResultRecoveryEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') ||
      (entry.fault !== 'editor-module' && entry.fault !== 'runtime-manifest') || entry.transport !== 'network-aborted' ||
      (entry.theme !== 'light' && entry.theme !== 'dark') || typeof entry.failureContrast !== 'number') {
    throw new TypeError('Released result recovery requires a known family and actual client transport failure.');
  }
  return { family: entry.family, fault: entry.fault, transport: entry.transport,
    theme: entry.theme, failureContrast: entry.failureContrast, themePersistedAfterReload: boolean(entry.themePersistedAfterReload),
    requestsFailed: integer(entry.requestsFailed), memberSessionVerified: boolean(entry.memberSessionVerified),
    releasedResultVisible: boolean(entry.releasedResultVisible), frozenSourceReadOnly: boolean(entry.frozenSourceReadOnly),
    submitDisabled: boolean(entry.submitDisabled), explicitFailureVisible: boolean(entry.explicitFailureVisible),
    academicSnapshotsUnchanged: boolean(entry.academicSnapshotsUnchanged), academicWrites: integer(entry.academicWrites),
    noFabricatedLocalResult: boolean(entry.noFabricatedLocalResult),
    reloadRestoresEditorAndResult: boolean(entry.reloadRestoresEditorAndResult), runtimeWorkersDrained: boolean(entry.runtimeWorkersDrained) };
}
function basicGradebook(value: unknown): CodingBasicGradebookEvidence {
  const entry = object(value);
  const stage = CODING_BASIC_GRADEBOOK_STAGES.find(value => value === entry.stage);
  if (!stage || (entry.family !== 'function' && entry.family !== 'standard-io') ||
      (entry.answer !== 'correct' && entry.answer !== 'incorrect')) throw new TypeError('Basic gradebook needs its actual family, answer and stage.');
  const nullable = (value: unknown) => value === null ? null : integer(value);
  return {
    family: entry.family, answer: entry.answer, stage,
    instructorScoreUnits: integer(entry.instructorScoreUnits), instructorMaxScoreUnits: integer(entry.instructorMaxScoreUnits),
    runtimeScoreUnits: nullable(entry.runtimeScoreUnits), runtimeMaxScoreUnits: nullable(entry.runtimeMaxScoreUnits),
    projectionScoreUnits: nullable(entry.projectionScoreUnits), projectionMaxScoreUnits: nullable(entry.projectionMaxScoreUnits),
    workspaceScoreUnits: nullable(entry.workspaceScoreUnits), coursePercentUnits: nullable(entry.coursePercentUnits),
    workspaceCoursePercentUnits: nullable(entry.workspaceCoursePercentUnits), contributionCount: integer(entry.contributionCount),
    memberSessionVerified: boolean(entry.memberSessionVerified), enrollmentIdentityMatched: boolean(entry.enrollmentIdentityMatched),
    contributionIdentityMatched: boolean(entry.contributionIdentityMatched), feedbackMatched: boolean(entry.feedbackMatched),
    uiScoreMatched: boolean(entry.uiScoreMatched), uiTotalMatched: boolean(entry.uiTotalMatched),
    practiceProjectionUnchanged: boolean(entry.practiceProjectionUnchanged), academicWrites: integer(entry.academicWrites),
  };
}
function navigation(value: unknown): CodingNavigationEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') ||
      (entry.locale !== 'en-US' && entry.locale !== 'pt-BR') || (entry.route !== 'learner' && entry.route !== 'reviewer')) {
    throw new TypeError('Navigation requires a known family, locale and actual host route.');
  }
  return { family: entry.family, locale: entry.locale, route: entry.route,
    listLinkActivated: boolean(entry.listLinkActivated), destinationObserved: boolean(entry.destinationObserved),
    keyboardActivated: boolean(entry.keyboardActivated), contextPreserved: boolean(entry.contextPreserved), returnedToList: boolean(entry.returnedToList) };
}
function access(value: unknown): CodingAccessEvidence {
  const entry = object(value);
  const actor = CODING_ACCESS_ACTORS.find(value => value === entry.actor);
  const operation = CODING_ACCESS_OPERATIONS.find(value => value === entry.operation);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') || !actor || !operation) {
    throw new TypeError('Access requires a known family, real persona relationship and operation.');
  }
  return { family: entry.family, actor, operation, status: integer(entry.status), redactedDenial: boolean(entry.redactedDenial),
    instructorSnapshotUnchanged: boolean(entry.instructorSnapshotUnchanged), learnerSnapshotUnchanged: boolean(entry.learnerSnapshotUnchanged) };
}
function reviewerTheme(value: unknown): CodingReviewerThemeEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') || (entry.theme !== 'light' && entry.theme !== 'dark') ||
      typeof entry.scoreContrast !== 'number' || typeof entry.feedbackContrast !== 'number') {
    throw new TypeError('Reviewer themes require known family/theme and numeric contrast observations.');
  }
  return { family: entry.family, theme: entry.theme, persistedAfterReload: boolean(entry.persistedAfterReload),
    scoreContrast: entry.scoreContrast, feedbackContrast: entry.feedbackContrast };
}
function reviewerSelection(value: unknown): CodingReviewerSelectionEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') || (entry.locale !== 'en-US' && entry.locale !== 'pt-BR')) {
    throw new TypeError('Reviewer selection requires its known family and locale.');
  }
  return { family: entry.family, locale: entry.locale,
    closedLabelMatchesQueue: boolean(entry.closedLabelMatchesQueue), keyboardSelectionMatchesTarget: boolean(entry.keyboardSelectionMatchesTarget),
    frozenSourceMatchesTarget: boolean(entry.frozenSourceMatchesTarget), gradingScoreMatchesTarget: boolean(entry.gradingScoreMatchesTarget),
    reloadPreservesTarget: boolean(entry.reloadPreservesTarget), returnRestoresOriginal: boolean(entry.returnRestoresOriginal),
    academicSnapshotsUnchanged: boolean(entry.academicSnapshotsUnchanged) };
}
function reviewerViewport(value: unknown): CodingReviewerViewportEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') ||
      (entry.locale !== 'en-US' && entry.locale !== 'pt-BR') || entry.width !== 390 || entry.height !== 844) {
    throw new TypeError('Reviewer viewport requires its known family, locale and narrow dimensions.');
  }
  return { family: entry.family, locale: entry.locale, width: entry.width, height: entry.height,
    controlsContained: boolean(entry.controlsContained), controlsHitTested: boolean(entry.controlsHitTested),
    frozenSourceReachable: boolean(entry.frozenSourceReachable), idleOutputReachable: boolean(entry.idleOutputReachable),
    keyboardSelectionMatchesTarget: boolean(entry.keyboardSelectionMatchesTarget), reloadPreservesTarget: boolean(entry.reloadPreservesTarget),
    returnRestoresOriginal: boolean(entry.returnRestoresOriginal), wideContextRestored: boolean(entry.wideContextRestored),
    academicSnapshotsUnchanged: boolean(entry.academicSnapshotsUnchanged) };
}
function reviewerStale(value: unknown): CodingReviewerStaleEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') || (entry.locale !== 'en-US' && entry.locale !== 'pt-BR') ||
      entry.schedule !== 'overlapping-sessions-ordered-writes' || entry.contexts !== 2) {
    throw new TypeError('Reviewer stale-session evidence requires its known family, locale and ordered two-session schedule.');
  }
  return { family: entry.family, locale: entry.locale, schedule: entry.schedule, contexts: entry.contexts,
    sameActorAndTenant: boolean(entry.sameActorAndTenant), sameFrozenSubmissionAndRound: boolean(entry.sameFrozenSubmissionAndRound),
    differentFeedback: boolean(entry.differentFeedback), firstReviewFinalized: boolean(entry.firstReviewFinalized),
    staleErrorVisible: boolean(entry.staleErrorVisible), staleDraftRetained: boolean(entry.staleDraftRetained),
    staleApiStatus: integer(entry.staleApiStatus), rejectedMutationUnchanged: boolean(entry.rejectedMutationUnchanged),
    independentSubmissionUnchanged: boolean(entry.independentSubmissionUnchanged), singleRoundRetained: boolean(entry.singleRoundRetained),
    resultWithheld: boolean(entry.resultWithheld), reloadCanonical: boolean(entry.reloadCanonical),
    releasedAfterRecovery: boolean(entry.releasedAfterRecovery),
  };
}

function choice<T extends string>(value: unknown, choices: readonly T[]): T {
  const selected = choices.find(candidate => candidate === value);
  if (selected === undefined) throw new TypeError('Evidence requires a known staff revocation coordinate.');
  return selected;
}

function staffRevocation(value: unknown): CodingStaffRevocationEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') || entry.role !== 'Member') {
    throw new TypeError('Staff revocation requires its known family and ordinary Member.');
  }
  return { family: entry.family, role: entry.role,
    sameActorAndTenant: boolean(entry.sameActorAndTenant), courseRetained: boolean(entry.courseRetained),
    allowedBefore: boolean(entry.allowedBefore), revokedThroughLab: boolean(entry.revokedThroughLab),
    staleReviewDenied: boolean(entry.staleReviewDenied), staleDraftRetained: boolean(entry.staleDraftRetained),
    academicSnapshotsUnchanged: boolean(entry.academicSnapshotsUnchanged), authoringUnchanged: boolean(entry.authoringUnchanged),
    independentSubmissionUnchanged: boolean(entry.independentSubmissionUnchanged), restoredThroughLab: boolean(entry.restoredThroughLab),
    restoredFrozenAccess: boolean(entry.restoredFrozenAccess),
    api: list(entry.api).map(value => {
      const probe = object(value);
      return { session: choice(probe.session, CODING_STAFF_REVOKED_SESSIONS), operation: choice(probe.operation, CODING_STAFF_REVOKED_OPERATIONS),
        status: integer(probe.status), redactedDenial: boolean(probe.redactedDenial), academicSnapshotsUnchanged: boolean(probe.academicSnapshotsUnchanged) };
    }),
    ui: list(entry.ui).map(value => {
      const probe = object(value);
      return { locale: choice(probe.locale, ['en-US', 'pt-BR'] as const), route: choice(probe.route, CODING_STAFF_REVOKED_ROUTES),
        status: integer(probe.status), denial: choice(probe.denial, ['forbidden'] as const), destinationRetained: boolean(probe.destinationRetained),
        denialVisible: boolean(probe.denialVisible), privateDataAbsent: boolean(probe.privateDataAbsent), privateControlsAbsent: boolean(probe.privateControlsAbsent),
        noRuntimeWorkers: boolean(probe.noRuntimeWorkers), academicSnapshotsUnchanged: boolean(probe.academicSnapshotsUnchanged) };
    }),
  };
}

function staffReview(value: unknown): CodingStaffReviewEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') || entry.answer !== 'compile-error' || entry.role !== 'Member') {
    throw new TypeError('Staff review evidence requires its known family, student outcome and ordinary Member.');
  }
  return { family: entry.family, answer: entry.answer, role: entry.role,
    independentActor: boolean(entry.independentActor), sameTenant: boolean(entry.sameTenant),
    browserSessionMatches: boolean(entry.browserSessionMatches), reviewOnly: boolean(entry.reviewOnly),
    queueStatus: integer(entry.queueStatus), frozenRuntimeStatus: integer(entry.frozenRuntimeStatus),
    liveDefinitionStatus: integer(entry.liveDefinitionStatus), editStatus: integer(entry.editStatus), publishStatus: integer(entry.publishStatus),
    frozenSubmissionUnchanged: boolean(entry.frozenSubmissionUnchanged), reviewCompletedThroughUi: boolean(entry.reviewCompletedThroughUi),
    staffResultMatchesOwner: boolean(entry.staffResultMatchesOwner), singleRoundRetained: boolean(entry.singleRoundRetained),
    withheldUntilRelease: boolean(entry.withheldUntilRelease), releaseCompletedThroughUi: boolean(entry.releaseCompletedThroughUi),
    freshLearnerResultMatches: boolean(entry.freshLearnerResultMatches), independentSubmissionUnchanged: boolean(entry.independentSubmissionUnchanged),
    otherQueueEntriesUnchanged: boolean(entry.otherQueueEntriesUnchanged),
  };
}

function reviewerConcurrent(value: unknown): CodingReviewerConcurrentEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') || (entry.locale !== 'en-US' && entry.locale !== 'pt-BR') ||
      entry.schedule !== 'barrier-released-browser-actions' || entry.contexts !== 2) {
    throw new TypeError('Reviewer concurrent evidence requires its known family, locale and two-client schedule.');
  }
  return { family: entry.family, locale: entry.locale, schedule: entry.schedule, contexts: entry.contexts,
    requestsHeldBeforeForwarding: integer(entry.requestsHeldBeforeForwarding), requestsForwarded: integer(entry.requestsForwarded),
    clientRequestsOverlapped: boolean(entry.clientRequestsOverlapped), sameActorAndTenant: boolean(entry.sameActorAndTenant),
    sameFrozenSubmissionAndRound: boolean(entry.sameFrozenSubmissionAndRound), differentFeedback: boolean(entry.differentFeedback),
    finalizedForms: integer(entry.finalizedForms), conflictingForms: integer(entry.conflictingForms),
    rejectedDraftRetained: boolean(entry.rejectedDraftRetained), canonicalMatchesWinner: boolean(entry.canonicalMatchesWinner),
    independentSubmissionUnchanged: boolean(entry.independentSubmissionUnchanged), singleRoundRetained: boolean(entry.singleRoundRetained),
    resultWithheld: boolean(entry.resultWithheld), loserReloadCanonical: boolean(entry.loserReloadCanonical),
    releasedAfterRecovery: boolean(entry.releasedAfterRecovery),
  };
}

function reviewerLocal(value: unknown): CodingReviewerLocalEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') ||
      (entry.locale !== 'en-US' && entry.locale !== 'pt-BR') || (entry.answer !== 'correct' && entry.answer !== 'incorrect') ||
      (entry.diagnosticFormat !== 'none' && entry.diagnosticFormat !== 'test-summary' && entry.diagnosticFormat !== 'expected-actual')) {
    throw new TypeError('Reviewer local execution requires its known family, locale and response.');
  }
  const console = object(entry.console);
  if (console.kind !== 'function-harness' && console.kind !== 'standard-io') throw new TypeError('Reviewer local console kind is unknown.');
  return { family: entry.family, locale: entry.locale, answer: entry.answer,
    publicCases: integer(entry.publicCases), privateCases: integer(entry.privateCases),
    passedCases: integer(entry.passedCases), failedCases: integer(entry.failedCases), localEstimate: integer(entry.localEstimate),
    nonofficialLabelVisible: boolean(entry.nonofficialLabelVisible), diagnosticsChecked: boolean(entry.diagnosticsChecked), diagnosticFormat: entry.diagnosticFormat,
    runtimeStartedAndReleased: boolean(entry.runtimeStartedAndReleased), frozenSourceReadOnly: boolean(entry.frozenSourceReadOnly),
    frozenRevisionRetained: boolean(entry.frozenRevisionRetained), reviewFormUnchanged: boolean(entry.reviewFormUnchanged),
    academicSnapshotsUnchanged: boolean(entry.academicSnapshotsUnchanged), mutatingRequests: integer(entry.mutatingRequests),
    selectionClearedLocalOutput: boolean(entry.selectionClearedLocalOutput), reloadHasNoLocalResult: boolean(entry.reloadHasNoLocalResult),
    console: console.kind === 'function-harness' ? { kind: console.kind } : { kind: console.kind,
      emptyInputExitCode: integer(console.emptyInputExitCode), configuredInputExitCode: integer(console.configuredInputExitCode),
      inputApplied: boolean(console.inputApplied), stdoutMatches: boolean(console.stdoutMatches),
      stderrEmpty: boolean(console.stderrEmpty), channelsReachable: boolean(console.channelsReachable) },
  };
}
function authoringAccess(value: unknown): CodingAuthoringAccessEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') || entry.role !== 'Member') {
    throw new TypeError('Authoring access requires a known family and ordinary Member.');
  }
  return { family: entry.family, role: entry.role, actor: choice(entry.actor, CODING_COURSE_ACCESS_ACTORS),
    phase: choice(entry.phase, CODING_ACCESS_PHASES), sameActorAndTenant: boolean(entry.sameActorAndTenant),
    independentOfOwner: boolean(entry.independentOfOwner), membershipStatus: integer(entry.membershipStatus),
    capabilityStatus: integer(entry.capabilityStatus), learningAllowed: boolean(entry.learningAllowed),
    noStaffGrants: boolean(entry.noStaffGrants), resultPhaseVerified: boolean(entry.resultPhaseVerified),
    authoring: list(entry.authoring).map(value => {
      const probe = object(value);
      return { operation: choice(probe.operation, CODING_TENANT_AUTHORING_OPERATIONS), status: integer(probe.status),
        redactedDenial: boolean(probe.redactedDenial), authoringUnchanged: boolean(probe.authoringUnchanged),
        academicSnapshotsUnchanged: boolean(probe.academicSnapshotsUnchanged) };
    }),
  };
}

function accessUi(value: unknown): CodingAccessUiEvidence {
  const entry = object(value);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') || (entry.locale !== 'en-US' && entry.locale !== 'pt-BR') ||
      !CODING_ACCESS_ACTORS.some(actor => actor === entry.actor) ||
      !(entry.route === 'activity' || CODING_ACCESS_UI_ROUTES.some(route => route === entry.route)) ||
      (entry.denial !== 'forbidden' && entry.denial !== 'enrollment-required')) {
    throw new TypeError('UI denial requires its known family, locale, actor, route and boundary.');
  }
  return { family: entry.family, locale: entry.locale, actor: entry.actor as CodingAccessUiEvidence['actor'],
    route: entry.route as CodingAccessUiEvidence['route'], status: integer(entry.status), denial: entry.denial,
    destinationRetained: boolean(entry.destinationRetained), denialVisible: boolean(entry.denialVisible),
    privateDataAbsent: boolean(entry.privateDataAbsent), privateControlsAbsent: boolean(entry.privateControlsAbsent),
    noRuntimeWorkers: boolean(entry.noRuntimeWorkers), academicSnapshotsUnchanged: boolean(entry.academicSnapshotsUnchanged) };
}
function inactiveEnrollment(value: unknown): CodingInactiveEnrollmentEvidence {
  const entry = object(value);
  if (entry.family !== 'function' && entry.family !== 'standard-io') throw new TypeError('Inactive enrollment requires its known family.');
  return {
    family: entry.family, sameActorAndTenant: boolean(entry.sameActorAndTenant), activeBefore: boolean(entry.activeBefore),
    canonicalPaused: boolean(entry.canonicalPaused), courseMembershipRemoved: boolean(entry.courseMembershipRemoved),
    learningCapabilityDenied: boolean(entry.learningCapabilityDenied), restoredActive: boolean(entry.restoredActive),
    membershipIdentityPreserved: boolean(entry.membershipIdentityPreserved), academicSnapshotsUnchanged: boolean(entry.academicSnapshotsUnchanged),
    api: list(entry.api).map(value => {
      const denial = object(value);
      const operation = CODING_INACTIVE_ACCESS_OPERATIONS.find(operation => operation === denial.operation);
      if (!operation) throw new TypeError('Inactive enrollment requires a known API operation.');
      return { operation, status: integer(denial.status), redactedDenial: boolean(denial.redactedDenial),
        academicSnapshotsUnchanged: boolean(denial.academicSnapshotsUnchanged) };
    }),
    ui: list(entry.ui).map(value => {
      const denial = object(value);
      const route = ['activity', ...CODING_ACCESS_UI_ROUTES] as const;
      const selected = route.find(route => route === denial.route);
      if (!selected || (denial.locale !== 'en-US' && denial.locale !== 'pt-BR') ||
          (denial.denial !== 'forbidden' && denial.denial !== 'enrollment-required')) throw new TypeError('Inactive enrollment requires its known UI destination.');
      return { locale: denial.locale, route: selected, status: integer(denial.status), denial: denial.denial,
        destinationRetained: boolean(denial.destinationRetained), denialVisible: boolean(denial.denialVisible),
        privateDataAbsent: boolean(denial.privateDataAbsent), privateControlsAbsent: boolean(denial.privateControlsAbsent),
        noRuntimeWorkers: boolean(denial.noRuntimeWorkers), academicSnapshotsUnchanged: boolean(denial.academicSnapshotsUnchanged) };
    }),
  };
}
function technicalFlow(value: unknown): CoreCodingTechnicalFlowEvidence {
  const entry = object(value);
  if (entry.outcome !== 'compile-error' && entry.outcome !== 'runtime-error') throw new TypeError('The coding source requires an observed technical category.');
  return {
    ...flowFields(entry), outcome: entry.outcome,
    categoryVisibleToInstructor: boolean(entry.categoryVisibleToInstructor), categoryVisibleAfterRelease: boolean(entry.categoryVisibleAfterRelease),
    observedContext: text(entry.observedContext), observedHandlerKey: text(entry.observedHandlerKey), observedHandlerVersion: text(entry.observedHandlerVersion),
    sameSubmissionRevisionRound: boolean(entry.sameSubmissionRevisionRound),
  };
}

function submissionNegative(value: unknown): CoreCodingSubmissionNegativeEvidence {
  const entry = object(value);
  if (entry.family !== 'function' && entry.family !== 'standard-io') throw new TypeError('A submission rejection requires its actual family.');
  return {
    family: entry.family, observedContext: text(entry.observedContext),
    frozenIdentityUnchanged: boolean(entry.frozenIdentityUnchanged), attemptCount: integer(entry.attemptCount), roundCount: integer(entry.roundCount),
    noResultBeforeOrAfterRejection: boolean(entry.noResultBeforeOrAfterRejection),
    learnerCanSubmitAfterRejection: boolean(entry.learnerCanSubmitAfterRejection), validSubmissionRecovered: boolean(entry.validSubmissionRecovered),
    rejections: list(entry.rejections).map((raw) => {
      const rejection = object(raw);
      const variant = CORE_CODING_SUBMISSION_VARIANTS.find((candidate) => candidate === rejection.variant);
      if (!variant) throw new TypeError('Unknown coding submission rejection variant.');
      return { variant, status: integer(rejection.status), instructorSnapshotUnchanged: boolean(rejection.instructorSnapshotUnchanged),
        learnerSnapshotUnchanged: boolean(rejection.learnerSnapshotUnchanged), redactedProblem: boolean(rejection.redactedProblem) };
    }),
  };
}

function workerNegative(value: unknown): CoreCodingWorkerNegativeEvidence {
  const entry = object(value);
  if (entry.family !== 'function' && entry.family !== 'standard-io') throw new TypeError('An unavailable worker requires its actual family.');
  return {
    family: entry.family, observedContext: text(entry.observedContext), unavailableStatus: integer(entry.unavailableStatus),
    instructorSnapshotUnchanged: boolean(entry.instructorSnapshotUnchanged), learnerSnapshotUnchanged: boolean(entry.learnerSnapshotUnchanged),
    frozenIdentityUnchanged: boolean(entry.frozenIdentityUnchanged), noResultBeforeOrAfterFailure: boolean(entry.noResultBeforeOrAfterFailure),
    attemptCount: integer(entry.attemptCount), roundCount: integer(entry.roundCount), errorVisible: boolean(entry.errorVisible), retryVisible: boolean(entry.retryVisible),
    captureRequests: integer(entry.captureRequests), sameResponseAndKey: boolean(entry.sameResponseAndKey),
    workerRestored: boolean(entry.workerRestored), validSubmissionRecovered: boolean(entry.validSubmissionRecovered),
  };
}

function timeoutNegative(value: unknown): CoreCodingTimeoutNegativeEvidence {
  const entry = object(value);
  if (entry.family !== 'function' && entry.family !== 'standard-io') throw new TypeError('A program timeout requires its actual family.');
  return {
    family: entry.family, observedContext: text(entry.observedContext), timeoutStatus: integer(entry.timeoutStatus),
    reportedBudget: text(entry.reportedBudget), timeLimitMs: integer(entry.timeLimitMs), captureRequests: integer(entry.captureRequests),
    sameRejectedResponseAndKey: boolean(entry.sameRejectedResponseAndKey), instructorSnapshotUnchanged: boolean(entry.instructorSnapshotUnchanged),
    learnerSnapshotUnchanged: boolean(entry.learnerSnapshotUnchanged), frozenIdentityUnchanged: boolean(entry.frozenIdentityUnchanged),
    noResultBeforeOrAfterFailure: boolean(entry.noResultBeforeOrAfterFailure), attemptCount: integer(entry.attemptCount), roundCount: integer(entry.roundCount),
    errorVisible: boolean(entry.errorVisible), retryVisible: boolean(entry.retryVisible), editorPreserved: boolean(entry.editorPreserved),
    newIntentAfterReload: boolean(entry.newIntentAfterReload), validSubmissionRecovered: boolean(entry.validSubmissionRecovered),
  };
}

function cancellationNegative(value: unknown): CoreCodingCancellationNegativeEvidence {
  const entry = object(value);
  if (entry.family !== 'function' && entry.family !== 'standard-io') throw new TypeError('Official cancellation requires its actual family.');
  return {
    family: entry.family, observedContext: text(entry.observedContext), transport: text(entry.transport),
    requestAborted: boolean(entry.requestAborted), workerStartedBeforeAbort: boolean(entry.workerStartedBeforeAbort),
    browserStartedBeforeAbort: boolean(entry.browserStartedBeforeAbort), observedOwnedProcesses: integer(entry.observedOwnedProcesses),
    survivingOwnedProcesses: integer(entry.survivingOwnedProcesses), instructorSnapshotUnchanged: boolean(entry.instructorSnapshotUnchanged),
    learnerSnapshotUnchanged: boolean(entry.learnerSnapshotUnchanged), frozenIdentityUnchanged: boolean(entry.frozenIdentityUnchanged),
    noResultBeforeOrAfterCancellation: boolean(entry.noResultBeforeOrAfterCancellation), attemptCount: integer(entry.attemptCount),
    roundCount: integer(entry.roundCount), retryVisible: boolean(entry.retryVisible), editorPreserved: boolean(entry.editorPreserved),
    sameResponseAndKey: boolean(entry.sameResponseAndKey), validSubmissionRecovered: boolean(entry.validSubmissionRecovered),
  };
}

function privateProjection(value: unknown): CodingPrivateProjectionEvidence {
  const entry = object(value);
  const storage = object(entry.storage);
  if ((entry.family !== 'function' && entry.family !== 'standard-io') ||
    (entry.stage !== 'delivery' && entry.stage !== 'after-practice' && entry.stage !== 'withheld' &&
      entry.stage !== 'released' && entry.stage !== 'fresh-session') || !CODING_PRIVATE_PROJECTION_STAGES.includes(entry.stage)) {
    throw new TypeError('A private projection requires its actual family and stage.');
  }
  return { family: entry.family, stage: entry.stage,
    memberSessionVerified: boolean(entry.memberSessionVerified), sameSubmissionRevision: boolean(entry.sameSubmissionRevision),
    ownerDefinitionStatus: integer(entry.ownerDefinitionStatus), learnerDefinitionStatus: integer(entry.learnerDefinitionStatus),
    publicDefinitionStatus: integer(entry.publicDefinitionStatus), runtimeStatus: integer(entry.runtimeStatus),
    publicFileCount: integer(entry.publicFileCount), publicTestCount: integer(entry.publicTestCount),
    privateTestCount: integer(entry.privateTestCount), referenceSolutionCount: integer(entry.referenceSolutionCount),
    ownerPrivateCanariesVerified: boolean(entry.ownerPrivateCanariesVerified), publicProjectionMatched: boolean(entry.publicProjectionMatched),
    workspaceTabsMatched: boolean(entry.workspaceTabsMatched), documentScanned: boolean(entry.documentScanned),
    responseReads: integer(entry.responseReads), browserLogObserverActive: boolean(entry.browserLogObserverActive),
    browserLogRecords: integer(entry.browserLogRecords), academicSnapshotsUnchanged: boolean(entry.academicSnapshotsUnchanged),
    privateLeaks: integer(entry.privateLeaks), storage: {
      localRecords: integer(storage.localRecords), sessionRecords: integer(storage.sessionRecords),
      ownedWorkspaceRecords: integer(storage.ownedWorkspaceRecords), publicWorkspaceFiles: integer(storage.publicWorkspaceFiles),
      workspaceMatchesScope: boolean(storage.workspaceMatchesScope), privateLeaks: integer(storage.privateLeaks),
    } };
}

/** Reuse the original gate; a row's boolean alone is never an acceptance oracle. */
function verifySource(source: Record<string, unknown>, sourceKind: CodingProofKind): void {
  if (sourceKind === 'actual-runtime-coding-consumers') {
    assertCodingConsumerEvidence(source);
    return;
  }
  if (sourceKind === 'actual-contract-coding-parity') {
    assertCodingParityEvidence(source);
    return;
  }
  if (sourceKind === 'actual-runtime-coding-authoring-validation') {
    assertCodingRuntimeValidationEvidence(source);
    return;
  }
  flag(source.nextHost, true);
  flag(source.realApi, true);
  const common = { errors: messages(source.errors), cleanupErrors: messages(source.cleanupErrors) };
  if (sourceKind === 'actual-host-coding-authoring') {
    if (source.persona !== 'non-admin-course-owner') throw new TypeError('Authoring source must use a Member owner.');
    flag(source.officialGrading, false);
    assertAuthoringHostEvidence({
      ...common, kind: sourceKind, nextHost: true, realApi: true, persona: source.persona, officialGrading: false,
      cases: sourceCases(source.cases, AUTHORING_HOST_CASE_IDS), compilerRequests: integer(source.compilerRequests),
      academicBrowserRequests: integer(source.academicBrowserRequests),
    });
    return;
  }
  if (source.authentication !== 'real-browser-credentials-route') throw new TypeError('The coding source requires real credentials sessions.');
  const shared = {
    ...common, nextHost: true as const, realApi: true as const, personas: personas(source.personas),
    authentication: source.authentication, privateLeaks: integer(source.privateLeaks), activeRuntimeWorkers: integer(source.activeRuntimeWorkers),
  };
  if (sourceKind === 'actual-host-coding-solving') {
    flag(source.officialGrading, false);
    const protectedDefinitions = list(source.protectedDefinitions).map((value): LearnerHostEvidence['protectedDefinitions'][number] => {
      const entry = object(value);
      if (entry.family !== 'function' && entry.family !== 'standard-io') throw new TypeError('Unknown source definition family.');
      return { family: entry.family, ownerStatus: integer(entry.ownerStatus), learnerStatus: integer(entry.learnerStatus) };
    });
    assertLearnerHostEvidence({
      ...shared, kind: sourceKind, authentication: 'real-browser-credentials-route', officialGrading: false,
      protectedDefinitions, cases: sourceCases(source.cases, LEARNER_HOST_CASE_IDS),
      diagnostics: list(source.diagnostics).map(diagnostic),
      navigation: list(source.navigation).map(navigation),
      academicMutationsDuringPractice: integer(source.academicMutationsDuringPractice),
      authoringMutationsDuringPractice: integer(source.authoringMutationsDuringPractice),
    });
    return;
  }
  flag(source.officialGrading, true);
  assertCoreCodingEvidence({
    ...shared, kind: sourceKind, authentication: 'real-browser-credentials-route', officialGrading: true,
    cases: sourceCases(source.cases, CORE_CODING_PROOF_CASE_IDS), flows: list(source.flows).map(flow),
    technicalFlows: list(source.technicalFlows).map(technicalFlow),
    submissionNegatives: list(source.submissionNegatives).map(submissionNegative),
    workerNegatives: list(source.workerNegatives).map(workerNegative),
    timeoutNegatives: list(source.timeoutNegatives).map(timeoutNegative),
    cancellationNegatives: list(source.cancellationNegatives).map(cancellationNegative),
    reviewFeedback: list(source.reviewFeedback).map(reviewFeedback),
    resultRecovery: list(source.resultRecovery).map(resultRecovery),
    basicGradebook: list(source.basicGradebook).map(basicGradebook),
    privateProjection: list(source.privateProjection).map(privateProjection),
    navigation: list(source.navigation).map(navigation), access: list(source.access).map(access),
    reviewerThemes: list(source.reviewerThemes).map(reviewerTheme),
    reviewerSelection: list(source.reviewerSelection).map(reviewerSelection),
    reviewerViewport: list(source.reviewerViewport).map(reviewerViewport),
    reviewerLocal: list(source.reviewerLocal).map(reviewerLocal),
    reviewerStale: list(source.reviewerStale).map(reviewerStale),
    reviewerConcurrent: list(source.reviewerConcurrent).map(reviewerConcurrent),
    staffReview: list(source.staffReview).map(staffReview),
    staffRevocation: list(source.staffRevocation).map(staffRevocation),
    accessUi: list(source.accessUi).map(accessUi),
    inactiveEnrollment: list(source.inactiveEnrollment).map(inactiveEnrollment),
    authoringAccess: list(source.authoringAccess).map(authoringAccess),
    accessAfterRelease: list(source.accessAfterRelease).map(access),
    accessUiAfterRelease: list(source.accessUiAfterRelease).map(accessUi),
    inactiveAfterRelease: list(source.inactiveAfterRelease).map(inactiveEnrollment),
    otherTenant: list(source.otherTenant).map(otherTenant), otherTenantArchived: boolean(source.otherTenantArchived),
  });
}

function deliverySummaries(observations: readonly CodingValidationObservation[]): readonly CodingValidationDeliverySummary[] {
  const byId = new Map(observations.map(entry => [entry.id, entry]));
  if (observations.length !== CODING_VALIDATION_CASES.length || byId.size !== observations.length ||
    CODING_VALIDATION_CASES.some(entry => !byId.has(entry.id))) throw new TypeError('Delivery summaries require the complete unique case inventory.');
  return CODING_VALIDATION_DELIVERIES.map(delivery => {
    const requiredCaseIds = CODING_VALIDATION_CASES.filter(entry => entry.delivery === delivery).map(entry => entry.id);
    if (!requiredCaseIds.length) throw new TypeError('A delivery summary cannot certify an empty scope.');
    const passedCaseIds: string[] = [];
    const pendingCaseIds: string[] = [];
    const failedCaseIds: string[] = [];
    for (const id of requiredCaseIds) {
      const observation = byId.get(id);
      if (!observation || (observation.status === 'pass') !==
        (observation.evidence === 'passed-host-oracle' || observation.evidence === 'passed-runtime-oracle' || observation.evidence === 'passed-contract-oracle')) {
        throw new TypeError('A delivery observation must preserve its status and original source evidence.');
      }
      if (observation.evidence === 'passed-host-oracle' || observation.evidence === 'passed-runtime-oracle' || observation.evidence === 'passed-contract-oracle') passedCaseIds.push(id);
      else if (observation.evidence === 'failed-host-oracle' || observation.evidence === 'failed-runtime-oracle' || observation.evidence === 'failed-contract-oracle' || observation.status === 'bug') failedCaseIds.push(id);
      else pendingCaseIds.push(id);
    }
    return { delivery, status: failedCaseIds.length ? 'failed' : pendingCaseIds.length ? 'pending' : 'passed',
      requiredCaseIds, passedCaseIds, pendingCaseIds, failedCaseIds };
  });
}

export function createCodingValidationCandidate(value: unknown): CodingValidationCandidate {
  assertCodingValidationCatalog(CODING_VALIDATION_CASES);
  const source = object(value);
  const sourceKind = kind(source.kind);
  if (typeof source.commit !== 'string' || !/^[a-f\d]{40}$/.test(source.commit)) throw new TypeError('Coding evidence requires the full source commit.');
  const environment = object(source.environment);
  const hashes = object(source.hashes);
  const sourceHashes = Object.fromEntries(CODING_VALIDATION_SOURCE_PATHS[sourceKind].map((path) => [path, hash(hashes[path])]));
  let sourceFailure: CodingValidationCandidate['sourceFailure'] = source.passed === true ? null : 'source-reported-failure';
  if (sourceFailure === null) {
    try { verifySource(source, sourceKind); }
    catch { sourceFailure = 'source-contract-rejected'; }
  }
  const sourceOraclePassed = sourceFailure === null;
  const runtime = sourceKind === 'actual-runtime-coding-authoring-validation' || sourceKind === 'actual-runtime-coding-consumers';
  const contract = sourceKind === 'actual-contract-coding-parity';
  const evidence: CodingValidationObservation['evidence'] = contract
    ? sourceOraclePassed ? 'passed-contract-oracle' : 'failed-contract-oracle'
    : runtime
    ? sourceOraclePassed ? 'passed-runtime-oracle' : 'failed-runtime-oracle'
    : sourceOraclePassed ? 'passed-host-oracle' : 'failed-host-oracle';
  const cases: readonly CodingValidationObservation[] = CODING_VALIDATION_CASES.map(entry => entry.source?.kind === sourceKind
    ? { id: entry.id, status: sourceOraclePassed ? 'pass' : 'partial', evidence }
    : { id: entry.id, status: entry.baseline.status === 'pass' ? 'partial' : entry.baseline.status, evidence: 'not-observed' });
  return {
    kind: 'coding-validation-candidate', schemaVersion: 1, canonicalStatusUpdated: false,
    sourceKind, executionLayer: contract ? 'contract' : runtime ? 'isolated-runtime' : 'host', sourceOraclePassed, sourceFailure, commit: source.commit,
    environment: { webBaseUrl: origin(environment.webBaseUrl), apiBaseUrl: origin(environment.apiBaseUrl) },
    expectedBinding: {
      basis: 'harness-contract', assessmentType: 'code-assessment-type', assessmentTypeVersion: 1,
      handlerId: 'code-wasm-review', handlerVersion: 1, payloadSchema: 'code-files',
      artifactSha256: contract || sourceKind === 'actual-host-coding-authoring' ? null : hash(sourceHashes[artifactPath]),
    },
    sourceHashes,
    cases, deliveryScopes: deliverySummaries(cases),
  };
}
