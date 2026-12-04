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
  readonly cases: readonly { readonly id: (typeof CORE_CODING_CASE_IDS)[number]; readonly passed: boolean }[];
  readonly flows: readonly CoreCodingFlowEvidence[];
  readonly privateLeaks: number;
  readonly activeRuntimeWorkers: number;
  readonly errors: readonly string[];
  readonly cleanupErrors: readonly string[];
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
  if (evidence.cases.length !== CORE_CODING_CASE_IDS.length || CORE_CODING_CASE_IDS.some((id) =>
    evidence.cases.filter((value) => value.id === id && value.passed === true).length !== 1)) {
    throw new TypeError('Every required official coding case must pass exactly once.');
  }
  if (evidence.flows.length !== 4) throw new TypeError('Both coding families need correct and incorrect official flows.');
  for (const family of ['function', 'standard-io'] as const) for (const answer of ['correct', 'incorrect'] as const) {
    const matches = evidence.flows.filter((value) => value.family === family && value.answer === answer);
    if (matches.length !== 1) throw new TypeError('An official coding flow is missing or duplicated.');
    const flow = matches[0];
    const expected = answer === 'correct' ? 10_000 : 0;
    if (flow.captureRequests !== 2 || flow.sameResponseAndKey !== true || flow.attemptCount !== 1 || flow.roundCount !== 1 ||
        flow.snapshotMatches !== true || flow.localDraftIgnored !== true || flow.frozenReview !== true ||
        flow.withheldBeforeAndAfterReview !== true || flow.freshSessionFeedback !== true ||
        flow.automatedScore !== expected || flow.finalScore !== expected || flow.releasedScore !== expected || flow.maxScore !== 10_000) {
      throw new TypeError('An official coding flow did not preserve its snapshot, retry, review or released result.');
    }
  }
  if (evidence.privateLeaks !== 0 || evidence.activeRuntimeWorkers !== 0 || evidence.errors.length || evidence.cleanupErrors.length) {
    throw new TypeError('The official coding proof has a leak, surviving worker, error or failed cleanup.');
  }
}
