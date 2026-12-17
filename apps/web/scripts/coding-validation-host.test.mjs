// @ts-check
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { CODING_VALIDATION_SOURCE_PATHS } from './coding-validation-evidence.mts';
import { CODING_VALIDATION_HOST_SOURCE_PATHS, captureCodingValidationIdentity, createCodingValidationHostPorts } from './coding-validation-host.mts';

const sourceKind = 'actual-host-coding-authoring';
const environment = { webBaseUrl: 'http://localhost:3000', apiBaseUrl: 'http://localhost:8080' };
/** @type {import('./coding-validation-orchestration-contracts.mts').CodingValidationExecutionGroup} */
const group = { sourceKind, requestedCaseIds: [], requiredSourceCaseIds: [] };

/** @param {string} mode */
function fixtureProgram(mode) {
  return `
import {writeFileSync} from 'node:fs';
writeFileSync(new URL('./worker.pid', import.meta.url), String(process.pid));
const mode = ${JSON.stringify(mode)};
const send = value => process.send?.(value);
const finish = (passed = true, code = 0) => process.send?.({type:'closed',cleanupPassed:passed}, () => process.exit(code));
process.on('SIGTERM', () => { if(mode !== 'wedged') finish(); });
process.on('message', message => {
  if(message.type === 'initialize') {
    if(mode === 'startup-timeout' || mode === 'wedged') return;
    if(mode === 'bad-ready') { send({type:'ready',password:'private-password'}); return; }
    if(mode === 'start-failed') { send({type:'failed'}); finish(true,1); return; }
    send({type:'ready'});
    if(mode === 'duplicate') send({type:'ready'});
    return;
  }
  if(message.type === 'run') {
    if(mode === 'exit') { process.exit(7); return; }
    if(mode === 'signal') { process.removeAllListeners('SIGTERM'); process.kill(process.pid,'SIGTERM'); return; }
    if(mode === 'run-timeout' || mode === 'wedged') return;
    if(mode === 'bad-result') { send({type:'result'}); return; }
    if(mode === 'wrong-message') { send({type:'untrusted',token:'private-token'}); return; }
    if(mode === 'no-cleanup') { process.exit(0); return; }
    console.log('private-token');
    send({type:'result',source:{kind:message.sourceKind,token:'private-token',complete:true}});
    return;
  }
  if(message.type === 'close') {
    if(mode === 'wedged') return;
    finish(mode !== 'bad-cleanup', mode === 'bad-cleanup' ? 3 : 0);
  }
});
setInterval(()=>{},1000);
`;
}

/** @param {string} mode
 * @param {(ports: import('./coding-validation-orchestration-contracts.mts').CodingValidationExecutionPorts, directory: string) => Promise<void>} check
 * @param {Partial<import('./coding-validation-host-contracts.mts').CodingValidationHostOptions>} [extra]
 */
async function fixture(mode, check, extra = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'coding-host-transport-'));
  const workerScript = join(directory, 'worker.mjs');
  await writeFile(workerScript, fixtureProgram(mode), { mode: 0o600 });
  const ports = createCodingValidationHostPorts({ environment, sourceKinds: [sourceKind],
    rootDirectory: directory, logDirectory: join(directory, 'logs'), workerScript,
    startupTimeoutMs: 2000, groupTimeoutMs: 2000, cleanupTimeoutMs: 2000, ...extra });
  try { await check(ports, directory); }
  finally {
    if (['exit', 'signal', 'no-cleanup', 'bad-cleanup', 'wedged'].includes(mode)) await assert.rejects(ports.release(), /cleanup/i);
    else await ports.release();
    if (!extra.signal?.aborted || mode !== 'normal') {
      const pid = Number(await readFile(join(directory, 'worker.pid'), 'utf8'));
      assert.throws(() => process.kill(pid, 0), error => error instanceof Error && 'code' in error && error.code === 'ESRCH');
    }
    await rm(directory, { recursive: true, force: true });
  }
}

