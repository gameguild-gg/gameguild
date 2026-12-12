// @ts-check
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { CODING_PARITY_SOURCE_PATHS, CODING_PARITY_BUILD_ARGS, CODING_PARITY_TS_ARGS, CODING_PARITY_BACKEND_ARGS,
  assertCodingParityEvidence } from './coding-validation-parity-contracts.mts';
import { readCodingParityVitestReport, readCodingParityTrxReport } from './coding-validation-parity-reports.mts';
import { createCodingValidationCandidate } from './coding-validation-evidence.mts';
import { planCodingValidationExecution, executeCodingValidation } from './coding-validation-orchestration.mts';
import { writeCodingValidationReport } from './coding-validation-report.mts';
import { runCodingParityCommand } from './coding-validation-parity.mts';

const kind = 'actual-contract-coding-parity';
const id = 'CG-CONTRACT-PARITY-001';
const environment = { webBaseUrl: 'http://localhost:3000', apiBaseUrl: 'http://localhost:8080' };
const sha = 'a'.repeat(64);
const prefix = 'GameGuild.Learning.Assessments.CodeAdapter.Tests.';
const identityId = 'CG-CONTRACT-IDENTITY-001';
const identityFields = ['snapshot-schema', 'content-type', 'adapter-key', 'adapter-version', 'handler-key', 'handler-version',
  'definition-type', 'definition-version', 'definition-family', 'response-schema', 'response-content-type',
  'payload-schema', 'toolchain-version', 'toolchain-abi', 'toolchain-digest', 'runtime'];
const rows = /** @type {const} */ ([
  ['accepted', ['canonical-text', 'relative-path', 'workspace-alias', 'empty-delta'], 'CG-CONTRACT-PARITY-001: accepts ', ' with exact canonical text', 'SharedResponse_PreservesExactCanonicalText'],
  ['definitionRejected', ['unknown-definition-type', 'unknown-definition-version', 'unknown-exercise-family'], 'CG-CONTRACT-IDENTITY-001: rejects ', '', 'SharedDefinition_RejectsUnknownIdentity'],
  ['identityRejected', ['unknown-envelope-version', 'unknown-content-type', 'unknown-payload-schema'], 'CG-CONTRACT-IDENTITY-001: rejects ', '', 'SharedResponse_RejectsUnknownEnvelopeIdentity'],
  ['responseRejected', ['private-file', 'private-file-alias', 'readonly-file', 'unapproved-new-file', 'duplicate-aliases', 'path-traversal', 'forged-score', 'non-text-encoding', 'missing-encoding', 'injected-file-field'], 'CG-PROJECTION-PRIVATE-001: rejects ', '', 'SharedResponse_RejectsProtectedFilesAndInjectedValues'],
]);

