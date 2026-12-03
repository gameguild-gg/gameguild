import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import test from 'node:test';
import { chromium } from '@playwright/test';
import { build } from 'vite';

const root = resolve(import.meta.dirname, '..');
const evidenceRoot = resolve(root, 'test-results/lifecycle');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const digest = async path => createHash('sha256').update(await readFile(path)).digest('hex');
const report = { passed: false, candidateOnly: true, observations: [], errors: [],
  hashes: Object.fromEntries(await Promise.all([
    import.meta.filename, resolve(import.meta.dirname, 'react-lifecycle-entry.mjs'),
    resolve(root, '../react/dist/index.js'), resolve(root, '../ide/dist/components/TerminalPanel.js'),
    resolve(root, '../ide/dist/components/DockGroup.js'), resolve(root, '../ide/dist/components/DockDropOverlay.js'),
  ].map(async path => [path, await digest(path)]))) };
await build({ configFile: false, root, publicDir: false,
  define: { 'process.env.NODE_ENV': JSON.stringify('development') },
  resolve: { dedupe: ['react', 'react-dom'] },
  plugins: [{ name: 'independent-react-lifecycle', transform(_code, id) {
    assert.ok(!/[\\/](?:apps|packages[\\/]features)[\\/]/.test(id), 'SDK control imported product code');
    assert.ok(!/packages[\\/](?:core|browser|react|ide)[\\/]src[\\/].*\.(?:ts|tsx|js|mjs)$/.test(id), 'Control bypassed built SDK packages');
  } }],
  build: { outDir: resolve(evidence, 'runtime'), target: 'es2022', minify: false,
    lib: { entry: resolve(import.meta.dirname, 'react-lifecycle-entry.mjs'), formats: ['es'], fileName: () => 'lifecycle.js' } },
});

test('Independent React and IDE lifetime controls', { timeout: 120_000 }, async t => {
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (path === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><head><title>SDK lifecycle controls</title></head><body></body></html>');
    } else if (path === '/lifecycle.js') {
      response.setHeader('Content-Type', 'text/javascript');
      response.end(await readFile(resolve(evidence, 'runtime/lifecycle.js')));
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
    const page = await browser.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    await page.goto(origin);
    const ids = await page.evaluate(async () => (await import('/lifecycle.js')).caseIDs);
    assert.equal(ids.length, 13);
    for (const id of ids) {
      await t.test(id, async () => {
        try {
          await page.evaluate(async current => (await import('/lifecycle.js')).runCase(current), id);
          report.observations.push({ id, passed: true });
        } catch (error) {
          report.observations.push({ id, passed: false, failure: String(error) });
          throw error;
        }
      });
    }
    assert.deepEqual(report.errors, []);
    report.passed = report.observations.length === ids.length && report.observations.every(item => item.passed);
    assert.equal(report.passed, true);
  } finally {
    await browser?.close();
    await new Promise(done => server.close(done));
    await writeFile(resolve(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(`[emception-react-lifecycle] ${resolve(evidence, 'report.json')}`);
  }
});
