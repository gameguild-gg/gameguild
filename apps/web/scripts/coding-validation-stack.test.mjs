// @ts-check
import assert from 'node:assert/strict';
import childProcess from 'node:child_process';
import { EventEmitter } from 'node:events';
import { syncBuiltinESMExports } from 'node:module';
import { mock, test } from 'node:test';
import { startStackSupervisor } from '../../../scripts/e2e-stack.mjs';

class OwnedDev extends EventEmitter {
  /** @type {number | null} */
  exitCode = null;
  pid = 12345;
  /** @type {NodeJS.Signals[]} */
  signals = [];
  /** @param {NodeJS.Signals} signal */
  kill(signal) {
    this.signals.push(signal);
    this.exitCode = 0;
    queueMicrotask(() => this.emit('exit', 0, null));
    return true;
  }
}

/** @param {boolean} healthy
 * @param {(dev: OwnedDev, starts: () => number) => Promise<void>} check
 */
async function fixture(healthy, check) {
  const dev = new OwnedDev();
  let starts = 0;
  let now = 0;
  mock.method(childProcess, 'spawnSync', () => ({ status: 0 }));
  mock.method(childProcess, 'spawn', () => { starts++; return dev; });
  mock.method(globalThis, 'fetch', async () => new Response(null, { status: healthy ? 200 : 503 }));
  mock.method(Date, 'now', () => { now += 600_001; return now; });
  syncBuiltinESMExports();
  try { await check(dev, () => starts); }
  finally { mock.restoreAll(); syncBuiltinESMExports(); }
}

test('partial stack startup failure stops only its acquired dev process before rejecting', () => fixture(false, async (dev, starts) => {
  await assert.rejects(startStackSupervisor(), /timed out/);
  assert.equal(starts(), 1);
  assert.deepEqual(dev.signals, ['SIGTERM']);
}));

test('early cleanup ownership is available before readiness and remains idempotent', () => fixture(false, async dev => {
  /** @type {(() => Promise<void>) | undefined} */
  let stop;
  await assert.rejects(startStackSupervisor(value => { stop = value; }), /timed out/);
  assert.ok(stop);
  await stop();
  await stop();
  assert.deepEqual(dev.signals, ['SIGTERM']);
}));

test('a reused healthy stack is never signalled by cleanup ownership', () => fixture(true, async (dev, starts) => {
  const stop = await startStackSupervisor();
  await stop();
  await stop();
  assert.equal(starts(), 0);
  assert.deepEqual(dev.signals, []);
}));