/** @returns {import('./coding-validation-parity-contracts.mts').CodingParityEvidence} */
function historicalFixture() {
  const ts = [];
  const backend = [];
  for (const family of ['function', 'standard-io']) {
    for (const [, ids, label, suffix, method] of rows) for (const caseId of ids) {
      ts.push({ name: `shared ${family} response contract ${label}${caseId}${suffix}`, passed: true });
      backend.push({ name: `${prefix}CodeSharedResponseContractTests.${method}(family: "${family}", caseId: "${caseId}")`, passed: true });
    }
    ts.push({ name: `UX02-C: published coding wire parity WB-B: ${family} keeps its exact configuration through narrowing, projection and publication`, passed: true });
    ts.push({ name: `UX02-C: published coding wire parity preserves ${family} problem, protected solutions and stable IDs`, passed: true });
    backend.push({ name: `${prefix}CodePublicationMetadataTests.SharedWireContract_RoundTripsProblemReferenceAndStableIdentities(family: "${family}")`, passed: true });
    backend.push({ name: `${prefix}CodePublicationMetadataTests.FrozenDelivery_IncludesProblemButNoNestedPrivateCanary(family: "${family}")`, passed: true });
    backend.push({ name: `${prefix}CodeExecutionConfigurationAdapterTests.ProjectionAndDelivery_PreserveExactExplicitConfigurationAndRedactOnlyProtectedData(family: "${family}")`, passed: true });
  }
  ts.push({ name: 'UX02-C: published coding wire parity WB-B: publishes a compiled draft without inventing grading or execution configuration', passed: true });
  for (let index = ts.length; index < 72; index++) ts.push({ name: `synthetic-unrelated-ts-${index}`, passed: true });
  for (let index = backend.length; index < 282; index++) backend.push({ name: `synthetic-unrelated-backend-${index}`, passed: true });
  const hashes = Object.fromEntries(CODING_PARITY_SOURCE_PATHS.map(path => [path, sha]));
  return { kind, passed: true, commit: 'b'.repeat(40), environment, hashes, initialHashes: { ...hashes },
    nextHost: false, realApi: false, actualRuntime: false, officialGrading: false, configuredHostContacted: false,
    partialSelection: false, cleanupComplete: true, errors: [], cleanupErrors: [],
    build: { executable: 'dotnet', args: [...CODING_PARITY_BUILD_ARGS], exitCode: 0, signal: null, interruption: null },
    suites: [
      { runner: 'vitest', reportSha256: sha, total: 72, passed: 72, failed: 0, skipped: 0, tests: ts.map(row => ({ ...row, id: row.name })),
        command: { executable: 'pnpm', args: [...CODING_PARITY_TS_ARGS], exitCode: 0, signal: null, interruption: null } },
      { runner: 'vstest', reportSha256: sha, total: 282, passed: 282, failed: 0, skipped: 0, tests: backend.map(row => ({ ...row, id: row.name })),
        command: { executable: 'dotnet', args: [...CODING_PARITY_BACKEND_ARGS], exitCode: 0, signal: null, interruption: null } },
    ] };
}

function identityFixture() {
  const source = historicalFixture();
  const backend = source.suites.find(suite => suite.runner === 'vstest');
  assert.ok(backend);
  const tests = [...backend.tests];
  for (const family of ['function', 'standard-io']) {
    const control = `${prefix}CodeOfficialIdentityBoundaryTests.OfficialSubmit_CanonicalIdentityFinalizesExactlyOneResult(family: "${family}")`;
    tests.push({ id: control, name: control, passed: true });
    for (const field of identityFields) {
      const name = `${prefix}CodeOfficialIdentityBoundaryTests.OfficialSubmit_RejectsUnknownIdentityWithoutProducingGrade(family: "${family}", field: "${field}")`;
      tests.push({ id: name, name, passed: true });
    }
  }
  Reflect.set(backend, 'tests', tests);
  Reflect.set(backend, 'total', 316);
  Reflect.set(backend, 'passed', 316);
  return source;
}

function fixture() { return identityFixture(); }

test('official identity: complete existing suites plus both-family service negatives and positives satisfy the oracle', () => {
  assert.doesNotThrow(() => assertCodingParityEvidence(identityFixture()));
});

test('official identity: the historical passing 72/282 source is insufficient for the stronger current contract', () => {
  assert.throws(() => assertCodingParityEvidence(historicalFixture()), TypeError);
});

test('official identity: selection and projection bind only parity plus identity, not private or access gaps', () => {
  const plan = planCodingValidationExecution({ ids: [identityId] });
  assert.deepEqual(plan.blockedCaseIds, []);
  assert.deepEqual(plan.groups.map(group => group.sourceKind), [kind]);
  const candidate = createCodingValidationCandidate(identityFixture());
  assert.equal(candidate.sourceOraclePassed, true);
  assert.deepEqual(candidate.cases.filter(row => row.status === 'pass').map(row => row.id).sort(), [identityId, id]);
  assert.equal(candidate.executionLayer, 'contract');
  assert.equal(candidate.expectedBinding.artifactSha256, null);
  assert.equal(candidate.canonicalStatusUpdated, false);
  assert.ok(candidate.cases.filter(row => ![id, identityId].includes(row.id)).every(row => row.evidence === 'not-observed'));
});

