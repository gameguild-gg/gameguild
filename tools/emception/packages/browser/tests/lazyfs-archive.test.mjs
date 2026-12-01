import assert from 'node:assert/strict';
import test from 'node:test';
import { gzipSync } from 'node:zlib';
import { LazyFS } from '../dist/vfs/lazy.js';
import { archiveManifest, createUstarFixture, recomputeHeaderChecksum } from './fixtures/ustar-fixture.mjs';

function fixture(t, entries, bytes = createUstarFixture(entries), manifest = archiveManifest(entries, bytes)) {
  const storage = new Map();
  const writes = [];
  const fs = new LazyFS(manifest);
  // Unit storage control only; the separate browser proof uses real IndexedDB.
  fs.idbGet = async path => storage.get(path) ?? null;
  fs.idbPutBatch = async batch => { writes.push(batch); for (const entry of batch) storage.set(entry.path, entry); };
  let fetches = 0;
  t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(url, manifest.bundles.fixture.url);
    fetches++;
    return new Response(new Uint8Array(bytes));
  });
  t.after(() => { for (const url of fs.blobUrls.values()) URL.revokeObjectURL(url); });
  return { fs, storage, writes, fetches: () => fetches };
}

const entries = [
  { path: 'usr/bin/short', data: new Uint8Array([0, 255, 13, 10]), executable: true },
  { path: `usr/${'directory/'.repeat(11)}first.h`, data: new Uint8Array([1]) },
  { path: `usr/${'directory/'.repeat(11)}second.h`, data: new Uint8Array([2]) },
  { path: `${'p'.repeat(155)}/${'n'.repeat(100)}`, data: new Uint8Array(513).fill(37) },
  { path: `usr/${'\u00e9'.repeat(60)}/${'\u03bb'.repeat(40)}.h`, data: new TextEncoder().encode('utf8 file') },
  { path: `usr/${'n'.repeat(96)}`, data: new Uint8Array() },
];

test('public LazyFS retrieves full Python USTAR names and exact content, then reuses its cache', async t => {
  const f = fixture(t, entries);
  for (const entry of entries) assert.deepEqual(await f.fs.readFile(`/${entry.path}`), entry.data);
  for (const entry of entries) assert.deepEqual(await f.fs.readFile(`/${entry.path}`), entry.data);
  assert.equal(f.fetches(), 1);
  assert.deepEqual([...f.storage.keys()], entries.map(entry => `/${entry.path}`));
});

test('prefixed USTAR survives gzip bundle transport and manifest symlink resolution', async t => {
  const archive = gzipSync(createUstarFixture(entries));
  const manifest = archiveManifest(entries, archive, '/cdn/fixture.tar.gz');
  manifest.files['/usr/header.h'] = { symlink: `/${entries[1].path}` };
  const f = fixture(t, entries, archive, manifest);
  assert.deepEqual(await f.fs.readFile('/usr/header.h'), entries[1].data);
  assert.equal(f.fetches(), 1);
});

test('ordinary V7 short-name archive remains readable', async t => {
  const entry = entries[0];
  const bytes = createUstarFixture([entry]);
  bytes.fill(0, 257, 265);
  recomputeHeaderChecksum(bytes);
  const f = fixture(t, [entry], bytes);
  assert.deepEqual(await f.fs.readFile(`/${entry.path}`), entry.data);
});

for (const [name, corrupt, message] of [
  ['truncated header', bytes => bytes.subarray(0, 200), /truncated|incomplete/i],
  ['truncated payload', bytes => bytes.subarray(0, 512 + 100), /truncated|incomplete/i],
  ['invalid checksum', bytes => { bytes[0] ^= 1; return bytes; }, /checksum/i],
  ['invalid size', bytes => { bytes.fill(120, 124, 135); return recomputeHeaderChecksum(bytes); }, /size/i],
  ['unsafe prefix', bytes => { bytes.fill(0, 345, 500); bytes.write('../unsafe', 345); return recomputeHeaderChecksum(bytes); }, /path/i],
  ['invalid UTF-8', bytes => { bytes[0] = 0xff; return recomputeHeaderChecksum(bytes); }, /UTF|encoded|encoding/i],
  ['changed file bytes', bytes => { bytes[512] ^= 1; return bytes; }, /hash|content/i],
  ['unsupported PAX metadata', bytes => { bytes[156] = 120; return recomputeHeaderChecksum(bytes); }, /unsupported|USTAR/i],
]) {
  test(`LazyFS refuses ${name} before committing any extracted files`, async t => {
    const selected = [{ path: `usr/${'long-directory/'.repeat(6)}binary.h`, data: new Uint8Array(513).fill(19) }];
    const good = createUstarFixture(selected);
    const bytes = corrupt(Buffer.from(good));
    const f = fixture(t, selected, bytes);
    await assert.rejects(f.fs.readFile(`/${selected[0].path}`), message);
    assert.equal(f.writes.length, 0);
    assert.equal(f.fs.loadedBundles.size, 0);
  });
}

test('a later invalid entry cannot partially populate IndexedDB', async t => {
  const selected = entries.slice(0, 2);
  const bytes = createUstarFixture(selected);
  bytes[1536] ^= 1;
  const f = fixture(t, selected, bytes);
  await assert.rejects(f.fs.readFile(`/${selected[0].path}`), /hash|content/i);
  assert.equal(f.writes.length, 0);
});

test('duplicate regular paths are refused instead of last-write-wins cache contents', async t => {
  const selected = [entries[0]];
  const bytes = createUstarFixture([entries[0], entries[0]]);
  const f = fixture(t, selected, bytes);
  await assert.rejects(f.fs.readFile(`/${selected[0].path}`), /duplicate/i);
  assert.equal(f.writes.length, 0);
});

test('manifest size must match the selected archive entry', async t => {
  const selected = [entries[0]];
  const bytes = createUstarFixture(selected);
  const manifest = archiveManifest(selected, bytes);
  manifest.files[`/${selected[0].path}`].size++;
  const f = fixture(t, selected, bytes, manifest);
  await assert.rejects(f.fs.readFile(`/${selected[0].path}`), /size/i);
  assert.equal(f.writes.length, 0);
});

test('an unlisted historical entry does not stop a different valid short file loading', async t => {
  const selected = [entries[0]];
  const archive = createUstarFixture([entries[0], { path: 'usr/unmapped-old-header.h', data: new Uint8Array([18]) }]);
  const f = fixture(t, selected, archive);
  assert.deepEqual(await f.fs.readFile(`/${selected[0].path}`), selected[0].data);
  assert.equal(f.storage.size, 1);
});

test('invalid later content cannot expose earlier module blob URLs', async t => {
  const selected = [{ path: 'usr/module.js', data: new TextEncoder().encode('export default 1;') }, entries[0]];
  const archive = createUstarFixture(selected);
  archive[1536] ^= 1;
  const f = fixture(t, selected, archive);
  await assert.rejects(f.fs.readFile('/usr/module.js'), /hash|content/i);
  assert.equal(f.fs.blobUrls.size, 0);
  assert.equal(f.writes.length, 0);
});

test('a truncated historical name is not guessed from its manifest or treated as a full-name cache hit', async t => {
  const selected = [entries[1]];
  const bytes = createUstarFixture([{ ...selected[0], path: selected[0].path.slice(0, 100) }]);
  const f = fixture(t, selected, bytes);
  await assert.rejects(f.fs.readFile(`/${selected[0].path}`), /not found/i);
  assert.equal(f.storage.size, 0);
});
