import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import test from 'node:test';
import { chromium } from '@playwright/test';
import { collectDisposedBrowserGarbage } from './leak-observer.mjs';
import { waitForBrowserQuiescence } from './browser-quiescence.ts';
import { assertIsolationPlateau } from './resource-isolation-oracle.mjs';

const root = resolve(import.meta.dirname, '../test-results/leak-observer');
await mkdir(root, { recursive: true });
const evidence = await mkdtemp(resolve(root, 'browser-'));
const digest = async file => createHash('sha256').update(await readFile(file)).digest('hex');
const report = { passed: false, observations: [], errors: [],
  harnessHash: await digest(import.meta.filename), observerHash: await digest(resolve(import.meta.dirname, 'leak-observer.mjs')) };

async function rss(connection) {
  const { processInfo } = await connection.send('SystemInfo.getProcessInfo');
  let total = 0;
  for (const process of processInfo) {
    try {
      const status = await readFile(`/proc/${process.id}/status`, 'utf8');
      const match = /^VmRSS:\s+(\d+)\s+kB/m.exec(status);
      assert.ok(match, 'Live browser memory unavailable');
      total += Number(match[1]) * 1024;
    } catch (error) { if (error.code !== 'ENOENT' && error.code !== 'ESRCH') throw error; }
  }
  assert.ok(total > 0);
  return total;
}

test('EMC-GC-CONTROL: live allocations survive and active workers prevent leak preparation', { timeout: 90_000 }, async () => {
  let browser;
  try {
    const memory = await readFile('/proc/meminfo', 'utf8');
    const total = Number(/MemTotal:\s+(\d+)/.exec(memory)?.[1]) * 1024;
    const available = Number(/MemAvailable:\s+(\d+)/.exec(memory)?.[1]) * 1024;
    assert.ok(available > Math.max(2 * 1024 ** 3, total * 0.15) + 512 * 1024 ** 2, 'OS headroom insufficient for observer control');
    browser = await chromium.launch({ channel: process.env.EMCEPTION_BROWSER_CHANNEL ?? 'chrome', headless: true,
      args: ['--disable-dev-shm-usage', '--no-sandbox'] });
    const browserConnection = await browser.newBrowserCDPSession();
    const context = await browser.newContext();
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    const metrics = await context.newCDPSession(page);
    await page.goto('about:blank');
    const settle = async () => {
      const nativeCpu = [];
      report.observations.push({ id: 'NATIVE-IDLE', samples: nativeCpu });
      await waitForBrowserQuiescence({ page, connection: browserConnection, now: () => performance.now(),
        sleep: milliseconds => page.waitForTimeout(milliseconds), observe: sample => nativeCpu.push(sample) });
    };
    await settle();
    await collectDisposedBrowserGarbage(page, metrics, browserConnection);
    const baseline = await rss(browserConnection);
    report.observations.push({ id: 'BASELINE', rss: baseline });
    await page.evaluate(() => {
      globalThis.retainedBuffer = new Uint8Array(256 * 1024 ** 2);
      globalThis.retainedWasm = new WebAssembly.Memory({ initial: 4096, maximum: 4096 });
      const wasm = new Uint8Array(globalThis.retainedWasm.buffer);
      for (let offset = 0; offset < wasm.length; offset += 4096) {
        globalThis.retainedBuffer[offset] = 23;
        wasm[offset] = 42;
      }
    });
    await settle();
    await collectDisposedBrowserGarbage(page, metrics, browserConnection);
    const retained = await rss(browserConnection);
    const values = await page.evaluate(() => [globalThis.retainedBuffer[0], new Uint8Array(globalThis.retainedWasm.buffer)[0],
      globalThis.retainedBuffer.byteLength, globalThis.retainedWasm.buffer.byteLength]);
    assert.deepEqual(values, [23, 42, 256 * 1024 ** 2, 256 * 1024 ** 2]);
    assert.ok(retained - baseline > 128 * 1024 ** 2, 'Observer hid physically touched reachable allocations');
    assert.throws(() => assertIsolationPlateau(Array.from({ length: 5 }, (_, cycle) => ({ cycle,
      rssBytes: cycle ? retained : baseline, workers: 0, listeners: 0, cleanupMs: 0 }))), /RSS/);
    report.observations.push({ id: 'REACHABLE-ARRAYBUFFER-WASM', rss: retained, growth: retained - baseline, values });
    await page.evaluate(() => { delete globalThis.retainedBuffer; delete globalThis.retainedWasm; });
    await settle();
    await collectDisposedBrowserGarbage(page, metrics, browserConnection);
    const released = await rss(browserConnection);
    assert.ok(retained - released > 128 * 1024 ** 2, 'Released control memory did not become reclaimable');
    report.observations.push({ id: 'RELEASED', rss: released, reclaimed: retained - released });
    await page.evaluate(() => {
      globalThis.heartbeats = 0;
      const url = URL.createObjectURL(new Blob(['setInterval(() => postMessage(1), 20)'], { type: 'text/javascript' }));
      globalThis.controlWorker = new Worker(url);
      URL.revokeObjectURL(url);
      globalThis.controlWorker.onmessage = () => globalThis.heartbeats++;
    });
    await page.waitForFunction(() => globalThis.heartbeats >= 2);
    const heartbeat = await page.evaluate(() => globalThis.heartbeats);
    await assert.rejects(settle(), /workers/);
    let observerCalls = 0;
    await assert.rejects(collectDisposedBrowserGarbage(page, { send: async method => {
      observerCalls++;
      return metrics.send(method);
    } }, { send: async (method, params) => {
      observerCalls++;
      return browserConnection.send(method, params);
    } }), /workers/);
    assert.equal(observerCalls, 0);
    assert.equal(page.workers().length, 1);
    await page.waitForFunction(before => globalThis.heartbeats > before, heartbeat);
    report.observations.push({ id: 'LIVE-WORKER-REFUSED', observerCalls, workers: page.workers().length, heartbeatContinues: true });
    await page.evaluate(() => { globalThis.controlWorker.terminate(); delete globalThis.controlWorker; });
    const deadline = Date.now() + 5000;
    while (page.workers().length && Date.now() < deadline) await page.waitForTimeout(25);
    assert.equal(page.workers().length, 0);
    await collectDisposedBrowserGarbage(page, metrics, browserConnection);
    assert.deepEqual(report.errors, []);
    report.passed = true;
  } catch (error) {
    report.errors.push(error.stack ?? String(error));
    throw error;
  } finally {
    await browser?.close();
    await writeFile(resolve(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(`[leak-observer] evidence: ${evidence}`);
  }
});
