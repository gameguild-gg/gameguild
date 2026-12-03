import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import test from 'node:test';
import { chromium } from '@playwright/test';
import { build } from 'vite';

const root = resolve(import.meta.dirname, '..');
const evidenceRoot = resolve(root, 'test-results/directory-removal');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const digest = async path => createHash('sha256').update(await readFile(path)).digest('hex');
const report = { candidateOnly: true, passed: false, persistentRemovalQualified: false, errors: [],
  hashes: Object.fromEntries(await Promise.all([
    import.meta.filename, resolve(import.meta.dirname, 'directory-removal-entry.mjs'),
    resolve(root, '../core/dist/vfs/overlay.js'), resolve(root, 'dist/vfs/idb.js'),
    resolve(root, 'dist/vfs/lazy.js'),
  ].map(async path => [path, await digest(path)]))) };

await build({ configFile: false, root, publicDir: false,
  plugins: [{ name: 'independent-directory-capability', transform(_code, id) {
    assert.ok(!/[\\/](?:apps|packages[\\/]features)[\\/]/.test(id), 'SDK proof imported product code');
    assert.ok(!/packages[\\/](?:core|browser)[\\/]src[\\/]/.test(id), 'SDK proof bypassed built packages');
  } }],
  build: { outDir: resolve(evidence, 'runtime'), target: 'es2022', minify: false,
    lib: { entry: resolve(import.meta.dirname, 'directory-removal-entry.mjs'), formats: ['es'], fileName: () => 'directory.js' } },
});

test('EMC-FS-DIRECTORY-SAFETY: real IndexedDB cold children survive unsupported synchronous removal', { timeout: 60_000 }, async () => {
  const server = createServer(async (request, response) => {
    if (request.url === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><title>Filesystem safety proof</title><body></body></html>');
    } else if (request.url === '/directory.js') {
      response.setHeader('Content-Type', 'text/javascript');
      response.end(await readFile(resolve(evidence, 'runtime/directory.js')));
    } else response.writeHead(404).end();
  });
  let browser;
  try {
    await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    browser = await chromium.launch({ channel: process.env.EMCEPTION_BROWSER_CHANNEL ?? 'chrome', headless: true,
      chromiumSandbox: process.getuid?.() !== 0, args: ['--disable-dev-shm-usage'] });
    const context = await browser.newContext();
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await page.goto(origin);
    report.observed = await page.evaluate(async () => (await import('/directory.js')).observeDirectoryRemoval());
    assert.deepEqual(report.observed, { removed: 'removed', absent: null, coldChildren: [], coldMetadata: null,
      persistedNonempty: 'unsupported', persistedEmpty: 'unsupported', storageChildren: ['child'],
      childBytes: [42], parentType: 'dir', emptyType: 'dir', mixedResult: 'unsupported', mixedType: 'dir' });
    assert.deepEqual(report.errors, []);
    await context.close();
    report.passed = true;
  } finally {
    await browser?.close();
    await new Promise(done => server.close(done));
    await writeFile(resolve(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(`[emception-directory-safety] ${resolve(evidence, 'report.json')}`);
  }
});
