// @ts-check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { AUTHORING_HOST_CASE_IDS } from './coding-authoring-browser-contracts.mts';
import { CODING_VALIDATION_SOURCE_PATHS } from './coding-validation-evidence.mts';
import { CODING_VALIDATION_HOST_SOURCE_PATHS } from './coding-validation-host.mts';
import { runCodingValidationProfileEntry } from './coding-validation-profile-entry.mts';

function fixture() {
  /** @type {string[]} */ const calls = [];
  const sourceHashes = Object.fromEntries([
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.API.dll',
    'apps/api/Source/GameGuild.API/bin/Debug/net10.0/GameGuild.Learning.Assessments.CodeAdapter.dll',
    'apps/web/scripts/coding-authoring-browser-contracts.mts', 'apps/web/scripts/coding-authoring-browser-proof.mts',
    'packages/features/coding-surface/src/authoring-surface.tsx',
    'packages/features/coding-surface/src/authoring-fields.tsx',
    'packages/features/coding-surface/src/authoring-types.ts',
  ].map(path => [path, 'b'.repeat(64)]));
  const environment = { webBaseUrl: 'http://localhost:3000', apiBaseUrl: 'http://localhost:8080' };
  const source = { kind: 'actual-host-coding-authoring', nextHost: true, realApi: true, officialGrading: false,
    persona: 'non-admin-course-owner', commit: 'a'.repeat(40), environment, hashes: sourceHashes,
    cases: AUTHORING_HOST_CASE_IDS.map(id => ({ id, passed: true })), compilerRequests: 0, academicBrowserRequests: 0,
    cleanupErrors: [], errors: [], passed: false, token: 'PRIVATE-PROCESS-TOKEN' };
  /** @type {{ -readonly [Key in keyof import('./coding-validation-orchestration-contracts.mts').CodingValidationExecutionPorts]: import('./coding-validation-orchestration-contracts.mts').CodingValidationExecutionPorts[Key] }} */
  const ports = {
    acquire: async () => { calls.push('acquire'); },
    release: async () => { calls.push('release'); },
    captureIdentity: async kind => ({ commit: source.commit, environment,
      sourceHashes: Object.fromEntries([...new Set([...CODING_VALIDATION_SOURCE_PATHS[kind], ...CODING_VALIDATION_HOST_SOURCE_PATHS])]
        .map(path => [path, 'b'.repeat(64)])) }),
    run: async () => { calls.push('run'); return { exitCode: 0, signal: null, source }; },
  };
  /** @type {import('./coding-validation-host-contracts.mts').CodingValidationHostOptions | undefined} */ let configured;
  /** @type {typeof import('./coding-validation-host.mts').createCodingValidationHostPorts} */
  const createPorts = options => { calls.push('create'); configured = options; return ports; };
  return { calls, ports, source, createPorts, configuration: () => configured };
}

test('entry records failed actual source groups, complete remaining selection and private owned paths', async t => {
  const rootDirectory = await mkdtemp(join(tmpdir(), 'coding-profile-process-'));
  t.after(() => rm(rootDirectory, { recursive: true, force: true }));
  const f = fixture();
  const output = await runCodingValidationProfileEntry('full', { rootDirectory, createPorts: f.createPorts });
  assert.equal(output.report.profile, 'full');
  assert.equal(output.report.status, 'failed');
  assert.equal(output.report.exitCode, 1);
  assert.equal(output.report.execution.failure, 'source-oracle-failed');
  assert.equal(output.report.execution.requestedCaseIds.length, 49);
  assert.ok(output.report.execution.groups.slice(1).every(group => group.status === 'not-run'));
  assert.equal(output.report.planCompletionCertified, false);
  assert.deepEqual(output.report.humanAcceptance, { status: 'not-observed', caseIds: ['CG-MANUAL-CORE-001'] });
  assert.deepEqual(f.calls, ['create', 'acquire', 'run', 'release']);
  assert.equal(f.configuration()?.rootDirectory, rootDirectory);
  assert.equal(f.configuration()?.sourceKinds.length, 6);
  assert.equal((await stat(output.directory)).mode & 0o777, 0o700);
  const stored = await readFile(join(output.directory, 'report.json'), 'utf8');
  assert.deepEqual(JSON.parse(stored), output.report);
  assert.doesNotMatch(stored, /PRIVATE-PROCESS/);
  assert.equal(output.report.provenance?.commit, 'a'.repeat(40));
  assert.equal(output.report.provenance?.sourceHashes['package.json'], 'b'.repeat(64));
  assert.equal(output.report.provenance?.sourceHashes['apps/web/scripts/coding-validation-profile-entry.mts'], 'b'.repeat(64));
  assert.equal((await stat(join(output.directory, 'report.json'))).mode & 0o777, 0o600);
  const candidates = (await readdir(output.directory)).filter(name => name.startsWith('candidate-'));
  assert.equal(candidates.length, 1);
  /** @type {unknown} */ const candidate = JSON.parse(await readFile(join(output.directory, candidates[0], 'report.json'), 'utf8'));
  assert.ok(candidate && typeof candidate === 'object' && 'sourceOraclePassed' in candidate);
  assert.equal(candidate.sourceOraclePassed, false);
  assert.doesNotMatch(JSON.stringify(candidate), /PRIVATE-PROCESS/);
});

