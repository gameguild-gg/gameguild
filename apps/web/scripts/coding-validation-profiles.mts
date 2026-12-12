import { isDeepStrictEqual } from 'node:util';
import { assertCodingValidationCatalog, CODING_VALIDATION_CASES } from './coding-validation-catalog.mts';
import { CORE_CODING_PROOF_CASE_IDS } from './coding-cycle-core-contracts.mts';
import { LEARNER_HOST_CASE_IDS } from './coding-learner-browser-contracts.mts';
import { executeCodingValidation, planCodingValidationExecution } from './coding-validation-orchestration.mts';
import type { CodingValidationCase } from './coding-validation-contracts.mts';
import type { CodingValidationExecutionPorts, CodingValidationExecutionResult } from './coding-validation-orchestration-contracts.mts';
import type { CodingValidationProfilePlan, CodingValidationProfileReport } from './coding-validation-profile-contracts.mts';

export function planCodingValidationProfile(profile: unknown, catalog: readonly CodingValidationCase[]): CodingValidationProfilePlan {
  if (profile !== 'smoke' && profile !== 'full') throw new TypeError('Select the smoke or full coding test profile.');
  assertCodingValidationCatalog(catalog);
  const human = catalog.filter(row => row.id === 'CG-MANUAL-CORE-001');
  if (human.length !== 1 || human[0]?.delivery !== 'coding-completion' || human[0].suite !== 'manual' ||
      !human[0].layers.includes('human') || human[0].source !== null)
    throw new TypeError('The manual human acceptance obligation must remain separate and unobserved.');
  const ids = profile === 'smoke' ? [...LEARNER_HOST_CASE_IDS, ...CORE_CODING_PROOF_CASE_IDS]
    : catalog.filter(row => row.delivery === 'coding-completion' && row.id !== 'CG-MANUAL-CORE-001').map(row => row.id);
  if (!ids.length || new Set(ids).size !== ids.length || ids.some(id => {
    const entry = catalog.find(row => row.id === id);
    return !entry?.source || entry.delivery !== 'coding-completion' || entry.layers.includes('human');
  })) throw new TypeError('A coding profile cannot omit an unmapped automatic source obligation.');
  return { profile, selection: { ids }, pendingHumanCaseIds: ['CG-MANUAL-CORE-001'] };
}

export function createCodingValidationProfileReport(plan: CodingValidationProfilePlan, execution: CodingValidationExecutionResult,
  interruption: CodingValidationProfileReport['interruption'] = null): CodingValidationProfileReport {
  assertProfilePlan(plan);
  const expected = planCodingValidationExecution(plan.selection);
  if (!isDeepStrictEqual(execution.requestedCaseIds, expected.requestedCaseIds) ||
      !isDeepStrictEqual(execution.blockedCaseIds, expected.blockedCaseIds) ||
      !isDeepStrictEqual(execution.groups.map(group => ({ sourceKind: group.sourceKind,
        requestedCaseIds: group.requestedCaseIds, requiredSourceCaseIds: group.requiredSourceCaseIds })), expected.groups))
    throw new TypeError('Profile selection and complete source group coverage must match.');
  if (execution.status === 'passed' && (execution.exitCode !== 0 || execution.cleanupFailed ||
      !execution.lifecycleAcquired || !execution.lifecycleReleased || execution.failure !== null ||
      execution.groups.some(group => group.status !== 'passed' || group.exitCode !== 0 || group.failure !== null ||
        !isDeepStrictEqual(group.verifiedCaseIds, group.requiredSourceCaseIds))))
    throw new TypeError('A passing profile requires complete verified source coverage and cleanup.');
  const safe: CodingValidationExecutionResult = {
    kind: 'coding-validation-execution', canonicalStatusUpdated: false,
    status: execution.status, exitCode: execution.exitCode, requestedCaseIds: [...execution.requestedCaseIds],
    blockedCaseIds: [...execution.blockedCaseIds], groups: execution.groups.map(group => ({
      sourceKind: group.sourceKind, requestedCaseIds: [...group.requestedCaseIds], requiredSourceCaseIds: [...group.requiredSourceCaseIds],
      status: group.status, verifiedCaseIds: [...group.verifiedCaseIds], exitCode: group.exitCode, failure: group.failure,
    })), lifecycleAcquired: execution.lifecycleAcquired, lifecycleReleased: execution.lifecycleReleased,
    cleanupFailed: execution.cleanupFailed, failure: execution.failure,
  };
  return { kind: 'coding-validation-profile', profile: plan.profile, canonicalStatusUpdated: false, planCompletionCertified: false,
    status: interruption ? 'failed' : safe.status, exitCode: interruption === 'SIGINT' ? 130 : interruption === 'SIGTERM' ? 143 : safe.exitCode,
    interruption, humanAcceptance: { status: 'not-observed', caseIds: ['CG-MANUAL-CORE-001'] }, execution: safe };
}

export async function executeCodingValidationProfile(plan: CodingValidationProfilePlan, ports: CodingValidationExecutionPorts,
  publish: (source: unknown) => Promise<void>): Promise<CodingValidationExecutionResult> {
  assertProfilePlan(plan);
  return executeCodingValidation(plan.selection, { ...ports, async run(group) {
    const result = await ports.run(group);
    if (result.exitCode === 0 && result.signal === null) await publish(result.source);
    return result;
  } });
}

function assertProfilePlan(plan: CodingValidationProfilePlan): void {
  if (!isDeepStrictEqual(plan, planCodingValidationProfile(plan.profile, CODING_VALIDATION_CASES)))
    throw new TypeError('A profile cannot omit or redefine its declared selection.');
}
