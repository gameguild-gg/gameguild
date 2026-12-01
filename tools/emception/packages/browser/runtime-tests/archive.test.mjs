import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, realpath, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import test from 'node:test';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';
import { build } from 'vite';
import { createDeterministicTar } from '../../../scripts/lib/deterministic-tar.ts';
import { archiveHash, archiveManifest, createUstarFixture } from '../tests/fixtures/ustar-fixture.mjs';

const root = resolve(import.meta.dirname, '..');
const evidenceRoot = resolve(root, 'test-results/archive');
await mkdir(evidenceRoot, { recursive: true });
const evidence = await mkdtemp(resolve(evidenceRoot, 'browser-'));
const output = resolve(evidence, 'runtime');
const digest = async file => archiveHash(await readFile(file));
const report = { passed: false, publicPackages: true, catalogFixtureOnly: true, observations: [], errors: [],
  harnessHash: await digest(import.meta.filename),
  entryHash: await digest(resolve(import.meta.dirname, 'archive-entry.ts')),
  writerHash: await digest(resolve(root, '../../scripts/lib/deterministic-tar.ts')),
  readerSourceHash: await digest(resolve(root, 'src/vfs/lazy.ts')),
  readerBuiltHash: await digest(resolve(root, 'dist/vfs/lazy.js')) };
const persist = () => writeFile(resolve(evidence, 'report.json'), JSON.stringify(report, null, 2) + '\n');
await persist();

await build({ configFile: false, root, base: '/runtime/', publicDir: false,
  plugins: [{ name: 'independent-built-archive', transform(_code, id) {
    assert.ok(!/[\\/](?:apps|packages[\\/]features)[\\/]/.test(id), 'Archive proof imported product code');
    assert.ok(!/packages[\\/](?:core|browser|xterm|ide)[\\/]src[\\/].*\.(?:ts|tsx|js|mjs)$/.test(id), 'Archive proof bypassed public built packages');
  } }],
  build: { outDir: output, target: 'es2022', minify: false,
    lib: { entry: resolve(import.meta.dirname, 'archive-entry.ts'), formats: ['es'], fileName: () => 'archive.js' } },
  worker: { format: 'es' },
});

const fixtures = new Map();
const requests = [];
let denyArchives = false;
const server = createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    response.setHeader('Cache-Control', 'no-store');
    if (pathname === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><title>Independent archive proof</title><body></body></html>');
      return;
    }
    if (pathname === '/favicon.ico') { response.writeHead(204).end(); return; }
    const fixture = fixtures.get(pathname);
    if (fixture) {
      requests.push(pathname);
      if (denyArchives && pathname.endsWith('.tar.gz')) { response.writeHead(503).end(); return; }
      response.setHeader('Content-Type', pathname.endsWith('.json') ? 'application/json' : 'application/octet-stream');
      response.end(fixture);
      return;
    }
    if (!pathname.startsWith('/runtime/')) { response.writeHead(404).end(); return; }
    const file = await realpath(resolve(output, decodeURIComponent(pathname.slice('/runtime/'.length))));
    if (!file.startsWith(output + sep)) { response.writeHead(403).end(); return; }
    response.setHeader('Content-Type', ({ '.js': 'text/javascript', '.wasm': 'application/wasm' })[extname(file)] ?? 'application/octet-stream');
    response.end(await readFile(file));
  } catch { response.writeHead(404).end(); }
});

async function databaseKeys(page, name) {
  return page.evaluate(database => new Promise((resolve, reject) => {
    const opening = indexedDB.open(database, 1);
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      const tx = db.transaction('files', 'readonly');
      const request = tx.objectStore('files').getAllKeys();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
    };
  }), name);
}

