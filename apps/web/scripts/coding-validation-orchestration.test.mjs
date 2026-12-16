// @ts-check
import assert from 'node:assert/strict';
import test from 'node:test';
import { AUTHORING_HOST_CASE_IDS } from './coding-authoring-browser-contracts.mts';
import { LEARNER_HOST_CASE_IDS } from './coding-learner-browser-contracts.mts';
import { CORE_CODING_PROOF_CASE_IDS } from './coding-cycle-core-contracts.mts';
import { planCodingValidationExecution, executeCodingValidation } from './coding-validation-orchestration.mts';

const authoringKind = 'actual-host-coding-authoring';
const firstId = 'UX04-C-function-draft';
const selection = { ids: [firstId] };
const commit = 'a'.repeat(40);
const environment = { webBaseUrl: 'http://localhost:3000', apiBaseUrl: 'http://localhost:8080' };
const sourceHashes = Object.fromEntries([
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.API.dll',
  'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Assessments.CodeAdapter.dll',
  'apps/web/scripts/coding-authoring-browser-contracts.mts',
  'apps/web/scripts/coding-authoring-browser-proof.mts',
  'packages/features/coding-surface/src/authoring-surface.tsx',
  'packages/features/coding-surface/src/authoring-fields.tsx',
  'packages/features/coding-surface/src/authoring-types.ts',
].map(path => [path, 'b'.repeat(64)]));

function rawAuthoring() {
  return {
    kind: authoringKind, nextHost: true, realApi: true, officialGrading: false,
    persona: 'non-admin-course-owner', commit, environment, hashes: sourceHashes,
    cases: AUTHORING_HOST_CASE_IDS.map(id => ({ id, passed: true })),
    compilerRequests: 0, academicBrowserRequests: 0, cleanupErrors: [], errors: [], passed: true,
    token: 'private-bearer', password: 'private-password', source: 'private-answer',
  };
}

function fixture() {
  /** @type {string[]} */
  const calls = [];
  const identity = () => structuredClone({ commit, environment, sourceHashes });
  /** @type {{ -readonly [Key in keyof import('./coding-validation-orchestration-contracts.mts').CodingValidationExecutionPorts]: import('./coding-validation-orchestration-contracts.mts').CodingValidationExecutionPorts[Key] }} */
  const ports = {
    acquire: async () => { calls.push('acquire'); },
    release: async () => { calls.push('release'); },
    captureIdentity: async kind => { calls.push(`identity:${kind}`); return identity(); },
    run: async group => { calls.push(`run:${group.sourceKind}`); return { exitCode: 0, signal: null, source: rawAuthoring() }; },
  };
  return { calls, ports, identity };
}

test('execution planning selects explicit cases deterministically and preserves complete original groups', () => {
  const plan = planCodingValidationExecution({
    ids: ['UX05-A3-function-solve', firstId], families: ['function'], suites: ['solving', 'authoring'],
  });
  assert.deepEqual(plan.requestedCaseIds, [firstId, 'UX05-A3-function-solve']);
  assert.deepEqual(plan.blockedCaseIds, []);
  assert.deepEqual(plan.groups, [
    { sourceKind: authoringKind, requestedCaseIds: [firstId], requiredSourceCaseIds: [...AUTHORING_HOST_CASE_IDS] },
    { sourceKind: 'actual-host-coding-solving', requestedCaseIds: ['UX05-A3-function-solve'], requiredSourceCaseIds: [...LEARNER_HOST_CASE_IDS] },
  ]);
  const official = planCodingValidationExecution({ ids: ['CG-FUNCTION-BASIC-GRADEBOOK-001'] });
  assert.deepEqual(official.groups[0]?.requiredSourceCaseIds, [...CORE_CODING_PROOF_CASE_IDS]);
});

