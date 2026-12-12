// @ts-check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import {
  CODING_RUNTIME_SOURCE_PATHS, CODING_RUNTIME_SURFACE_PATHS, CODING_RUNTIME_SDK_BUILT_PATHS,
  CODING_RUNTIME_SDK_SOURCE_PATHS, CODING_RUNTIME_DRAFT_SOURCE_PATHS, CODING_RUNTIME_VALIDATION_CASE_IDS,
  assertCodingRuntimeValidationEvidence, normalizeCodingRuntimeHashes,
} from './coding-validation-runtime-contracts.mts';
import { createCodingValidationCandidate } from './coding-validation-evidence.mts';
import { planCodingValidationExecution, executeCodingValidation } from './coding-validation-orchestration.mts';
import { createCodingValidationHostPorts } from './coding-validation-host.mts';

const sourceKind = 'actual-runtime-coding-authoring-validation';
const caseId = 'CG-AUTHOR-VALIDATE-001';
const environment = { webBaseUrl: 'http://localhost:3000', apiBaseUrl: 'http://localhost:8080' };
/** @type {readonly import('./coding-validation-contracts.mts').CodingValidationFamily[]} */
const families = ['function', 'standard-io'];
/** @type {readonly import('./coding-validation-runtime-contracts.mts').CodingRuntimeTransactionObservation['change'][]} */
const changes = ['family', 'language', 'starter'];
/** @param {number} index */
const digest = index => index.toString(16).padStart(64, '0');

function fixture() {
  const sourceHashes = Object.fromEntries(CODING_RUNTIME_SURFACE_PATHS.map((path, index) => [path, digest(index + 1)]));
  const sdkBuiltHashes = Object.fromEntries(CODING_RUNTIME_SDK_BUILT_PATHS.map((path, index) => [path, digest(index + 100)]));
  const sdkSourceHashes = Object.fromEntries(CODING_RUNTIME_SDK_SOURCE_PATHS.map((path, index) => [path, digest(index + 200)]));
  const codingSourceHashes = Object.fromEntries(CODING_RUNTIME_DRAFT_SOURCE_PATHS.map((path, index) => [path, digest(index + 400)]));
  const singular = {
    'tools/emception/packages/core/dist/runtime/worker-orchestrator.js': digest(300),
    'packages/features/coding/src/native-function-support.ts': digest(301),
    'apps/web/public/emception/manifest.json': digest(302),
    'apps/web/scripts/coding-surface-exercise-validation-e2e.mjs': digest(303),
    'apps/web/scripts/coding-surface-fixture-build.mjs': digest(304),
    'apps/web/scripts/coding-validation-runtime-contracts.mts': digest(305),
  };
  return {
    kind: sourceKind, passed: true, commit: 'b'.repeat(40), environment,
    runtimeOrigin: 'http://127.0.0.1:34567', configuredHostContacted: false,
    productionComponent: true, actualRuntime: true, coldBrowserPerFamily: true,
    compilerMemoryPlateau: false, realMonaco: true, nextHost: false, realApi: false,
    persisted: false, officialGrading: false, partialSelection: false, cleanupComplete: true,
    requiredCases: [...CODING_RUNTIME_VALIDATION_CASE_IDS], cases: [...CODING_RUNTIME_VALIDATION_CASE_IDS],
    solutionObservations: families.flatMap(family => [
      { family, role: 'reference', passed: 2, failed: 0, total: 2 },
      { family, role: 'incorrect', passed: 0, failed: 2, total: 2 },
    ]),
    draftObservations: families.map(family => ({ family, starterUnchanged: true, solutionsUnchanged: true,
      staleAfterEdit: true, previewScratchReset: true, noOfficialControls: true, publicPreviewPassed: 1,
      publicPreviewTotal: 1, compilerAssetsBeforeExplicitRun: 0, disposalWorkers: 0 })),
    transactionObservations: transactionFixture(),
    observations: families.map(family => ({ family, fullCases: 2, publicCases: 1, peakWorkers: 1,
      remainingWorkers: 0, protectedDataAbsentFromPreview: true, storageEntries: 0 })),
    layouts: families.flatMap(family => [true, false].map(preview => ({ family, width: 390, preview }))),
    cancellation: { family: 'function', previewOpenedAfterRuntimeDrained: true, remainingWorkers: 0 },
    buildFailure: { family: 'function', compilationFailureVisible: true, incorrectNotReported: true, remainingWorkers: 0 },
    errors: [], cleanupErrors: [], academicRequests: [],
    sourceHashes, sdkBuiltHashes, sdkSourceHashes, codingSourceHashes,
    orchestratorBuiltHash: digest(300), sharedComposerHash: digest(301), manifestHash: digest(302),
    harnessHash: digest(303), fixtureBuilderHash: digest(304), runtimeContractHash: digest(305),
    hashes: {
      ...Object.fromEntries(Object.entries(sourceHashes).map(([path, value]) => [`packages/features/coding-surface/src/${path}`, value])),
      ...Object.fromEntries(Object.entries(sdkBuiltHashes).map(([path, value]) => [`tools/emception/packages/browser/dist/${path}`, value])),
      ...Object.fromEntries(Object.entries(sdkSourceHashes).map(([path, value]) => [`tools/emception/packages/${path}`, value])),
      ...Object.fromEntries(Object.entries(codingSourceHashes).map(([path, value]) => [`packages/features/coding/src/${path}`, value])),
      ...singular,
    },
    runtimeConsole: [{ text: 'private-reference-canary' }], password: 'private-password',
  };
}

