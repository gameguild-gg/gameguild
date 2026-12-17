import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, realpath, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import test from 'node:test';
import { chromium } from '@playwright/test';
import { build } from 'vite';
import { verifyCanvasToolchainCandidate } from '../../../scripts/lib/canvas-candidate.ts';
import { RESOURCE_ISOLATION_LIMITS as limits } from './resource-isolation-contract.ts';
import { assertIsolationPlateau, readWasmMemories } from './resource-isolation-oracle.mjs';
import { collectDisposedBrowserGarbage } from './leak-observer.mjs';
import { readResidentProcesses } from './rss-diagnostics.mjs';
import { waitForBrowserQuiescence } from './browser-quiescence.ts';

const root = resolve(import.meta.dirname, '..');
const baseline = await realpath(resolve(root, '../../artifacts/toolchain/release/cdn'));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const parentManifestHash = digest(await readFile(resolve(baseline, 'manifest.json')));
const candidate = process.env.EMCEPTION_RESOURCE_CANDIDATE_DIR;
if (candidate !== undefined && !candidate.trim()) throw new Error('Resource candidate selection cannot be empty');
const selected = candidate === undefined ? undefined : await verifyCanvasToolchainCandidate(candidate, parentManifestHash);
const assets = selected?.directory ?? baseline;
const evidenceRoot = resolve(root, 'test-results/resource-isolation');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const runtime = resolve(evidence, 'runtime');
const proofHashes = Object.fromEntries(await Promise.all(['resource-isolation-contract.ts', 'resource-isolation-entry.ts',
  'resource-isolation-oracle.mjs', 'resource-isolation-browser.test.mjs', 'resource-memory-observer.ts', 'leak-observer.mjs', 'rss-diagnostics.mjs',
  'browser-quiescence.ts', 'browser-quiescence-contract.ts']
  .map(async file => [file, digest(await readFile(resolve(import.meta.dirname, file)))])));
const sdkHashes = Object.fromEntries(await Promise.all(['canvas.js', 'canvas-runtime.js', 'canvas-wasi.js', 'createEmception.js', 'worker-client.js']
  .map(async file => [file, digest(await readFile(resolve(root, 'dist', file)))])));
await build({ configFile: false, root, base: '/runtime/', publicDir: false,
  plugins: [{ name: 'independent-built-resource-proof', transform(_code, id) {
    assert.ok(!/[\\/](?:apps|packages[\\/]features)[\\/]/.test(id), 'Resource proof imported product code');
    assert.ok(!/packages[\\/](?:core|browser|xterm|ide)[\\/]src[\\/].*\.(?:ts|tsx|js|mjs)$/.test(id), 'Resource proof bypassed built public packages');
  } }],
  build: { outDir: runtime, target: 'es2022', minify: false,
    lib: { entry: resolve(import.meta.dirname, 'resource-isolation-entry.ts'), formats: ['es'], fileName: () => 'isolation.js' } },
  worker: { format: 'es' },
});

const requests = [];
let artifact;
let artifactMetadata;
const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (pathname === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Resource owner isolation</title><style>body{margin:16px;background:#111418;color:#eee;font:14px system-ui}canvas{display:block;width:640px;max-width:100%;aspect-ratio:16/9}</style><main><h1>Resource owner isolation</h1><div id="target"></div></main></html>');
      return;
    }
    if (pathname === '/favicon.ico') { response.writeHead(204).end(); return; }
    const prefix = ['/runtime/', '/cdn/'].find(value => pathname.startsWith(value));
    if (!prefix) { response.writeHead(404).end(); return; }
    const directory = prefix === '/runtime/' ? runtime : assets;
    if (directory === assets) requests.push(pathname);
    const file = await realpath(resolve(directory, decodeURIComponent(pathname.slice(prefix.length))));
    if (!file.startsWith(directory + sep)) { response.writeHead(403).end(); return; }
    response.setHeader('Content-Type', ({ '.js': 'text/javascript', '.mjs': 'text/javascript',
      '.json': 'application/json', '.wasm': 'application/wasm' })[extname(file)] ?? 'application/octet-stream');
    response.end(await readFile(file));
  } catch { response.writeHead(404).end(); }
});
test.before(async () => {
  await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
});
test.after(async () => {
  server.closeAllConnections();
  if (server.listening) await new Promise(done => server.close(done));
  console.log(`[emception-resource-isolation] evidence: ${evidence}`);
});

