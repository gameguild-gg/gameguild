export const CODING_VALIDATION_STATUSES = [
  'pass', 'bug', 'partial', 'missing', 'decision-needed', 'harness-gap',
  'external-blocker', 'not-applicable',
] as const;

export type CodingValidationStatus = (typeof CODING_VALIDATION_STATUSES)[number];
export type CodingValidationFamily = 'function' | 'standard-io';
export type CodingValidationScope = 'core' | 'phase-05' | 'phase-06' | 'accepted-limitation';
export const CODING_VALIDATION_DELIVERIES = [
  'coding-completion', 'shared-grading', 'phase-05', 'phase-06', 'accepted-limitation',
] as const;
export type CodingValidationDelivery = (typeof CODING_VALIDATION_DELIVERIES)[number];
export type CodingValidationLayer = 'contract' | 'api' | 'browser' | 'runtime' | 'human' | 'architecture';
export type CodingValidationOwner =
  | 'coding' | 'coding-surface' | 'grading-adapter-code' | 'code-adapter'
  | 'assessments' | 'courses' | 'web' | 'harness' | 'emception';
export const CODING_VALIDATION_SUITES = [
  'authoring', 'solving', 'submission', 'review', 'release',
  'access', 'failure', 'gradebook', 'contract', 'consumer', 'capability', 'ux', 'manual',
] as const;
export type CodingValidationSuite = (typeof CODING_VALIDATION_SUITES)[number];
export type CodingProofKind =
  | 'actual-host-coding-authoring' | 'actual-host-coding-solving' | 'actual-host-coding-official-cycle'
  | 'actual-runtime-coding-authoring-validation' | 'actual-contract-coding-parity' | 'actual-runtime-coding-consumers';

export interface CodingValidationCase {
  readonly id: string;
  readonly title: string;
  readonly suite: CodingValidationSuite;
  readonly families: readonly CodingValidationFamily[];
  readonly scope: CodingValidationScope;
  readonly delivery: CodingValidationDelivery;
  readonly owner: CodingValidationOwner;
  readonly personas: readonly ('instructor' | 'learnerA' | 'learnerB' | 'outsider' | 'unreviewed-member' | 'other-tenant')[];
  readonly requirements: readonly string[];
  readonly preconditions: readonly string[];
  readonly steps: readonly string[];
  readonly expected: {
    readonly ui: readonly string[];
    readonly api: readonly string[];
    readonly grading: readonly string[];
    readonly release: readonly string[];
    readonly audit: readonly string[];
  };
  readonly layers: readonly CodingValidationLayer[];
  readonly forbiddenData: readonly string[];
  readonly source: { readonly kind: CodingProofKind; readonly caseId: string } | null;
  readonly baseline: {
    readonly status: CodingValidationStatus;
    readonly reason: string;
    readonly tracking: string;
  };
}

export interface CodingValidationSelection {
  readonly ids?: readonly string[];
  readonly families?: readonly CodingValidationFamily[];
  readonly suites?: readonly CodingValidationSuite[];
  readonly scope?: CodingValidationScope;
  readonly delivery?: CodingValidationDelivery;
}

/** Only these measured fields may leave a raw host report. No raw payloads. */
export interface CodingValidationObservation {
  readonly id: string;
  readonly status: CodingValidationStatus;
  readonly evidence: 'passed-host-oracle' | 'failed-host-oracle' | 'passed-runtime-oracle' | 'failed-runtime-oracle' |
    'passed-contract-oracle' | 'failed-contract-oracle' | 'not-observed';
}

export interface CodingValidationDeliverySummary {
  readonly delivery: CodingValidationDelivery;
  readonly status: 'passed' | 'pending' | 'failed';
  readonly requiredCaseIds: readonly string[];
  readonly passedCaseIds: readonly string[];
  readonly pendingCaseIds: readonly string[];
  readonly failedCaseIds: readonly string[];
}

export interface CodingValidationCandidate {
  readonly kind: 'coding-validation-candidate';
  readonly schemaVersion: 1;
  readonly canonicalStatusUpdated: false;
  readonly sourceKind: CodingProofKind;
  readonly executionLayer: 'host' | 'isolated-runtime' | 'contract';
  readonly sourceOraclePassed: boolean;
  readonly sourceFailure: 'source-reported-failure' | 'source-contract-rejected' | null;
  readonly commit: string;
  readonly environment: { readonly webBaseUrl: string; readonly apiBaseUrl: string };
  readonly expectedBinding: {
    readonly basis: 'harness-contract';
    readonly assessmentType: 'code-assessment-type';
    readonly assessmentTypeVersion: 1;
    readonly handlerId: 'code-wasm-review';
    readonly handlerVersion: 1;
    readonly payloadSchema: 'code-files';
    readonly artifactSha256: string | null;
  };
  readonly sourceHashes: Readonly<Record<string, string>>;
  readonly cases: readonly CodingValidationObservation[];
  readonly deliveryScopes: readonly CodingValidationDeliverySummary[];
}

export interface CodingLegacyAssertionDisposition {
  readonly kind: 'case' | 'diagnostic';
  readonly caseIds: readonly string[];
  readonly reason: string;
  readonly tracking: string;
}