test('suite and delivery selection retains every matching obligation rather than omitting unmapped cases', () => {
  const plan = planCodingValidationExecution({ delivery: 'coding-completion', families: ['function'], suites: ['authoring'] });
  assert.deepEqual(plan.requestedCaseIds, [firstId, 'UX04-C-function-publish', 'UX04-C-conflict-recovery',
    'UX04-C-failed-save', 'UX04-C-context', 'UX04-C-layout', 'CG-AUTHOR-VALIDATE-001', 'CG-AUTHOR-RESET-001']);
  assert.deepEqual(plan.blockedCaseIds, []);
  assert.throws(() => planCodingValidationExecution({ delivery: 'coding-completion', suites: ['authoring'], ids: [firstId] }), /obligation/i);
});

test('selection rejects unknown, duplicate, empty and contradictory inputs before lifecycle acquisition', async () => {
  for (const value of [undefined, null, [], { ids: [] }, { ids: ['unknown'] }, { ids: [firstId, firstId] },
    { families: [] }, { families: ['ruby'] }, { families: ['function', 'function'] },
    { suites: [] }, { suites: ['unknown'] }, { suites: ['authoring', 'authoring'] }, { suites: 'authoring' },
    { ids: [firstId], suites: ['release'] }, { ids: [firstId], families: ['standard-io'] },
    { delivery: 'unknown' }, { scope: 'unknown' }, { delivery: 'shared-grading', scope: 'phase-05' },
    { ids: [firstId], extra: true }]) {
    const f = fixture();
    await assert.rejects(executeCodingValidation(value, f.ports), TypeError);
    assert.deepEqual(f.calls, []);
  }
});

test('known missing drivers, manual acceptance and full delivery block before any resources are acquired', async () => {
  for (const input of [{ ids: [firstId, 'CG-MANUAL-CORE-001'] }, { ids: ['CG-MANUAL-CORE-001'] },
    { delivery: 'coding-completion' }, { delivery: 'phase-05' }, { delivery: 'shared-grading' }]) {
    const f = fixture();
    const result = await executeCodingValidation(input, f.ports);
    assert.equal(result.status, 'blocked');
    assert.equal(result.exitCode, 1);
    assert.ok(result.blockedCaseIds.length);
    assert.ok(result.groups.every(group => group.status === 'not-run'));
    assert.deepEqual(f.calls, []);
  }
});

test('one invocation verifies the whole source and closes its single lifecycle without leaking raw evidence', async () => {
  const f = fixture();
  const result = await executeCodingValidation(selection, f.ports);
  assert.equal(result.status, 'passed');
  assert.equal(result.exitCode, 0);
  assert.equal(result.kind, 'coding-validation-execution');
  assert.equal(result.canonicalStatusUpdated, false);
  assert.equal(result.lifecycleAcquired, true);
  assert.equal(result.lifecycleReleased, true);
  assert.equal(result.cleanupFailed, false);
  assert.deepEqual(result.requestedCaseIds, [firstId]);
  assert.deepEqual(result.groups[0]?.verifiedCaseIds, [...AUTHORING_HOST_CASE_IDS]);
  assert.deepEqual(f.calls, ['acquire', `identity:${authoringKind}`, `run:${authoringKind}`, `identity:${authoringKind}`, 'release']);
  assert.doesNotMatch(JSON.stringify(result), /private-|sourceHashes|localhost|hashes|password|token/);
});

test('multiple requested cases sharing a host invoke its complete verifier only once', async () => {
  const f = fixture();
  const result = await executeCodingValidation({ ids: [...AUTHORING_HOST_CASE_IDS] }, f.ports);
  assert.equal(result.exitCode, 0);
  assert.equal(f.calls.filter(call => call.startsWith('run:')).length, 1);
  assert.equal(result.groups.length, 1);
  assert.deepEqual(result.groups[0]?.requestedCaseIds, [...AUTHORING_HOST_CASE_IDS]);
});

