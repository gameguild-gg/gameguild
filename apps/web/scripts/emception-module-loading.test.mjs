import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, realpath, symlink, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { extname, resolve, sep } from 'node:path';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';

const repo = fileURLToPath(new URL('../../../', import.meta.url));
const sdk = resolve(repo, 'tools/emception/packages/browser');
const root = resolve(repo, 'apps/web/test-results/emception-module-loading');
const bundler = process.env.EMCEPTION_MODULE_BUNDLER ?? 'vite';
assert.ok(['vite', 'turbopack'].includes(bundler), 'Unknown module-loading bundler.');
const require = createRequire(import.meta.url);

test(`D3-B2: native generated modules and owned cleanup through ${bundler}`, { timeout: 180_000 }, async () => {
  await mkdir(root, { recursive: true });
  const evidence = await mkdtemp(resolve(root, `${bundler}-`));
  const report = { bundler, passed: false, observations: [], diagnostics: [], errors: [], serverLog: '', sdkHashes: {} };
  report.harnessHash = createHash('sha256').update(await readFile(import.meta.filename)).digest('hex');
  report.bundlerVersion = require(`${bundler === 'vite' ? 'vite' : 'next'}/package.json`).version;
  report.fixtureHashes = {};
  for (const name of ['contract', 'entry', 'launcher', 'worker']) {
    report.fixtureHashes[name] = createHash('sha256').update(await readFile(resolve(sdk, `runtime-tests/module-loading-${name}.ts`))).digest('hex');
  }
  for (const file of ['node-tool.js', 'boot.js', 'createEmception.js', 'presets.js']) {
    report.sdkHashes[file] = createHash('sha256').update(await readFile(resolve(sdk, 'dist', file))).digest('hex');
  }
  const persist = () => writeFile(resolve(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  let browser;
  let server;
  let validated = false;
  try {
    if (process.platform === 'linux') {
      const info = await readFile('/proc/meminfo', 'utf8');
      const total = Number(/MemTotal:\s+(\d+)/.exec(info)?.[1]);
      const available = Number(/MemAvailable:\s+(\d+)/.exec(info)?.[1]);
      assert.ok(available > Math.max(2 * 1024 * 1024, total * 0.15), 'Insufficient OS memory reserve.');
    }
    server = bundler === 'vite' ? await startVite(evidence, report) : await startNext(report);
    browser = await chromium.launch({ channel: process.env.EMCEPTION_BROWSER_CHANNEL ?? 'chrome',
      headless: true, chromiumSandbox: process.getuid?.() !== 0, args: ['--disable-dev-shm-usage'] });
    report.browserVersion = browser.version();
    const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false });
    await context.route('**/*', route => new URL(route.request().url()).origin === server.origin ? route.continue() : route.abort());
    const page = await context.newPage();
    const workers = new Set();
    let startedWorkers = 0;
    page.on('worker', worker => { startedWorkers++; workers.add(worker); worker.on('close', () => workers.delete(worker)); });
    page.on('pageerror', error => report.errors.push(error.message));
    const response = await page.goto(server.origin, { waitUntil: 'networkidle', timeout: 90_000 });
    assert.equal(response?.status(), 200, 'The isolated fixture must compile before running the SDK cases.');
    for (const worker of [false, true]) {
      let observations;
      if (bundler === 'vite') {
        observations = await page.evaluate(async inWorker => {
          const fixture = await import('/runtime/module-loading.js');
          return inWorker ? fixture.runModuleLoadingWorkerSuite() : fixture.runModuleLoadingSuite();
        }, worker);
      } else {
        await page.getByRole('button', { name: worker ? 'Run in Worker' : 'Run on page', exact: true }).click();
        await page.locator('output[data-state="done"], output[data-state="failed"]').waitFor({ timeout: 30_000 });
        assert.equal(await page.locator('output').getAttribute('data-state'), 'done', await page.locator('output').textContent());
        observations = JSON.parse(await page.locator('output').textContent());
      }
      report.observations.push({ thread: worker ? 'worker' : 'page', cases: observations });
      await persist();
    }
    const deadline = Date.now() + 5000;
    while (workers.size && Date.now() < deadline) await delay(20);
    report.remainingWorkers = workers.size;
    report.startedWorkers = startedWorkers;
    for (const thread of report.observations) validateObservations(thread.cases);
    assert.equal(workers.size, 0, 'The caller must terminate its module Worker.');
    assert.equal(startedWorkers, 1, 'The Worker control must execute in one actual Worker.');
    assert.deepEqual(report.errors, [], 'Uncaught browser errors are not acceptable.');
    assert.doesNotMatch(report.serverLog, /Critical dependency|not statically analyzable|Module not found|Failed to compile/);
    validated = true;
  } catch (error) {
    report.errors.push(error instanceof Error ? error.message : String(error));
    throw error;
  } finally {
    const failures = [];
    try { await browser?.close(); } catch (error) { failures.push(error); }
    try { await server?.close(); } catch (error) { failures.push(error); }
    for (const error of failures) report.errors.push(String(error));
    report.passed = validated && report.errors.length === 0;
    await persist();
    console.log(`Module-loading evidence: ${evidence}`);
    if (failures.length) throw new AggregateError(failures, 'Owned module-loading resources did not close.');
  }
});

