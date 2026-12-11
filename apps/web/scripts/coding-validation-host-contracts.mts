import type { CodingProofKind } from './coding-validation-contracts.mts';
import type { CodingValidationExecutionIdentity } from './coding-validation-orchestration-contracts.mts';

export interface CodingValidationHostOptions {
  readonly environment: CodingValidationExecutionIdentity['environment'];
  readonly sourceKinds: readonly CodingProofKind[];
  readonly rootDirectory: string;
  readonly logDirectory: string;
  /** Internal process substitution for transport tests, never a user CLI option. */
  readonly workerScript?: string;
  readonly startupTimeoutMs?: number;
  readonly groupTimeoutMs?: number;
  readonly cleanupTimeoutMs?: number;
  readonly signal?: AbortSignal;
}

export type CodingValidationHostRequest =
  | { readonly type: 'initialize'; readonly environment: CodingValidationExecutionIdentity['environment']; readonly sourceKinds: readonly CodingProofKind[] }
  | { readonly type: 'run'; readonly sourceKind: CodingProofKind }
  | { readonly type: 'close' };

export type CodingValidationHostResponse =
  | { readonly type: 'ready' }
  | { readonly type: 'result'; readonly source: unknown }
  | { readonly type: 'failed' }
  | { readonly type: 'closed'; readonly cleanupPassed: boolean };
