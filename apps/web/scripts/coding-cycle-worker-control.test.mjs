// @ts-check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { access, copyFile, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { assertUnshadowedCodeWorkerFaultControls, createCoreCodingWorkerControl } from './coding-cycle-worker-control.mts';
import * as workerControls from './coding-cycle-worker-control.mts';

const idle = { webBaseUrl: 'http://localhost:38379', apiBaseUrl: 'http://localhost:38380' };

test('a clean checkout does not need an ignored .env to run the owned proof', async () => {
  assert.equal(typeof workerControls.assertCodeWorkerEnvironmentFile, 'function');
  const directory = await mkdtemp(join(tmpdir(), 'coding-clean-environment-'));
  try {
    const path = join(directory, '.env');
    await workerControls.assertCodeWorkerEnvironmentFile(path);
    await assert.rejects(access(path));
    await writeFile(path, 'AI__Enabled=false\n');
    await workerControls.assertCodeWorkerEnvironmentFile(path);
    for (const key of ['BrowserDirectory', 'BrowserChannel']) {
      await writeFile(path, `CodeGradingWorker__${key}=conflicting-value\n`);
      await assert.rejects(workerControls.assertCodeWorkerEnvironmentFile(path), /cannot override browser controls/);
    }
    await assert.rejects(workerControls.assertCodeWorkerEnvironmentFile(directory));
  } finally { await rm(directory, { recursive: true }); }
});

/** @param {(worker: string) => Promise<void>} check */
async function fixture(check) {
  const directory = await mkdtemp(join(tmpdir(), 'coding-worker-control-test-'));
  const worker = join(directory, 'worker.mjs');
  await writeFile(worker, 'process.stdout.write("real worker fixture");\n', { mode: 0o600 });
  try { await check(worker); }
  finally { await rm(directory, { recursive: true }); }
}

test('owned browser dependency directory preserves the selected real worker', () => fixture(async (worker) => {
  const original = await readFile(worker);
  const control = await createCoreCodingWorkerControl(worker, idle);
  try {
    assert.equal(control.scriptPath, worker);
    assert.notEqual(control.browserDirectory, dirname(worker));
    assert.equal((await stat(control.browserDirectory)).mode & 0o777, 0o700);
    const result = spawnSync(process.execPath, [control.scriptPath], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, 'real worker fixture');
    assert.deepEqual(await readFile(worker), original);
  } finally { await control.close(); }
  await assert.rejects(access(control.browserDirectory));
  await control.close();
}));

test('unavailability removes only the owned empty directory and restores it', () => fixture(async (worker) => {
  const control = await createCoreCodingWorkerControl(worker, idle);
  try {
    const expected = await readFile(control.scriptPath);
    const observed = await control.unavailable(async () => {
      await assert.rejects(access(control.browserDirectory));
      await access(worker);
      return 'actual observation';
    });
    assert.equal(observed, 'actual observation');
    assert.deepEqual(await readFile(control.scriptPath), expected);
    assert.ok((await stat(control.browserDirectory)).isDirectory());
  } finally { await control.close(); }
}));

test('failed observations restore the dependency directory and preserve the original error', () => fixture(async (worker) => {
  const control = await createCoreCodingWorkerControl(worker, idle);
  try {
    const expected = await readFile(control.scriptPath);
    const failure = new Error('observation failed');
    await assert.rejects(control.unavailable(async () => { throw failure; }), (error) => error === failure);
    assert.deepEqual(await readFile(control.scriptPath), expected);
    assert.ok((await stat(control.browserDirectory)).isDirectory());
  } finally { await control.close(); }
}));

test('fault control rejects reentrancy, nonempty directories and use after cleanup', () => fixture(async (worker) => {
  const control = await createCoreCodingWorkerControl(worker, idle);
  try {
    await control.unavailable(async () => {
      await assert.rejects(control.unavailable(async () => undefined), /already active/);
    });
    await writeFile(join(control.browserDirectory, 'unexpected-cache-file'), 'changed directory');
    await assert.rejects(control.unavailable(async () => undefined), /no longer empty/);
  } finally { await control.close(); }
  await assert.rejects(control.unavailable(async () => undefined), /closed/);
}));

test('an occupied stack is refused without stopping its listener', () => fixture(async (worker) => {
  const server = createServer();
  await new Promise((ready) => server.listen(0, '127.0.0.1', () => ready(undefined)));
  try {
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    await assert.rejects(createCoreCodingWorkerControl(worker, { ...idle, apiBaseUrl: `http://localhost:${address.port}` }), /idle API\/web ports/);
    assert.ok(server.listening);
    await access(worker);
  } finally { await new Promise((done) => server.close(() => done(undefined))); }
}));

test('remote origins and non-worker targets are refused', () => fixture(async (worker) => {
  await assert.rejects(createCoreCodingWorkerControl(worker, { ...idle, apiBaseUrl: 'https://example.com' }));
  const other = join(dirname(worker), 'other.mjs');
  await writeFile(other, '');
  await assert.rejects(createCoreCodingWorkerControl(other, idle));
}));

test('shadowing deployment settings fail before a real host proof, without inspecting credentials', () => {
  assert.doesNotThrow(() => assertUnshadowedCodeWorkerFaultControls('OTHER_KEY=private\n# CodeGradingWorker__BrowserDirectory=comment\n'));
  for (const text of ['CodeGradingWorker__BrowserDirectory=anything', ' codegradingworker__browserchannel = chrome']) {
    assert.throws(() => assertUnshadowedCodeWorkerFaultControls(text), /cannot override browser controls/);
  }
});

test('fault-control units run from an isolated tree without a private root .env', () => fixture(async (worker) => {
  const scripts = join(dirname(worker), 'apps/web/scripts');
  await mkdir(scripts, { recursive: true });
  const isolated = join(scripts, 'coding-cycle-worker-control.mts');
  await copyFile(new URL('./coding-cycle-worker-control.mts', import.meta.url), isolated);
  const source = `import { createCoreCodingWorkerControl } from ${JSON.stringify(pathToFileURL(isolated).href)};
const control = await createCoreCodingWorkerControl(${JSON.stringify(worker)}, ${JSON.stringify(idle)});
await control.close();`;
  const result = spawnSync(process.execPath, ['--input-type=module', '--eval', source], {
    encoding: 'utf8', env: { PATH: process.env.PATH },
  });
  assert.equal(result.error, undefined, 'The isolated unit child must actually start.');
  assert.equal(result.signal, null, 'The isolated unit child must not be terminated.');
  assert.equal(result.stderr, '', 'The isolated controller must not read an absent root .env.');
  assert.equal(result.status, 0, 'Isolated unit execution must not require a root .env.');
}));