function validateObservations(cases) {
  assert.deepEqual(cases.map(item => item.id), ['success', 'exit', 'throw', 'syntax', 'missing', 'repeat-1', 'repeat-2']);
  for (const item of cases) {
    const success = ['success', 'repeat-1', 'repeat-2'].includes(item.id);
    assert.equal(item.result.exitCode, success ? 0 : item.id === 'exit' ? 7 : 1, item.id);
    assert.equal(item.result.stdout, success ? 'loader:payload' : item.id === 'exit' ? 'before-exit' : item.id === 'throw' ? 'before-throw' : '', item.id);
    if (success) assert.equal(item.result.stderr, 'fixture-stderr\n', item.id);
    else if (item.id === 'exit') assert.equal(item.result.stderr, '');
    else assert.match(item.result.stderr, item.id === 'throw' ? /fixture failure/ : item.id === 'syntax' ? /SyntaxError|Unexpected token/ : /module not found in VFS:.*absent\.mjs/);
    assert.equal(item.stdout, item.result.stdout, `${item.id} stdout forwarding`);
    assert.equal(item.stderr, item.result.stderr, `${item.id} stderr forwarding`);
    assert.equal(item.globalsRestored, true, `${item.id} global restoration`);
    assert.ok(item.createdUrls > 0, `${item.id} must exercise real runtime-created URLs`);
    assert.deepEqual(item.remainingUrls, [], `${item.id} owned module URLs`);
    assert.equal(item.revokedUrls, item.createdUrls, `${item.id} exact URL cleanup`);
  }
}

async function startVite(evidence, report) {
  const output = resolve(evidence, 'runtime');
  await build({
    configFile: false, root: sdk, publicDir: false, base: '/runtime/',
    plugins: [{ name: 'public-built-module-loader', transform(_source, id) {
      assert.ok(!/[\\/]packages[\\/](?:core|browser|xterm)[\\/]src[\\/]/.test(id), 'Module proof bypassed public distributions.');
      assert.ok(!/[\\/](?:apps[\\/]web[\\/]src|packages[\\/](?:features|infrastructure))[\\/]/.test(id), 'Module proof imported platform implementation.');
    } }],
    build: { outDir: output, emptyOutDir: true, target: 'es2022', minify: false,
      lib: { entry: resolve(sdk, 'runtime-tests/module-loading-launcher.ts'), formats: ['es'], fileName: () => 'module-loading.js' },
      rolldownOptions: { onLog(level, log, handler) {
        if (level === 'warn' || level === 'error') report.diagnostics.push({ level, code: log.code, message: log.message });
        handler(level, log);
      } },
    },
    worker: { format: 'es' },
  });
  const server = createServer(async (request, response) => {
    try {
      const path = new URL(request.url, 'http://localhost').pathname;
      if (path === '/') { response.setHeader('Content-Type', 'text/html'); response.end('<!doctype html><title>Public SDK module loading</title>'); return; }
      if (path === '/favicon.ico') { response.writeHead(204).end(); return; }
      if (!path.startsWith('/runtime/')) { response.writeHead(404).end(); return; }
      const file = await realpath(resolve(output, decodeURIComponent(path.slice('/runtime/'.length))));
      assert.ok(file.startsWith(output + sep));
      response.setHeader('Content-Type', ['.js', '.mjs'].includes(extname(file)) ? 'text/javascript' : 'application/octet-stream');
      response.end(await readFile(file));
    } catch (error) { report.errors.push(String(error)); response.writeHead(500).end(); }
  });
  await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((done, reject) => {
    server.closeAllConnections(); server.close(error => error ? reject(error) : done());
  }) };
}