test('official identity: no positive control or single-axis family negative may be replaced with an unrelated pass', () => {
  for (const family of ['function', 'standard-io']) for (const field of [null, ...identityFields]) {
    const value = identityFixture();
    const row = value.suites.find(suite => suite.runner === 'vstest')?.tests.find(row =>
      row.name.includes('CodeOfficialIdentityBoundaryTests.') && row.name.includes(`family: "${family}"`) &&
      (field === null ? row.name.includes('CanonicalIdentity') : row.name.includes(`field: "${field}"`)));
    assert.ok(row);
    Reflect.set(row, 'name', 'synthetic-unrelated-identity-row');
    assert.throws(() => assertCodingParityEvidence(value), TypeError);
    assert.equal(createCodingValidationCandidate(value).cases.filter(row => row.status === 'pass').length, 0);
  }
});

/** @param {(value: ReturnType<typeof fixture>) => void} mutate */
function rejects(mutate) {
  assert.doesNotThrow(() => assertCodingParityEvidence(fixture()));
  const value = structuredClone(fixture());
  mutate(value);
  assert.throws(() => assertCodingParityEvidence(value), TypeError);
}

test('parity source accepts the complete unfiltered two-family contract proof only', () => {
  assert.doesNotThrow(() => assertCodingParityEvidence(fixture()));
  assert.equal(new Set(CODING_PARITY_SOURCE_PATHS).size, CODING_PARITY_SOURCE_PATHS.length);
});

test('parity source rejects false scope, failed preparation and cleanup instead of claiming academic execution', () => {
  for (const flag of ['nextHost', 'realApi', 'actualRuntime', 'officialGrading', 'configuredHostContacted', 'partialSelection'])
    rejects(value => { Reflect.set(value, flag, true); });
  rejects(value => { Reflect.set(value, 'cleanupComplete', false); });
  rejects(value => { Reflect.set(value, 'passed', false); });
  rejects(value => { Reflect.set(value.build, 'exitCode', 7); });
  rejects(value => { Reflect.set(value.build, 'signal', 'SIGTERM'); });
  rejects(value => { Reflect.set(value.build, 'interruption', 'abort'); });
  for (const field of ['errors', 'cleanupErrors']) rejects(value => { Reflect.set(value, field, ['private-failure']); });
});

test('parity source rejects failed, skipped, empty, partial, duplicate and inconsistent suites', () => {
  rejects(value => { Reflect.set(value, 'suites', []); });
  rejects(value => { Reflect.set(value, 'suites', [value.suites[0], value.suites[0]]); });
  for (let index = 0; index < 2; index++) {
    for (const field of ['total', 'passed', 'failed', 'skipped']) rejects(value => {
      assert.ok(value.suites[index]); Reflect.set(value.suites[index], field, 1);
    });
    rejects(value => { assert.ok(value.suites[index]); Reflect.set(value.suites[index], 'tests', []); });
    rejects(value => { const row = value.suites[index]?.tests[0]; assert.ok(row); Reflect.set(row, 'passed', false); });
    rejects(value => { const suite = value.suites[index]; assert.ok(suite); Reflect.set(suite, 'tests', [...suite.tests.slice(1), suite.tests[1]]); });
  }
});

test('every original shared response row in each language and family must be present, not replaced by filler', () => {
  for (let index = 0; index < 2; index++) for (const family of ['function', 'standard-io']) for (const [, ids] of rows)
    for (const caseId of ids) rejects(value => {
      const suite = value.suites[index]; assert.ok(suite);
      const row = suite.tests.find(row => row.name.includes(family) && row.name.includes(caseId)); assert.ok(row);
      Reflect.set(row, 'name', 'synthetic-missing-required-test');
    });
});

test('publication, reference redaction and frozen execution-configuration rows remain required', () => {
  for (let index = 0; index < 2; index++) rejects(value => {
    const suite = value.suites[index]; assert.ok(suite);
    const row = suite.tests.find(row => row.name.includes(index ? 'SharedWireContract_' : 'keeps its exact configuration'));
    assert.ok(row); Reflect.set(row, 'name', 'synthetic-missing-publication');
  });
});

