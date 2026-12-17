// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { CODING_CONSUMER_SUITES, CODING_CONSUMER_TEST_FILES, CODING_CONSUMER_SOURCE_PATHS,
  CODING_CONSUMER_BUILD_ARGS, CODING_CONSUMER_UNEXECUTED_PROBES, codingConsumerArguments, assertCodingConsumerEvidence } from './coding-validation-consumers-contracts.mts';
import { readCodingConsumerSuiteReport } from './coding-validation-consumers-reports.mts';
import { CODING_VALIDATION_CASES } from './coding-validation-catalog.mts';
import { createCodingValidationCandidate } from './coding-validation-evidence.mts';
import { planCodingValidationExecution } from './coding-validation-orchestration.mts';

const hash = 'a'.repeat(64);
function fixture() {
  const hashes = Object.fromEntries(CODING_CONSUMER_SOURCE_PATHS.map(path => [path, hash]));
  return { kind: 'actual-runtime-coding-consumers', commit: 'b'.repeat(40),
    environment: { webBaseUrl: 'http://localhost:3000', apiBaseUrl: 'http://localhost:8080' },
    passed: true, nextHost: false, realApi: false, actualRuntime: true, officialGrading: false,
    configuredHostContacted: false, partialSelection: false, cleanupComplete: true,
    unexecutedSdkProbes: CODING_CONSUMER_UNEXECUTED_PROBES,
    hashes, initialHashes: { ...hashes }, errors: [], cleanupErrors: [],
    builds: CODING_CONSUMER_BUILD_ARGS.map(args => ({ executable: 'pnpm', args: [...args], exitCode: 0, signal: null, interruption: null, cleanupComplete: true })),
    suites: CODING_CONSUMER_SUITES.map(key => {
      const tests = key === 'native'
        ? ['STDIO-CORRECT', 'STDIO-WRONG', 'COMPILE-FAILURE', 'LINK-FAILURE', 'EMPTY-OUTPUT', 'NONZERO-EXIT',
          'FUNCTION-C-CORRECT', 'FUNCTION-C-WRONG', 'FUNCTION-C-MISSING', 'FUNCTION-CPP-CORRECT', 'FUNCTION-CPP-WRONG', 'FUNCTION-CPP-MISSING']
          .map(name => ({ id: name, name: `package EMC-EX-${name}`, file: CODING_CONSUMER_TEST_FILES.native[0], passed: true }))
        : CODING_CONSUMER_TEST_FILES[key].map(file => ({ id: file, file, name: `${key} real assertion`, passed: true }));
      return { key, runner: key === 'ui' ? 'jest' : 'node', reportSha256: hash,
        total: tests.length, passed: tests.length, failed: 0, skipped: 0, cancelled: 0, todo: 0, tests,
        command: { executable: key === 'ui' ? 'pnpm' : 'node',
          args: [...codingConsumerArguments(key, '/owned/coding-validation-consumers-reporter.mts', `/owned/${key}.json`)],
          exitCode: 0, signal: null, interruption: null, cleanupComplete: true } };
    }),
  };
}

test('consumer binding selects only its complete isolated source and keeps human acceptance blocked', () => {
  assert.deepEqual(CODING_VALIDATION_CASES.find(row => row.id === 'CG-EMCEPTION-CONSUMERS-001')?.source,
    { kind: 'actual-runtime-coding-consumers', caseId: 'CG-EMCEPTION-CONSUMERS-001' });
  const plan = planCodingValidationExecution({ ids: ['CG-EMCEPTION-CONSUMERS-001'] });
  assert.deepEqual(plan.blockedCaseIds, []);
  assert.deepEqual(plan.groups, [{ sourceKind: 'actual-runtime-coding-consumers',
    requestedCaseIds: ['CG-EMCEPTION-CONSUMERS-001'], requiredSourceCaseIds: ['CG-EMCEPTION-CONSUMERS-001'] }]);
  assert.deepEqual(planCodingValidationExecution({ ids: ['CG-MANUAL-CORE-001'] }).blockedCaseIds, ['CG-MANUAL-CORE-001']);
});

