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
  coldEmpty: { before: null, result: 'removed', cached: null, reopened: null, stored: [] },
  coldChild: { cold: [], result: 'not-empty', cached: 'dir', stored: [dir('/parent'), file('/parent/child')] },
  nestedAndUnicodeChildren: { nested: 'not-empty', unicode: 'not-empty', stored: [dir('/other'), file('/other/\uffffchild'), dir('/parent'), file('/parent/deep/child')] },
  refusals: { root: 'busy', missing: 'not-found', file: 'not-directory', sibling: 'removed', stored: [file('/file'), file('/sibling-more')] },
  cachedOnly: { result: 'unsupported', cached: 'dir', stored: [] },
  abortAfterDelete: { requested: true, cacheBeforeAbort: 'dir', error: 'AbortError', retained: [dir('/empty')], cached: 'dir', retry: 'removed', after: [] },
  cursorFailure: { error: 'UnknownError', retained: [dir('/empty')], cached: 'dir', retry: 'removed' },
  closedDatabase: { error: 'InvalidStateError', retained: [dir('/empty')], cached: 'dir', retry: 'removed' },
  requestFailure: { error: 'ConstraintError', retained: [dir('/empty')], cached: 'dir', retry: 'removed' },
  overlappingMutations: { result: 'removed', errors: Array(7).fill('Error'), unrelated: true, stored: [file('/unrelated')] },
  priorMutation: { busy: 'busy', later: 'not-empty', stored: [dir('/empty'), dir('/empty/child')] },
  refusalReleasesGuard: { refusal: 'not-empty', preserved: [dir('/parent'), file('/parent/child')], deleted: true, retry: 'removed', stored: [] },
  priorClear: { busy: 'busy', later: 'not-found', stored: [] },
  simultaneousRemoval: { results: ['removed', 'busy', 'busy', 'removed'], stored: [] },
  externalWriterBefore: { result: 'not-empty', stored: [dir('/empty'), file('/empty/child')] },
  externalWriterAfter: { result: 'removed', stored: [dir('/empty'), file('/empty/child')] },
  volatileAndUnavailable: { volatile: 'removed', absent: null, unavailable: 'unsupported', root: 'busy' },
};

const root = resolve(import.meta.dirname, '..');
const evidenceRoot = resolve(root, 'test-results/persistent-directory-removal');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const report = { candidateOnly: true, passed: false, backendOnly: true, nativeRemovalQualified: false, cases: [], errors: [],
  hashes: Object.fromEntries(await Promise.all([
    import.meta.filename, resolve(import.meta.dirname, 'persistent-directory-removal-entry.mjs'),
    resolve(root, 'dist/vfs/idb.js'), resolve(root, '../core/dist/vfs/interface.d.ts'),
  ].map(async path => [path, createHash('sha256').update(await readFile(path)).digest('hex')]))) };

await build({ configFile: false, root, publicDir: false,
  plugins: [{ name: 'independent-persistent-directory-proof', transform(_code, id) {
    assert.ok(!/[\\/](?:apps|packages[\\/]features)[\\/]/.test(id), 'SDK proof imported product code');
    assert.ok(!/packages[\\/](?:core|browser)[\\/]src[\\/]/.test(id), 'SDK proof bypassed built packages');
  } }],
  build: { outDir: resolve(evidence, 'runtime'), target: 'es2022', minify: false,
    lib: { entry: resolve(import.meta.dirname, 'persistent-directory-removal-entry.mjs'), formats: ['es'], fileName: () => 'directory.js' } },
});

test('EMC-FS-PERSISTENT-DIRECTORY: committed removal and failure isolation', { timeout: 90_000 }, async t => {
  const server = createServer(async (request, response) => {
    if (request.url === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><title>Persistent filesystem proof</title><body></body></html>');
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
    console.log(`[emception-persistent-directory] ${resolve(evidence, 'report.json')}`);
  }
});