test('a nonzero process exit or signal cannot be overridden by a passing raw report', async () => {
  for (const [exitCode, signal, expectedCode, failure] of /** @type {const} */ ([
    [7, null, 7, 'driver-exit'], [0, 'SIGINT', 130, 'driver-signal'], [null, 'SIGTERM', 143, 'driver-signal'],
    [null, 'SIGKILL', 1, 'driver-signal'], [-1, null, 1, 'driver-exit'], [256, null, 1, 'driver-exit'],
    [1.5, null, 1, 'driver-exit'], [NaN, null, 1, 'driver-exit'], [null, null, 1, 'driver-exit'],
  ])) {
    const f = fixture();
    f.ports.run = async () => ({ exitCode, signal, source: rawAuthoring() });
    const result = await executeCodingValidation(selection, f.ports);
    assert.equal(result.exitCode, expectedCode);
    assert.equal(result.groups[0]?.failure, failure);
    assert.equal(result.status, 'failed');
    assert.deepEqual(result.groups[0]?.verifiedCaseIds, []);
    assert.equal(result.lifecycleReleased, true);
  }
});

test('missing, failed, incomplete, duplicate or prefiltered raw sources cannot pass a selected case', async () => {
  const raw = rawAuthoring();
  for (const source of [null, {}, { ...raw, passed: false }, { ...raw, errors: ['private-exception'] },
    { ...raw, cleanupErrors: ['private-cleanup'] }, { ...raw, cases: raw.cases.slice(1) },
    { ...raw, cases: [raw.cases[0]] }, { ...raw, cases: [...raw.cases, raw.cases[0]] },
    { ...raw, compilerRequests: 1 }, { ...raw, academicBrowserRequests: 1 },
    { ...raw, kind: 'coding-validation-candidate', sourceOraclePassed: true }]) {
    const f = fixture();
    f.ports.run = async () => ({ exitCode: 0, signal: null, source });
    const result = await executeCodingValidation(selection, f.ports);
    assert.equal(result.status, 'failed');
    assert.equal(result.exitCode, 1);
    assert.deepEqual(result.groups[0]?.verifiedCaseIds, []);
    assert.equal(result.lifecycleReleased, true);
    assert.doesNotMatch(JSON.stringify(result), /private-/);
  }
});

test('wrong commit, local host or source hash cannot be reused as current-run evidence', async () => {
  const raw = rawAuthoring();
  for (const source of [
    { ...raw, commit: 'c'.repeat(40) },
    { ...raw, environment: { ...environment, webBaseUrl: 'http://localhost:3001' } },
    { ...raw, environment: { ...environment, apiBaseUrl: 'http://localhost:8081' } },
    { ...raw, hashes: Object.fromEntries(Object.keys(sourceHashes).map(path => [path, 'd'.repeat(64)])) },
  ]) {
    const f = fixture();
    f.ports.run = async () => ({ exitCode: 0, signal: null, source });
    const result = await executeCodingValidation(selection, f.ports);
    assert.equal(result.exitCode, 1);
    assert.equal(result.groups[0]?.failure, 'identity-mismatch');
  }
});

test('source drift during execution fails even when the raw source matches the initial identity', async () => {
  for (const field of ['commit', 'environment', 'sourceHashes']) {
    const f = fixture();
    let captures = 0;
    f.ports.captureIdentity = async () => {
      const identity = f.identity();
      if (++captures === 2) {
        if (field === 'commit') identity.commit = 'c'.repeat(40);
        if (field === 'environment') identity.environment.apiBaseUrl = 'http://localhost:8081';
        if (field === 'sourceHashes') identity.sourceHashes['extra-source.mts'] = 'c'.repeat(64);
      }
      return identity;
    };
    const result = await executeCodingValidation(selection, f.ports);
    assert.equal(result.exitCode, 1);
    assert.equal(result.groups[0]?.failure, 'source-changed');
    assert.equal(result.lifecycleReleased, true);
  }
});

test('empty or malformed captured source identities fail closed', async () => {
  for (const identity of [
    { commit: '', environment, sourceHashes }, { commit, environment, sourceHashes: {} },
    { commit, environment: { ...environment, apiBaseUrl: 'https://remote.invalid' }, sourceHashes },
    { commit, environment, sourceHashes: { 'fixture.mts': 'not-a-hash' } },
  ]) {
    const f = fixture();
    f.ports.captureIdentity = async () => identity;
    const result = await executeCodingValidation(selection, f.ports);
    assert.equal(result.exitCode, 1);
    assert.equal(result.groups[0]?.failure, 'identity-mismatch');
    assert.equal(result.lifecycleReleased, true);
  }
});