test('EMC-ARCHIVE-PUBLIC: prefixed files survive real IndexedDB, reload and negative controls', { timeout: 90_000 }, async () => {
  let browser;
  try {
    await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    browser = await chromium.launch({ channel: process.env.EMCEPTION_BROWSER_CHANNEL ?? 'chrome', headless: true,
      args: ['--disable-dev-shm-usage', '--no-sandbox'] });
    const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false });
    await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort('blockedbyclient'));
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    await page.goto(origin);
    const names = [
      'usr/bin/short', `${'p'.repeat(155)}/${'n'.repeat(100)}`,
      `usr/${'\u00e9'.repeat(60)}/${'\u03bb'.repeat(40)}.h`,
      `usr/${'directory/'.repeat(11)}first.h`, `usr/${'directory/'.repeat(11)}second.h`,
    ];
    const retained = JSON.parse(await readFile(resolve(root, '../../artifacts/toolchain/release/cdn/manifest.json'), 'utf8'));
    const retainedNames = Object.keys(retained.files).filter(path => !retained.files[path].symlink && Buffer.byteLength(path.slice(1)) > 100);
    assert.equal(retainedNames.length, 16, 'Retained long-path inventory changed; review the fixture');
    for (const path of retainedNames) names.push(path.slice(1));
    const files = names.map((path, index) => ({ path, data: new Uint8Array(index === 0 ? [] : [index, 0, 255, 13, 10]), executable: index === 0 }));

    const install = (id, archive, selected) => {
      const bundle = gzipSync(archive);
      const manifest = archiveManifest(selected, bundle, `/fixtures/${id}.tar.gz`);
      fixtures.set(`/fixtures/${id}.json`, Buffer.from(JSON.stringify(manifest)));
      fixtures.set(`/fixtures/${id}.tar.gz`, bundle);
      return manifest;
    };
    const read = (id, paths, database) => page.evaluate(async args => {
      const { readArchive } = await import('/runtime/archive.js');
      return readArchive(`/fixtures/${args.id}.json`, args.paths, args.database);
    }, { id, paths, database });

    for (const [id, archive] of [['python', createUstarFixture(files)], ['writer', createDeterministicTar(files)]]) {
      const manifest = install(id, archive, files);
      manifest.files['/usr/alias.h'] = { symlink: `/${files[3].path}` };
      fixtures.set(`/fixtures/${id}.json`, Buffer.from(JSON.stringify(manifest)));
      const paths = [...files.map(file => `/${file.path}`), '/usr/alias.h'];
      const expected = [...files, { ...files[3], path: 'usr/alias.h' }].map(file => ({ path: `/${file.path}`, data: [...file.data], mode: file.executable ? 0o755 : 0o644 }));
      const database = `emception-archive-${id}`;
      const cold = await read(id, paths, database);
      assert.deepEqual(cold, expected);
      assert.deepEqual((await databaseKeys(page, database)).sort(), files.map(file => `/${file.path}`).sort());
      report.observations.push({ id: `${id}-cold`, files: cold.length, archiveHash: archiveHash(archive), exactContent: true, actualIndexedDB: true });
      const before = requests.filter(path => path.endsWith('.tar.gz')).length;
      await page.reload();
      denyArchives = true;
      assert.deepEqual(await read(id, paths, database), expected);
      assert.equal(requests.filter(path => path.endsWith('.tar.gz')).length, before);
      denyArchives = false;
      report.observations.push({ id: `${id}-reload-cache`, files: paths.length, archiveRequests: 0, exactContent: true });
      await page.reload();
    }

    const selected = files.slice(3, 5);
    const malformed = [
      ['old-truncated', createUstarFixture([{ ...selected[0], path: selected[0].path.slice(0, 100) }]), /not found/i],
      ['changed-content', (() => { const bytes = createUstarFixture(selected); bytes[512] ^= 1; return bytes; })(), /hash|content/i],
      ['truncated-payload', createUstarFixture(selected).subarray(0, 513), /truncated/i],
    ];
    for (const [id, archive, pattern] of malformed) {
      install(id, archive, selected);
      const database = `emception-archive-${id}`;
      await assert.rejects(read(id, [`/${selected[0].path}`], database), pattern);
      assert.deepEqual(await databaseKeys(page, database), []);
      report.observations.push({ id, rejected: true, persistedFiles: 0 });
      await page.reload();
    }
    assert.deepEqual(report.errors, []);
    assert.equal(page.workers().length, 0);
    report.retainedLongNames = retainedNames;
    report.fixtureFileCount = files.length;
    report.bundleRequests = requests;
    report.passed = true;
  } catch (error) {
    report.errors.push(error.stack ?? String(error));
    throw error;
  } finally {
    await browser?.close();
    server.closeAllConnections();
    await new Promise(done => server.close(done));
    await persist();
    console.log(`[emception-archive] evidence: ${evidence}`);
  }
});
