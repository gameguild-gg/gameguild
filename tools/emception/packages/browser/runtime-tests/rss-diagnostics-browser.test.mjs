import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import test from 'node:test';
import { chromium } from '@playwright/test';
import { collectDisposedBrowserGarbage } from './leak-observer.mjs';
import { readResidentProcesses } from './rss-diagnostics.mjs';
import { startResidentTrace } from './rss-trace.mjs';
import { readWasmMemories } from './resource-isolation-oracle.mjs';

const evidenceRoot = resolve(import.meta.dirname, '../test-results/rss-diagnostics');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const digest = async file => createHash('sha256').update(await readFile(file)).digest('hex');
const report = { passed: false, productionRepair: false, observations: [], errors: [],
  harnessHash: await digest(import.meta.filename),
  sourceHashes: Object.fromEntries(await Promise.all(['rss-diagnostics-contract.ts', 'rss-diagnostics.mjs', 'rss-trace.mjs', 'leak-observer.mjs', 'resource-isolation-contract.ts', 'resource-isolation-oracle.mjs']
    .map(async file => [file, await digest(resolve(import.meta.dirname, file))]))) };

test('EMC-RSS-DIAGNOSTICS: live allocations and workers survive read-only observation', { timeout: 90_000 }, async () => {
  let browser;
  let trace;
  let browserConnection;
  let traceStopped = false;
  try {
    const memory = await readFile('/proc/meminfo', 'utf8');
    const total = Number(/MemTotal:\s+(\d+)/.exec(memory)?.[1]) * 1024;
    const available = Number(/MemAvailable:\s+(\d+)/.exec(memory)?.[1]) * 1024;
    assert.ok(available > Math.max(2 * 1024 ** 3, total * 0.15) + 512 * 1024 ** 2, 'Insufficient OS headroom for resource controls');
    browser = await chromium.launch({ channel: process.env.EMCEPTION_BROWSER_CHANNEL ?? 'chrome', headless: true,
      chromiumSandbox: process.getuid?.() !== 0, args: ['--disable-dev-shm-usage'] });
    report.browserVersion = browser.version();
    browserConnection = await browser.newBrowserCDPSession();
    const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false });
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    const connection = await context.newCDPSession(page);
    await page.goto('about:blank');
    trace = await startResidentTrace(browserConnection);
    const snapshot = async id => {
      const { processInfo } = await browserConnection.send('SystemInfo.getProcessInfo');
      const processes = await readResidentProcesses(processInfo);
      const rss = processes.reduce((sum, process) => sum + process.mappings.reduce((bytes, mapping) => bytes + mapping.rssBytes, 0), 0);
      const value = { id, rss, workers: page.workers().length, heap: await connection.send('Runtime.getHeapUsage'),
        memories: await readWasmMemories(connection) };
      report.observations.push(value);
      return value;
    };
    await collectDisposedBrowserGarbage(page, connection, browserConnection);
    const baseline = await snapshot('BASELINE');
    await page.evaluate(async () => {
      await WebAssembly.compile(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]));
      globalThis.retainedBuffer = new Uint8Array(256 * 1024 ** 2);
      globalThis.retainedWasm = new WebAssembly.Memory({ initial: 4096, maximum: 4096 });
      const wasm = new Uint8Array(globalThis.retainedWasm.buffer);
      for (let offset = 0; offset < wasm.length; offset += 4096) {
        globalThis.retainedBuffer[offset] = 23;
        wasm[offset] = 42;
      }
    });
    await collectDisposedBrowserGarbage(page, connection, browserConnection);
    const retained = await snapshot('REACHABLE-ARRAYBUFFER-WASM');
    assert.deepEqual(retained.memories, [{ byteLength: 256 * 1024 ** 2, shared: false }]);
    assert.ok(retained.rss - baseline.rss > 128 * 1024 ** 2, 'Diagnostics concealed physically touched reachable memory');
    assert.deepEqual(await page.evaluate(() => [globalThis.retainedBuffer[0], new Uint8Array(globalThis.retainedWasm.buffer)[0],
      globalThis.retainedBuffer.length, globalThis.retainedWasm.buffer.byteLength]), [23, 42, 256 * 1024 ** 2, 256 * 1024 ** 2]);
    await page.evaluate(() => { delete globalThis.retainedBuffer; delete globalThis.retainedWasm; });
    await collectDisposedBrowserGarbage(page, connection, browserConnection);
    const released = await snapshot('RELEASED');
    assert.deepEqual(released.memories, [], 'Diagnostic query retained a released WASM memory');
    assert.ok(retained.rss - released.rss > 128 * 1024 ** 2, 'Released diagnostic control memory was not reclaimed');

    await page.evaluate(() => {
      globalThis.heartbeats = 0;
      const url = URL.createObjectURL(new Blob(['setInterval(() => postMessage(1), 20)'], { type: 'text/javascript' }));
      globalThis.controlWorker = new Worker(url);
      URL.revokeObjectURL(url);
      globalThis.controlWorker.onmessage = () => globalThis.heartbeats++;
    });
    await page.waitForFunction(() => globalThis.heartbeats >= 2);
    const before = await page.evaluate(() => globalThis.heartbeats);
    await snapshot('LIVE-WORKER-UNTOUCHED');
    assert.equal(page.workers().length, 1);
    await page.waitForFunction(value => globalThis.heartbeats > value, before);
    await assert.rejects(collectDisposedBrowserGarbage(page, connection, browserConnection), /workers/);
    assert.equal(page.workers().length, 1);
    await page.evaluate(() => { globalThis.controlWorker.terminate(); delete globalThis.controlWorker; });
    const deadline = Date.now() + 5000;
    while (page.workers().length && Date.now() < deadline) await page.waitForTimeout(25);
    assert.equal(page.workers().length, 0);
    const { stream } = await trace.stop();
    traceStopped = true;
    let text = '';
    for (;;) {
      const chunk = await browserConnection.send('IO.read', { handle: stream });
      text += chunk.base64Encoded ? Buffer.from(chunk.data, 'base64').toString('utf8') : chunk.data;
      if (chunk.eof) break;
    }
    await browserConnection.send('IO.close', { handle: stream });
    await writeFile(resolve(evidence, 'native-trace.json'), text);
    const native = JSON.parse(text);
    assert.ok(native.traceEvents.some(event => /wasm/i.test(event.name)), 'Native WASM trace is empty');
    assert.ok(native.traceEvents.some(event => /Worker/.test(event.name)), 'Native worker trace is empty');
    report.traceEvents = native.traceEvents.length;
    assert.deepEqual(report.errors, []);
    report.passed = true;
  } catch (error) {
    report.errors.push(error.stack ?? String(error));
    throw error;
  } finally {
    if (trace && !traceStopped) {
      try {
        const { stream } = await trace.stop();
        await browserConnection.send('IO.close', { handle: stream });
      } catch (error) { report.errors.push(`Trace cleanup: ${String(error)}`); }
    }
    try { await browser?.close(); }
    finally {
      await writeFile(resolve(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
      console.log(`[emception-rss] evidence: ${evidence}`);
    }
  }
});
