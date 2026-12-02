import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, realpath, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import test from 'node:test';
import { chromium } from '@playwright/test';
import { build } from 'vite';
import { verifyCanvasToolchainCandidate } from '../../../scripts/lib/canvas-candidate.ts';
import { parseManifest } from '@gameguild/emception-browser/manifest';
import { COMPILER_OWNERS } from './compiler-owner-contract.ts';
import { assertCompilerOwnerRequests } from './compiler-owner-oracle.mjs';
import { COMPILER_PREPARATIONS, PRELOADED_FRONTEND } from './compiler-preparation-contract.ts';
import { selectCompilerBundleTargets } from './compiler-preparation-probe.ts';
import { assertPreparationRequests, assertPreloadedFrontendOutput } from './compiler-preparation-oracle.mjs';
import { RESOURCE_ISOLATION_LIMITS as limits } from './resource-isolation-contract.ts';
import { assertIsolationPlateau } from './resource-isolation-oracle.mjs';
import { collectDisposedBrowserGarbage } from './leak-observer.mjs';
import { readResidentProcesses } from './rss-diagnostics.mjs';

const root = resolve(import.meta.dirname, '..');
const baseline = await realpath(resolve(root, '../../artifacts/toolchain/release/cdn'));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const parentManifestHash = digest(await readFile(resolve(baseline, 'manifest.json')));
const candidate = process.env.EMCEPTION_RESOURCE_CANDIDATE_DIR;
if (candidate !== undefined && !candidate.trim()) throw new Error('Resource candidate selection cannot be empty');
const selected = candidate === undefined ? undefined : await verifyCanvasToolchainCandidate(candidate, parentManifestHash);
const assets = selected?.directory ?? baseline;
const mode = process.env.EMCEPTION_RESOURCE_COMPILER_MODE ?? 'stages';
assert.ok(['stages', 'preparation', 'preloaded-frontend'].includes(mode), 'Unknown compiler resource mode');
const preparation = mode !== 'stages';
const targets = preparation ? selectCompilerBundleTargets(parseManifest(JSON.parse(await readFile(resolve(assets, 'manifest.json'), 'utf8')))) : [];
const evidenceRoot = resolve(root, mode === 'preloaded-frontend' ? 'test-results/compiler-preloaded'
  : preparation ? 'test-results/compiler-preparation' : 'test-results/compiler-owner');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const runtime = resolve(evidence, 'runtime');
const proofHashes = Object.fromEntries(await Promise.all(['compiler-owner-contract.ts', 'compiler-owner-probe.ts',
  'compiler-owner-entry.ts', 'compiler-owner-oracle.mjs', 'compiler-owner-browser.test.mjs', 'resource-isolation-entry.ts',
  'resource-isolation-contract.ts', 'resource-isolation-oracle.mjs', 'leak-observer.mjs', 'rss-diagnostics.mjs',
  ...(preparation ? ['compiler-preparation-contract.ts', 'compiler-preparation-probe.ts',
    'compiler-preparation-entry.ts', 'compiler-preparation-oracle.mjs'] : [])]
  .map(async file => [file, digest(await readFile(resolve(import.meta.dirname, file)))])));
const sdkHashes = Object.fromEntries(await Promise.all(['createEmception.js', 'worker-client.js', 'worker-entry.js',
  'tool-runner.js', 'presets.js', 'loader/wasm-module.js', 'vfs/lazy.js']
  .map(async file => [file, digest(await readFile(resolve(root, 'dist', file)))])));
await build({ configFile: false, root, base: '/runtime/', publicDir: false,
  plugins: [{ name: 'independent-built-compiler-owners', transform(_code, id) {
    assert.ok(!/[\\/](?:apps|packages[\\/]features)[\\/]/.test(id), 'Compiler proof imported product code');
    assert.ok(!/packages[\\/](?:core|browser|xterm|ide)[\\/]src[\\/].*\.(?:ts|tsx|js|mjs)$/.test(id), 'Compiler proof bypassed built public packages');
  } }],
  build: { outDir: runtime, target: 'es2022', minify: false,
    lib: { entry: resolve(import.meta.dirname, preparation ? 'compiler-preparation-entry.ts' : 'compiler-owner-entry.ts'), formats: ['es'], fileName: () => 'compiler.js' } },
  worker: { format: 'es' },
});