test('a filtered command, another runner, failed process or signal never certifies parity', () => {
  for (let index = 0; index < 2; index++) {
    for (const extra of ['--filter', '--testNamePattern=accepts', '--passWithNoTests']) rejects(value => {
      const command = value.suites[index]?.command; assert.ok(command);
      Reflect.set(command, 'args', [...command.args, extra]);
    });
    rejects(value => { const command = value.suites[index]?.command; assert.ok(command); Reflect.set(command, 'exitCode', 7); });
    rejects(value => { const command = value.suites[index]?.command; assert.ok(command); Reflect.set(command, 'signal', 'SIGTERM'); });
    rejects(value => { const command = value.suites[index]?.command; assert.ok(command); Reflect.set(command, 'interruption', 'timeout'); });
    rejects(value => { const command = value.suites[index]?.command; assert.ok(command); Reflect.set(command, 'executable', 'echo'); });
  }
});

test('missing fixture, product, reader or built-assembly provenance and source drift fail closed', () => {
  for (const path of CODING_PARITY_SOURCE_PATHS) rejects(value => { Reflect.deleteProperty(value.hashes, path); });
  rejects(value => { const path = CODING_PARITY_SOURCE_PATHS[0]; Reflect.set(value.initialHashes, path, 'c'.repeat(64)); });
  rejects(value => { Reflect.set(value.hashes, 'unexpected-private-path', sha); });
  rejects(value => { const suite = value.suites[0]; assert.ok(suite); Reflect.set(suite, 'reportSha256', 'bad'); });
});

test('contract mapping passes only PARITY and IDENTITY and retains host, private, access and canonical gaps', () => {
  const candidate = createCodingValidationCandidate({ ...fixture(), password: 'private-password', rawReport: 'private-reference' });
  assert.equal(candidate.sourceOraclePassed, true);
  assert.equal(candidate.executionLayer, 'contract');
  assert.equal(candidate.expectedBinding.artifactSha256, null);
  assert.equal(candidate.canonicalStatusUpdated, false);
  assert.deepEqual(candidate.cases.filter(row => row.status === 'pass'), [id, identityId].map(id =>
    ({ id, status: 'pass', evidence: 'passed-contract-oracle' })));
  assert.ok(candidate.cases.filter(row => ![id, identityId].includes(row.id)).every(row => row.evidence === 'not-observed'));
  assert.equal(candidate.deliveryScopes.find(row => row.delivery === 'coding-completion')?.status, 'pending');
  assert.doesNotMatch(JSON.stringify(candidate), /private-|SharedResponse_|synthetic-unrelated|"tests":|"command":/);
});

test('failed or incomplete parity source cannot promote a case through a passed marker', () => {
  const value = structuredClone(fixture());
  Reflect.set(value, 'suites', []);
  const candidate = createCodingValidationCandidate(value);
  assert.equal(candidate.sourceOraclePassed, false);
  assert.equal(candidate.cases.filter(row => row.status === 'pass').length, 0);
  assert.equal(candidate.cases.find(row => row.id === id)?.evidence, 'failed-contract-oracle');
});

test('parity selection preserves its complete oracle without substituting for private host or manual acceptance', async () => {
  const plan = planCodingValidationExecution({ ids: [id] });
  assert.deepEqual(plan.blockedCaseIds, []);
  assert.deepEqual(plan.groups, [{ sourceKind: kind, requestedCaseIds: [id], requiredSourceCaseIds: [id, identityId] }]);
  const value = fixture();
  /** @type {string[]} */
  const calls = [];
  const result = await executeCodingValidation({ ids: [id] }, {
    acquire: async () => { calls.push('acquire'); }, release: async () => { calls.push('release'); },
    captureIdentity: async () => ({ commit: value.commit, environment, sourceHashes: value.hashes }),
    run: async () => ({ exitCode: 0, signal: null, source: value }),
  });
  assert.equal(result.exitCode, 0);
  assert.deepEqual(calls, ['acquire', 'release']);
  assert.deepEqual(result.groups[0]?.verifiedCaseIds, [id, identityId]);
  const full = planCodingValidationExecution({ delivery: 'coding-completion' });
  assert.ok(!full.blockedCaseIds.includes(identityId));
  assert.ok(!full.blockedCaseIds.includes('CG-ACCESS-OUTSIDER-001'));
  assert.ok(!full.blockedCaseIds.includes('CG-EMCEPTION-CONSUMERS-001'));
  assert.ok(full.blockedCaseIds.includes('CG-MANUAL-CORE-001'));
  const privatePlan = planCodingValidationExecution({ ids: ['CG-PROJECTION-PRIVATE-001'] });
  assert.equal(privatePlan.groups[0]?.sourceKind, 'actual-host-coding-official-cycle');
});

