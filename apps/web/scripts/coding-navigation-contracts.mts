export const CODING_NAVIGATION_LOCALES = ['en-US', 'pt-BR'] as const;
export const CODING_ACCESS_ACTORS = ['outsider', 'independent-learner'] as const;
export const CODING_ACCESS_OPERATIONS = ['private-definition', 'foreign-runtime', 'foreign-start', 'foreign-submit', 'grading-queue', 'instructor-review', 'release'] as const;
export const CODING_ACCESS_UI_ROUTES = ['private-definition', 'submission-list', 'grading-redirect', 'speedgrader'] as const;
export const CODING_INACTIVE_ACCESS_OPERATIONS = ['learner-definition', 'private-definition', 'own-runtime', 'own-start', 'own-submit', 'grading-queue', 'instructor-review', 'release'] as const;
export const CODING_TENANT_AUTHORING_OPERATIONS = ['read-draft', 'edit-draft', 'publish'] as const;

export interface CodingNavigationEvidence {
  readonly family: 'function' | 'standard-io';
  readonly locale: (typeof CODING_NAVIGATION_LOCALES)[number];
  readonly route: 'learner' | 'reviewer';
  readonly listLinkActivated: boolean;
  readonly destinationObserved: boolean;
  readonly keyboardActivated: boolean;
  readonly contextPreserved: boolean;
  readonly returnedToList: boolean;
}

export interface CodingAccessEvidence {
  readonly family: 'function' | 'standard-io';
  readonly actor: (typeof CODING_ACCESS_ACTORS)[number];
  readonly operation: (typeof CODING_ACCESS_OPERATIONS)[number];
  readonly status: number;
  readonly redactedDenial: boolean;
  readonly instructorSnapshotUnchanged: boolean;
  readonly learnerSnapshotUnchanged: boolean;
}

export interface CodingReviewerThemeEvidence {
  readonly family: 'function' | 'standard-io';
  readonly theme: 'light' | 'dark';
  readonly persistedAfterReload: boolean;
  readonly scoreContrast: number;
  readonly feedbackContrast: number;
}

export interface CodingReviewerSelectionEvidence {
  readonly family: 'function' | 'standard-io';
  readonly locale: (typeof CODING_NAVIGATION_LOCALES)[number];
  readonly closedLabelMatchesQueue: boolean;
  readonly keyboardSelectionMatchesTarget: boolean;
  readonly frozenSourceMatchesTarget: boolean;
  readonly gradingScoreMatchesTarget: boolean;
  readonly reloadPreservesTarget: boolean;
  readonly returnRestoresOriginal: boolean;
  readonly academicSnapshotsUnchanged: boolean;
}

export interface CodingReviewerViewportEvidence {
  readonly family: 'function' | 'standard-io';
  readonly locale: (typeof CODING_NAVIGATION_LOCALES)[number];
  readonly width: 390;
  readonly height: 844;
  readonly controlsContained: boolean;
  readonly controlsHitTested: boolean;
  readonly frozenSourceReachable: boolean;
  readonly idleOutputReachable: boolean;
  readonly keyboardSelectionMatchesTarget: boolean;
  readonly reloadPreservesTarget: boolean;
  readonly returnRestoresOriginal: boolean;
  readonly wideContextRestored: boolean;
  readonly academicSnapshotsUnchanged: boolean;
}

export interface CodingReviewerStaleEvidence {
  readonly family: 'function' | 'standard-io';
  readonly locale: (typeof CODING_NAVIGATION_LOCALES)[number];
  readonly schedule: 'overlapping-sessions-ordered-writes';
  readonly contexts: 2;
  readonly sameActorAndTenant: boolean;
  readonly sameFrozenSubmissionAndRound: boolean;
  readonly differentFeedback: boolean;
  readonly firstReviewFinalized: boolean;
  readonly staleErrorVisible: boolean;
  readonly staleDraftRetained: boolean;
  readonly staleApiStatus: number;
  readonly rejectedMutationUnchanged: boolean;
  readonly independentSubmissionUnchanged: boolean;
  readonly singleRoundRetained: boolean;
  readonly resultWithheld: boolean;
  readonly reloadCanonical: boolean;
  readonly releasedAfterRecovery: boolean;
}