/** @returns {import('./coding-validation-runtime-contracts.mts').CodingRuntimeTransactionObservation[]} */
function transactionFixture() {
  return families.flatMap(family => changes.map(change => ({
    family, change,
    impact: change === 'starter'
      ? ['Replace source in /home/user/main.cpp', 'Protected solutions remain unchanged']
      : [`${change === 'family' ? 2 : 0} tests removed`, '0 cases reconciled', '2 files to review'],
    reference: { passed: 2, failed: 0, total: 2 },
    incorrect: { passed: 0, failed: 2, total: 2 },
    pendingChanges: 0, cancelledChanges: 0, confirmedChanges: 1,
    cancelledDraftUnchanged: true, initialChecksFresh: true, cancelledChecksFresh: true,
    confirmedChecksStale: true, staleArticles: 2, confirmedPayloadMatches: true,
    exactConfirmedDraft: true, compilerRequestsDuringReview: 0, remainingWorkers: 0,
  })));
}

/** @param {(value: ReturnType<typeof fixture>) => void} mutate */
function rejects(mutate) {
  assert.doesNotThrow(() => assertCodingRuntimeValidationEvidence(fixture()));
  const value = fixture();
  mutate(value);
  assert.throws(() => assertCodingRuntimeValidationEvidence(value), TypeError);
}

test('runtime hashes preserve all original source/build identities without private metadata', () => {
  const value = fixture();
  assert.equal(CODING_RUNTIME_SOURCE_PATHS.length, 44);
  assert.equal(new Set(CODING_RUNTIME_SOURCE_PATHS).size, 44);
  assert.equal(CODING_RUNTIME_SURFACE_PATHS.length, 23);
  assert.equal(CODING_RUNTIME_SDK_BUILT_PATHS.length, 5);
  assert.equal(CODING_RUNTIME_SDK_SOURCE_PATHS.length, 7);
  assert.deepEqual(normalizeCodingRuntimeHashes(value), value.hashes);
  assert.doesNotMatch(JSON.stringify(normalizeCodingRuntimeHashes(value)), /private-/);
});

test('runtime oracle requires the complete original six cases and both-family real measurements', () => {
  assert.deepEqual([...CODING_RUNTIME_VALIDATION_CASE_IDS].sort(), [
    'UX04-B-function', 'UX04-B-standard-io', 'UX04-B-redacted-preview',
    'UX04-B-layout', 'UX04-B-build-failure', 'UX04-B-cancel',
  ].sort());
  assert.doesNotThrow(() => assertCodingRuntimeValidationEvidence(fixture()));
});

test('scope flags cannot certify Next/API persistence, official grading, partial or fake execution', () => {
  for (const key of ['passed', 'productionComponent', 'actualRuntime', 'coldBrowserPerFamily', 'realMonaco', 'cleanupComplete'])
    rejects(value => { Reflect.set(value, key, false); });
  for (const key of ['nextHost', 'realApi', 'persisted', 'officialGrading', 'partialSelection', 'configuredHostContacted', 'compilerMemoryPlateau'])
    rejects(value => { Reflect.set(value, key, true); });
});

