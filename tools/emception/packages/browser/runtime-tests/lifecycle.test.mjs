import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, realpath, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import test from 'node:test';
import { chromium } from '@playwright/test';
import { build } from 'vite';
import { LIFECYCLE_LIMITS } from './lifecycle-contracts.ts';
import { assertCancelledRun, assertNativeCycle, assertUnbootedHost, assertWarmedCycles } from './lifecycle-oracle.mjs';

const root = resolve(import.meta.dirname, '..');
const assets = await realpath(resolve(root, '../../artifacts/toolchain/release/cdn'));
const evidenceRoot = resolve(root, 'test-results/lifecycle');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const output = resolve(evidence, 'runtime');
const digest = async file => createHash('sha256').update(await readFile(file)).digest('hex');
const report = {
  candidateOnly: true, passed: false, sameDocument: true, forcedPageGc: true,
  forcedWorkerGc: false, limits: LIFECYCLE_LIMITS, observations: [], samples: [],
  cleanup: [], errors: [], minAvailableBytes: null,
  manifestHash: await digest(resolve(assets, 'manifest.json')),
  harnessHash: await digest(import.meta.filename),
  proofHashes: Object.fromEntries(await Promise.all(['lifecycle-contracts.ts', 'lifecycle-oracle.mjs', 'lifecycle-entry.ts']
    .map(async file => [file, await digest(resolve(import.meta.dirname, file))]))),
  sdkHashes: Object.fromEntries(await Promise.all(['createEmception.js', 'worker-client.js', 'worker-entry.js', 'tool-runner.js', 'presets.js']
    .map(async file => [file, await digest(resolve(root, 'dist', file))]))),
};
const persist = () => writeFile(resolve(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
await persist();

await build({ configFile: false, root, base: '/runtime/', publicDir: false,
  plugins: [{ name: 'independent-built-lifecycle', transform(_code, id) {
    assert.ok(!/[\\/](?:apps|packages[\\/]features)[\\/]/.test(id), 'Native lifecycle proof imported product code');
    assert.ok(!/packages[\\/](?:core|browser|xterm|ide)[\\/]src[\\/].*\.(?:ts|tsx|js|mjs)$/.test(id), 'Native lifecycle proof bypassed public built packages');
  } }],
  build: { outDir: output, target: 'es2022', minify: false,
    lib: { entry: resolve(import.meta.dirname, 'lifecycle-entry.ts'), formats: ['es'], fileName: () => 'lifecycle.js' } },
  worker: { format: 'es' },
});

const assetRequests = [];
const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (pathname === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><title>Native lifecycle proof</title><body><main>Native lifecycle proof</main></body></html>');
      return;
    }
    if (pathname === '/favicon.ico') { response.writeHead(204).end(); return; }
    const prefix = ['/runtime/', '/cdn/'].find(value => pathname.startsWith(value));
    if (!prefix) { response.writeHead(404).end(); return; }
    const directory = prefix === '/runtime/' ? output : assets;
    if (directory === assets) assetRequests.push(pathname);
    const file = await realpath(resolve(directory, decodeURIComponent(pathname.slice(prefix.length))));
    if (!file.startsWith(directory + sep)) { response.writeHead(403).end(); return; }
    response.setHeader('Content-Type', ({ '.js': 'text/javascript', '.mjs': 'text/javascript',
      '.json': 'application/json', '.wasm': 'application/wasm' })[extname(file)] ?? 'application/octet-stream');
    response.end(await readFile(file));
  } catch { response.writeHead(404).end(); }
});