export interface CodingStaffReviewEvidence {
  readonly family: 'function' | 'standard-io';
  readonly answer: 'compile-error';
  readonly role: 'Member';
  readonly independentActor: boolean;
  readonly sameTenant: boolean;
  readonly browserSessionMatches: boolean;
  readonly reviewOnly: boolean;
  readonly queueStatus: number;
  readonly frozenRuntimeStatus: number;
  readonly liveDefinitionStatus: number;
  readonly editStatus: number;
  readonly publishStatus: number;
  readonly frozenSubmissionUnchanged: boolean;
  readonly reviewCompletedThroughUi: boolean;
  readonly staffResultMatchesOwner: boolean;
  readonly singleRoundRetained: boolean;
  readonly withheldUntilRelease: boolean;
  readonly releaseCompletedThroughUi: boolean;
  readonly freshLearnerResultMatches: boolean;
  readonly independentSubmissionUnchanged: boolean;
  readonly otherQueueEntriesUnchanged: boolean;
}

export const CODING_STAFF_REVOKED_OPERATIONS = ['runtime', 'queue', 'review', 'release'] as const;
export const CODING_STAFF_REVOKED_SESSIONS = ['old-token', 'fresh-session'] as const;
export const CODING_STAFF_REVOKED_ROUTES = ['submission-list', 'speedgrader'] as const;

export interface CodingStaffRevocationEvidence {
  readonly family: 'function' | 'standard-io';
  readonly role: 'Member';
  readonly sameActorAndTenant: boolean;
  readonly courseRetained: boolean;
  readonly allowedBefore: boolean;
  readonly revokedThroughLab: boolean;
  readonly staleReviewDenied: boolean;
  readonly staleDraftRetained: boolean;
  readonly academicSnapshotsUnchanged: boolean;
  readonly authoringUnchanged: boolean;
  readonly independentSubmissionUnchanged: boolean;
  readonly restoredThroughLab: boolean;
  readonly restoredFrozenAccess: boolean;
  readonly api: readonly {
    readonly session: (typeof CODING_STAFF_REVOKED_SESSIONS)[number];
    readonly operation: (typeof CODING_STAFF_REVOKED_OPERATIONS)[number];
    readonly status: number;
    readonly redactedDenial: boolean;
    readonly academicSnapshotsUnchanged: boolean;
  }[];
  readonly ui: readonly (Omit<CodingAccessUiEvidence, 'family' | 'actor' | 'route'> & {
    readonly route: (typeof CODING_STAFF_REVOKED_ROUTES)[number];
    readonly noRuntimeWorkers: boolean;
    readonly academicSnapshotsUnchanged: boolean;
  })[];
}

export function assertCodingStaffRevocation(evidence: readonly CodingStaffRevocationEvidence[]): void {
  const invalid = () => new TypeError('Staff revocation requires retained resources, real old/fresh denials and restored frozen access.');
  if (!isList(evidence) || evidence.length !== 2) throw invalid();
  for (const family of ['function', 'standard-io'] as const) {
    const rows = evidence.filter(value => value.family === family);
    const row = rows[0];
    if (rows.length !== 1 || !row || row.role !== 'Member' || row.sameActorAndTenant !== true || row.courseRetained !== true ||
        row.allowedBefore !== true || row.revokedThroughLab !== true || row.staleReviewDenied !== true || row.staleDraftRetained !== true ||
        row.academicSnapshotsUnchanged !== true || row.authoringUnchanged !== true || row.independentSubmissionUnchanged !== true ||
        row.restoredThroughLab !== true || row.restoredFrozenAccess !== true ||
        !isList(row.api) || row.api.length !== 8 || !isList(row.ui) || row.ui.length !== 4) throw invalid();
    for (const session of CODING_STAFF_REVOKED_SESSIONS) for (const operation of CODING_STAFF_REVOKED_OPERATIONS) {
      const matches = row.api.filter(value => value.session === session && value.operation === operation);
      const entry = matches[0];
      if (matches.length !== 1 || !entry || entry.status !== 403 || entry.redactedDenial !== true || entry.academicSnapshotsUnchanged !== true) throw invalid();
    }
    for (const locale of CODING_NAVIGATION_LOCALES) for (const route of CODING_STAFF_REVOKED_ROUTES) {
      const matches = row.ui.filter(value => value.locale === locale && value.route === route);
      const entry = matches[0];
      if (matches.length !== 1 || !entry || (entry.status !== 200 && entry.status !== 403) || entry.denial !== 'forbidden' ||
          entry.destinationRetained !== true || entry.denialVisible !== true || entry.privateDataAbsent !== true ||
          entry.privateControlsAbsent !== true || entry.noRuntimeWorkers !== true || entry.academicSnapshotsUnchanged !== true) throw invalid();
    }
  }
}