test('consumer mapper preserves its runtime-only scope and rejects incomplete or failed proof', () => {
  const source = fixture();
  const candidate = createCodingValidationCandidate(source);
  assert.equal(candidate.sourceOraclePassed, true);
  assert.equal(candidate.executionLayer, 'isolated-runtime');
  assert.equal(candidate.canonicalStatusUpdated, false);
  assert.deepEqual(candidate.cases.filter(row => row.status === 'pass').map(row => row.id), ['CG-EMCEPTION-CONSUMERS-001']);
  const extra = { ...source, password: 'PRIVATE-CONSUMER-PASSWORD', runtimeConsole: ['PRIVATE-CONSUMER-CODE'] };
  assert.doesNotMatch(JSON.stringify(createCodingValidationCandidate(extra)), /PRIVATE-CONSUMER/);
  for (const key of CODING_CONSUMER_SUITES) {
    const incomplete = fixture();
    incomplete.suites = incomplete.suites.filter(row => row.key !== key);
    const failed = createCodingValidationCandidate(incomplete);
    assert.equal(failed.sourceOraclePassed, false);
    assert.equal(failed.cases.filter(row => row.status === 'pass').length, 0);
  }
  const failed = fixture();
  failed.passed = false;
  assert.equal(createCodingValidationCandidate(failed).sourceFailure, 'source-reported-failure');
  for (const path of CODING_CONSUMER_SOURCE_PATHS) {
    const missing = fixture();
    Reflect.deleteProperty(missing.hashes, path);
    assert.throws(() => createCodingValidationCandidate(missing), /hash|SHA|identity/i);
  }
});

test('consumer evidence requires every complete original suite, test and successful owned process', () => {
  assert.doesNotThrow(() => assertCodingConsumerEvidence(fixture()));
  for (const key of CODING_CONSUMER_SUITES) {
    const missing = fixture();
    missing.suites = missing.suites.filter(row => row.key !== key);
    assert.throws(() => assertCodingConsumerEvidence(missing), /consumer/i, `Missing ${key} must fail.`);
    for (const field of ['failed', 'skipped', 'cancelled', 'todo']) {
      const source = fixture();
      const row = source.suites.find(row => row.key === key);
      assert.ok(row);
      Reflect.set(row, field, 1);
      assert.throws(() => assertCodingConsumerEvidence(source), /consumer/i);
    }
    for (const mutate of [
      /** @param {ReturnType<typeof fixture>['suites'][number]} row */ row => { row.tests = []; },
      /** @param {ReturnType<typeof fixture>['suites'][number]} row */ row => { row.tests.pop(); },
      /** @param {ReturnType<typeof fixture>['suites'][number]} row */ row => { row.command.args = []; },
      /** @param {ReturnType<typeof fixture>['suites'][number]} row */ row => { row.command.exitCode = 7; },
      /** @param {ReturnType<typeof fixture>['suites'][number]} row */ row => { Reflect.set(row.command, 'signal', 'SIGTERM'); },
    ]) {
      const source = fixture();
      const row = source.suites.find(row => row.key === key);
      assert.ok(row);
      mutate(row);
      assert.throws(() => assertCodingConsumerEvidence(source), /consumer/i);
    }
  }
});

