import type { CodingValidationSelection } from './coding-validation-contracts.mts';
import type { CodingValidationExecutionResult } from './coding-validation-orchestration-contracts.mts';

export const CODING_VALIDATION_PROFILES = ['smoke', 'full'] as const;
export type CodingValidationProfile = typeof CODING_VALIDATION_PROFILES[number];

export interface CodingValidationProfilePlan {
  readonly profile: CodingValidationProfile;
  readonly selection: CodingValidationSelection & { readonly ids: readonly string[] };
  readonly pendingHumanCaseIds: readonly ['CG-MANUAL-CORE-001'];
}

export interface CodingValidationProfileReport {
  readonly kind: 'coding-validation-profile';
  readonly profile: CodingValidationProfile;
  readonly canonicalStatusUpdated: false;
  readonly planCompletionCertified: false;
  readonly status: CodingValidationExecutionResult['status'];
  readonly exitCode: number;
  readonly interruption: 'SIGINT' | 'SIGTERM' | null;
  readonly humanAcceptance: { readonly status: 'not-observed'; readonly caseIds: readonly ['CG-MANUAL-CORE-001'] };
  readonly execution: CodingValidationExecutionResult;
}