export function assertCodingStaffReview(evidence: readonly CodingStaffReviewEvidence[]): void {
  if (!isList(evidence) || evidence.length !== 2) {
    throw new TypeError('Staff review requires both distinct review-only Member application observations.');
  }
  for (const family of ['function', 'standard-io'] as const) {
    const matches = evidence.filter(value => value.family === family);
    const row = matches[0];
    if (matches.length !== 1 || !row || row.answer !== 'compile-error' || row.role !== 'Member' ||
        row.independentActor !== true || row.sameTenant !== true || row.browserSessionMatches !== true || row.reviewOnly !== true ||
        row.queueStatus !== 200 || row.frozenRuntimeStatus !== 200 || row.liveDefinitionStatus !== 403 || row.editStatus !== 403 || row.publishStatus !== 403 ||
        row.frozenSubmissionUnchanged !== true || row.reviewCompletedThroughUi !== true || row.staffResultMatchesOwner !== true ||
        row.singleRoundRetained !== true || row.withheldUntilRelease !== true || row.releaseCompletedThroughUi !== true ||
        row.freshLearnerResultMatches !== true || row.independentSubmissionUnchanged !== true || row.otherQueueEntriesUnchanged !== true) {
      throw new TypeError('Staff review must preserve scoped access, frozen identity, independent work and actual UI review/release.');
    }
  }
}

export interface CodingReviewerConcurrentEvidence {
  readonly family: 'function' | 'standard-io';
  readonly locale: (typeof CODING_NAVIGATION_LOCALES)[number];
  readonly schedule: 'barrier-released-browser-actions';
  readonly contexts: 2;
  readonly requestsHeldBeforeForwarding: number;
  readonly requestsForwarded: number;
  readonly clientRequestsOverlapped: boolean;
  readonly sameActorAndTenant: boolean;
  readonly sameFrozenSubmissionAndRound: boolean;
  readonly differentFeedback: boolean;
  readonly finalizedForms: number;
  readonly conflictingForms: number;
  readonly rejectedDraftRetained: boolean;
  readonly canonicalMatchesWinner: boolean;
  readonly independentSubmissionUnchanged: boolean;
  readonly singleRoundRetained: boolean;
  readonly resultWithheld: boolean;
  readonly loserReloadCanonical: boolean;
  readonly releasedAfterRecovery: boolean;
}

export function assertCodingReviewerConcurrent(evidence: readonly CodingReviewerConcurrentEvidence[]): void {
  if (!isList(evidence) || evidence.length !== 4) throw new TypeError('Reviewer concurrent evidence requires four family/locale observations.');
  for (const family of ['function', 'standard-io'] as const) for (const locale of CODING_NAVIGATION_LOCALES) {
    const rows = evidence.filter(value => value.family === family && value.locale === locale);
    const row = rows[0];
    if (rows.length !== 1 || !row || row.schedule !== 'barrier-released-browser-actions' || row.contexts !== 2 ||
        row.requestsHeldBeforeForwarding !== 2 || row.requestsForwarded !== 2 || row.clientRequestsOverlapped !== true ||
        row.sameActorAndTenant !== true || row.sameFrozenSubmissionAndRound !== true || row.differentFeedback !== true ||
        row.finalizedForms !== 1 || row.conflictingForms !== 1 || row.rejectedDraftRetained !== true ||
        row.canonicalMatchesWinner !== true || row.independentSubmissionUnchanged !== true || row.singleRoundRetained !== true ||
        row.resultWithheld !== true || row.loserReloadCanonical !== true || row.releasedAfterRecovery !== true) {
      throw new TypeError('Reviewer concurrent evidence requires overlapping requests, one winner, explicit conflict and isolated release recovery.');
    }
  }
}

