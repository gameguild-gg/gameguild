import assert from 'node:assert/strict';
import test from 'node:test';
import { OverlayFS } from '../dist/index.js';

const dir = { type: 'dir', size: 0, mode: 0o755, mtimeNs: 1n };
function backend(entries = {}, overrides = {}) {
  const nodes = new Map(Object.entries(entries));
  const removed = [];
  const noAsync = () => { throw new Error('sync removal must not start asynchronous I/O'); };
  return {
    nodes, removed, syncMetadataComplete: true,
    readFile: noAsync, writeFile: noAsync, stat: noAsync, exists: noAsync,
    readdir: noAsync, mkdir: noAsync, deleteFile: noAsync,
    statSync(path) { return nodes.get(path) ?? null; },
    readdirSync(path) {
      return [...nodes.keys()].filter(key => key.startsWith(path + '/'))
        .map(key => key.slice(path.length + 1).split('/')[0]);
    },
    removeDirectorySync(path) {
      removed.push(path);
      assert.equal(this.nodes, nodes, 'dispatch must preserve the receiver');
      nodes.delete(path);
      return 'removed';
    },
    ...overrides,
  };
}

test('directory removal routes normalized paths to the most specific mount', () => {
  const base = backend(); const writes = backend(); const parent = backend();
  const nested = backend({ '/empty': dir });
  const fs = new OverlayFS(base, writes);
  fs.mount('/work', parent); fs.mount('/work/nested', nested);
  assert.equal(fs.removeDirectorySync('/work/./nested/other/../empty'), 'removed');
  assert.deepEqual(nested.removed, ['/empty']);
  assert.deepEqual([...base.removed, ...writes.removed, ...parent.removed], []);
});

test('a sole write-layer directory is removed with its full path', () => {
  const base = backend(); const writes = backend({ '/usr/empty': dir });
  assert.equal(new OverlayFS(base, writes).removeDirectorySync('/usr/empty'), 'removed');
  assert.deepEqual(writes.removed, ['/usr/empty']);
  assert.deepEqual(base.removed, []);
});

for (const path of ['/', '/work', '/work/nested', '/work/nested/..']) {
  test(`directory removal protects root/mount/ancestor ${path}`, () => {
    const base = backend(); const writes = backend(); const mounted = backend();
    const fs = new OverlayFS(base, writes);
    fs.mount('/work/nested', mounted);
    assert.equal(fs.removeDirectorySync(path), 'busy');
    assert.deepEqual([...base.removed, ...writes.removed, ...mounted.removed], []);
  });
}

for (const layer of ['base', 'writes']) {
  test(`partial ${layer} metadata refuses removal without mutation or async I/O`, () => {
    const base = backend({ '/empty': dir }); const writes = backend();
    (layer === 'base' ? base : writes).syncMetadataComplete = false;
    assert.equal(new OverlayFS(base, writes).removeDirectorySync('/empty'), 'unsupported');
    assert.equal(base.nodes.has('/empty'), true);
    assert.deepEqual([...base.removed, ...writes.removed], []);
  });
}

test('missing capabilities never mutate or invoke async fallbacks', () => {
  const base = backend({ '/empty': dir }, { removeDirectorySync: undefined });
  const writes = backend(); const fs = new OverlayFS(base, writes);
  assert.equal(fs.removeDirectorySync('/empty'), 'unsupported');
  base.statSync = undefined;
  assert.equal(fs.removeDirectorySync('/empty'), 'unsupported');
  assert.deepEqual(writes.removed, []);
});

test('directories spanning both layers are not partially removed or revealed', () => {
  const base = backend({ '/empty': dir }); const writes = backend({ '/empty': dir });
  assert.equal(new OverlayFS(base, writes).removeDirectorySync('/empty'), 'unsupported');
  assert.equal(base.nodes.has('/empty'), true); assert.equal(writes.nodes.has('/empty'), true);
  assert.deepEqual([...base.removed, ...writes.removed], []);
});

for (const layer of ['base', 'writes']) {
  test(`children in ${layer} prevent removal, including implicit descendants`, () => {
    const base = backend({ '/dir': dir }); const writes = backend();
    (layer === 'base' ? base : writes).nodes.set('/dir/deep/file', { ...dir, type: 'file' });
    assert.equal(new OverlayFS(base, writes).removeDirectorySync('/dir'), 'not-empty');
    assert.deepEqual([...base.removed, ...writes.removed], []);
  });
}

test('missing paths and non-directory visible entries retain distinct outcomes', () => {
  const base = backend({ '/file': { ...dir, type: 'file' } });
  const fs = new OverlayFS(base, backend());
  assert.equal(fs.removeDirectorySync('/absent'), 'not-found');
  assert.equal(fs.removeDirectorySync('/file'), 'not-directory');
  assert.deepEqual(base.removed, []);
});

test('same underlying path is not mistaken for a two-layer directory', () => {
  const base = backend({ '/empty': dir });
  assert.equal(new OverlayFS(base, base).removeDirectorySync('/empty'), 'removed');
  assert.deepEqual(base.removed, ['/empty']);
});

test('backend refusal and unexpected errors propagate unchanged', () => {
  const base = backend({ '/empty': dir }, { removeDirectorySync() { return 'read-only'; } });
  const fs = new OverlayFS(base, backend());
  assert.equal(fs.removeDirectorySync('/empty'), 'read-only');
  const failure = new Error('storage failed');
  base.removeDirectorySync = () => { throw failure; };
  assert.throws(() => fs.removeDirectorySync('/empty'), error => error === failure);
  assert.equal(base.nodes.has('/empty'), true);
});
