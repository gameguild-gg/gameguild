import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdir, mkdtemp, open, readFile, realpath, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { createCodeBrowserLaunchOptions } from '@game-guild/grading-executor-code/browser-launch-options';
import { resolveGraphicsToolchain } from './coding-graphics-toolchain-support.mjs';
import { collectDisposedBrowserGarbage } from '../../../tools/emception/packages/browser/runtime-tests/leak-observer.mjs';
import { readResidentProcesses } from '../../../tools/emception/packages/browser/runtime-tests/rss-diagnostics.mjs';
import { startResidentTrace } from '../../../tools/emception/packages/browser/runtime-tests/rss-trace.mjs';
import { waitForBrowserQuiescence } from '../../../tools/emception/packages/browser/runtime-tests/browser-quiescence.ts';
import { BROWSER_QUIESCENCE_LIMITS } from '../../../tools/emception/packages/browser/runtime-tests/browser-quiescence-contract.ts';

// Isolated public-API runtime proof: no Next/API build, accounts or course writes.
const repo = fileURLToPath(new URL('../../../', import.meta.url));
const evidenceRoot = resolve(repo, 'apps/web/test-results/coding-surface-refoundation/runtime');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'graphics-'));
const runtime = resolve(evidence, 'runtime');
const toolchain = await resolveGraphicsToolchain(resolve(repo, 'apps/web/public/emception'));
const assets = toolchain.directory;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const diagnostics = process.env.EMCEPTION_GRAPHICS_DIAGNOSTICS === '1';
const sources = ['graphics-session.ts', 'graphics-session-types.ts', 'runtime-session.ts', 'runtime-types.ts', 'runtime-capabilities.ts', 'testing/graphics-browser.ts'];
const report = {
  candidateOnly: true, cases: ['CS-REF-10-graphics-port', 'CS-REF-12-graphics-port'], passed: false,
  productionUi: false, officialGrading: false, observations: [], errors: [], channelChecks: [],
  toolchainSelection: toolchain.selection,
  memoryObserver: 'native-idle-then-browser-cache-pressure-and-page-gc',
  nativeIdleLimits: BROWSER_QUIESCENCE_LIMITS,
  observerHashes: Object.fromEntries(await Promise.all(['browser-quiescence.ts', 'browser-quiescence-contract.ts', 'leak-observer.mjs']
    .map(async file => [file, hash(await readFile(resolve(repo, 'tools/emception/packages/browser/runtime-tests', file)))]))),
  diagnosticsEnabled: diagnostics,
  diagnosticSnapshots: [], workerEvents: [],
  sourceHashes: Object.fromEntries(await Promise.all(sources.map(async path => [path, hash(await readFile(resolve(repo, 'packages/features/coding-surface/src', path)))]))),
  sdkSourceHashes: Object.fromEntries(await Promise.all(['canvas-runtime.ts', 'canvas-wasi.ts'].map(async path => [path, hash(await readFile(resolve(repo, 'tools/emception/packages/browser/src', path)))]))),
  sdkBuiltHashes: Object.fromEntries(await Promise.all(['canvas-runtime.js', 'canvas-wasi.js'].map(async path => [path, hash(await readFile(resolve(repo, 'tools/emception/packages/browser/dist', path)))]))),
  manifestHash: hash(await readFile(resolve(assets, 'manifest.json'))),
  harnessHash: hash(await readFile(fileURLToPath(import.meta.url))),
};
async function persist() { await writeFile(resolve(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n'); }
await persist();
await build({
  configFile: false, root: resolve(repo, 'apps/web'), base: '/runtime/', publicDir: false,
  build: {
    outDir: runtime, emptyOutDir: false, target: 'es2022', minify: false,
    lib: { entry: resolve(repo, 'packages/features/coding-surface/src/testing/graphics-browser.ts'), formats: ['es'], fileName: () => 'graphics.js' },
  },
  worker: { format: 'es' },
});

const assetRequests = [];
const server = createServer(async (request, response) => {
  response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  response.setHeader('Cache-Control', 'no-store');
  try {
    const url = new URL(request.url, 'http://localhost');
    if (url.pathname === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Local graphics runtime proof</title><style>body{margin:0;padding:16px;background:#111418;color:#eee;font:14px system-ui}h1{font-size:20px;margin:0 0 12px}main{max-width:960px}canvas{display:block;width:100%;height:auto;aspect-ratio:16/9;outline:1px solid #666}canvas:focus{outline:2px solid #39b6df}</style><main><h1>Local graphics runtime proof</h1><div id="target"></div></main></html>');
      return;
    }
    const prefix = ['/runtime/', '/emception/', '/cdn/'].find(value => url.pathname.startsWith(value));
    if (!prefix) { response.writeHead(404).end(); return; }
    const directory = prefix === '/runtime/' ? runtime : assets;
    if (directory === assets) assetRequests.push(url.pathname);
    const path = await realpath(resolve(directory, decodeURIComponent(url.pathname.slice(prefix.length))));
    if (!path.startsWith(directory + sep)) { response.writeHead(403).end(); return; }
    response.setHeader('Content-Type', ({ '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm' })[extname(path)] ?? 'application/octet-stream');
    response.end(await readFile(path));
  } catch { response.writeHead(404).end(); }
});
let browser;
let context;
let page;
let resourceCheck;
let resourceFailure;
let resourceGuard;
let diagnosticTrace;
let diagnosticConnection;
async function headroom() {
  const memory = await readFile('/proc/meminfo', 'utf8');
  const total = Number(/MemTotal:\s+(\d+)/.exec(memory)?.[1]) * 1024;
  const available = Number(/MemAvailable:\s+(\d+)/.exec(memory)?.[1]) * 1024;
  assert.ok(Number.isFinite(total) && total > 0 && Number.isFinite(available) && available > 0, 'OS memory metrics unavailable');
  const reserve = Math.max(2 * 1024 ** 3, total * 0.15);
  report.minAvailableBytes = Math.min(report.minAvailableBytes ?? available, available);
  assert.ok(available > reserve, 'Insufficient OS memory headroom for graphics proof');
}
async function browserRss(connection) {
  const { processInfo } = await connection.send('SystemInfo.getProcessInfo');
  assert.ok(processInfo.length > 0, 'browser process metrics are unavailable');
  const measurements = await Promise.all(processInfo.map(async process => {
    try {
      const status = await readFile(`/proc/${process.id}/status`, 'utf8');
      const match = status.match(/^VmRSS:\s+(\d+)\s+kB/m);
      return { id: process.id, type: process.type, rss: match ? Number(match[1]) * 1024 : 0 };
    } catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ESRCH') return { id: process.id, type: process.type, rss: 0 };
      throw error;
    }
  }));
  const rss = measurements.reduce((sum, item) => sum + item.rss, 0);
  assert.ok(rss > 0, 'browser RSS could not be measured');
  return { rss, processes: measurements };
}
async function diagnose(label, connection, browserConnection) {
  if (!diagnostics) return;
  const heap = await connection.send('Runtime.getHeapUsage');
  const { processInfo } = await browserConnection.send('SystemInfo.getProcessInfo');
  const processes = await readResidentProcesses(processInfo);
  report.diagnosticSnapshots.push({ label, at: Date.now(), heap, processes: processes.map(process => ({
    ...process, mappingTotals: process.mappings.reduce((sum, mapping) => ({ rss: sum.rss + mapping.rssBytes,
      anonymous: sum.anonymous + mapping.anonymousBytes, swap: sum.swap + mapping.swapBytes }), { rss: 0, anonymous: 0, swap: 0 }),
    mappingGroups: Object.entries(Object.groupBy(process.mappings, mapping => `${mapping.permissions}:${mapping.path ? 'named' : 'anonymous'}`))
      .map(([kind, mappings]) => ({ kind, count: mappings.length, rss: mappings.reduce((sum, mapping) => sum + mapping.rssBytes, 0) })),
    mappings: process.mappings.filter(mapping => mapping.rssBytes >= 8 * 1024 ** 2),
  })) });
}
async function pixelSnapshot() {
  return page.evaluate(async () => {
    const { inspectGraphicsPixels } = await import('/runtime/graphics.js');
    return inspectGraphicsPixels(document.querySelector('canvas'));
  });
}
async function waitForBackground(expected) {
  const deadline = Date.now() + 3000;
  let observed;
  do {
    observed = await pixelSnapshot();
    if (JSON.stringify(observed.background) === JSON.stringify(expected)) return observed;
    await page.waitForTimeout(50);
  } while (Date.now() < deadline);
  assert.deepEqual(observed.background, expected, 'compiled canvas did not render the expected background');
  return observed;
}
try {
  await headroom();
  await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const origin = `http://127.0.0.1:${address.port}`;
  browser = await chromium.launch(createCodeBrowserLaunchOptions(process.env.GAMEGUILD_CODE_WORKER_BROWSER_CHANNEL));
  report.browserVersion = browser.version();
  resourceGuard = setInterval(() => {
    if (!resourceCheck) resourceCheck = headroom().catch(async error => {
      resourceFailure = error.message;
      report.resourceFailure = resourceFailure;
      await browser?.close();
    }).finally(() => { resourceCheck = undefined; });
  }, 1000);
  const browserConnection = await browser.newBrowserCDPSession();
  diagnosticConnection = browserConnection;
  if (process.env.EMCEPTION_GRAPHICS_TRACE === '1') {
    diagnosticTrace = await startResidentTrace(browserConnection);
    report.traceCategories = diagnosticTrace.categories;
  }
  context = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block', acceptDownloads: false });
  await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort('blockedbyclient'));
  await context.routeWebSocket('**/*', socket => socket.close());
  page = await context.newPage();
  page.on('worker', worker => {
    const url = worker.url();
    report.workerEvents.push({ event: 'created', url, at: Date.now() });
    worker.on('close', () => report.workerEvents.push({ event: 'closed', url, at: Date.now() }));
  });
  page.on('pageerror', error => report.errors.push(error.message));
  const connection = await context.newCDPSession(page);
  await page.goto(origin, { waitUntil: 'domcontentloaded' });
  await diagnose('before-first-run', connection, browserConnection);
  await persist();
  const memory = [];
  for (let cycle = 0; cycle < 5; cycle++) {
    await headroom();
    console.log(`[coding-graphics] cycle ${cycle + 1}/5`);
    const initial = await page.evaluate(async key => {
      const { createGraphicsBrowserFixture } = await import('/runtime/graphics.js');
      const canvas = document.createElement('canvas');
      canvas.id = 'canvas'; canvas.width = 320; canvas.height = 180; canvas.tabIndex = 0;
      canvas.setAttribute('aria-label', 'Program graphics');
      document.getElementById('target').replaceChildren(canvas);
      globalThis.graphicsProbe = createGraphicsBrowserFixture(canvas, key);
      return { isolated: crossOriginIsolated, state: globalThis.graphicsProbe.session.getState() };
    }, `candidate-${cycle}`);
    assert.equal(initial.isolated, true);
    assert.equal(initial.state.status, 'idle');
    assert.equal(page.workers().length, 0);
    if (cycle === 0) assert.equal(assetRequests.length, 0, 'mounting the port fetched compiler assets');
    const started = Date.now();
    await page.evaluate(() => globalThis.graphicsProbe.run());
    const before = await waitForBackground([20, 48, 80, 255]);
    assert.deepEqual(before.background, [20, 48, 80, 255]);
    assert.equal(before.marker.length, 20);
    await page.waitForTimeout(125);
    const moved = await pixelSnapshot();
    assert.notDeepEqual(moved.marker, before.marker, 'real compiled animation did not move');
    await page.locator('canvas').press('Space');
    await page.waitForTimeout(100);
    const afterInput = await waitForBackground([170, 45, 65, 255]);
    assert.deepEqual(afterInput.background, [170, 45, 65, 255], 'keyboard input did not reach the compiled program');
    if (cycle === 0) {
      await page.screenshot({ path: resolve(evidence, 'desktop.png') });
      await page.setViewportSize({ width: 390, height: 844 });
      const mobile = await pixelSnapshot();
      assert.deepEqual(mobile.background, [170, 45, 65, 255]);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await page.screenshot({ path: resolve(evidence, 'mobile.png') });
      await page.setViewportSize({ width: 1280, height: 800 });
    }
    const live = await page.evaluate(() => globalThis.graphicsProbe.session.getState());
    assert.equal(live.status, 'running');
    await diagnose(`cycle-${cycle}-running`, connection, browserConnection);
    // Keep this independent failure visible while still measuring teardown.
    report.channelChecks.push({ cycle, passed: live.output.stdout.includes('space received') && !live.output.stderr.includes('space received'), output: live.output });
    const stopping = Date.now();
    await page.evaluate(async () => {
      await globalThis.graphicsProbe.session.dispose();
      document.getElementById('target').replaceChildren();
      delete globalThis.graphicsProbe;
    });
    while (page.workers().length && Date.now() - stopping < 5000) await page.waitForTimeout(50);
    assert.equal(page.workers().length, 0, 'owned runtime worker survived disposal');
    assert.ok(Date.now() - stopping < 5000, 'disposal exceeded the cleanup budget');
    const cleanupMs = Date.now() - stopping;
    await connection.send('HeapProfiler.collectGarbage');
    await page.waitForTimeout(200);
    const rawPageGcSample = await browserRss(browserConnection);
    await collectDisposedBrowserGarbage(page, connection, browserConnection);
    await page.waitForTimeout(200);
    const sample = await browserRss(browserConnection);
    const rss = sample.rss;
    assert.ok(Date.now() - stopping < 5000, 'post-disposal collection exceeded the cleanup budget');
    const counters = await connection.send('Memory.getDOMCounters');
    const observation = { cycle, elapsedMs: Date.now() - started, cleanupMs, before, moved, afterInput, live, rss, counters, forcedBrowserGc: true, forcedBrowserCachePressure: true,
      earlySample: sample, earlyObservationMs: Date.now() - stopping,
      rawPageGcSample, memoryDiagnostics: [{ afterStopMs: Date.now() - stopping, ...sample }] };
    report.observations.push(observation);
    await diagnose(`cycle-${cycle}-original-sample`, connection, browserConnection);
    // Preserve the historical early samples; they are not native-idle samples.
    for (const afterStopMs of [750, 1500, 3000]) {
      await page.waitForTimeout(Math.max(0, afterStopMs - (Date.now() - stopping)));
      observation.memoryDiagnostics.push({ afterStopMs: Date.now() - stopping, ...await browserRss(browserConnection) });
    }
    await diagnose(`cycle-${cycle}-late`, connection, browserConnection);
    observation.nativeCpu = [];
    observation.nativeIdle = await waitForBrowserQuiescence({ page, connection: browserConnection,
      now: () => performance.now(), sleep: milliseconds => page.waitForTimeout(milliseconds),
      observe: sample => observation.nativeCpu.push(sample) });
    await collectDisposedBrowserGarbage(page, connection, browserConnection);
    await page.waitForTimeout(200);
    const settled = await browserRss(browserConnection);
    observation.rss = settled.rss;
    observation.settledSample = settled;
    observation.settledAfterStopMs = Date.now() - stopping;
    observation.counters = await connection.send('Memory.getDOMCounters');
    assert.equal(page.workers().length, 0, 'worker appeared during native observation');
    memory.push(settled.rss);
    await persist();
  }
  const rawPageGcMemory = report.observations.map(item => item.rawPageGcSample.rss);
  const originalEarlyMemory = report.observations.map(item => item.earlySample.rss);
  report.originalEarlyOracle = { samples: originalEarlyMemory,
    postCleanupRssPlateau: Math.max(...originalEarlyMemory.slice(1)) - originalEarlyMemory[0] <= 128 * 1024 ** 2 };
  report.rawPageGcOnly = { samples: rawPageGcMemory,
    postCleanupRssPlateau: Math.max(...rawPageGcMemory.slice(1)) - rawPageGcMemory[0] <= 128 * 1024 ** 2 };
  report.finalChecks = {
    browserErrors: report.errors.length === 0,
    postCleanupRssPlateau: Math.max(...memory.slice(1)) - memory[0] <= 128 * 1024 ** 2,
    eventListenerPlateau: report.observations.every(item => item.counters.jsEventListeners <= report.observations[0].counters.jsEventListeners),
    stdoutChannel: report.channelChecks.every(check => check.passed),
    osHeadroom: !resourceFailure,
  };
  assert.deepEqual(Object.entries(report.finalChecks).filter(([, passed]) => !passed).map(([name]) => name), [], 'one or more independent runtime oracles failed');
  report.passed = true;
} catch (error) {
  report.errors.push(error.stack ?? String(error));
  if (page && !page.isClosed()) {
    report.failureState = await page.evaluate(() => globalThis.graphicsProbe?.session.getState());
    await page.screenshot({ path: resolve(evidence, 'failure.png') });
  }
  throw error;
} finally {
  clearInterval(resourceGuard);
  await resourceCheck;
  if (diagnosticTrace) {
    try {
      const { stream } = await diagnosticTrace.stop();
      const traceFile = resolve(evidence, 'native-trace.json');
      const file = await open(traceFile, 'wx');
      try {
        for (;;) {
          const chunk = await diagnosticConnection.send('IO.read', { handle: stream });
          await file.writeFile(chunk.base64Encoded ? Buffer.from(chunk.data, 'base64') : chunk.data);
          if (chunk.eof) break;
        }
      } finally {
        await file.close();
        await diagnosticConnection.send('IO.close', { handle: stream });
      }
      report.nativeTrace = 'native-trace.json';
    } catch (error) {
      report.traceFailure = error.stack ?? String(error);
      report.passed = false;
      process.exitCode = 1;
    }
  }
  await context?.close();
  await browser?.close();
  server.closeAllConnections();
  if (server.listening) await new Promise(done => server.close(done));
  await persist();
  console.log(`[coding-graphics] evidence: ${evidence}`);
}
