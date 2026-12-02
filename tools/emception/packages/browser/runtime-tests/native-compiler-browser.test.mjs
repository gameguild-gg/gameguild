import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { brotliDecompressSync } from 'node:zlib';
import test from 'node:test';
import { chromium } from '@playwright/test';
import { Parser } from 'tar';
import ts from 'typescript';
import { TOOLCHAIN_PRESETS } from '../dist/presets.js';
import { verifyCanvasToolchainCandidate } from '../../../scripts/lib/canvas-candidate.ts';
import { parseResidentRollup } from './resident-rollup.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const baseline = resolve(import.meta.dirname, '../../../artifacts/toolchain/release/cdn');
const candidate = process.env.EMCEPTION_RESOURCE_CANDIDATE_DIR;
const selected = candidate === undefined ? undefined : await verifyCanvasToolchainCandidate(candidate,
  hash(await readFile(resolve(baseline, 'manifest.json'))));
const assets = selected?.directory ?? baseline;
const mode = process.env.EMCEPTION_NATIVE_COMPILER_MODE ?? 'simple';
assert.ok(['simple', 'sdl'].includes(mode), 'Unknown native compiler control');
const manifestBytes = await readFile(resolve(assets, 'manifest.json'));
const manifest = JSON.parse(manifestBytes);
const files = new Map();
const bundleHashes = {};
for (const name of mode === 'sdl' ? ['clang', 'clang-headers', 'usr-include', 'sdl3'] : ['clang']) {
  const bundle = await readFile(resolve(assets, manifest.bundles[name].url.replace(/^\/cdn\//, '')));
  assert.equal(hash(bundle), manifest.bundles[name].hash);
  bundleHashes[name] = hash(bundle);
  await new Promise((done, reject) => {
  const parser = new Parser({ onReadEntry(entry) {
    const chunks = [];
    entry.on('data', chunk => chunks.push(chunk));
    entry.on('end', () => files.set(entry.path.replace(/^\.?\//, ''), Buffer.concat(chunks)));
    entry.on('error', reject);
  } });
  parser.on('error', reject); parser.on('end', done);
  parser.end(brotliDecompressSync(bundle));
  });
}
const input = { argv: ['-cc1', '-triple', 'wasm32-unknown-emscripten', '-emit-obj', '-x', 'c++', '/main.cpp', '-o', '/main.o'],
  sourcePath: '/main.cpp', objectPath: '/main.o', source: 'int square(int value) { return value * value; }\n', files: [] };
if (mode === 'sdl') {
  const text = await readFile(resolve(import.meta.dirname, 'resource-isolation-entry.ts'), 'utf8');
  const ast = ts.createSourceFile('fixture.ts', text, ts.ScriptTarget.Latest, true);
  const variable = ast.statements.filter(ts.isVariableStatement).flatMap(statement => [...statement.declarationList.declarations])
    .find(declaration => ts.isIdentifier(declaration.name) && declaration.name.text === 'RESOURCE_ISOLATION_SOURCE');
  assert.ok(variable?.initializer && ts.isNoSubstitutionTemplateLiteral(variable.initializer), 'Missing literal SDL fixture');
  input.source = variable.initializer.text;
  input.sourcePath = '/home/user/main.cpp'; input.objectPath = '/tmp/resource-probe.o';
  const command = { tool: 'clang', argv: TOOLCHAIN_PRESETS['sdl-cpp'].compileArgv(input) };
  assert.equal(hash(JSON.stringify(command)), '27a2885fa8b9e93f0ee56065ead7f40719534f79c028ea19dd99d7e5dd821d7f');
  input.argv = command.argv.slice(1);
  for (const [path, entry] of Object.entries(manifest.files)) {
    if (!path.startsWith('/usr/include/') && !path.startsWith('/usr/lib/clang/')) continue;
    if (entry.symlink) { input.files.push({ path, symlink: entry.symlink }); continue; }
    const bytes = files.get(path.slice(1));
    assert.ok(bytes, `Missing native control header ${path}`);
    assert.equal(bytes.length, entry.size); assert.equal(hash(bytes), entry.hash);
    input.files.push({ path, base64: bytes.toString('base64') });
  }
}
const inputBytes = Buffer.from(JSON.stringify(input));
const worker = await readFile(resolve(import.meta.dirname, 'native-compiler-worker.mjs'));
for (const name of ['clang.mjs', 'clang.wasm']) {
  const bytes = files.get(`usr/lib/${name}`);
  assert.ok(bytes, `Native archive lacks ${name}`);
  assert.equal(bytes.length, manifest.files[`/usr/lib/${name}`].size);
  assert.equal(hash(bytes), manifest.files[`/usr/lib/${name}`].hash);
}
const evidenceRoot = resolve(import.meta.dirname, '../test-results/native-compiler');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const report = { passed: false, sdkImported: false, productionRepair: false, resourceAcceptance: 'not-assessed', mode,
  observations: [], errors: [], sourceHash: hash(input.source), inputHash: hash(inputBytes),
  manifestHash: hash(manifestBytes), bundleHashes, workerHash: hash(worker),
  harnessHash: hash(await readFile(import.meta.filename)), identities: manifest.bundles.clang.files.map(path => ({ path, ...manifest.files[path] })) };
const server = createServer((request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  if (request.url === '/') { response.setHeader('Content-Type', 'text/html'); response.end('<!doctype html><title>Native compiler lifetime</title>'); }
  else if (request.url === '/native/worker.mjs') { response.setHeader('Content-Type', 'text/javascript'); response.end(worker); }
  else if (request.url === '/native/input.json') { response.setHeader('Content-Type', 'application/json'); response.end(inputBytes); }
  else if (['/native/clang.mjs', '/native/clang.wasm'].includes(request.url)) {
    response.setHeader('Content-Type', request.url.endsWith('.wasm') ? 'application/wasm' : 'text/javascript');
    response.end(files.get(`usr/lib/${request.url.slice('/native/'.length)}`));
  } else response.writeHead(404).end();
});

test('native clang Worker lifetime without Emception SDK', { timeout: 360_000 }, async () => {
  let browser;
  let timer;
  let checking;
  const persist = () => writeFile(resolve(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  const headroom = async () => {
    const info = await readFile('/proc/meminfo', 'utf8');
    const total = Number(/MemTotal:\s+(\d+)/.exec(info)?.[1]) * 1024;
    const available = Number(/MemAvailable:\s+(\d+)/.exec(info)?.[1]) * 1024;
    assert.ok(available > Math.max(2 * 1024 ** 3, total * 0.15), 'OS memory reserve reached');
    report.minAvailableBytes = Math.min(report.minAvailableBytes ?? available, available);
  };
  try {
    await headroom();
    await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
    const origin = `http://127.0.0.1:${server.address().port}`;
    browser = await chromium.launch({ headless: true, chromiumSandbox: process.getuid?.() !== 0, args: ['--disable-dev-shm-usage'] });
    report.browserVersion = browser.version();
    timer = setInterval(() => {
      if (checking) return;
      checking = headroom().catch(async error => { report.errors.push(String(error)); await browser.close(); }).finally(() => { checking = undefined; });
    }, 1000);
    const context = await browser.newContext({ serviceWorkers: 'block' });
    await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(String(error)));
    const cdp = await browser.newBrowserCDPSession();
    const snapshot = async () => {
      const { processInfo } = await cdp.send('SystemInfo.getProcessInfo');
      const processes = await Promise.all(processInfo.map(async process => ({ ...process,
        ...parseResidentRollup(await readFile(`/proc/${process.id}/smaps_rollup`, 'utf8')) })));
      return { processes, rssBytes: processes.reduce((n, process) => n + process.rssBytes, 0) };
    };
    await page.goto(origin);
    report.before = await snapshot();
    for (let cycle = 0; cycle < 5; cycle++) {
      console.log(`[native-compiler] ${cycle + 1}/5`);
      const output = await page.evaluate(() => new Promise((done, reject) => {
        globalThis.nativeWorker = new Worker('/native/worker.mjs', { type: 'module' });
        globalThis.nativeWorker.onerror = event => reject(new Error(event.message));
        globalThis.nativeWorker.onmessage = event => done(event.data);
        globalThis.nativeWorker.postMessage('compile');
      }));
      assert.equal(output.error, undefined);
      assert.equal(output.exitCode, 0);
      assert.equal(output.stderr, '');
      assert.deepEqual(output.prefix, [0, 97, 115, 109, 1, 0, 0, 0]);
      if (mode === 'sdl') {
        assert.equal(output.byteLength, 1915);
        assert.equal(output.sha256, '09e679a4d8cc361be8b2aa25582f5bbb1cb0fb9e3713aa77b275e0232854963b');
      }
      if (cycle) assert.deepEqual(output, report.observations[0].output);
      const stop = Date.now();
      await page.evaluate(() => { globalThis.nativeWorker.terminate(); delete globalThis.nativeWorker; });
      while (page.workers().length && Date.now() - stop < 5000) await page.waitForTimeout(25);
      assert.equal(page.workers().length, 0);
      const observation = { cycle, output, cleanupMs: Date.now() - stop, samples: [] };
      report.observations.push(observation);
      for (const offset of cycle === 4 ? [400, 3000, 5000, 10000, 15000, 20000] : [400, 3000]) {
        await page.waitForTimeout(Math.max(0, offset - (Date.now() - stop)));
        observation.samples.push({ afterStopMs: Date.now() - stop, ...await snapshot() });
      }
      await persist();
    }
    assert.deepEqual(report.errors, []);
    report.passed = true;
  } catch (error) { report.errors.push(error.stack ?? String(error)); throw error; }
  finally {
    clearInterval(timer); await checking;
    try { await browser?.close(); }
    finally {
      server.closeAllConnections();
      if (server.listening) await new Promise(done => server.close(done));
      await persist();
      console.log(`[native-compiler] evidence: ${evidence}`);
    }
  }
});