test('acquisition, identity read and driver exceptions remain sanitized failures with cleanup attempted', async () => {
  for (const stage of ['acquire', 'captureIdentity', 'run']) {
    const f = fixture();
    if (stage === 'acquire') f.ports.acquire = async () => { throw new Error('private-acquire'); };
    if (stage === 'captureIdentity') f.ports.captureIdentity = async () => { throw new Error('private-read'); };
    if (stage === 'run') f.ports.run = async () => { throw new Error('private-driver'); };
    const result = await executeCodingValidation(selection, f.ports);
    assert.equal(result.status, 'failed');
    assert.equal(result.exitCode, 1);
    assert.equal(result.lifecycleReleased, true);
    assert.equal(f.calls.at(-1), 'release');
    assert.doesNotMatch(JSON.stringify(result), /private-/);
  }
});

test('cleanup failure cannot create success or erase the original nonzero process exit', async () => {
  for (const exitCode of [0, 7]) {
    const f = fixture();
    f.ports.run = async () => ({ exitCode, signal: null, source: rawAuthoring() });
    f.ports.release = async () => { throw new Error('private-cleanup'); };
    const result = await executeCodingValidation(selection, f.ports);
    assert.equal(result.status, 'failed');
    assert.equal(result.exitCode, exitCode || 1);
    assert.equal(result.cleanupFailed, true);
    assert.equal(result.lifecycleReleased, false);
    assert.doesNotMatch(JSON.stringify(result), /private-/);
  }
});

test('first host failure stops later groups without presenting their unexecuted cases as passed', async () => {
  const f = fixture();
  f.ports.run = async group => { f.calls.push(`run:${group.sourceKind}`); return { exitCode: 9, signal: null, source: null }; };
  const result = await executeCodingValidation({ ids: [firstId, 'UX05-A3-function-solve'] }, f.ports);
  assert.equal(result.exitCode, 9);
  assert.equal(result.groups[0]?.status, 'failed');
  assert.equal(result.groups[1]?.status, 'not-run');
  assert.deepEqual(result.groups[1]?.verifiedCaseIds, []);
  assert.deepEqual(f.calls.filter(call => call.startsWith('run:')), [`run:${authoringKind}`]);
  assert.equal(f.calls.at(-1), 'release');
});

test('different host groups run serially under one lifecycle and retain earlier verified results on failure', async () => {
  const f = fixture();
  f.ports.run = async group => {
    f.calls.push(`run:${group.sourceKind}`);
    return group.sourceKind === authoringKind
      ? { exitCode: 0, signal: null, source: rawAuthoring() }
      : { exitCode: 11, signal: null, source: null };
  };
  const result = await executeCodingValidation({ ids: [firstId, 'UX05-A3-function-solve'] }, f.ports);
  assert.equal(result.exitCode, 11);
  assert.equal(result.groups[0]?.status, 'passed');
  assert.equal(result.groups[1]?.status, 'failed');
  assert.deepEqual(f.calls, ['acquire', `identity:${authoringKind}`, `run:${authoringKind}`,
    `identity:${authoringKind}`, 'identity:actual-host-coding-solving', 'run:actual-host-coding-solving', 'release']);
});

test('evidence from another host kind is rejected even with identical commit, host and hashes', async () => {
  const f = fixture();
  const result = await executeCodingValidation({ ids: ['UX05-A3-function-solve'] }, f.ports);
  assert.equal(result.exitCode, 1);
  assert.equal(result.groups[0]?.failure, 'identity-mismatch');
});

test('in-place mutation of a capture object cannot conceal source drift', async () => {
  const f = fixture();
  const identity = f.identity();
  f.ports.captureIdentity = async () => identity;
  f.ports.run = async () => {
    identity.sourceHashes['additional.mts'] = 'c'.repeat(64);
    return { exitCode: 0, signal: null, source: rawAuthoring() };
  };
  const result = await executeCodingValidation(selection, f.ports);
  assert.equal(result.exitCode, 1);
  assert.equal(result.groups[0]?.failure, 'source-changed');
});