test('contract report labels cannot imply host contact or runtime artifact execution', async context => {
  const directory = await mkdtemp(join(tmpdir(), 'coding-parity-candidate-'));
  context.after(() => rm(directory, { recursive: true, force: true }));
  const output = await writeCodingValidationReport(fixture(), directory);
  const markdown = await readFile(join(output, 'report.md'), 'utf8');
  assert.match(markdown, /Execution layer: contract/);
  assert.match(markdown, /not contacted/i);
  assert.match(markdown, /not executed by this contract proof/i);
});

function vitestFixture() {
  return { success: true, numTotalTests: 2, numPassedTests: 2, numFailedTests: 0, numPendingTests: 0, numTodoTests: 0,
    numFailedTestSuites: 0, numPendingTestSuites: 0,
    testResults: ['code-contract-parity.test.ts', 'coding-publication.test.ts'].map(name => ({
      name: `/synthetic/apps/web/src/lib/coding-assignment/${name}`, status: 'passed', message: '',
      assertionResults: [{ fullName: name, status: 'passed', failureMessages: [] }],
    })) };
}

test('Vitest reader uses all structured rows and rejects summary-only, skipped or missing-file reports', () => {
  const command = fixture().suites[0]?.command; assert.ok(command);
  const parsed = readCodingParityVitestReport(vitestFixture(), sha, command);
  assert.equal(parsed.total, 2);
  assert.deepEqual(parsed.tests, [{ id: 'code-contract-parity.test.ts', name: 'code-contract-parity.test.ts', passed: true },
    { id: 'coding-publication.test.ts', name: 'coding-publication.test.ts', passed: true }]);
  for (const field of ['numTotalTests', 'numPassedTests', 'numFailedTests', 'numPendingTests', 'numTodoTests', 'numFailedTestSuites', 'numPendingTestSuites']) {
    const value = vitestFixture(); Reflect.set(value, field, 99);
    assert.throws(() => readCodingParityVitestReport(value, sha, command), TypeError);
  }
  for (const mutate of [
    (value = vitestFixture()) => { value.testResults.pop(); return value; },
    (value = vitestFixture()) => { assert.ok(value.testResults[0]); value.testResults[0].assertionResults = []; return value; },
    (value = vitestFixture()) => { const row = value.testResults[0]?.assertionResults[0]; assert.ok(row); row.status = 'pending'; return value; },
    (value = vitestFixture()) => { value.success = false; return value; },
  ]) assert.throws(() => readCodingParityVitestReport(mutate(), sha, command), TypeError);
});

function trxFixture() {
  return `<?xml version="1.0"?><TestRun xmlns="http://microsoft.com/schemas/VisualStudio/TeamTest/2010"><Results>
<UnitTestResult testId="a" testName="exact &amp; escaped" outcome="Passed"/><UnitTestResult testId="b" testName="second" outcome="Passed"/>
</Results><ResultSummary outcome="Completed"><Counters total="2" executed="2" passed="2" failed="0" error="0" timeout="0" aborted="0" inconclusive="0" passedButRunAborted="0" notRunnable="0" notExecuted="0" disconnected="0" warning="0" completed="0" inProgress="0" pending="0"/></ResultSummary></TestRun>`;
}