test('real child handshake forwards complete raw evidence privately and closes idempotently', () => fixture('normal', async (ports, directory) => {
  await ports.acquire();
  const result = await ports.run(group);
  assert.deepEqual(result, { exitCode: 0, signal: null, source: { kind: sourceKind, token: 'private-token', complete: true } });
  await ports.release();
  await ports.release();
  const path = join(directory, 'logs', 'host.log');
  assert.match(await readFile(path, 'utf8'), /private-token/);
  assert.equal((await stat(path)).mode & 0o777, 0o600);
  assert.equal((await stat(dirname(path))).mode & 0o777, 0o700);
}));

test('transport refuses missing acquisition, concurrent acquisition and unowned host kinds', () => fixture('normal', async ports => {
  await assert.rejects(ports.run(group), /ready|acquir/i);
  await ports.acquire();
  await assert.rejects(ports.acquire(), /acquisition/i);
  await assert.rejects(ports.run({ ...group, sourceKind: 'actual-host-coding-solving' }), /owned|kind/i);
}));

test('an actual nonzero child exit cannot become a successful report or verified cleanup', () => fixture('exit', async ports => {
  await ports.acquire();
  assert.deepEqual(await ports.run(group), { exitCode: 7, signal: null, source: null });
  await assert.rejects(ports.release(), /cleanup/i);
}));

test('an actual process signal is retained and cannot certify clean teardown', () => fixture('signal', async ports => {
  await ports.acquire();
  assert.deepEqual(await ports.run(group), { exitCode: null, signal: 'SIGTERM', source: null });
  await assert.rejects(ports.release(), /cleanup/i);
}));

test('unexpected process exit zero without evidence still has no report and fails cleanup', () => fixture('no-cleanup', async ports => {
  await ports.acquire();
  assert.deepEqual(await ports.run(group), { exitCode: 0, signal: null, source: null });
  await assert.rejects(ports.release(), /cleanup/i);
}));

for (const mode of ['bad-ready', 'duplicate', 'bad-result', 'wrong-message']) {
  test(`protocol rejects ${mode} without exposing arbitrary child metadata`, () => fixture(mode, async ports => {
    let failure;
    try { await ports.acquire(); await ports.run(group); }
    catch (error) { failure = error; }
    assert.ok(failure instanceof Error);
    assert.doesNotMatch(failure.message, /private-|password|token/);
  }));
}

test('failed startup retains its failure but accepts independently confirmed cleanup', () => fixture('start-failed', async ports => {
  await assert.rejects(ports.acquire(), /startup|initializ/i);
  await ports.release();
}));

test('startup timeout is bounded and releases the partially acquired child', () => fixture('startup-timeout', async ports => {
  await assert.rejects(ports.acquire(), /timeout/i);
  await ports.release();
}, { startupTimeoutMs: 200 }));

test('group timeout stays a failure even when subsequent shutdown is clean', () => fixture('run-timeout', async ports => {
  await ports.acquire();
  await assert.rejects(ports.run(group), /timeout/i);
  await ports.release();
}, { groupTimeoutMs: 200 }));

test('negative cleanup acknowledgement rejects success', () => fixture('bad-cleanup', async ports => {
  await ports.acquire();
  assert.equal((await ports.run(group)).exitCode, 0);
  await assert.rejects(ports.release(), /cleanup/i);
}));

test('bounded force termination never certifies cleanup and leaves an unrelated process alive', async () => {
  const unrelated = spawn(process.execPath, ['--eval', 'setInterval(()=>{},1000)'], { stdio: 'ignore' });
  await once(unrelated, 'spawn');
  try {
    await fixture('wedged', async ports => {
      await assert.rejects(ports.acquire(), /timeout/i);
      const started = Date.now();
      await assert.rejects(ports.release(), /cleanup/i);
      assert.ok(Date.now() - started < 5000);
      assert.equal(unrelated.exitCode, null);
      assert.equal(unrelated.signalCode, null);
    }, { startupTimeoutMs: 200, cleanupTimeoutMs: 200 });
  } finally {
    const exited = once(unrelated, 'exit');
    unrelated.kill('SIGTERM');
    await exited;
  }
});