test('partial, duplicate and unknown runtime cases cannot pass through a marker', () => {
  for (const key of ['cases', 'requiredCases']) {
    for (const ids of [[], ['UX04-B-function'], [...CODING_RUNTIME_VALIDATION_CASE_IDS, 'unknown'],
      [...CODING_RUNTIME_VALIDATION_CASE_IDS.slice(1), CODING_RUNTIME_VALIDATION_CASE_IDS[1]]])
      rejects(value => { Reflect.set(value, key, ids); });
  }
});

test('each reference and incorrect solution must have independently expected exact counts', () => {
  for (let index = 0; index < 4; index += 1) {
    for (const field of ['passed', 'failed', 'total']) rejects(value => {
      const row = value.solutionObservations[index];
      assert.ok(row);
      Reflect.set(row, field, 99);
    });
  }
  rejects(value => { value.solutionObservations.pop(); });
  rejects(value => { value.solutionObservations[1] = value.solutionObservations[0]; });
});

test('draft edits and learner preview retain both families and actual stale/privacy/isolation checks', () => {
  for (const family of families) for (const key of ['starterUnchanged', 'solutionsUnchanged', 'staleAfterEdit', 'previewScratchReset', 'noOfficialControls'])
    rejects(value => { const row = value.draftObservations.find(row => row.family === family); assert.ok(row); Reflect.set(row, key, false); });
  for (const key of ['publicPreviewPassed', 'publicPreviewTotal', 'compilerAssetsBeforeExplicitRun', 'disposalWorkers'])
    rejects(value => { assert.ok(value.draftObservations[0]); Reflect.set(value.draftObservations[0], key, 99); });
  rejects(value => { value.draftObservations.pop(); });
});

test('runtime execution/privacy counts and compiler ownership remain mandatory', () => {
  for (const key of ['fullCases', 'publicCases', 'peakWorkers', 'remainingWorkers', 'storageEntries'])
    rejects(value => { assert.ok(value.observations[0]); Reflect.set(value.observations[0], key, 99); });
  rejects(value => { assert.ok(value.observations[1]); value.observations[1].protectedDataAbsentFromPreview = false; });
  rejects(value => { value.observations.pop(); });
});

test('local error, academic request and failed cleanup never become a passing runtime source', () => {
  for (const key of ['errors', 'academicRequests', 'cleanupErrors'])
    rejects(value => { Reflect.set(value, key, ['private-failure']); });
});

test('compile-error and cancellation observations cannot be replaced by successful row labels', () => {
  rejects(value => { value.cancellation.previewOpenedAfterRuntimeDrained = false; });
  rejects(value => { value.cancellation.remainingWorkers = 1; });
  for (const key of ['compilationFailureVisible', 'incorrectNotReported'])
    rejects(value => { Reflect.set(value.buildFailure, key, false); });
  rejects(value => { value.buildFailure.remainingWorkers = 1; });
});

test('both narrow authoring and preview layouts remain in the full runtime oracle', () => {
  rejects(value => { value.layouts.pop(); });
  rejects(value => { value.layouts[0] = value.layouts[1]; });
  rejects(value => { assert.ok(value.layouts[0]); value.layouts[0].width = 1440; });
});

test('missing or changed original path hashes are rejected before source promotion', () => {
  for (const path of CODING_RUNTIME_SOURCE_PATHS) rejects(value => { Reflect.deleteProperty(value.hashes, path); });
  rejects(value => { value.sourceHashes['authoring-surface.tsx'] = 'invalid'; });
  rejects(value => { value.sdkBuiltHashes['createEmception.js'] = digest(999); });
  rejects(value => { value.runtimeContractHash = digest(999); });
});

test('runtime origin, source identity and configured-only context must be explicit and local', () => {
  for (const runtimeOrigin of ['https://example.com', 'http://127.0.0.1:12/path', 'http://u:p@localhost:12', 'invalid'])
    rejects(value => { value.runtimeOrigin = runtimeOrigin; });
  rejects(value => { value.commit = 'short'; });
  rejects(value => { value.environment = { ...environment, apiBaseUrl: 'https://example.com' }; });
});