test('commit changes between otherwise complete source groups stop before running the next group', async t => {
  const rootDirectory = await mkdtemp(join(tmpdir(), 'coding-profile-drift-process-'));
  t.after(() => rm(rootDirectory, { recursive: true, force: true }));
  const f = fixture();
  f.source.passed = true;
  const original = f.ports.captureIdentity;
  let captures = 0;
  f.ports.captureIdentity = async kind => {
    const identity = await original(kind);
    return { ...identity, commit: ++captures >= 3 ? 'c'.repeat(40) : identity.commit };
  };
  const output = await runCodingValidationProfileEntry('full', { rootDirectory, createPorts: f.createPorts });
  assert.equal(output.report.status, 'failed');
  assert.equal(output.report.execution.groups[0]?.status, 'passed');
  assert.equal(output.report.execution.groups[1]?.failure, 'identity-read-failed');
  assert.equal(f.calls.filter(call => call === 'run').length, 1);
  assert.equal(output.report.provenance?.commit, 'a'.repeat(40));
});

test('unreviewed identity fields cannot enter public profile provenance or execute an owned source', async t => {
  const rootDirectory = await mkdtemp(join(tmpdir(), 'coding-profile-identity-process-'));
  t.after(() => rm(rootDirectory, { recursive: true, force: true }));
  const f = fixture();
  const original = f.ports.captureIdentity;
  f.ports.captureIdentity = async kind => {
    const identity = await original(kind);
    return { ...identity, sourceHashes: { ...identity.sourceHashes, 'PRIVATE-PROCESS-IDENTITY': 'b'.repeat(64) } };
  };
  const output = await runCodingValidationProfileEntry('full', { rootDirectory, createPorts: f.createPorts });
  assert.equal(output.report.status, 'failed');
  assert.equal(output.report.execution.failure, 'identity-read-failed');
  assert.equal(f.calls.filter(call => call === 'run').length, 0);
  assert.equal(output.report.provenance, null);
  assert.doesNotMatch(JSON.stringify(output), /PRIVATE-PROCESS/);
});

test('entry rejects unknown lifecycle commands and malformed profiles before creating resources', async t => {
  const rootDirectory = await mkdtemp(join(tmpdir(), 'coding-profile-invalid-process-'));
  t.after(() => rm(rootDirectory, { recursive: true, force: true }));
  const f = fixture();
  for (const value of [undefined, null, 'prepare', 'reset', '--fresh', 'all', { profile: 'full' }])
    await assert.rejects(runCodingValidationProfileEntry(value, { rootDirectory, createPorts: f.createPorts }), TypeError);
  assert.deepEqual(f.calls, []);
  assert.deepEqual(await readdir(rootDirectory), []);
});

test('entry passes cancellation to the original transport and retains its nonzero signal result', async t => {
  const rootDirectory = await mkdtemp(join(tmpdir(), 'coding-profile-abort-process-'));
  t.after(() => rm(rootDirectory, { recursive: true, force: true }));
  const f = fixture();
  const controller = new AbortController();
  controller.abort('SIGINT');
  f.ports.acquire = async () => { throw new Error('PRIVATE-PROCESS-ABORT'); };
  const output = await runCodingValidationProfileEntry('smoke', { rootDirectory, createPorts: f.createPorts, signal: controller.signal });
  assert.equal(f.configuration()?.signal, controller.signal);
  assert.equal(output.report.status, 'failed');
  assert.equal(output.report.exitCode, 130);
  assert.equal(output.report.interruption, 'SIGINT');
  assert.equal(output.report.execution.lifecycleReleased, true);
  assert.doesNotMatch(JSON.stringify(output), /PRIVATE-PROCESS/);
});

test('a cleanup error remains in the root profile report and never publishes raw exception messages', async t => {
  const rootDirectory = await mkdtemp(join(tmpdir(), 'coding-profile-cleanup-process-'));
  t.after(() => rm(rootDirectory, { recursive: true, force: true }));
  const f = fixture();
  f.ports.release = async () => { throw new Error('PRIVATE-PROCESS-CLEANUP'); };
  const output = await runCodingValidationProfileEntry('full', { rootDirectory, createPorts: f.createPorts });
  assert.equal(output.report.status, 'failed');
  assert.notEqual(output.report.exitCode, 0);
  assert.equal(output.report.execution.cleanupFailed, true);
  assert.doesNotMatch(JSON.stringify(output), /PRIVATE-PROCESS/);
});

test('the real process rejects absent, extra and lifecycle arguments without starting a stack or printing a raw error', () => {
  for (const args of [[], ['reset'], ['prepare'], ['--fresh'], ['smoke', '--fresh'], ['full', 'extra']]) {
    const child = spawnSync(process.execPath, [new URL('./coding-validation-profile-entry.mts', import.meta.url).pathname, ...args], {
      encoding: 'utf8', timeout: 10_000,
    });
    assert.equal(child.error, undefined);
    assert.equal(child.status, 1);
    assert.match(child.stderr, /usage|profile|coding:validation/i);
    assert.doesNotMatch(child.stdout + child.stderr, /e2e-stack|PRIVATE-PROCESS|\n\s+at /);
  }
});