test('pre-aborted ownership is rejected without starting the child', () => {
  const signal = AbortSignal.abort(new Error('private-reason'));
  const ports = createCodingValidationHostPorts({ environment, sourceKinds: [sourceKind],
    rootDirectory: tmpdir(), logDirectory: join(tmpdir(), 'must-not-start-coding-host'), signal });
  return assert.rejects(ports.acquire(), error => error instanceof Error && !error.message.includes('private-reason'));
});

test('release before acquisition prevents a later unowned process start', async () => {
  const ports = createCodingValidationHostPorts({ environment, sourceKinds: [sourceKind],
    rootDirectory: tmpdir(), logDirectory: join(tmpdir(), 'must-not-start-coding-after-release') });
  await ports.release();
  await assert.rejects(ports.acquire(), /closed|acquisition/i);
});

test('the real worker rejects incompatible owned-stack ports before any lifecycle starts', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'coding-real-worker-preflight-'));
  const ports = createCodingValidationHostPorts({
    environment: { ...environment, webBaseUrl: 'http://localhost:3001' }, sourceKinds: [sourceKind],
    rootDirectory: resolve(import.meta.dirname, '../../..'), logDirectory: join(directory, 'logs'),
    startupTimeoutMs: 10_000, cleanupTimeoutMs: 2000,
  });
  try {
    await assert.rejects(ports.acquire(), /initializ|startup/i);
    await ports.release();
    assert.doesNotMatch(await readFile(join(directory, 'logs/host.log'), 'utf8'), /ERR_MODULE_NOT_FOUND|building API|docker/i);
  } finally { await ports.release(); await rm(directory, { recursive: true, force: true }); }
});

test('cancellation during a run requests owned cleanup without leaking its reason', async () => {
  const controller = new AbortController();
  await fixture('run-timeout', async ports => {
    await ports.acquire();
    const running = ports.run(group);
    controller.abort(new Error('private-abort-reason'));
    await assert.rejects(running, error => error instanceof Error && !error.message.includes('private-abort-reason'));
    await ports.release();
  }, { signal: controller.signal });
});

test('source capture uses the real current commit and unchanged evidence path registry', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'coding-host-identity-'));
  try {
    execFileSync('git', ['init', '--quiet', directory]);
    execFileSync('git', ['-C', directory, '-c', 'user.name=Transport test', '-c', 'user.email=transport@qgs.test',
      'commit', '--quiet', '--allow-empty', '--no-gpg-sign', '-m', 'fixture']);
    /** @type {Record<string, string>} */
    const hashes = {};
    for (const path of new Set([...CODING_VALIDATION_SOURCE_PATHS[sourceKind], ...CODING_VALIDATION_HOST_SOURCE_PATHS])) {
      await mkdir(dirname(join(directory, path)), { recursive: true });
      await writeFile(join(directory, path), `current:${path}`);
      hashes[path] = createHash('sha256').update(`current:${path}`).digest('hex');
    }
    const identity = await captureCodingValidationIdentity(directory, environment, sourceKind);
    assert.deepEqual(identity, {
      commit: execFileSync('git', ['-C', directory, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
      environment, sourceHashes: hashes,
    });
    const path = CODING_VALIDATION_SOURCE_PATHS[sourceKind][0];
    assert.ok(path);
    await writeFile(join(directory, path), 'changed');
    assert.notDeepEqual(await captureCodingValidationIdentity(directory, environment, sourceKind), identity);
    await rm(join(directory, path));
    await assert.rejects(captureCodingValidationIdentity(directory, environment, sourceKind));
    await assert.rejects(captureCodingValidationIdentity(directory,
      { ...environment, apiBaseUrl: 'https://remote.invalid' }, sourceKind));
  } finally { await rm(directory, { recursive: true, force: true }); }
});