async function within(operation, milliseconds, label) {
  let timer;
  try {
    return await Promise.race([operation, new Promise((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} exceeded ${milliseconds}ms`)), milliseconds);
    })]);
  } finally { clearTimeout(timer); }
}

for (const owner of ['compiler', 'canvas']) test(`EMC-RSS-OWNER-${owner}: five isolated public-SDK cycles`, { timeout: 660_000 }, async () => {
  const report = { owner, passed: false, productionRepair: false, traceEnabled: false, limits, proofHashes, sdkHashes,
    manifestHash: digest(await readFile(resolve(assets, 'manifest.json'))), parentManifestHash,
    selection: selected ? { kind: 'local-canvas-candidate', receiptHash: selected.buildReceiptHash } : { kind: 'published-default' },
    observations: [], workerEvents: [], errors: [] };
  const persist = () => writeFile(resolve(evidence, `${owner}.json`), JSON.stringify(report, null, 2) + '\n');
  let browser;
  let context;
  let page;
  let monitor;
  let checking;
  let guardFailure;
  const headroom = async () => {
    const memory = await readFile('/proc/meminfo', 'utf8');
    const total = Number(/MemTotal:\s+(\d+)/.exec(memory)?.[1]) * 1024;
    const available = Number(/MemAvailable:\s+(\d+)/.exec(memory)?.[1]) * 1024;
    assert.ok(Number.isFinite(total) && total > 0 && Number.isFinite(available) && available > 0, 'OS memory metrics unavailable');
    report.minAvailableBytes = Math.min(report.minAvailableBytes ?? available, available);
    assert.ok(available > Math.max(2 * 1024 ** 3, total * 0.15), 'Insufficient OS memory headroom for resource isolation');
  };
  try {
    await headroom();
    if (owner === 'canvas') assert.ok(artifact, 'Compiler control did not produce the exact canvas artifact');
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    const channel = process.env.EMCEPTION_BROWSER_CHANNEL;
    browser = await chromium.launch({ ...(channel ? { channel } : {}), headless: true,
      chromiumSandbox: process.getuid?.() !== 0, args: ['--disable-dev-shm-usage'] });
    report.browserVersion = browser.version();
    monitor = setInterval(() => {
      if (checking || guardFailure) return;
      checking = headroom().catch(async error => {
        guardFailure = String(error);
        report.guardFailure = guardFailure;
        try { await browser.close(); }
        catch (cause) { report.errors.push(`Guard cleanup: ${String(cause)}`); }
      }).finally(() => { checking = undefined; });
    }, 1000);
    context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false, viewport: { width: 1280, height: 800 } });
    await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await context.routeWebSocket('**/*', socket => socket.close());
    page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('crash', () => {
      report.errors.push('Owned diagnostic page crashed');
      void browser.close().catch(error => { report.errors.push(`Crash cleanup: ${String(error)}`); });
    });
    page.on('worker', worker => {
      if (owner !== 'compiler') report.errors.push('Canvas-only control started a worker');
      report.workerEvents.push({ event: 'created', url: worker.url(), at: Date.now() });
      worker.on('close', () => report.workerEvents.push({ event: 'closed', url: worker.url(), at: Date.now() }));
    });
    const cdp = await context.newCDPSession(page);
    const browserCdp = await browser.newBrowserCDPSession();
    const memories = () => owner === 'compiler' ? readWasmMemories(cdp)
      : page.evaluate(() => globalThis.resourceProbe.memories());
    const snapshot = async () => {
      const { processInfo } = await browserCdp.send('SystemInfo.getProcessInfo');
      const processes = await readResidentProcesses(processInfo);
      const rssBytes = processes.reduce((sum, process) => sum + process.mappings.reduce((bytes, mapping) => bytes + mapping.rssBytes, 0), 0);
      assert.ok(rssBytes > 0, 'Live browser RSS is unavailable');
      return { rssBytes, heap: await cdp.send('Runtime.getHeapUsage'), processes: processes.map(process => ({ ...process,
        mappings: process.mappings.filter(mapping => mapping.rssBytes >= 8 * 1024 ** 2) })) };
    };
    await page.goto(origin);
    const firstRequest = requests.length;
    await page.evaluate(async transfer => {
      const { createResourceIsolationProbe } = await import('/runtime/isolation.js');
      globalThis.resourceProbe = createResourceIsolationProbe(transfer);
    }, owner === 'canvas' ? artifact : undefined);
    assert.equal(requests.length, firstRequest, 'Mounting the probe fetched compiler assets');
    report.before = { ...await snapshot(), memories: await memories() };

    for (let cycle = 0; cycle < limits.cycles; cycle++) {
      console.log(`[emception-resource-isolation] ${owner} ${cycle + 1}/${limits.cycles}`);
      await headroom();
      if (owner === 'compiler') {
        const compiled = await within(page.evaluate(() => globalThis.resourceProbe.compile()), limits.preparationMs, 'Compiler-only build');
        assert.equal(page.workers().length, 1, 'Compiler-only probe must own one worker');
        assert.equal(await page.locator('canvas').count(), 0, 'Compiler-only probe created a canvas');
        if (cycle === 0) {
          artifact = await page.evaluate(() => globalThis.resourceProbe.exportArtifact());
          artifactMetadata = compiled;
          assert.equal(digest(Buffer.from(artifact.wasm, 'base64')), compiled.wasmHash);
          assert.equal(digest(Buffer.from(artifact.runtimeGlue, 'base64')), compiled.glueHash);
          await writeFile(resolve(evidence, 'artifact.json'), JSON.stringify(artifact));
        }
        assert.deepEqual(compiled, artifactMetadata, 'Compiler-only artifacts changed between cycles');
      } else {
        await page.evaluate(() => {
          const canvas = document.createElement('canvas');
          canvas.id = 'canvas'; canvas.width = 320; canvas.height = 180; canvas.tabIndex = 0;
          document.getElementById('target').replaceChildren(canvas);
        });
        const loaded = await within(page.evaluate(() => globalThis.resourceProbe.startCanvas(document.querySelector('canvas'))), limits.preparationMs, 'Canvas-only start');
        assert.deepEqual(loaded, artifactMetadata, 'Canvas-only artifact bytes differ from the compiler control');
        const pixels = () => page.evaluate(() => globalThis.resourceProbe.pixels(document.querySelector('canvas')));
        const waitForBackground = async expected => {
          const deadline = Date.now() + limits.graphicsMs;
          let value;
          do {
            value = await pixels();
            if (JSON.stringify(value.background) === JSON.stringify(expected)) return value;
            await page.waitForTimeout(50);
          } while (Date.now() < deadline);
          assert.deepEqual(value.background, expected, 'Canvas did not render the expected pixels');
        };
        const before = await waitForBackground([20, 48, 80, 255]);
        assert.equal(before.marker.length, 20);
        await page.waitForTimeout(100);
        const moved = await pixels();
        assert.notDeepEqual(moved.marker, before.marker, 'Canvas marker did not move');
        await page.locator('canvas').focus();
        await page.keyboard.press('Space');
        const after = await waitForBackground([170, 45, 65, 255]);
        assert.deepEqual(await page.evaluate(() => globalThis.resourceProbe.output()), { stdout: 'space received\n', stderr: '' });
        const liveMemories = await memories();
        assert.ok(liveMemories.some(memory => memory.byteLength > 0), 'Live canvas WASM memory was not observed');
        report.liveCanvas = { before, moved, after, memories: liveMemories };
        assert.equal(requests.length, firstRequest, 'Canvas-only control requested toolchain assets');
      }
      const stopping = Date.now();
      await page.evaluate(which => {
        if (which === 'compiler') globalThis.resourceProbe.releaseCompiler();
        else { globalThis.resourceProbe.stopCanvas(); document.querySelector('canvas').remove(); }
      }, owner);
      while (page.workers().length && Date.now() - stopping < limits.cleanupMs) await page.waitForTimeout(25);
      const cleanupMs = Date.now() - stopping;
      assert.equal(page.workers().length, 0);
      await cdp.send('HeapProfiler.collectGarbage');
      await page.waitForTimeout(200);
      const rawPageGc = await snapshot();
      await collectDisposedBrowserGarbage(page, cdp, browserCdp);
      await page.waitForTimeout(200);
      const resources = await snapshot();
      const counters = await cdp.send('Memory.getDOMCounters');
      const observation = { cycle, ...resources, rawPageGc, cleanupMs, workers: page.workers().length,
        listeners: counters.jsEventListeners, at: Date.now(), memories: await memories() };
      report.observations.push(observation);
      for (const offset of [750, 1500, 3000]) {
        await page.waitForTimeout(Math.max(0, offset - (Date.now() - stopping)));
        observation.late ??= [];
        observation.late.push({ afterStopMs: Date.now() - stopping, ...await snapshot() });
      }
      observation.lateMemories = await memories();
      observation.early = resources;
      observation.nativeCpu = [];
      observation.nativeIdle = await waitForBrowserQuiescence({ page, connection: browserCdp,
        now: () => performance.now(), sleep: milliseconds => page.waitForTimeout(milliseconds),
        observe: sample => observation.nativeCpu.push(sample) });
      await collectDisposedBrowserGarbage(page, cdp, browserCdp);
      await page.waitForTimeout(200);
      Object.assign(observation, await snapshot());
      observation.settledAfterStopMs = Date.now() - stopping;
      observation.workers = page.workers().length;
      observation.listeners = (await cdp.send('Memory.getDOMCounters')).jsEventListeners;
      await persist();
    }
    report.artifactMetadata = artifactMetadata;
    report.assetRequests = requests.slice(firstRequest);
    report.memoryAcceptance = 'post-native-idle';
    try { assertIsolationPlateau(report.observations.map(sample => ({ ...sample, rssBytes: sample.early.rssBytes }))); report.originalEarlyOracle = { passed: true }; }
    catch (error) { report.originalEarlyOracle = { passed: false, error: String(error) }; }
    assertIsolationPlateau(report.observations);
    assert.deepEqual(report.errors, []);
    assert.ok(!guardFailure, 'OS memory guard failed');
    report.passed = true;
  } catch (error) {
    report.errors.push(error.stack ?? String(error));
    throw error;
  } finally {
    clearInterval(monitor);
    await checking;
    try {
      if (page && !page.isClosed()) await page.evaluate(() => {
        globalThis.resourceProbe?.stopCanvas();
        globalThis.resourceProbe?.releaseCompiler();
        delete globalThis.resourceProbe;
      });
    } finally {
      try { await context?.close(); }
      finally {
        try { await browser?.close(); }
        finally { await persist(); }
      }
    }
  }
});