test('TRX reader parses XML entities and rejects empty, skipped, duplicate and contradictory results', () => {
  const command = fixture().suites[1]?.command; assert.ok(command);
  const parsed = readCodingParityTrxReport(trxFixture(), sha, command);
  assert.deepEqual(parsed.tests, [{ id: 'a', name: 'exact & escaped', passed: true }, { id: 'b', name: 'second', passed: true }]);
  for (const xml of ['', '<TestRun>',
    trxFixture().replace('testId="b"', 'testId="a"'), trxFixture().replace('outcome="Passed"', 'outcome="NotExecuted"'),
    trxFixture().replace('notExecuted="0"', 'notExecuted="1"'), trxFixture().replace('total="2"', 'total="0"'),
    trxFixture().replace('outcome="Completed"', 'outcome="Failed"'), trxFixture().replace('TeamTest/2010', 'wrong-namespace'),
    trxFixture().replace('<TestRun ', '<!DOCTYPE TestRun><TestRun '), trxFixture().replace('warning="0"', 'warning="1"')])
    assert.throws(() => readCodingParityTrxReport(xml, sha, command));
});

test('actual xUnit truncated labels retain both distinct tests and duplicate IDs still fail', () => {
  const command = fixture().suites[1]?.command; assert.ok(command);
  const xml = trxFixture().replace('second', 'exact &amp; escaped');
  const parsed = readCodingParityTrxReport(xml, sha, command);
  assert.deepEqual(parsed.tests, [{ id: 'a', name: 'exact & escaped', passed: true }, { id: 'b', name: 'exact & escaped', passed: true }]);
  assert.throws(() => readCodingParityTrxReport(xml.replace('testId="b"', 'testId="a"'), sha, command), TypeError);
  const source = structuredClone(fixture());
  const suite = source.suites[1]; assert.ok(suite);
  const [preceding, final] = suite.tests.filter(row => row.name.startsWith('synthetic-unrelated-backend-'));
  assert.ok(final && preceding);
  Reflect.set(final, 'name', preceding.name);
  assert.doesNotThrow(() => assertCodingParityEvidence(source));
  Reflect.set(final, 'id', preceding.id);
  assert.throws(() => assertCodingParityEvidence(source), TypeError);
});

test('parity source rejects missing and duplicate test IDs even when all display labels are distinct', () => {
  for (const index of [0, 1]) {
    rejects(value => {
      const row = value.suites[index]?.tests[0]; assert.ok(row); Reflect.deleteProperty(row, 'id');
    });
    rejects(value => {
      const suite = value.suites[index]; const first = suite?.tests[0]; const second = suite?.tests[1]; assert.ok(first && second);
      Reflect.set(second, 'id', first.id);
    });
  }
});

test('owned parity commands preserve successful and failed exits with private logs', async context => {
  const directory = await mkdtemp(join(tmpdir(), 'coding-parity-process-'));
  context.after(() => rm(directory, { recursive: true, force: true }));
  const script = join(directory, 'fixture.mjs');
  await writeFile(script, "console.log('private-process-output');process.exit(Number(process.argv[2]));", { mode: 0o600, flag: 'wx' });
  for (const code of [0, 7]) {
    const logPath = join(directory, `${code}.log`);
    const result = await runCodingParityCommand({ executable: process.execPath,
      args: [script, String(code)], cwd: directory, logPath, timeoutMs: 5000 });
    assert.equal(result.exitCode, code);
    assert.equal(result.signal, null);
    assert.equal(result.cleanupComplete, true);
    assert.match(await readFile(logPath, 'utf8'), /private-process-output/);
    assert.doesNotMatch(JSON.stringify(result), /private-process-output/);
  }
});

test('a signalled parity command cannot be reported as an exit-zero success', async context => {
  const directory = await mkdtemp(join(tmpdir(), 'coding-parity-signal-'));
  context.after(() => rm(directory, { recursive: true, force: true }));
  const result = await runCodingParityCommand({ executable: process.execPath,
    args: ['--eval', "process.kill(process.pid,'SIGTERM')"], cwd: directory, logPath: join(directory, 'signal.log'), timeoutMs: 5000 });
  assert.equal(result.exitCode, null);
  assert.equal(result.signal, 'SIGTERM');
  assert.equal(result.cleanupComplete, true);
});

