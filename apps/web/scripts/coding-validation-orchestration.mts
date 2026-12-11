import { isDeepStrictEqual } from 'node:util';
import { CODING_VALIDATION_SOURCE_CASE_IDS, selectCodingValidationCases } from './coding-validation-catalog.mts';
import { createCodingValidationCandidate } from './coding-validation-evidence.mts';
import type {
  CodingValidationExecutionPlan, CodingValidationExecutionPorts, CodingValidationExecutionResult,
  CodingValidationExecutionIdentity, CodingValidationExecutionGroup, CodingValidationGroupResult,
  CodingValidationExecutionFailure,
} from './coding-validation-orchestration-contracts.mts';

export function planCodingValidationExecution(selection: unknown): CodingValidationExecutionPlan {
  if (selection === undefined) throw new TypeError('An explicit coding selection is required.');
  const selected = selectCodingValidationCases(selection);
  const kinds = [...new Set(selected.flatMap(entry => entry.source ? [entry.source.kind] : []))];
  return {
    requestedCaseIds: selected.map(entry => entry.id),
    blockedCaseIds: selected.filter(entry => !entry.source).map(entry => entry.id),
    groups: kinds.map(sourceKind => ({
      sourceKind,
      requestedCaseIds: selected.filter(entry => entry.source?.kind === sourceKind).map(entry => entry.id),
      requiredSourceCaseIds: [...CODING_VALIDATION_SOURCE_CASE_IDS[sourceKind]],
    })),
  };
}

function localOrigin(value: string): boolean {
  try {
    const url = new URL(value);
    return url.origin === value && ['http:', 'https:'].includes(url.protocol) &&
      (url.hostname === 'localhost' || url.hostname.endsWith('.localhost') || url.hostname === '127.0.0.1' || url.hostname === '[::1]');
  } catch { return false; }
}

function validIdentity(identity: CodingValidationExecutionIdentity): boolean {
  return /^[a-f\d]{40}$/.test(identity.commit) && localOrigin(identity.environment.webBaseUrl) &&
    localOrigin(identity.environment.apiBaseUrl) && Object.keys(identity.sourceHashes).length > 0 &&
    Object.entries(identity.sourceHashes).every(([path, hash]) => path.trim() && /^[a-f\d]{64}$/.test(hash));
}

function failed(group: CodingValidationExecutionGroup, failure: CodingValidationExecutionFailure,
  exitCode = 1): CodingValidationGroupResult {
  return { ...group, status: 'failed', verifiedCaseIds: [], exitCode, failure };
}

async function executeGroup(group: CodingValidationExecutionGroup,
  ports: CodingValidationExecutionPorts): Promise<CodingValidationGroupResult> {
  let stage: CodingValidationExecutionFailure = 'identity-read-failed';
  try {
    const before = structuredClone(await ports.captureIdentity(group.sourceKind));
    if (!validIdentity(before)) return failed(group, 'identity-mismatch');
    stage = 'driver-exception';
    const driver = await ports.run(group);
    if (driver.signal !== null) return failed(group, 'driver-signal', driver.signal === 'SIGINT' ? 130 : driver.signal === 'SIGTERM' ? 143 : 1);
    if (driver.exitCode !== 0) {
      const code = driver.exitCode;
      return failed(group, 'driver-exit', code !== null && Number.isInteger(code) && code > 0 && code <= 255 ? code : 1);
    }
    stage = 'identity-read-failed';
    const after = await ports.captureIdentity(group.sourceKind);
    if (!isDeepStrictEqual(before, after)) return failed(group, 'source-changed');
    stage = 'source-contract-rejected';
    const candidate = createCodingValidationCandidate(driver.source);
    if (candidate.sourceKind !== group.sourceKind || candidate.commit !== before.commit ||
      !isDeepStrictEqual(candidate.environment, before.environment) ||
      Object.entries(candidate.sourceHashes).some(([path, hash]) => before.sourceHashes[path] !== hash)) {
      return failed(group, 'identity-mismatch');
    }
    if (!candidate.sourceOraclePassed) return failed(group,
      candidate.sourceFailure === 'source-reported-failure' ? 'source-oracle-failed' : 'source-contract-rejected');
    const evidence = candidate.executionLayer === 'contract' ? 'passed-contract-oracle'
      : candidate.executionLayer === 'isolated-runtime' ? 'passed-runtime-oracle' : 'passed-host-oracle';
    if (!group.requiredSourceCaseIds.every(id => candidate.cases.some(entry =>
      entry.id === id && entry.status === 'pass' && entry.evidence === evidence))) {
      return failed(group, 'source-contract-rejected');
    }
    return { ...group, status: 'passed', verifiedCaseIds: [...group.requiredSourceCaseIds], exitCode: 0, failure: null };
  } catch {
    return failed(group, stage);
  }
}

export async function executeCodingValidation(selection: unknown,
  ports: CodingValidationExecutionPorts): Promise<CodingValidationExecutionResult> {
  const plan = planCodingValidationExecution(selection);
  const groups: CodingValidationGroupResult[] = plan.groups.map(group => ({
    ...group, status: 'not-run', verifiedCaseIds: [], exitCode: null, failure: null,
  }));
  let exitCode = plan.blockedCaseIds.length ? 1 : 0;
  let failure: CodingValidationExecutionFailure | null = null;
  let lifecycleAcquired = false;
  let lifecycleReleased = false;
  let cleanupFailed = false;
  if (!plan.blockedCaseIds.length) {
    try {
      await ports.acquire();
      lifecycleAcquired = true;
      for (const [index, group] of plan.groups.entries()) {
        const outcome = await executeGroup(group, ports);
        groups[index] = outcome;
        if (outcome.status !== 'passed') {
          exitCode = outcome.exitCode ?? 1;
          failure = outcome.failure;
          break;
        }
      }
    } catch {
      exitCode = 1;
      failure = 'lifecycle-acquisition-failed';
    } finally {
      try {
        await ports.release();
        lifecycleReleased = true;
      } catch {
        cleanupFailed = true;
        exitCode ||= 1;
      }
    }
  }
  return {
    kind: 'coding-validation-execution', canonicalStatusUpdated: false,
    status: plan.blockedCaseIds.length ? 'blocked' : exitCode === 0 ? 'passed' : 'failed',
    exitCode, requestedCaseIds: plan.requestedCaseIds, blockedCaseIds: plan.blockedCaseIds, groups,
    lifecycleAcquired, lifecycleReleased, cleanupFailed, failure,
  };
}
