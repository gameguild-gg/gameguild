import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import test from 'node:test';
import { chromium } from '@playwright/test';
import { build } from 'vite';

const dir = path => ({ path, dir: true, bytes: [] });
const file = path => ({ path, dir: false, bytes: [42] });
const expected = {
  readonlyFallback: { cold: null, result: 'removed', reopened: null, stored: [] },
  readonlyWritesMounted: { result: 'removed', stored: [] },
  coldChildren: { cold: [], result: 'not-empty', stored: [dir('/parent'), file('/parent/deep/child')] },
  defaultTmpRefusal: { result: 'unsupported', retained: 'dir', stored: [] },
  dualPersistentRefusal: { result: 'unsupported', writes: [], home: [dir('/empty'), file('/empty/child')] },
  readonlyOverlap: { result: 'unsupported', stored: [dir('/parent')] },
  abortRetry: { requested: true, error: 'AbortError', retained: [dir('/empty')], cached: 'dir', retry: 'removed', after: [] },
  manifestSnapshot: { immutable: true, result: 'removed', kept: 'symlink', empty: null, stored: [] },
  sameBackend: { result: 'removed', stored: [] },
  rootsAndMounts: { results: ['busy', 'busy', 'busy'], stored: [dir('/empty')] },
};

const root = resolve(import.meta.dirname, '..');
const evidenceRoot = resolve(root, 'test-results/overlay-directory-removal');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const report = { candidateOnly: true, passed: false, nativeRemovalQualified: false,
  multipleMutableLayersQualified: false, cases: [], errors: [],
  hashes: Object.fromEntries(await Promise.all([
    import.meta.filename, resolve(import.meta.dirname, 'overlay-directory-removal-entry.mjs'),
    resolve(root, 'dist/vfs/lazy.js'), resolve(root, '../core/dist/vfs/overlay.js'),
  ].map(async path => [path, createHash('sha256').update(await readFile(path)).digest('hex')]))) };

await build({ configFile: false, root, publicDir: false,
  plugins: [{ name: 'independent-overlay-removal-proof', transform(_code, id) {
    assert.ok(!/[\\/](?:apps|packages[\\/]features)[\\/]/.test(id), 'SDK proof imported product code');
    assert.ok(!/packages[\\/](?:core|browser)[\\/]src[\\/]/.test(id), 'SDK proof bypassed built packages');
  } }],
  build: { outDir: resolve(evidence, 'runtime'), target: 'es2022', minify: false,
    lib: { entry: resolve(import.meta.dirname, 'overlay-directory-removal-entry.mjs'), formats: ['es'], fileName: () => 'directory.js' } },
});

test('EMC-FS-OVERLAY-DIRECTORY: single mutable owner and explicit atomicity refusals', { timeout: 90_000 }, async t => {
  const server = createServer(async (request, response) => {
    if (request.url === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><title>Overlay filesystem proof</title><body></body></html>');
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
    for (const [name, result] of Object.entries(expected)) {
      await t.test(name, async () => {
        const context = await browser.newContext();
        const observation = { name, passed: false };
        report.cases.push(observation);
        try {
          const page = await context.newPage();
          page.on('pageerror', error => report.errors.push(error.message));
          await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
          await page.goto(origin);
          observation.actual = await page.evaluate(async caseName => (await import('/directory.js')).cases[caseName](), name);
          assert.deepEqual(observation.actual, result);
          observation.passed = true;
        } catch (error) {
          observation.error = error.message;
          throw error;
        } finally { await context.close(); }
      });
    }
    assert.deepEqual(report.errors, []);
    report.passed = report.cases.length === Object.keys(expected).length && report.cases.every(item => item.passed);
  } finally {
    await browser?.close();
    await new Promise(done => server.close(done));
    await writeFile(resolve(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(`[emception-overlay-directory] ${resolve(evidence, 'report.json')}`);
  }
});