const requests = [];
let object;
let executableIdentity;
const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (pathname === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><title>Compiler owner isolation</title><main>Compiler owner isolation</main></html>');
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
  console.log(`[emception-compiler-owner] evidence: ${evidence}`);
});

async function within(operation, milliseconds) {
  let timer;
  try {
    return await Promise.race([operation, new Promise((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error(`Compiler owner preparation exceeded ${milliseconds}ms`)), milliseconds);
    })]);
  } finally { clearTimeout(timer); }
}

const owners = mode === 'preloaded-frontend' ? [PRELOADED_FRONTEND] : preparation ? COMPILER_PREPARATIONS : COMPILER_OWNERS;
for (const owner of owners) test(`EMC-RSS-STAGE-${owner}: five isolated public-SDK cycles`, { timeout: 660_000 }, async () => {
  const report = { owner, passed: false, productionRepair: false, traceEnabled: false, limits, proofHashes, sdkHashes,
    manifestHash: digest(await readFile(resolve(assets, 'manifest.json'))), parentManifestHash,
    selection: selected ? { kind: 'local-canvas-candidate', receiptHash: selected.buildReceiptHash } : { kind: 'published-default' },
    mode, targets, observations: [], workerEvents: [], errors: [] };
  const persist = () => writeFile(resolve(evidence, `${owner}.json`), JSON.stringify(report, null, 2) + '\n');
  let browser;
  let context;
  let page;
  let monitor;
  let checking;
  let guardFailure;
  const firstRequest = requests.length;
  const headroom = async () => {
    const memory = await readFile('/proc/meminfo', 'utf8');
    const total = Number(/MemTotal:\s+(\d+)/.exec(memory)?.[1]) * 1024;
    const available = Number(/MemAvailable:\s+(\d+)/.exec(memory)?.[1]) * 1024;
    assert.ok(Number.isFinite(total) && total > 0 && Number.isFinite(available) && available > 0, 'OS memory metrics unavailable');
    report.minAvailableBytes = Math.min(report.minAvailableBytes ?? available, available);
    assert.ok(available > Math.max(2 * 1024 ** 3, total * 0.15), 'Insufficient OS memory headroom for compiler owner isolation');
  };
  try {
    await headroom();
    if (owner === 'linker') assert.ok(object, 'Frontend did not produce the exact object for isolated linking');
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
    context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false });
    await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await context.routeWebSocket('**/*', socket => socket.close());
    page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('crash', () => {
      report.errors.push('Owned compiler diagnostic page crashed');
      void browser.close().catch(error => report.errors.push(`Crash cleanup: ${String(error)}`));
    });
    page.on('worker', worker => {
      report.workerEvents.push({ event: 'created', url: worker.url(), at: Date.now() });
      worker.on('close', () => report.workerEvents.push({ event: 'closed', url: worker.url(), at: Date.now() }));
    });
    const cdp = await context.newCDPSession(page);
    const browserCdp = await browser.newBrowserCDPSession();
    const snapshot = async () => {
      const { processInfo } = await browserCdp.send('SystemInfo.getProcessInfo');
      const processes = await readResidentProcesses(processInfo);
      const rssBytes = processes.reduce((sum, process) => sum + process.mappings.reduce((bytes, mapping) => bytes + mapping.rssBytes, 0), 0);
      assert.ok(rssBytes > 0, 'Live browser RSS is unavailable');
      return { rssBytes, heap: await cdp.send('Runtime.getHeapUsage'), processes: processes.map(process => ({ ...process,
        mappings: process.mappings.filter(mapping => mapping.rssBytes >= 8 * 1024 ** 2) })) };
    };
    await page.goto(origin);
    await page.evaluate(async ({ preparation, targets }) => {
      const imported = await import('/runtime/compiler.js');
      globalThis.compilerProbe = preparation ? imported.createPreparationProbe(targets) : imported.compilerOwnerProbe;
    }, { preparation, targets });
    assert.equal(requests.length, firstRequest, 'Importing the fixture fetched compiler assets');
    report.before = await snapshot();
    for (let cycle = 0; cycle < limits.cycles; cycle++) {
      console.log(`[emception-compiler-owner] ${owner} ${cycle + 1}/${limits.cycles}`);
      await headroom();
      const result = await within(page.evaluate(({ owner, object }) => globalThis.compilerProbe.prepare(owner, object),
        { owner, object: owner === 'linker' ? object : undefined }), limits.preparationMs);
      assert.equal(page.workers().length, 1, 'Every compiler owner must hold exactly one live worker');
      assert.equal(await page.locator('canvas').count(), 0, 'Compiler owner created a canvas');
      if (preparation) {
        assert.deepEqual(result.files, targets, 'Preparation file identities differ');
        if (owner === 'archives') assert.equal(result.command, undefined, 'Archive-only control ran a native tool');
        else if (owner === 'clang-info') {
          assert.deepEqual(result.command, { tool: 'clang', argv: ['--version'] });
          assert.match(result.version, /\bclang version \d/);
        } else {
          assert.equal(result.owner, PRELOADED_FRONTEND);
          assert.equal(result.version, undefined, 'Actual frontend must not add a version-query warm-up');
          assert.equal(digest(JSON.stringify(result.command)), '27a2885fa8b9e93f0ee56065ead7f40719534f79c028ea19dd99d7e5dd821d7f',
            'Actual frontend command differs from original C2 public preset arguments');
          assertPreloadedFrontendOutput(result.output);
        }
      }
      if (owner === 'frontend') {
        if (cycle === 0) {
          object = await page.evaluate(() => globalThis.compilerProbe.exportObject());
          assert.equal(digest(Buffer.from(object.base64, 'base64')), object.sha256);
          assert.equal(Buffer.from(object.base64, 'base64').length, object.byteLength);
          await writeFile(resolve(evidence, 'object.json'), JSON.stringify(object));
        }
        assert.deepEqual(result.output, { byteLength: object.byteLength, sha256: object.sha256 }, 'Frontend objects changed across cycles');
      }
      if (owner === 'linker') {
        executableIdentity ??= result.output;
        assert.deepEqual(result.output, executableIdentity, 'Linker executables changed across cycles');
        report.objectIdentity = { byteLength: object.byteLength, sha256: object.sha256 };
      }
      const live = await snapshot();
      const stopping = Date.now();
      await page.evaluate(() => globalThis.compilerProbe.dispose());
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
      const observation = { cycle, result, live, ...resources, rawPageGc, cleanupMs, workers: page.workers().length,
        listeners: counters.jsEventListeners, at: Date.now(), late: [] };
      report.observations.push(observation);
      for (const offset of [750, 1500, 3000]) {
        await page.waitForTimeout(Math.max(0, offset - (Date.now() - stopping)));
        observation.late.push({ afterStopMs: Date.now() - stopping, ...await snapshot() });
      }
      await persist();
    }
    if (preparation) assertPreparationRequests(targets, requests.slice(firstRequest));
    else assertCompilerOwnerRequests(owner, requests.slice(firstRequest));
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
    report.assetRequests = requests.slice(firstRequest);
    try {
      if (page && !page.isClosed()) await page.evaluate(() => { globalThis.compilerProbe?.dispose(); delete globalThis.compilerProbe; });
    } finally {
      try { await context?.close(); }
      finally { try { await browser?.close(); } finally { await persist(); } }
    }
  }
});