async function startNext(report) {
  const app = await mkdtemp(resolve(tmpdir(), 'emception-module-loading-'));
  report.project = app;
  await cp(resolve(repo, 'apps/web/scripts/fixtures/emception-module-loading'), app, { recursive: true });
  await cp(resolve(repo, 'apps/web/scripts/turbopack-raw-source-loader.cjs'), resolve(app, 'raw-source-loader.cjs'));
  const runtime = resolve(app, 'app/runtime');
  await mkdir(runtime, { recursive: true });
  for (const name of ['contract', 'entry', 'launcher', 'worker']) {
    await cp(resolve(sdk, `runtime-tests/module-loading-${name}.ts`), resolve(runtime, `module-loading-${name}.ts`));
  }
  // Stage public distributions without inheriting SDK development tsconfig aliases.
  report.stagedPackageHashes = {};
  for (const [name, source] of [['emception', '../core'], ['@gameguild/emception-browser', '.'], ['@gameguild/emception-xterm', '../xterm']]) {
    const target = resolve(app, 'node_modules', name);
    await mkdir(target, { recursive: true });
    await cp(resolve(sdk, source, 'package.json'), resolve(target, 'package.json'));
    await cp(resolve(sdk, source, 'dist'), resolve(target, 'dist'), { recursive: true });
    const original = await readFile(resolve(sdk, source, 'package.json'));
    assert.deepEqual(await readFile(resolve(target, 'package.json')), original);
    report.stagedPackageHashes[name] = createHash('sha256').update(original).digest('hex');
  }
  for (const [file, hash] of Object.entries(report.sdkHashes)) {
    const staged = resolve(app, 'node_modules/@gameguild/emception-browser/dist', file);
    assert.equal(createHash('sha256').update(await readFile(staged)).digest('hex'), hash, `Staged SDK mismatch: ${file}`);
  }
  for (const name of ['next', 'react', 'react-dom', '@xterm/xterm', 'typescript', '@types/react', '@types/node']) {
    const target = resolve(app, 'node_modules', name);
    await mkdir(resolve(target, '..'), { recursive: true });
    const source = await realpath(resolve(require.resolve(`${name}/package.json`), '..'));
    await symlink(source, target, 'dir');
  }
  const child = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'dev', '--turbopack', '--hostname', '127.0.0.1', '--port', '0'], {
    cwd: app, env: { ...process.env, NODE_ENV: 'development', NEXT_TELEMETRY_DISABLED: '1', EMCEPTION_MODULE_REPO: repo },
    stdio: ['ignore', 'pipe', 'pipe'], detached: process.platform !== 'win32',
  });
  const finished = new Promise(done => child.once('close', (code, signal) => done({ code, signal })));
  child.on('error', error => { report.errors.push(error.message); });
  for (const stream of [child.stdout, child.stderr]) stream.on('data', data => { report.serverLog += data.toString(); });
  async function close() {
    if (child.exitCode !== null || child.signalCode !== null) return;
    const timer = new AbortController();
    try {
      if (process.platform === 'win32') child.kill('SIGTERM');
      else process.kill(-child.pid, 'SIGTERM');
      let closed = await Promise.race([finished, delay(5000, null, { signal: timer.signal })]);
      if (!closed) {
        if (process.platform === 'win32') child.kill('SIGKILL');
        else process.kill(-child.pid, 'SIGKILL');
        closed = await Promise.race([finished, delay(5000, null, { signal: timer.signal })]);
        assert.ok(closed, 'Owned Next process did not stop.');
      }
    } finally { timer.abort(); }
  }
  try {
    const deadline = Date.now() + 60_000;
    while (Date.now() < deadline) {
      assert.equal(child.exitCode, null, report.serverLog);
      const port = /Local:\s+http:\/\/127\.0\.0\.1:(\d+)/.exec(report.serverLog)?.[1];
      if (port && report.serverLog.includes('Ready in')) return { origin: `http://127.0.0.1:${port}`, close };
      await delay(100);
    }
    throw new Error(`Owned Turbopack server was not ready. ${report.serverLog}`);
  } catch (error) { await close(); throw error; }
}