test('consumer source preserves the complete current SDK file sets and the original five regression neighbors', async () => {
  const root = resolve(import.meta.dirname, '../../..');
  for (const key of /** @type {const} */ (['core', 'browser', 'ide'])) {
    const directory = `tools/emception/packages/${key}/tests`;
    const actual = (await readdir(join(root, directory))).filter(name => name.endsWith('.test.mjs')).map(name => `${directory}/${name}`)
      .filter(file => !CODING_CONSUMER_UNEXECUTED_PROBES.some(probe => probe.file === file)).sort();
    assert.deepEqual([...CODING_CONSUMER_TEST_FILES[key]].sort(), actual);
  }
  assert.deepEqual(CODING_CONSUMER_UNEXECUTED_PROBES, [{ file: 'tools/emception/packages/browser/tests/facade.smoke.test.mjs',
    status: 'not-run', reason: 'Independent SDK browser opt-in, not a Node unit or coding-core consumer gate.' }]);
  const source = fixture();
  Reflect.deleteProperty(source, 'unexecutedSdkProbes');
  assert.throws(() => assertCodingConsumerEvidence(source), /consumer/i);
  assert.deepEqual(CODING_CONSUMER_TEST_FILES.neighbors, [
    'apps/web/scripts/coding-cycle-toolchain-support.test.mjs', 'apps/web/scripts/coding-cycle-editor-support.test.mjs',
    'apps/web/scripts/coding-cycle-web-runtime.test.mjs', 'scripts/ci/tests/classify-release-changes.test.mjs',
    'scripts/ci/tests/pr-required-gate.test.mjs',
  ]);
});

test('consumer structured readers reject omissions, skips, duplicate identities and synthetic file passes', () => {
  for (const suite of fixture().suites) {
    const node = { kind: 'coding-consumer-node-report', summary: { success: true,
      counts: { tests: suite.total, passed: suite.total, failed: 0, skipped: 0, todo: 0, cancelled: 0 } },
      tests: suite.tests.map(row => ({ ...row, skipped: false, todo: false })) };
    const jest = { success: true, numFailedTestSuites: 0, numPendingTestSuites: 0, numFailedTests: 0, numPendingTests: 0,
      numTodoTests: 0, numTotalTests: suite.total, numPassedTests: suite.total,
      testResults: suite.tests.map(row => ({ name: row.file, status: 'passed', message: '',
        assertionResults: [{ fullName: row.name, status: 'passed', failureMessages: [] }] })) };
    const value = suite.key === 'ui' ? jest : node;
    const parsed = readCodingConsumerSuiteReport(suite.key, value, hash, suite.command);
    assert.equal(parsed.total, suite.total);
    for (const invalid of [null, {}, suite.key === 'ui' ? { ...jest, testResults: [] } : { ...node, tests: [] }]) {
      assert.throws(() => readCodingConsumerSuiteReport(suite.key, invalid, hash, suite.command), /consumer/i);
    }
    if (suite.key !== 'ui') {
      const missing = structuredClone(node);
      missing.tests.pop();
      assert.throws(() => readCodingConsumerSuiteReport(suite.key, missing, hash, suite.command), /consumer/i);
      for (const field of ['skipped', 'cancelled', 'failed', 'todo']) {
        const invalid = structuredClone(node);
        Reflect.set(invalid.summary.counts, field, 1);
        assert.throws(() => readCodingConsumerSuiteReport(suite.key, invalid, hash, suite.command), /consumer/i);
      }
      const synthetic = structuredClone(node);
      assert.ok(synthetic.tests[0]);
      synthetic.tests[0].name = synthetic.tests[0].file;
      assert.throws(() => readCodingConsumerSuiteReport(suite.key, synthetic, hash, suite.command), /consumer/i);
    }
  }
});

