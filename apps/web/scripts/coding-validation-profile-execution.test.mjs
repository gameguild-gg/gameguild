// @ts-check
import assert from 'node:assert/strict';
import test from 'node:test';
import { CODING_VALIDATION_CASES } from './coding-validation-catalog.mts';
import { AUTHORING_HOST_CASE_IDS } from './coding-authoring-browser-contracts.mts';
import { planCodingValidationExecution } from './coding-validation-orchestration.mts';
import { createCodingValidationCandidate } from './coding-validation-evidence.mts';
import { planCodingValidationProfile, createCodingValidationProfileReport, executeCodingValidationProfile } from './coding-validation-profiles.mts';

const plan = planCodingValidationProfile('full', CODING_VALIDATION_CASES);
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

function fixture() {
  /** @type {string[]} */
  const calls = [];
  const source = { kind: 'actual-host-coding-authoring', nextHost: true, realApi: true, officialGrading: false,
    persona: 'non-admin-course-owner', commit, environment, hashes: sourceHashes,
    cases: AUTHORING_HOST_CASE_IDS.map(id => ({ id, passed: true })),
    compilerRequests: 0, academicBrowserRequests: 0, cleanupErrors: [], errors: [], passed: true,
    token: 'private-test-token', password: 'private-test-password', source: 'private-test-answer' };
  /** @type {{ -readonly [Key in keyof import('./coding-validation-orchestration-contracts.mts').CodingValidationExecutionPorts]: import('./coding-validation-orchestration-contracts.mts').CodingValidationExecutionPorts[Key] }} */
  const ports = {
    acquire: async () => { calls.push('acquire'); },
    release: async () => { calls.push('release'); },
    captureIdentity: async kind => { calls.push(`identity:${kind}`); return structuredClone({ commit, environment, sourceHashes }); },
    run: async group => {
      calls.push(`run:${group.sourceKind}`);
      return group.sourceKind === source.kind ? { exitCode: 0, signal: null, source } : { exitCode: 7, signal: null, source: null };
    },
  };
  return { calls, source, ports };
}

/** @param {import('./coding-validation-profile-contracts.mts').CodingValidationProfilePlan} profile */
function completed(profile) {
  const execution = planCodingValidationExecution(profile.selection);
  /** @type {import('./coding-validation-orchestration-contracts.mts').CodingValidationExecutionResult} */
  const result = { kind: 'coding-validation-execution', canonicalStatusUpdated: false, status: 'passed', exitCode: 0,
    requestedCaseIds: execution.requestedCaseIds, blockedCaseIds: [],
    groups: execution.groups.map(group => ({ ...group, status: 'passed', verifiedCaseIds: group.requiredSourceCaseIds,
      exitCode: 0, failure: null })), lifecycleAcquired: true, lifecycleReleased: true, cleanupFailed: false, failure: null };
  return result;
}

test('profile execution reuses one existing controller lifecycle, preserves whole sources and stops on the first failed driver', async () => {
  const f = fixture();
  /** @type {import('./coding-validation-contracts.mts').CodingValidationCandidate[]} */
  const candidates = [];
  const result = await executeCodingValidationProfile(plan, f.ports, async source => { candidates.push(createCodingValidationCandidate(source)); });
  assert.equal(result.status, 'failed');
  assert.equal(result.exitCode, 7);
  assert.equal(result.failure, 'driver-exit');
  assert.equal(result.groups[0]?.status, 'passed');
  assert.equal(result.groups[1]?.status, 'failed');
  assert.ok(result.groups.slice(2).every(group => group.status === 'not-run'));
  assert.equal(result.lifecycleAcquired, true);
  assert.equal(result.lifecycleReleased, true);
  assert.equal(result.cleanupFailed, false);
  assert.deepEqual(f.calls, ['acquire', 'identity:actual-host-coding-authoring', 'run:actual-host-coding-authoring',
    'identity:actual-host-coding-authoring', 'identity:actual-host-coding-solving', 'run:actual-host-coding-solving', 'release']);
  assert.equal(candidates.length, 1);
  assert.equal(candidates[0]?.sourceOraclePassed, true);
  assert.doesNotMatch(JSON.stringify(candidates), /private-test-/);
});