test('candidate maps only the named runtime cases and cannot report host or academic passes', () => {
  const candidate = createCodingValidationCandidate(fixture());
  assert.equal(candidate.sourceKind, sourceKind);
  assert.equal(candidate.sourceOraclePassed, true);
  assert.equal(candidate.canonicalStatusUpdated, false);
  assert.deepEqual(candidate.cases.filter(row => row.status === 'pass'), [
    { id: caseId, status: 'pass', evidence: 'passed-runtime-oracle' },
    { id: 'CG-AUTHOR-RESET-001', status: 'pass', evidence: 'passed-runtime-oracle' },
  ]);
  assert.ok(candidate.cases.filter(row => row.id.startsWith('UX04-C-') || row.id.startsWith('UX05-')).every(row => row.evidence === 'not-observed'));
  assert.equal(candidate.deliveryScopes.find(row => row.delivery === 'coding-completion')?.status, 'pending');
  assert.doesNotMatch(JSON.stringify(candidate), /private-|runtimeConsole|sourceHashes.*private/);
});

test('failed or malformed runtime source cannot promote the case despite a claimed passed flag', () => {
  for (const flag of [false, true]) {
    const value = fixture();
    value.passed = flag;
    Reflect.set(value, 'errors', ['private-error']);
    const candidate = createCodingValidationCandidate(value);
    assert.equal(candidate.sourceOraclePassed, false);
    assert.equal(candidate.cases.filter(row => row.status === 'pass').length, 0);
    assert.deepEqual(candidate.cases.find(row => row.id === caseId), { id: caseId, status: 'partial', evidence: 'failed-runtime-oracle' });
    assert.doesNotMatch(JSON.stringify(candidate), /private-/);
  }
});

test('execution planning distinguishes the original runtime source from complete host groups', () => {
  const plan = planCodingValidationExecution({ ids: [caseId] });
  assert.deepEqual(plan.blockedCaseIds, []);
  assert.deepEqual(plan.groups, [{ sourceKind, requestedCaseIds: [caseId], requiredSourceCaseIds: [caseId, 'CG-AUTHOR-RESET-001'] }]);
  const full = planCodingValidationExecution({ delivery: 'coding-completion' });
  assert.equal(full.requestedCaseIds.length, 50);
  assert.equal(full.blockedCaseIds.length, 1);
  assert.ok(!full.blockedCaseIds.includes('CG-EMCEPTION-CONSUMERS-001'));
  assert.ok(!full.blockedCaseIds.includes('CG-CONTRACT-PARITY-001'));
  assert.ok(full.blockedCaseIds.includes('CG-MANUAL-CORE-001'));
  assert.ok(!full.blockedCaseIds.includes('CG-AUTHOR-RESET-001'));
});

test('existing execution controller verifies runtime-only evidence and keeps identity/cleanup rules', async () => {
  const source = fixture();
  /** @type {string[]} */
  const calls = [];
  const result = await executeCodingValidation({ ids: [caseId] }, {
    acquire: async () => { calls.push('acquire'); }, release: async () => { calls.push('release'); },
    captureIdentity: async () => ({ commit: source.commit, environment, sourceHashes: source.hashes }),
    run: async group => { calls.push(group.sourceKind); return { exitCode: 0, signal: null, source }; },
  });
  assert.equal(result.status, 'passed');
  assert.equal(result.exitCode, 0);
  assert.deepEqual(result.groups[0]?.verifiedCaseIds, [caseId, 'CG-AUTHOR-RESET-001']);
  assert.deepEqual(calls, ['acquire', sourceKind, 'release']);
});

test('importing the original runtime proof starts no fixture and exposes an explicit invocation', () => {
  const moduleUrl = new URL('./coding-surface-exercise-validation-e2e.mjs', import.meta.url).href;
  const child = spawnSync(process.execPath, ['--input-type=module', '--eval',
    `const proof = await import(${JSON.stringify(moduleUrl)}); if(typeof proof.runCodingExerciseValidationProof !== 'function') process.exitCode = 2;`], {
    encoding: 'utf8', timeout: 15_000, env: { ...process.env, CODING_EXERCISE_FAMILY: 'must-not-run-on-import' },
  });
  assert.equal(child.error, undefined);
  assert.equal(child.status, 0, child.stderr);
  assert.equal(child.stdout, '');
});