export function assertCodingReviewerStale(evidence: readonly CodingReviewerStaleEvidence[]): void {
  if (!isList(evidence) || evidence.length !== 4) throw new TypeError('Reviewer stale-session evidence requires all four family/locale observations.');
  for (const family of ['function', 'standard-io'] as const) for (const locale of CODING_NAVIGATION_LOCALES) {
    const rows = evidence.filter(value => value.family === family && value.locale === locale);
    const row = rows[0];
    if (rows.length !== 1 || !row || row.schedule !== 'overlapping-sessions-ordered-writes' || row.contexts !== 2 || row.staleApiStatus !== 409 ||
        row.sameActorAndTenant !== true || row.sameFrozenSubmissionAndRound !== true || row.differentFeedback !== true ||
        row.firstReviewFinalized !== true || row.staleErrorVisible !== true || row.staleDraftRetained !== true ||
        row.rejectedMutationUnchanged !== true || row.independentSubmissionUnchanged !== true || row.singleRoundRetained !== true ||
        row.resultWithheld !== true || row.reloadCanonical !== true || row.releasedAfterRecovery !== true) {
      throw new TypeError('Reviewer stale-session evidence requires an explicit rejected conflicting review, unchanged canonical state and release recovery.');
    }
  }
}

export interface CodingReviewerLocalEvidence {
  readonly family: 'function' | 'standard-io';
  readonly locale: (typeof CODING_NAVIGATION_LOCALES)[number];
  readonly answer: 'correct' | 'incorrect';
  readonly publicCases: number;
  readonly privateCases: number;
  readonly passedCases: number;
  readonly failedCases: number;
  readonly localEstimate: number;
  readonly nonofficialLabelVisible: boolean;
  readonly diagnosticsChecked: boolean;
  readonly diagnosticFormat: 'none' | 'test-summary' | 'expected-actual';
  readonly runtimeStartedAndReleased: boolean;
  readonly frozenSourceReadOnly: boolean;
  readonly frozenRevisionRetained: boolean;
  readonly reviewFormUnchanged: boolean;
  readonly academicSnapshotsUnchanged: boolean;
  readonly mutatingRequests: number;
  readonly selectionClearedLocalOutput: boolean;
  readonly reloadHasNoLocalResult: boolean;
  readonly console: { readonly kind: 'function-harness' } | {
    readonly kind: 'standard-io';
    readonly emptyInputExitCode: number;
    readonly configuredInputExitCode: number;
    readonly inputApplied: boolean;
    readonly stdoutMatches: boolean;
    readonly stderrEmpty: boolean;
    readonly channelsReachable: boolean;
  };
}

export function assertCodingReviewerLocal(evidence: readonly CodingReviewerLocalEvidence[]): void {
  if (!isList(evidence) || evidence.length !== 8) throw new TypeError('Reviewer local execution requires all eight family/locale/response observations.');
  for (const family of ['function', 'standard-io'] as const) for (const locale of CODING_NAVIGATION_LOCALES) for (const answer of ['correct', 'incorrect'] as const) {
    const rows = evidence.filter(value => value.family === family && value.locale === locale && value.answer === answer);
    const row = rows[0];
    if (rows.length !== 1 || !row || row.publicCases !== 2 || row.privateCases !== 1 ||
        row.passedCases !== (answer === 'correct' ? 3 : 0) || row.failedCases !== (answer === 'correct' ? 0 : 3) ||
        row.localEstimate !== (answer === 'correct' ? 100 : 0) || row.mutatingRequests !== 0 ||
        row.nonofficialLabelVisible !== true || row.diagnosticsChecked !== true ||
        row.diagnosticFormat !== (answer === 'correct' ? 'none' : family === 'function' ? 'test-summary' : 'expected-actual') || row.runtimeStartedAndReleased !== true ||
        row.frozenSourceReadOnly !== true || row.frozenRevisionRetained !== true || row.reviewFormUnchanged !== true ||
        row.academicSnapshotsUnchanged !== true || row.selectionClearedLocalOutput !== true || row.reloadHasNoLocalResult !== true) {
      throw new TypeError('Reviewer local execution requires truthful frozen full-test results without academic mutation or stale output.');
    }
    const console = row.console;
    if (!console || (family === 'function' ? console.kind !== 'function-harness' : console.kind !== 'standard-io' ||
        console.emptyInputExitCode !== 1 || console.configuredInputExitCode !== 0 || console.inputApplied !== true ||
        console.stdoutMatches !== true || console.stderrEmpty !== true || console.channelsReachable !== true)) {
      throw new TypeError('Reviewer local console evidence must match its exercise family and actual input/output channels.');
    }
  }
}