test('a failed source still produces a failed candidate and nonzero execution; later groups stay unexecuted', async () => {
  const f = fixture();
  f.source.passed = false;
  /** @type {import('./coding-validation-contracts.mts').CodingValidationCandidate[]} */
  const candidates = [];
  const result = await executeCodingValidationProfile(plan, f.ports, async source => { candidates.push(createCodingValidationCandidate(source)); });
  assert.equal(result.exitCode, 1);
  assert.equal(result.failure, 'source-oracle-failed');
  assert.ok(result.groups.slice(1).every(group => group.status === 'not-run'));
  assert.equal(candidates.length, 1);
  assert.equal(candidates[0]?.sourceOraclePassed, false);
  assert.equal(candidates[0]?.cases.filter(row => row.status === 'pass').length, 0);
  assert.equal(f.calls.filter(call => call === 'release').length, 1);
});

test('report publication errors fail the existing driver boundary and never suppress cleanup', async () => {
  const f = fixture();
  const result = await executeCodingValidationProfile(plan, f.ports, async () => { throw new Error('private-test-publication-secret'); });
  assert.equal(result.exitCode, 1);
  assert.equal(result.failure, 'driver-exception');
  assert.equal(f.calls.at(-1), 'release');
  assert.doesNotMatch(JSON.stringify(result), /private-test-/);
});

test('a cleanup failure cannot become successful profile execution or human acceptance', async () => {
  const f = fixture();
  f.ports.release = async () => { throw new Error('private-test-cleanup-secret'); };
  const result = await executeCodingValidationProfile(plan, f.ports, async () => {});
  assert.equal(result.status, 'failed');
  assert.equal(result.cleanupFailed, true);
  assert.notEqual(result.exitCode, 0);
  const report = createCodingValidationProfileReport(plan, result);
  assert.equal(report.planCompletionCertified, false);
  assert.deepEqual(report.humanAcceptance, { status: 'not-observed', caseIds: ['CG-MANUAL-CORE-001'] });
  assert.doesNotMatch(JSON.stringify(report), /private-test-/);
});

test('successful automation summaries keep human and whole-plan acceptance unobserved and sanitize metadata', () => {
  for (const name of ['smoke', 'full']) {
    const profile = planCodingValidationProfile(name, CODING_VALIDATION_CASES);
    const execution = completed(profile);
    Reflect.set(execution, 'token', 'private-test-token');
    Reflect.set(execution.groups[0], 'payload', 'private-test-payload');
    const report = createCodingValidationProfileReport(profile, execution);
    assert.equal(report.status, 'passed');
    assert.equal(report.exitCode, 0);
    assert.equal(report.interruption, null);
    assert.equal(report.canonicalStatusUpdated, false);
    assert.equal(report.planCompletionCertified, false);
    assert.deepEqual(report.humanAcceptance, { status: 'not-observed', caseIds: ['CG-MANUAL-CORE-001'] });
    assert.doesNotMatch(JSON.stringify(report), /private-test-/);
  }
});

test('SIGINT and SIGTERM remain nonzero even if the underlying execution had just completed', () => {
  for (const [signal, code] of /** @type {const} */ ([['SIGINT', 130], ['SIGTERM', 143]])) {
    const report = createCodingValidationProfileReport(plan, completed(plan), signal);
    assert.equal(report.status, 'failed');
    assert.equal(report.exitCode, code);
    assert.equal(report.interruption, signal);
    assert.equal(report.planCompletionCertified, false);
  }
});

test('a report for another selection, missing group or incomplete verification cannot claim this profile passed', () => {
  const smoke = planCodingValidationProfile('smoke', CODING_VALIDATION_CASES);
  assert.throws(() => createCodingValidationProfileReport(plan, completed(smoke)), /profile|selection|coverage/i);
  const missing = completed(plan);
  Reflect.set(missing, 'groups', missing.groups.slice(1));
  assert.throws(() => createCodingValidationProfileReport(plan, missing), /profile|group|coverage/i);
  const incomplete = completed(plan);
  Reflect.set(incomplete.groups[0], 'verifiedCaseIds', []);
  assert.throws(() => createCodingValidationProfileReport(plan, incomplete), /profile|group|coverage/i);
});