test('deadline and explicit abort drain the owned live process and preserve cancellation', async context => {
  const directory = await mkdtemp(join(tmpdir(), 'coding-parity-cancel-'));
  context.after(() => rm(directory, { recursive: true, force: true }));
  for (const abort of [false, true]) {
    const controller = new AbortController();
    const logPath = join(directory, `${abort}.log`);
    const task = runCodingParityCommand({ executable: process.execPath,
      args: ['--eval', "console.log(process.pid);setInterval(()=>{},1000)"], cwd: directory, logPath,
      signal: controller.signal, timeoutMs: abort ? 5000 : 200 });
    if (abort) {
      await assert.doesNotReject(async () => {
        const deadline = Date.now() + 3000;
        while (true) {
          try { if ((await readFile(logPath, 'utf8')).trim()) break; }
          catch (error) { if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error; }
          assert.ok(Date.now() < deadline, 'The actual subprocess must start before cancellation.');
          await new Promise(resolve => setTimeout(resolve, 10));
        }
      });
      controller.abort();
    }
    const result = await task;
    assert.notEqual(result.exitCode, 0);
    assert.equal(result.signal, 'SIGTERM');
    assert.equal(result.cleanupComplete, true);
    const pid = Number((await readFile(logPath, 'utf8')).trim());
    assert.ok(Number.isInteger(pid) && pid > 0);
    assert.throws(() => process.kill(pid, 0), error => error instanceof Error && 'code' in error && error.code === 'ESRCH');
  }
});

test('a missing executable or pre-aborted command cannot create a successful process observation', async context => {
  const directory = await mkdtemp(join(tmpdir(), 'coding-parity-unavailable-'));
  context.after(() => rm(directory, { recursive: true, force: true }));
  const missing = await runCodingParityCommand({ executable: join(directory, 'missing'), args: [], cwd: directory,
    logPath: join(directory, 'missing.log'), timeoutMs: 1000 });
  assert.notEqual(missing.exitCode, 0);
  assert.equal(missing.cleanupComplete, true);
  await assert.rejects(runCodingParityCommand({ executable: process.execPath, args: [], cwd: directory,
    logPath: join(directory, 'aborted.log'), timeoutMs: 1000, signal: AbortSignal.abort() }));
});

test('abort drains real descendants and a handled exit-zero still retains its interruption', async context => {
  const directory = await mkdtemp(join(tmpdir(), 'coding-parity-descendants-'));
  const controller = new AbortController();
  context.after(async () => { controller.abort(); await rm(directory, { recursive: true, force: true }); });
  const script = join(directory, 'fixture.mjs');
  await writeFile(script, `import {spawn} from 'node:child_process';
const child=spawn(process.execPath,['--eval','setInterval(()=>{},1000)'],{stdio:'ignore'});
let ending=false;
child.once('exit',()=>{if(ending)process.exit(0)});
process.on('SIGTERM',()=>{ending=true;if(child.exitCode!==null||child.signalCode)process.exit(0)});
console.log(JSON.stringify([process.pid,child.pid]));setInterval(()=>{},1000);
`, { mode: 0o600, flag: 'wx' });
  const logPath = join(directory, 'process.log');
  const task = runCodingParityCommand({ executable: process.execPath, args: [script], cwd: directory,
    logPath, signal: controller.signal, timeoutMs: 5000 });
  const deadline = Date.now() + 3000;
  /** @type {unknown[] | undefined} */
  let pids;
  while (!pids) {
    try {
      const raw = (await readFile(logPath, 'utf8')).trim();
      if (raw) { const value = /** @type {unknown} */ (JSON.parse(raw)); assert.ok(Array.isArray(value)); pids = value; }
    } catch (error) { if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error; }
    assert.ok(Date.now() < deadline, 'The real parent and descendant must start before cancellation.');
    if (!pids) await new Promise(resolve => setTimeout(resolve, 10));
  }
  controller.abort();
  const result = await task;
  assert.equal(result.exitCode, 0);
  assert.equal(result.interruption, 'abort');
  assert.equal(result.cleanupComplete, true);
  assert.equal(pids.length, 2);
  for (const pid of pids) {
    assert.ok(typeof pid === 'number' && Number.isInteger(pid) && pid > 0);
    assert.throws(() => process.kill(pid, 0), error => error instanceof Error && 'code' in error && error.code === 'ESRCH');
  }
});