test('runtime-only worker initialization contacts no configured host and starts no shared stack', async () => {
  let requests = 0;
  const trap = createServer((_request, response) => { requests += 1; response.writeHead(503).end(); });
  await new Promise(resolve => trap.listen(0, '127.0.0.1', () => resolve(undefined)));
  const address = trap.address();
  assert.ok(address && typeof address !== 'string');
  const origin = `http://127.0.0.1:${address.port}`;
  const directory = await mkdtemp(join(tmpdir(), 'coding-runtime-init-'));
  const ports = createCodingValidationHostPorts({ rootDirectory: resolve(import.meta.dirname, '../../..'),
    logDirectory: join(directory, 'logs'), sourceKinds: ['actual-runtime-coding-authoring-validation'],
    environment: { webBaseUrl: origin, apiBaseUrl: origin }, startupTimeoutMs: 15_000, cleanupTimeoutMs: 5000 });
  try {
    await ports.acquire();
    await ports.release();
    assert.equal(requests, 0);
    assert.doesNotMatch(await readFile(join(directory, 'logs/host.log'), 'utf8'), /e2e-stack|building API|dev-fast/);
  } finally {
    await ports.release();
    await new Promise((resolve, reject) => trap.close(error => error ? reject(error) : resolve(undefined)));
    await rm(directory, { recursive: true, force: true });
  }
});

test('runtime-only transport initializes without reading ignored toolchain artifacts', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'coding-runtime-no-artifact-'));
  const workerScript = join(directory, 'worker.mjs');
  const marker = join(directory, 'unexpected-manifest-read');
  const workerUrl = new URL('./coding-validation-host-worker.mts', import.meta.url).href;
  await writeFile(workerScript, `import promises from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
const read = promises.readFile;
promises.readFile = async (path, ...args) => {
  if (String(path).endsWith('/apps/web/public/emception/manifest.json')) {
    await promises.writeFile(${JSON.stringify(marker)}, 'read attempted', { mode: 0o600 });
    throw new Error('Synthetic missing ignored runtime manifest.');
  }
  return read(path, ...args);
};
syncBuiltinESMExports();
await import(${JSON.stringify(workerUrl)});
`, { mode: 0o600, flag: 'wx' });
  const ports = createCodingValidationHostPorts({ rootDirectory: resolve(import.meta.dirname, '../../..'),
    workerScript, logDirectory: join(directory, 'logs'), sourceKinds: [sourceKind],
    environment: { webBaseUrl: 'http://127.0.0.1:1', apiBaseUrl: 'http://127.0.0.1:1' },
    startupTimeoutMs: 15_000, cleanupTimeoutMs: 5000 });
  try {
    await ports.acquire();
    await ports.release();
    await assert.rejects(readFile(marker, 'utf8'), { code: 'ENOENT' });
  } finally {
    await ports.release();
    await rm(directory, { recursive: true, force: true });
  }
});

test('transactions require every family/change pair exactly once', () => {
  rejects(value => { value.transactionObservations.pop(); });
  rejects(value => { value.transactionObservations[0] = value.transactionObservations[1]; });
  rejects(value => { Reflect.set(value.transactionObservations[0] ?? {}, 'change', 'unknown'); });
});

test('transactions require fresh real reference and incorrect counts in every row', () => {
  /** @type {readonly ('reference' | 'incorrect')[]} */
  const roles = ['reference', 'incorrect'];
  for (let index = 0; index < 6; index += 1) for (const role of roles)
    for (const field of ['passed', 'failed', 'total']) rejects(value => {
      const row = value.transactionObservations[index]; assert.ok(row);
      Reflect.set(row[role], field, 99);
    });
});

test('pending or cancelled changes never emit a candidate and confirmation emits exactly one', () => {
  for (let index = 0; index < 6; index += 1) for (const field of ['pendingChanges', 'cancelledChanges', 'confirmedChanges'])
    rejects(value => { const row = value.transactionObservations[index]; assert.ok(row); Reflect.set(row, field, 99); });
});