export function assertCodingReviewerWrongAnswerDiagnostic(
  family: CodingReviewerLocalEvidence['family'], caseIndex: number, diagnostic: string,
): Exclude<CodingReviewerLocalEvidence['diagnosticFormat'], 'none'> {
  if (!Number.isInteger(caseIndex) || caseIndex < 0 || caseIndex > 2) throw new TypeError('Reviewer local diagnostic requires a known frozen case.');
  if (family === 'function') {
    if (diagnostic !== 'doctest: 1/1 test cases failed, 1/1 assertions failed.') throw new TypeError('Reviewer local function diagnostic must retain its actual harness summary.');
    return 'test-summary';
  }
  if (family !== 'standard-io' || diagnostic !== `stdout mismatch:\n  expected: ${JSON.stringify(`${[5, 0, -5][caseIndex]}\n`)}\n  actual:   "999\\n"`) {
    throw new TypeError('Reviewer local input/output diagnostic must retain the exact expected and actual stdout.');
  }
  return 'expected-actual';
}

export interface CodingAccessUiEvidence {
  readonly family: 'function' | 'standard-io';
  readonly locale: (typeof CODING_NAVIGATION_LOCALES)[number];
  readonly actor: (typeof CODING_ACCESS_ACTORS)[number];
  readonly route: (typeof CODING_ACCESS_UI_ROUTES)[number] | 'activity';
  readonly status: number;
  readonly denial: 'forbidden' | 'enrollment-required';
  readonly destinationRetained: boolean;
  readonly denialVisible: boolean;
  readonly privateDataAbsent: boolean;
  readonly privateControlsAbsent: boolean;
  readonly noRuntimeWorkers: boolean;
  readonly academicSnapshotsUnchanged: boolean;
}

export interface CodingInactiveEnrollmentEvidence {
  readonly family: 'function' | 'standard-io';
  readonly sameActorAndTenant: boolean;
  readonly activeBefore: boolean;
  readonly canonicalPaused: boolean;
  readonly courseMembershipRemoved: boolean;
  readonly learningCapabilityDenied: boolean;
  readonly restoredActive: boolean;
  readonly membershipIdentityPreserved: boolean;
  readonly academicSnapshotsUnchanged: boolean;
  readonly api: readonly {
    readonly operation: (typeof CODING_INACTIVE_ACCESS_OPERATIONS)[number];
    readonly status: number;
    readonly redactedDenial: boolean;
    readonly academicSnapshotsUnchanged: boolean;
  }[];
  readonly ui: readonly Omit<CodingAccessUiEvidence, 'actor' | 'family'>[];
}

export const CODING_LEARNER_AGGREGATES = ['dashboard', 'workspace', 'course-progress', 'search', 'tasks'] as const;

export interface CodingOtherTenantAccessEvidence {
  readonly role: 'Member';
  readonly tenantDiffers: boolean;
  readonly tokenTenantMatches: boolean;
  readonly browserSessionMatches: boolean;
  readonly membershipIdentityMatches: boolean;
  readonly positiveApiStatus: number;
  readonly originalRuntimeStatus: number;
  readonly academicSnapshotsUnchanged: boolean;
  readonly authoring: readonly {
    readonly operation: (typeof CODING_TENANT_AUTHORING_OPERATIONS)[number];
    readonly status: number;
    readonly redactedDenial: boolean;
    readonly authoringUnchanged: boolean;
    readonly academicSnapshotsUnchanged: boolean;
  }[];
  readonly learnerDefinition: {
    readonly status: number;
    readonly redactedDenial: boolean;
    readonly academicSnapshotsUnchanged: boolean;
  };
  readonly ui: readonly Omit<CodingAccessUiEvidence, 'actor' | 'family'>[];
  readonly api: readonly {
    readonly operation: (typeof CODING_ACCESS_OPERATIONS)[number];
    readonly status: number;
    readonly redactedDenial: boolean;
    readonly instructorSnapshotUnchanged: boolean;
    readonly learnerSnapshotUnchanged: boolean;
    readonly queueSnapshotUnchanged: boolean;
  }[];
}

export interface CodingOtherTenantEvidence extends CodingOtherTenantAccessEvidence {
  readonly family: 'function' | 'standard-io';
  readonly aggregates: readonly {
    readonly operation: (typeof CODING_LEARNER_AGGREGATES)[number];
    readonly status: number;
    readonly scoped: boolean;
  }[];
  readonly homeEmptyStateVisible: boolean;
  readonly homeDocumentRedacted: boolean;
  readonly courseContentGated: boolean;
  readonly postRelease: readonly (CodingOtherTenantAccessEvidence & { readonly originalResultReleased: boolean })[];
}

