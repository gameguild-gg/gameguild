import assert from 'node:assert/strict';
import test from 'node:test';
import { OverlayFS } from '../dist/index.js';

const dir = { type: 'dir', size: 0, mode: 0o755, mtimeNs: 1n };
function backend(entries = {}, overrides = {}) {
  const nodes = new Map(Object.entries(entries));
  const calls = [];
  const ordinary = () => { throw new Error('ordinary cached reads must not authorize removal'); };
  return {
    nodes, calls, syncMetadataComplete: false,
    readFile: ordinary, writeFile: ordinary, stat: ordinary, exists: ordinary,
    readdir: ordinary, mkdir: ordinary, deleteFile: ordinary,
    statSync(path) { return nodes.get(path) ?? null; },
    readdirSync(path) { return [...nodes.keys()].filter(key => key.startsWith(path + '/')); },
    async removeDirectory(path) {
      assert.equal(this.nodes, nodes);
      calls.push(path);
      if (this.readdirSync(path).length) return 'not-empty';
      if (!nodes.has(path)) return 'not-found';
      if (nodes.get(path).type !== 'dir') return 'not-directory';
      nodes.delete(path);
      return 'removed';
    },
    ...overrides,
  };
}
const readonly = (entries = {}, overrides = {}) => backend(entries, {
  syncMetadataComplete: true, metadataImmutable: true, ...overrides,
});
const deferred = () => {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
};

test('async removal delegates full normalized path against immutable absence', async () => {
  const writes = backend({ '/empty': dir });
  const base = readonly();
  assert.equal(await new OverlayFS(base, writes).removeDirectory('/x/../empty/'), 'removed');
  assert.deepEqual(writes.calls, ['/empty']);
  assert.deepEqual(base.calls, []);
});

test('async removal preserves most-specific mount-relative ownership', async () => {
  const parent = backend();
  const mounted = backend({ '/empty': dir });
  const fs = new OverlayFS(backend(), readonly());
  fs.mount('/work', parent);
  fs.mount('/work/nested', mounted);
  assert.equal(await fs.removeDirectory('/work/./nested/empty'), 'removed');
  assert.deepEqual(mounted.calls, ['/empty']);
  assert.deepEqual(parent.calls, []);
});

test('identical backend and path are delegated once without inspecting a partial cache', async () => {
  const base = backend({ '/empty': dir });
  assert.equal(await new OverlayFS(base, base).removeDirectory('/empty'), 'removed');
  assert.deepEqual(base.calls, ['/empty']);
});

test('same backend with different mounted paths is not one atomic namespace', async () => {
  const base = backend({ '/empty': dir, '/work/empty': dir });
  const fs = new OverlayFS(base, base);
  fs.mount('/work', base);
  assert.equal(await fs.removeDirectory('/work/empty'), 'unsupported');
  assert.deepEqual(base.calls, []);
  assert.equal(base.nodes.size, 2);
});

for (const path of ['/', '/work', '/work/nested', '/work/nested/..']) {
  test(`async removal protects root/mount/ancestor ${path}`, async () => {
    const base = backend(); const writes = backend();
    const fs = new OverlayFS(base, writes);
    fs.mount('/work/nested', backend());
    assert.equal(await fs.removeDirectory(path), 'busy');
    assert.deepEqual([...base.calls, ...writes.calls], []);
  });
}

for (const overrides of [
  { metadataImmutable: false }, { metadataImmutable: undefined },
  { syncMetadataComplete: false }, { statSync: undefined }, { readdirSync: undefined },
]) {
  test(`unproven counterpart refuses without touching either backend: ${Object.keys(overrides)}`, async () => {
    const base = readonly({}, overrides); const writes = backend({ '/empty': dir });
    assert.equal(await new OverlayFS(base, writes).removeDirectory('/empty'), 'unsupported');
    assert.deepEqual([...base.calls, ...writes.calls], []);
    assert.equal(writes.nodes.has('/empty'), true);
  });
}

for (const entries of [{ '/empty': dir }, { '/empty': { ...dir, type: 'file' } }, { '/empty/child': dir }]) {
  test(`readonly overlap or descendants cannot be revealed: ${JSON.stringify(Object.keys(entries))}`, async () => {
    const base = readonly(entries); const writes = backend({ '/empty': dir });
    assert.equal(await new OverlayFS(base, writes).removeDirectory('/empty'), 'unsupported');
    assert.equal(writes.nodes.has('/empty'), true);
    assert.deepEqual([...base.calls, ...writes.calls], []);
  });
}

test('complete synchronous composition removes without starting async backend work', async () => {
  const writes = readonly();
  const base = backend({ '/empty': dir }, {
    syncMetadataComplete: true,
    removeDirectorySync(path) { this.calls.push(path); this.nodes.delete(path); return 'removed'; },
    removeDirectory() { throw new Error('must use atomic synchronous operation'); },
  });
  assert.equal(await new OverlayFS(base, writes).removeDirectory('/empty'), 'removed');
  assert.deepEqual(base.calls, ['/empty']);
});

test('missing owner capability is not replaced with partial-cache synchronous removal', async () => {
  const writes = backend({ '/empty': dir }, { removeDirectory: undefined,
    removeDirectorySync() { throw new Error('incomplete cache must not be used'); } });
  assert.equal(await new OverlayFS(readonly(), writes).removeDirectory('/empty'), 'unsupported');
  assert.equal(writes.nodes.has('/empty'), true);
});

test('refusals and errors preserve identity, release reservation and never fall back', async () => {
  const failure = new Error('storage failure');
  const base = readonly(); const writes = backend({ '/empty': dir });
  const fs = new OverlayFS(base, writes);
  const remove = writes.removeDirectory;
  writes.removeDirectory = async () => { throw failure; };
  await assert.rejects(fs.removeDirectory('/empty'), error => error === failure);
  writes.removeDirectory = async () => 'read-only';
  assert.equal(await fs.removeDirectory('/empty'), 'read-only');
  writes.removeDirectory = remove;
  assert.equal(await fs.removeDirectory('/empty'), 'removed');
  assert.deepEqual(base.calls, []);
});

test('pending removal blocks overlapping operations and rerouting but permits independent paths', async () => {
  const pending = deferred();
  const writes = backend({}, { removeDirectory: async path => path === '/work/empty' ? pending.promise : 'not-found' });
  const fs = new OverlayFS(readonly(), writes);
  const first = fs.removeDirectory('/work/empty');
  assert.equal(await fs.removeDirectory('/work/empty/child'), 'busy');
  assert.equal(await fs.removeDirectory('/work'), 'busy');
  assert.equal(fs.removeDirectorySync('/work/empty'), 'busy');
  for (const path of ['/', '/work', '/work/empty', '/work/empty/nested']) {
    assert.throws(() => fs.mount(path, backend()), /Directory removal is in progress/);
  }
  fs.mount('/unrelated', readonly());
  assert.equal(await fs.removeDirectory('/another'), 'not-found');
  pending.resolve('removed');
  assert.equal(await first, 'removed');
  writes.removeDirectory = async () => 'not-found';
  fs.mount('/work', readonly());
  assert.equal(await fs.removeDirectory('/work/empty'), 'not-found');
});

test('metadata failure propagates and releases the reservation', async () => {
  const failure = new Error('metadata unavailable');
  const base = readonly({}, { statSync() { throw failure; } });
  const fs = new OverlayFS(base, backend());
  await assert.rejects(fs.removeDirectory('/empty'), error => error === failure);
  base.statSync = () => null;
  assert.equal(await fs.removeDirectory('/empty'), 'not-found');
});