test('each transaction retains the exact independent impact description', () => {
  for (let index = 0; index < 6; index += 1) rejects(value => {
    const row = value.transactionObservations[index]; assert.ok(row); Reflect.set(row, 'impact', ['0 tests removed']);
  });
});

test('lossless cancellation, fresh checks and exact confirmed host payload cannot be inferred from counts', () => {
  for (let index = 0; index < 6; index += 1) for (const field of [
    'cancelledDraftUnchanged', 'initialChecksFresh', 'cancelledChecksFresh',
    'confirmedChecksStale', 'confirmedPayloadMatches', 'exactConfirmedDraft',
  ]) rejects(value => { const row = value.transactionObservations[index]; assert.ok(row); Reflect.set(row, field, false); });
});

test('transaction results must be stale and review/cancel/confirm cannot start compilation', () => {
  for (let index = 0; index < 6; index += 1) for (const field of ['staleArticles', 'compilerRequestsDuringReview', 'remainingWorkers'])
    rejects(value => { const row = value.transactionObservations[index]; assert.ok(row); Reflect.set(row, field, 99); });
});

test('transaction source includes all original identities plus the three actual draft owners', () => {
  const value = fixture();
  assert.equal(CODING_RUNTIME_SOURCE_PATHS.length, 44);
  assert.deepEqual([...CODING_RUNTIME_DRAFT_SOURCE_PATHS], [
    'authoring-draft.ts', 'authoring-draft-schema.ts', 'authoring-draft-contracts.ts',
  ]);
  for (const path of CODING_RUNTIME_DRAFT_SOURCE_PATHS) {
    assert.ok(CODING_RUNTIME_SOURCE_PATHS.includes(`packages/features/coding/src/${path}`));
    rejects(value => { Reflect.deleteProperty(value.codingSourceHashes, path); });
  }
  assert.deepEqual(normalizeCodingRuntimeHashes(value), value.hashes);
});

test('reset binds only to the complete runtime source with its original validation obligation', () => {
  const plan = planCodingValidationExecution({ ids: ['CG-AUTHOR-RESET-001'] });
  assert.deepEqual(plan.blockedCaseIds, []);
  assert.deepEqual(plan.groups, [{ sourceKind, requestedCaseIds: ['CG-AUTHOR-RESET-001'],
    requiredSourceCaseIds: ['CG-AUTHOR-VALIDATE-001', 'CG-AUTHOR-RESET-001'] }]);
  const candidate = createCodingValidationCandidate(fixture());
  assert.deepEqual(candidate.cases.filter(row => row.status === 'pass').map(row => row.id),
    ['CG-AUTHOR-VALIDATE-001', 'CG-AUTHOR-RESET-001']);
  assert.equal(candidate.executionLayer, 'isolated-runtime');
  assert.equal(candidate.canonicalStatusUpdated, false);
});

test('complete selection retains all fifty obligations, maps consumers and keeps human acceptance blocked', () => {
  const plan = planCodingValidationExecution({ delivery: 'coding-completion' });
  assert.equal(plan.requestedCaseIds.length, 50);
  assert.equal(plan.blockedCaseIds.length, 1);
  assert.ok(!plan.blockedCaseIds.includes('CG-EMCEPTION-CONSUMERS-001'));
  for (const id of ['CG-ACCESS-OUTSIDER-001', 'CG-ACCESS-UNENROLLED-001', 'CG-ACCESS-REVIEWER-001']) assert.ok(!plan.blockedCaseIds.includes(id));
  assert.ok(!plan.blockedCaseIds.includes('CG-ACCESS-TENANT-001'));
  assert.ok(!plan.blockedCaseIds.includes('CG-CONTRACT-PARITY-001'));
  assert.ok(plan.blockedCaseIds.includes('CG-MANUAL-CORE-001'));
  assert.ok(!plan.blockedCaseIds.includes('CG-AUTHOR-RESET-001'));
});

test('old or incomplete transaction evidence cannot pass a current candidate', () => {
  const value = fixture();
  Reflect.deleteProperty(value, 'transactionObservations');
  const candidate = createCodingValidationCandidate(value);
  assert.equal(candidate.sourceOraclePassed, false);
  assert.equal(candidate.cases.filter(row => row.status === 'pass').length, 0);
});