function isList(value: unknown): value is readonly unknown[] { return Array.isArray(value); }

function assertOtherTenantAccess(entry: CodingOtherTenantAccessEvidence): void {
  if (!entry || entry.role !== 'Member' || entry.tenantDiffers !== true || entry.tokenTenantMatches !== true ||
      entry.browserSessionMatches !== true || entry.membershipIdentityMatches !== true || entry.positiveApiStatus !== 200 || entry.originalRuntimeStatus !== 200 ||
      entry.academicSnapshotsUnchanged !== true || !isList(entry.api) || entry.api.length !== CODING_ACCESS_OPERATIONS.length) {
    throw new TypeError('Other-tenant access requires a real independent Member with positive API/browser identity controls.');
  }
  if (!isList(entry.authoring) || entry.authoring.length !== CODING_TENANT_AUTHORING_OPERATIONS.length) {
    throw new TypeError('Other-tenant authoring requires every protected draft read, edit and publish denial.');
  }
  for (const operation of CODING_TENANT_AUTHORING_OPERATIONS) {
    const matches = entry.authoring.filter(value => value.operation === operation);
    const row = matches[0];
    if (matches.length !== 1 || !row || row.status !== 403 || row.redactedDenial !== true ||
        row.authoringUnchanged !== true || row.academicSnapshotsUnchanged !== true) {
      throw new TypeError('Other-tenant authoring requires HTTP 403, redaction and unchanged draft/publication and academic state.');
    }
  }
  for (const operation of CODING_ACCESS_OPERATIONS) {
    const denials = entry.api.filter(value => value.operation === operation);
    const denial = denials[0];
    if (denials.length !== 1 || !denial || denial.status !== 403 || denial.redactedDenial !== true ||
        denial.instructorSnapshotUnchanged !== true || denial.learnerSnapshotUnchanged !== true || denial.queueSnapshotUnchanged !== true) {
      throw new TypeError('Other-tenant access requires every actual API-403 denial and unchanged authorized academic state.');
    }
  }
  if (!entry.learnerDefinition || entry.learnerDefinition.status !== 403 || entry.learnerDefinition.redactedDenial !== true ||
      entry.learnerDefinition.academicSnapshotsUnchanged !== true || !isList(entry.ui) || entry.ui.length !== 10) {
    throw new TypeError('Other-tenant access requires the learner definition denial and every protected UI route.');
  }
  for (const locale of CODING_NAVIGATION_LOCALES) {
    for (const route of ['activity', ...CODING_ACCESS_UI_ROUTES] as const) {
      const denials = entry.ui.filter(value => value.locale === locale && value.route === route);
      const denial = denials[0];
      const enrollment = route === 'activity';
      if (denials.length !== 1 || !denial || (enrollment ? denial.status !== 200 : denial.status !== 200 && denial.status !== 403) ||
          denial.denial !== (enrollment ? 'enrollment-required' : 'forbidden') || denial.destinationRetained !== true ||
          denial.denialVisible !== true || denial.privateDataAbsent !== true || denial.privateControlsAbsent !== true ||
          denial.noRuntimeWorkers !== true || denial.academicSnapshotsUnchanged !== true) {
        throw new TypeError('Other-tenant UI requires explicit denials without protected work, results, controls or mutations.');
      }
    }
  }
}

export function assertCodingOtherTenant(evidence: readonly CodingOtherTenantEvidence[]): void {
  if (!isList(evidence) || evidence.length !== 2) throw new TypeError('Both families require real other-tenant evidence.');
  for (const family of ['function', 'standard-io'] as const) {
    const entries = evidence.filter(value => value.family === family);
    const entry = entries[0];
    if (entries.length !== 1 || !entry) throw new TypeError('Other-tenant evidence requires both distinct families.');
    assertOtherTenantAccess(entry);
    if (!isList(entry.postRelease) || entry.postRelease.length !== 1 || entry.postRelease[0]?.originalResultReleased !== true) {
      throw new TypeError('Other-tenant evidence requires the original released result and its independent denied contrast.');
    }
    assertOtherTenantAccess(entry.postRelease[0]);
    if (!isList(entry.aggregates) || entry.aggregates.length !== CODING_LEARNER_AGGREGATES.length ||
        entry.homeEmptyStateVisible !== true || entry.homeDocumentRedacted !== true || entry.courseContentGated !== true) {
      throw new TypeError('Other-tenant aggregates and inspected empty home output are required.');
    }
    for (const operation of CODING_LEARNER_AGGREGATES) {
      const reads = entry.aggregates.filter(value => value.operation === operation);
      const read = reads[0];
      if (reads.length !== 1 || !read || read.status !== (operation === 'workspace' || operation === 'course-progress' ? 404 : 200) || read.scoped !== true) {
        throw new TypeError('Every other-tenant learner aggregate must retain its scoped collection/not-found contract.');
      }
    }
  }
}