async function within(operation, milliseconds, label) {
  let timer;
  try {
    return await Promise.race([operation, new Promise((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} exceeded ${milliseconds}ms`)), milliseconds);
    })]);
  } finally { clearTimeout(timer); }
}

async function headroom() {
  const memory = await readFile('/proc/meminfo', 'utf8');
  const total = Number(/MemTotal:\s+(\d+)/.exec(memory)?.[1]) * 1024;
  const available = Number(/MemAvailable:\s+(\d+)/.exec(memory)?.[1]) * 1024;
  assert.ok(Number.isFinite(total) && total > 0 && Number.isFinite(available) && available > 0, 'OS memory metrics unavailable');
  const reserve = Math.max(2 * 1024 ** 3, total * 0.15);
  report.minAvailableBytes = Math.min(report.minAvailableBytes ?? available, available);
  assert.ok(available > reserve, 'Insufficient OS memory headroom for native lifecycle proof');
}

async function browserRss(connection) {
  const { processInfo } = await connection.send('SystemInfo.getProcessInfo');
  assert.ok(processInfo.length > 0, 'Browser process metrics unavailable');
  let rss = 0;
  for (const process of processInfo) {
    let status;
    try { status = await readFile(`/proc/${process.id}/status`, 'utf8'); }
    catch (error) { if (error.code === 'ENOENT' || error.code === 'ESRCH') continue; throw error; }
    const bytes = Number(/^VmRSS:\s+(\d+)\s+kB/m.exec(status)?.[1]) * 1024;
    assert.ok(Number.isFinite(bytes) && bytes > 0, 'Live browser RSS unavailable');
    rss += bytes;
  }
  assert.ok(rss > 0, 'Browser RSS could not be measured');
  return rss;
}

async function listenerDetails(connection) {
  const group = 'native-lifecycle-listeners';
  const details = [];
  const inspect = async (objectId, owner) => {
    const { listeners } = await connection.send('DOMDebugger.getEventListeners', { objectId });
    for (const listener of listeners) details.push({ owner, type: listener.type,
      scriptId: listener.scriptId, lineNumber: listener.lineNumber, columnNumber: listener.columnNumber,
      handler: listener.handler?.description, once: listener.once });
  };
  try {
    for (const expression of ['window', 'document']) {
      const { result } = await connection.send('Runtime.evaluate', { expression, objectGroup: group });
      assert.ok(result.objectId, 'Listener target unavailable');
      await inspect(result.objectId, expression);
    }
    for (const expression of ['Worker.prototype', 'AbortSignal.prototype', 'MessagePort.prototype']) {
      const { result } = await connection.send('Runtime.evaluate', { expression, objectGroup: group });
      assert.ok(result.objectId, 'Listener prototype unavailable');
      const { objects } = await connection.send('Runtime.queryObjects', { prototypeObjectId: result.objectId, objectGroup: group });
      const { result: properties } = await connection.send('Runtime.getProperties', { objectId: objects.objectId, ownProperties: true });
      for (const item of properties) if (/^\d+$/.test(item.name) && item.value?.objectId) {
        await inspect(item.value.objectId, `${expression}:${item.name}`);
      }
    }
    return details;
  } finally { await connection.send('Runtime.releaseObjectGroup', { objectGroup: group }); }
}

test('EMC-LIFE-NATIVE: warmed builds, cancellation, replacement and resource ownership', { timeout: 600_000 }, async () => {
  let browser;
  let context;
  let monitor;
  let checking;
  let guardFailure;
  const workers = new Map();
  let sequence = 0;
  let peakWorkers = 0;
  try {
    await headroom();
    await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    browser = await chromium.launch({ channel: process.env.EMCEPTION_BROWSER_CHANNEL ?? 'chrome', headless: true,
      chromiumSandbox: process.getuid?.() !== 0, args: ['--disable-dev-shm-usage'] });
    monitor = setInterval(() => {
      if (checking || guardFailure) return;
      checking = headroom().catch(async error => {
        guardFailure = error instanceof Error ? error.message : String(error);
        report.headroomFailure = guardFailure;
        try { await browser?.close(); }
        catch (cause) { report.guardCleanupFailure = String(cause); }
      }).finally(() => { checking = undefined; });
    }, 1000);
    const browserMetrics = await browser.newBrowserCDPSession();
    context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false });
    await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await context.routeWebSocket('**/*', socket => socket.close());
    const page = await context.newPage();
    page.on('worker', worker => {
      workers.set(worker, ++sequence);
      peakWorkers = Math.max(peakWorkers, workers.size);
      worker.on('close', () => workers.delete(worker));
    });
    page.on('pageerror', error => report.errors.push(error.message));
    const metrics = await context.newCDPSession(page);
    await page.goto(origin);
    await page.evaluate(() => {
      window.hostTicks = 0;
      window.addEventListener('native-proof-host', () => { window.hostTicks++; });
    });
    const snapshot = async () => {
      await headroom();
      await metrics.send('HeapProfiler.collectGarbage');
      await page.waitForTimeout(200);
      const dom = await metrics.send('Memory.getDOMCounters');
      const heap = await metrics.send('Runtime.getHeapUsage');
      return { rssBytes: await browserRss(browserMetrics), pageHeapBytes: heap.usedSize,
        documents: dom.documents, nodes: dom.nodes, listeners: dom.jsEventListeners,
        workers: [...workers.values()] };
    };
    const unloaded = await snapshot();
    await page.waitForFunction(() => true);
    const automated = await snapshot();
    await page.evaluate(async () => { await import('/runtime/lifecycle.js'); });
    report.beforeBoot = await snapshot();
    report.hostControl = { unloaded, automated, imported: report.beforeBoot, cdnRequests: assetRequests.length };
    assertUnbootedHost(report.hostControl);
    report.beforeListeners = await listenerDetails(metrics);
    const create = async session => {
      await headroom();
      await within(page.evaluate(async id => {
        const { createNativeLifecycleSession } = await import('/runtime/lifecycle.js');
        window.current = await createNativeLifecycleSession(id);
      }, session), LIFECYCLE_LIMITS.preparationMs, 'SDK boot');
      assert.equal(workers.size, 1, 'Session must own exactly one worker');
      for (const worker of workers.keys()) {
        assert.match(worker.url(), /\/worker-entry-[^/]+\.js$/);
        assert.equal(await worker.evaluate(() => self.name), 'emception-toolchain-headless');
      }
    };
    const compile = async (cycle, session = 1) => {
      const result = await within(page.evaluate(value => window.current.compile(value), cycle),
        LIFECYCLE_LIMITS.preparationMs + LIFECYCLE_LIMITS.programMs, 'Native build');
      assertNativeCycle(result, cycle, session);
      return result;
    };
    const record = async (id, details = {}) => {
      report.observations.push({ id: `EMC-LIFE-NATIVE-${id}`, passed: true, ...details });
      await persist();
    };
    const drained = async label => {
      const started = Date.now();
      while (workers.size && Date.now() - started < LIFECYCLE_LIMITS.cleanupMs) await page.waitForTimeout(25);
      assert.equal(workers.size, 0, 'Owned compiler worker survived disposal');
      report.cleanup.push({ label, elapsedMs: Date.now() - started, remainingWorkers: workers.size,
        resources: await snapshot(), listeners: await listenerDetails(metrics) });
    };
    const startInput = async () => {
      await page.evaluate(() => window.current.startInput());
      await page.waitForFunction(() => {
        const state = window.current.inputState();
        return state.stdout === 'input>\n' && state.starts === 1 && state.reads > 0;
      }, undefined, { timeout: LIFECYCLE_LIMITS.programMs });
    };
    const cancel = async label => {
      await page.evaluate(() => { window.previous = window.current; window.current.dispose(); });
      const outcome = await within(page.evaluate(() => window.current.outcome()), LIFECYCLE_LIMITS.cleanupMs, 'Native cancellation');
      assertCancelledRun(outcome);
      await drained(label);
      return outcome;
    };
    const proveLateInput = async cycle => {
      await startInput();
      await page.evaluate(() => window.previous.finishInput(88));
      await page.waitForTimeout(50);
      const waiting = await page.evaluate(() => window.current.inputState());
      assert.equal(waiting.stdout, 'input>\n', 'Old input entered the replacement session');
      assert.equal(waiting.stderr, '');
      assert.equal(waiting.starts, 1);
      await page.evaluate(value => window.current.finishInput(48 + value), cycle);
      const outcome = await within(page.evaluate(() => window.current.outcome()), LIFECYCLE_LIMITS.programMs, 'Native interactive completion');
      assert.equal(outcome.kind, 'result');
      assert.equal(outcome.result.exitCode, 0);
      assert.equal(outcome.result.timedOut, false);
      assert.equal(outcome.result.stdout, `input>\ncycle=${cycle} value=${cycle * 2}\n`);
      assert.equal(outcome.result.stderr, `cycle=${cycle}\n`);
      return outcome;
    };

    await create(1);
    console.log('[emception-lifecycle] warm-up');
    report.baseline = { native: await compile(0), resources: await snapshot() };
    await persist();
    for (let cycle = 1; cycle <= LIFECYCLE_LIMITS.cycles; cycle++) {
      console.log(`[emception-lifecycle] warm cycle ${cycle}/5`);
      const sample = { native: await compile(cycle), resources: await snapshot() };
      report.samples.push(sample);
      await record(`WARM-${cycle}`, { sample });
    }
    await startInput();
    await record('CANCEL', { outcome: await cancel('cancel-input') });
    await create(2);
    await record('RERUN', { native: await compile(6, 2), outcome: await proveLateInput(6) });
    await startInput();
    const replaced = await cancel('replace-input');
    await create(3);
    await record('REPLACE', { replaced, native: await compile(7, 3), outcome: await proveLateInput(7) });
    await startInput();
    const unmounted = await cancel('unmount-input');
    await page.evaluate(() => { delete window.current; delete window.previous; });
    report.afterUnmount = await snapshot();
    report.afterListeners = await listenerDetails(metrics);
    assert.equal(await page.evaluate(() => { window.dispatchEvent(new Event('native-proof-host')); return window.hostTicks; }), 1);
    assert.ok(report.afterUnmount.listeners <= report.beforeBoot.listeners, 'Unmount retained listeners');
    assert.ok(report.afterUnmount.nodes <= report.beforeBoot.nodes, 'Unmount retained DOM nodes');
    await record('UNMOUNT', { outcome: unmounted, resources: report.afterUnmount });
    assert.equal(peakWorkers, 1, 'Sessions overlapped compiler ownership');
    assertWarmedCycles(report.baseline, report.samples);
    await record('RESOURCES');
    const ids = ['WARM-1', 'WARM-2', 'WARM-3', 'WARM-4', 'WARM-5', 'CANCEL', 'RERUN', 'REPLACE', 'UNMOUNT', 'RESOURCES'];
    assert.deepEqual(report.observations.map(item => item.id), ids.map(id => `EMC-LIFE-NATIVE-${id}`));
    assert.deepEqual(report.errors, []);
    clearInterval(monitor);
    await checking;
    assert.equal(guardFailure, undefined, 'OS headroom guard interrupted the proof');
    await context.close(); context = undefined;
    assert.equal(workers.size, 0, 'Closed context retained workers');
    await browser.close(); browser = undefined;
    report.closedContextWorkers = workers.size;
    report.peakWorkers = peakWorkers;
    report.passed = true;
  } catch (error) {
    report.failure = error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : { message: String(error) };
    throw error;
  } finally {
    clearInterval(monitor);
    await checking;
    try { await context?.close(); } finally {
      try { await browser?.close(); } finally {
        if (server.listening) await new Promise((done, reject) => server.close(error => error ? reject(error) : done()));
        report.remainingWorkers = workers.size;
        await persist();
        console.log(`[emception-lifecycle] evidence: ${resolve(evidence, 'report.json')}`);
      }
    }
  }
});
