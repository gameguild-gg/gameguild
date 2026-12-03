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
const stale = { initialChildren: ['initial-child'], snapshot: [],
  overlappingChildren: ['initial-child', 'child'], beforeRemovalChildren: ['child'],
  removal: 'removed', stillVisible: true, children: ['child'],
  stored: [dir('/mount/empty'), file('/mount/empty/child')] };
const expected = {
  staleVolatileSnapshot: stale,
  stalePersistentSnapshot: stale,
  transactionScope: { error: 'NotFoundError', first: ['writes'], second: ['home'] },
  independentAbort: { error: 'AbortError', first: [], second: [dir('/empty')] },
  expiredTransaction: { error: 'TransactionInactiveError', stored: [] },
  noncooperatingWriter: { committed: true, held: true, stored: [file('/empty/child')] },
  sharedTransactionRollback: { error: 'AbortError', writes: [dir('/empty')], home: [dir('/empty')] },
  safeCurrentOverlay: { result: 'unsupported', writes: [dir('/home/empty')],
    home: [dir('/empty'), file('/empty/child')] },
};
const root = resolve(import.meta.dirname, '..');
const evidenceRoot = resolve(root, 'test-results/directory-coordination');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const entry = resolve(import.meta.dirname, 'directory-coordination-entry.mjs');
const report = { candidateOnly: true, diagnosticOnly: true, passed: false,
  coordinationQualified: false, nativeRemovalQualified: false, cases: [], errors: [],
  hashes: Object.fromEntries(await Promise.all([
    import.meta.filename, entry, resolve(root, 'dist/vfs/idb.js'),
    resolve(root, '../core/dist/vfs/overlay.js'),
  ].map(async path => [path, createHash('sha256').update(await readFile(path)).digest('hex')]))) };

await build({ configFile: false, root, publicDir: false,
  plugins: [{ name: 'independent-coordination-diagnostic', transform(_code, id) {
    assert.ok(!/[\\/](?:apps|packages[\\/]features)[\\/]/.test(id), 'Diagnostic imported product code');
    assert.ok(!/packages[\\/](?:core|browser)[\\/]src[\\/]/.test(id), 'Diagnostic bypassed built packages');
  } }],
  build: { outDir: resolve(evidence, 'runtime'), target: 'es2022', minify: false,
    lib: { entry, formats: ['es'], fileName: () => 'coordination.js' } },
});

test('EMC-FS-COORDINATION: real storage boundaries, not a removal qualification', { timeout: 90_000 }, async t => {
  const server = createServer(async (request, response) => {
    if (request.url === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><title>Storage coordination diagnostic</title><body></body></html>');
    } else if (request.url === '/coordination.js') {
      response.setHeader('Content-Type', 'text/javascript');
      response.end(await readFile(resolve(evidence, 'runtime/coordination.js')));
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
      await t.test(name, { timeout: 10_000 }, async () => {
        const context = await browser.newContext();
        const observation = { name, passed: false };
        report.cases.push(observation);
        try {
          const page = await context.newPage();
          page.on('pageerror', error => report.errors.push(error.message));
          await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
          await page.goto(origin);
          observation.actual = await page.evaluate(async caseName => (await import('/coordination.js')).cases[caseName](), name);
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
    console.log(`[emception-directory-coordination] ${resolve(evidence, 'report.json')}`);
  }
});