export function assertCodingNavigationEvidence(evidence: readonly CodingNavigationEvidence[], route: CodingNavigationEvidence['route']): void {
  if (!isList(evidence) || evidence.length !== 4) throw new TypeError('Both navigation families require both actual locales.');
  for (const family of ['function', 'standard-io'] as const) {
    for (const locale of CODING_NAVIGATION_LOCALES) {
      const entries = evidence.filter(value => value.family === family && value.locale === locale && value.route === route);
      const entry = entries[0];
      if (entries.length !== 1 || !entry || entry.listLinkActivated !== true || entry.destinationObserved !== true ||
          entry.keyboardActivated !== true || entry.contextPreserved !== true || entry.returnedToList !== true) {
        throw new TypeError('Navigation must observe real links, keyboard activation, context and the return path.');
      }
    }
  }
}

export function assertCodingAccessEvidence(evidence: readonly CodingAccessEvidence[]): void {
  if (!isList(evidence) || evidence.length !== 28) throw new TypeError('Both families require every same-tenant access observation.');
  for (const family of ['function', 'standard-io'] as const) {
    for (const actor of CODING_ACCESS_ACTORS) {
      for (const operation of CODING_ACCESS_OPERATIONS) {
        const entries = evidence.filter(value => value.family === family && value.actor === actor && value.operation === operation);
        const entry = entries[0];
        if (entries.length !== 1 || !entry || entry.status !== 403 || entry.redactedDenial !== true ||
            entry.instructorSnapshotUnchanged !== true || entry.learnerSnapshotUnchanged !== true) {
          throw new TypeError('Access requires an actual authorization denial, no disclosure and unchanged academic state.');
        }
      }
    }
  }
}

export function assertCodingReviewerThemes(evidence: readonly CodingReviewerThemeEvidence[]): void {
  if (!isList(evidence) || evidence.length !== 4) throw new TypeError('Both review families require both supported host themes.');
  for (const family of ['function', 'standard-io'] as const) {
    for (const theme of ['light', 'dark'] as const) {
      const entries = evidence.filter(value => value.family === family && value.theme === theme);
      const entry = entries[0];
      if (entries.length !== 1 || !entry || entry.persistedAfterReload !== true ||
          [entry.scoreContrast, entry.feedbackContrast].some(value => !Number.isFinite(value) || value < 4.5 || value > 21)) {
        throw new TypeError('Reviewer themes require persisted host actions and readable score and feedback controls.');
      }
    }
  }
}

export function assertCodingReviewerSelection(evidence: readonly CodingReviewerSelectionEvidence[]): void {
  if (!isList(evidence) || evidence.length !== 4) throw new TypeError('Both review families require selection in both locales.');
  for (const family of ['function', 'standard-io'] as const) {
    for (const locale of CODING_NAVIGATION_LOCALES) {
      const entries = evidence.filter(value => value.family === family && value.locale === locale);
      const entry = entries[0];
      if (entries.length !== 1 || !entry || entry.closedLabelMatchesQueue !== true || entry.keyboardSelectionMatchesTarget !== true ||
          entry.frozenSourceMatchesTarget !== true || entry.gradingScoreMatchesTarget !== true || entry.reloadPreservesTarget !== true ||
          entry.returnRestoresOriginal !== true || entry.academicSnapshotsUnchanged !== true) {
        throw new TypeError('Reviewer selection must identify the learner and retain frozen panel, URL and reload identity without academic mutations.');
      }
    }
  }
}

