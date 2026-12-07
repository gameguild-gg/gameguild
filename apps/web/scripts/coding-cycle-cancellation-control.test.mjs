// @ts-check
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { observeCoreRequestCancellation } from './coding-cycle-cancellation-control.mts';

/** Synthetic process topology qualifies the observer, not real Code execution.
 * @param {'normal' | 'no-browser' | 'linger-browser' | 'retitled-browser' | 'unrelated-marker' | 'eval-marker'} mode
 * @param {(fixture: {script: string, start: (signal?: AbortSignal) => Promise<never>}) => Promise<void>} check
 */
async function fixture(mode, check) {
  const directory = await mkdtemp(join(tmpdir(), 'coding-cancel-control-'));
  const script = join(directory, 'worker.mjs');
  const chrome = join(directory, 'chrome');
  await symlink(process.execPath, chrome);
  const rendererCode = "process.title='chrome --type=renderer --owned-fixture';setInterval(()=>{},1000);";
  const browserCode = mode === 'eval-marker'
    ? "const diagnostic='chrome --type=renderer --owned-fixture';setInterval(()=>{},1000);"
    : mode === 'retitled-browser'
    ? `const {spawn}=require('node:child_process');const renderer=spawn(process.execPath,['--eval',${JSON.stringify(rendererCode)}],{stdio:'ignore'});process.once('SIGTERM',()=>{renderer.once('exit',()=>process.exit(0));renderer.kill('SIGTERM');});setInterval(()=>{},1000);`
    : 'setInterval(()=>{},1000)';
  await writeFile(script, `import {spawn} from 'node:child_process';
const mode=${JSON.stringify(mode)};
const child=mode==='no-browser'?undefined:spawn(${JSON.stringify(chrome)},['--eval',${JSON.stringify(browserCode)},...(['retitled-browser','eval-marker'].includes(mode)?[]:['--',mode==='unrelated-marker'?'--not-renderer=--type=renderer':'--type=renderer'])],{stdio:'ignore'});
if(child) process.stdout.write(String(child.pid)+'\\n');
process.once('SIGTERM',()=>{if(child && mode!=='linger-browser'){child.once('exit',()=>process.exit(0));child.kill('SIGTERM');}else process.exit(0);});
setInterval(()=>{},1000);
`, { mode: 0o600 });
  /** @type {import('node:child_process').ChildProcess | undefined} */
  let worker;
  /** @type {number | undefined} */
  let browser;
  /** @param {AbortSignal} [signal] @returns {Promise<never>} */
  const start = (signal) => {
    worker = spawn(process.execPath, [script], { stdio: ['ignore', 'pipe', 'inherit'] });
    worker.stdout?.once('data', (value) => { browser = Number(String(value).trim()); });
    return new Promise((_resolve, reject) => {
      worker?.once('error', reject);
      signal?.addEventListener('abort', () => { worker?.kill('SIGTERM'); reject(signal.reason); }, { once: true });
    });
  };
  try { await check({ script, start }); }
  finally {
    if (worker && worker.exitCode === null && worker.signalCode === null) {
      const stopped = once(worker, 'exit');
      worker.kill('SIGTERM');
      await stopped;
    }
    if (browser) {
      try { process.kill(browser, 'SIGTERM'); }
      catch (error) { if (!(error instanceof Error) || !('code' in error) || error.code !== 'ESRCH') throw error; }
    }
    await rm(directory, { recursive: true });
  }
}

test('cancellation waits for the exact owned worker/browser, then observes their cleanup without sending signals', () => fixture('normal', async ({ script, start }) => {
  const unrelated = spawn(process.execPath, ['--eval', 'setInterval(()=>{},1000)'], { stdio: 'ignore' });
  await once(unrelated, 'spawn');
  try {
    const result = await observeCoreRequestCancellation(script, start);
    assert.deepEqual(result, { requestAborted: true, workerStartedBeforeAbort: true, browserStartedBeforeAbort: true,
      observedOwnedProcesses: 2, survivingOwnedProcesses: 0 });
    assert.equal(unrelated.exitCode, null);
    assert.equal(unrelated.signalCode, null);
    assert.doesNotMatch(JSON.stringify(result), /pid|args|path|cookie|token/i);
  } finally { const stopped = once(unrelated, 'exit'); unrelated.kill('SIGTERM'); await stopped; }
}));

test('a receipt before owned startup cannot certify cancellation', () => fixture('normal', async ({ script }) => {
  await assert.rejects(observeCoreRequestCancellation(script, async () => ({ receipt: true })), /settled before/);
}));

test('retitled renderer metadata still requires the actual owned browser ancestor and complete cleanup', () => fixture('retitled-browser', async ({ script, start }) => {
  const result = await observeCoreRequestCancellation(script, start, { startupMs: 1000, cleanupMs: 1000 });
  assert.equal(result.browserStartedBeforeAbort, true);
  assert.equal(result.observedOwnedProcesses, 3);
  assert.equal(result.survivingOwnedProcesses, 0);
}));

test('an unrelated request error cannot certify cancellation', () => fixture('normal', async ({ script }) => {
  await assert.rejects(observeCoreRequestCancellation(script, async () => { throw new Error('not an abort'); }), /settled before/);
}));

test('a worker without an owned browser cannot certify cancellation', () => fixture('no-browser', async ({ script, start }) => {
  await assert.rejects(observeCoreRequestCancellation(script, start, { startupMs: 1000, cleanupMs: 1000 }), /did not start/);
}));

test('a substring in an unrelated argument cannot substitute for a renderer flag', () => fixture('unrelated-marker', async ({ script, start }) => {
  await assert.rejects(observeCoreRequestCancellation(script, start, { startupMs: 1000, cleanupMs: 1000 }), /did not start/);
}));

test('renderer text embedded in an eval source cannot substitute for an actual renderer process', () => fixture('eval-marker', async ({ script, start }) => {
  await assert.rejects(observeCoreRequestCancellation(script, start, { startupMs: 1000, cleanupMs: 1000 }), /did not start/);
}));

test('an orphaned owned browser fails cleanup rather than being hidden or killed by the observer', () => fixture('linger-browser', async ({ script, start }) => {
  await assert.rejects(observeCoreRequestCancellation(script, start, { startupMs: 5000, cleanupMs: 1000 }), /left an observed owned/);
}));

test('an already running matching worker is refused before dispatch without stopping it', () => fixture('no-browser', async ({ script, start }) => {
  void start();
  let dispatched = false;
  await assert.rejects(observeCoreRequestCancellation(script, async () => { dispatched = true; }), /previous owned worker/);
  assert.equal(dispatched, false);
}));
