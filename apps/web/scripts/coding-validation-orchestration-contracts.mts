import type { CodingProofKind } from './coding-validation-contracts.mts';

export interface CodingValidationExecutionGroup {
  readonly sourceKind: CodingProofKind;
  readonly requestedCaseIds: readonly string[];
  readonly requiredSourceCaseIds: readonly string[];
}

export interface CodingValidationExecutionPlan {
  readonly requestedCaseIds: readonly string[];
  readonly blockedCaseIds: readonly string[];
  readonly groups: readonly CodingValidationExecutionGroup[];
}

export interface CodingValidationExecutionIdentity {
  readonly commit: string;
  readonly environment: { readonly webBaseUrl: string; readonly apiBaseUrl: string };
  readonly sourceHashes: Readonly<Record<string, string>>;
}

export interface CodingValidationDriverResult {
  readonly exitCode: number | null;
  readonly signal: NodeJS.Signals | null;
  readonly source: unknown;
}

export interface CodingValidationExecutionPorts {
  readonly acquire: () => Promise<void>;
  readonly release: () => Promise<void>;
  readonly captureIdentity: (kind: CodingProofKind) => Promise<CodingValidationExecutionIdentity>;
  readonly run: (group: CodingValidationExecutionGroup) => Promise<CodingValidationDriverResult>;
}

export type CodingValidationExecutionFailure =
  | 'lifecycle-acquisition-failed' | 'identity-read-failed' | 'driver-exception'
  | 'driver-exit' | 'driver-signal' | 'source-contract-rejected'
  | 'source-oracle-failed' | 'identity-mismatch' | 'source-changed';

export interface CodingValidationGroupResult extends CodingValidationExecutionGroup {
  readonly status: 'passed' | 'failed' | 'not-run';
  readonly verifiedCaseIds: readonly string[];
  readonly exitCode: number | null;
  readonly failure: CodingValidationExecutionFailure | null;
}

export interface CodingValidationExecutionResult {
  readonly kind: 'coding-validation-execution';
  readonly canonicalStatusUpdated: false;
  readonly status: 'passed' | 'failed' | 'blocked';
  readonly exitCode: number;
  readonly requestedCaseIds: readonly string[];
  readonly blockedCaseIds: readonly string[];
  readonly groups: readonly CodingValidationGroupResult[];
  readonly lifecycleAcquired: boolean;
  readonly lifecycleReleased: boolean;
  readonly cleanupFailed: boolean;
  readonly failure: CodingValidationExecutionFailure | null;
}