export function assertCodingReviewerViewport(evidence: readonly CodingReviewerViewportEvidence[]): void {
  if (!isList(evidence) || evidence.length !== 4) throw new TypeError('Both reviewer viewport families require both locales.');
  for (const family of ['function', 'standard-io'] as const) {
    for (const locale of CODING_NAVIGATION_LOCALES) {
      const entries = evidence.filter(value => value.family === family && value.locale === locale);
      const entry = entries[0];
      if (entries.length !== 1 || !entry || entry.width !== 390 || entry.height !== 844 ||
          entry.controlsContained !== true || entry.controlsHitTested !== true || entry.frozenSourceReachable !== true ||
          entry.idleOutputReachable !== true || entry.keyboardSelectionMatchesTarget !== true || entry.reloadPreservesTarget !== true ||
          entry.returnRestoresOriginal !== true || entry.wideContextRestored !== true || entry.academicSnapshotsUnchanged !== true) {
        throw new TypeError('Reviewer viewport must preserve reachable controls, frozen identity and unchanged academic state.');
      }
    }
  }
}

export function assertCodingAccessUiEvidence(evidence: readonly CodingAccessUiEvidence[]): void {
  if (!isList(evidence) || evidence.length !== 36) throw new TypeError('Both families/locales require every same-tenant UI denial.');
  for (const family of ['function', 'standard-io'] as const) {
    for (const locale of CODING_NAVIGATION_LOCALES) {
      for (const actor of CODING_ACCESS_ACTORS) {
        const routes = actor === 'outsider' ? [...CODING_ACCESS_UI_ROUTES, 'activity'] as const : CODING_ACCESS_UI_ROUTES;
        for (const route of routes) {
          const entries = evidence.filter(value => value.family === family && value.locale === locale && value.actor === actor && value.route === route);
          const entry = entries[0];
          const enrollment = route === 'activity';
          if (entries.length !== 1 || !entry || (enrollment ? entry.status !== 200 : entry.status !== 200 && entry.status !== 403) ||
              entry.denial !== (enrollment ? 'enrollment-required' : 'forbidden') || entry.destinationRetained !== true ||
              entry.denialVisible !== true || entry.privateDataAbsent !== true || entry.privateControlsAbsent !== true ||
              entry.noRuntimeWorkers !== true || entry.academicSnapshotsUnchanged !== true) {
            throw new TypeError('UI access requires the explicit denial without private work, controls, workers or academic mutations.');
          }
        }
      }
    }
  }
}

export function assertCodingInactiveEnrollment(evidence: readonly CodingInactiveEnrollmentEvidence[]): void {
  if (!isList(evidence) || evidence.length !== 2) throw new TypeError('Both families require inactive-enrollment evidence.');
  for (const family of ['function', 'standard-io'] as const) {
    const entries = evidence.filter(value => value.family === family);
    const entry = entries[0];
    if (entries.length !== 1 || !entry || entry.sameActorAndTenant !== true || entry.activeBefore !== true ||
        entry.canonicalPaused !== true || entry.courseMembershipRemoved !== true || entry.learningCapabilityDenied !== true ||
        entry.restoredActive !== true || entry.membershipIdentityPreserved !== true || entry.academicSnapshotsUnchanged !== true ||
        !isList(entry.api) || entry.api.length !== CODING_INACTIVE_ACCESS_OPERATIONS.length || !isList(entry.ui) || entry.ui.length !== 10) {
      throw new TypeError('Inactive enrollment requires observed deactivation and same-identity recovery without academic mutations.');
    }
    for (const operation of CODING_INACTIVE_ACCESS_OPERATIONS) {
      const denials = entry.api.filter(value => value.operation === operation);
      const denial = denials[0];
      if (denials.length !== 1 || !denial || denial.status !== 403 || denial.redactedDenial !== true || denial.academicSnapshotsUnchanged !== true) {
        throw new TypeError('Inactive enrollment requires every actual API-403 denial and unchanged academic state.');
      }
    }
    for (const locale of CODING_NAVIGATION_LOCALES) {
      for (const route of ['activity', ...CODING_ACCESS_UI_ROUTES] as const) {
        const denials = entry.ui.filter(value => value.locale === locale && value.route === route);
        const denial = denials[0];
        const enrollment = route === 'activity';
        if (denials.length !== 1 || !denial || (enrollment ? denial.status !== 200 : denial.status !== 200 && denial.status !== 403) ||
            denial.denial !== (enrollment ? 'enrollment-required' : 'forbidden') || denial.destinationRetained !== true ||
            denial.denialVisible !== true || denial.privateDataAbsent !== true || denial.privateControlsAbsent !== true ||
            denial.noRuntimeWorkers !== true || denial.academicSnapshotsUnchanged !== true) {
          throw new TypeError('Inactive enrollment requires every explicit UI denial without private data, work or mutations.');
        }
      }
    }
  }
}