for (const outcome of ['pass', 'fail', 'skip', 'empty']) {
  test(`actual Node structured reporter preserves ${outcome} instead of a wrapper-only pass`, async () => {
    const directory = await mkdtemp(join(tmpdir(), 'coding-consumer-reporter-'));
    try {
      const file = CODING_CONSUMER_TEST_FILES.imports[0];
      assert.ok(file);
      const path = join(directory, file);
      await mkdir(resolve(path, '..'), { recursive: true });
      await writeFile(path, `import {test} from 'node:test';\n${outcome === 'empty' ? '' :
        `test('independent actual assertion', ${outcome === 'skip' ? '{skip:true},' : ''} () => { ${outcome === 'fail' ? "throw new Error('Expected negative control.');" : ''} });`}`);
      const destination = join(directory, 'imports.json');
      const reporter = resolve(import.meta.dirname, 'coding-validation-consumers-reporter.mts');
      const env = { ...process.env };
      delete env.NODE_TEST_CONTEXT;
      const child = spawnSync(process.execPath, ['--test', '--test-concurrency=1', `--test-reporter=${reporter}`,
        `--test-reporter-destination=${destination}`, path], { encoding: 'utf8', timeout: 15_000, env });
      assert.equal(child.error, undefined);
      assert.equal(child.signal, null);
      assert.equal(child.status, outcome === 'fail' ? 1 : 0);
      /** @type {unknown} */ const value = JSON.parse(await readFile(destination, 'utf8'));
      const command = { executable: 'node', args: codingConsumerArguments('imports', reporter, destination),
        exitCode: child.status, signal: null, interruption: null, cleanupComplete: true };
      if (outcome === 'pass') {
        const suite = readCodingConsumerSuiteReport('imports', value, hash, command);
        assert.equal(suite.total, 1);
        assert.equal(suite.tests[0]?.name, 'independent actual assertion');
      } else assert.throws(() => readCodingConsumerSuiteReport('imports', value, hash, command), /consumer/i);
    } finally { await rm(directory, { recursive: true, force: true }); }
  });
}

test('consumer evidence rejects a command that exits zero but fails descendant cleanup', () => {
  for (const key of CODING_CONSUMER_SUITES) {
    const source = fixture();
    const suite = source.suites.find(row => row.key === key);
    assert.ok(suite);
    suite.command.cleanupComplete = false;
    assert.throws(() => assertCodingConsumerEvidence(source), /consumer/i);
  }
  for (const index of [0, 1, 2, 3]) {
    const source = fixture();
    assert.ok(source.builds[index]);
    source.builds[index].cleanupComplete = false;
    assert.throws(() => assertCodingConsumerEvidence(source), /consumer/i);
  }
});

test('consumer evidence preserves original source/artifact scope and cannot imply host or academic acceptance', () => {
  for (const field of ['nextHost', 'realApi', 'officialGrading', 'configuredHostContacted', 'partialSelection',
    'actualRuntime', 'cleanupComplete', 'passed']) {
    const source = fixture();
    Reflect.set(source, field, field.endsWith('Runtime') || field === 'cleanupComplete' || field === 'passed' ? false : true);
    assert.throws(() => assertCodingConsumerEvidence(source), /consumer/i);
  }
  for (const path of CODING_CONSUMER_SOURCE_PATHS) {
    const source = fixture();
    Reflect.deleteProperty(source.hashes, path);
    assert.throws(() => assertCodingConsumerEvidence(source), /consumer/i);
    const drift = fixture();
    drift.hashes[path] = 'c'.repeat(64);
    assert.throws(() => assertCodingConsumerEvidence(drift), /consumer/i);
  }
  const failed = fixture();
  Reflect.set(failed, 'errors', ['Required consumer failure.']);
  assert.throws(() => assertCodingConsumerEvidence(failed), /consumer/i);
  const build = fixture();
  build.builds[0].args = [];
  assert.throws(() => assertCodingConsumerEvidence(build), /consumer/i);
  const mismatched = fixture();
  const nativeManifest = 'tools/emception/artifacts/toolchain/release/cdn/manifest.json';
  mismatched.hashes[nativeManifest] = mismatched.initialHashes[nativeManifest] = 'c'.repeat(64);
  assert.throws(() => assertCodingConsumerEvidence(mismatched), /consumer/i);
  const duplicated = fixture();
  const first = duplicated.suites[0];
  assert.ok(first);
  duplicated.suites[duplicated.suites.length - 1] = first;
  assert.throws(() => assertCodingConsumerEvidence(duplicated), /consumer/i);
  const disguised = fixture();
  const native = disguised.suites.find(row => row.key === 'native');
  assert.ok(native?.tests[0]);
  native.tests[0].name = 'A generic native success label';
  assert.throws(() => assertCodingConsumerEvidence(disguised), /consumer/i);
});
