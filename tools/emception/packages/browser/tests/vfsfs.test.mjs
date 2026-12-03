import assert from 'node:assert/strict';
import test from 'node:test';
import { OverlayFS } from 'emception';
import { createVFSManager, IDBFS, LazyFS } from '../dist/vfs/index.js';
import { mountVFSFS } from '../dist/vfs/emscripten-vfsfs.js';

const FILE = 0o100644;
const DIR = 0o40755;
const bytes = Uint8Array.of(0, 128, 255, 4, 5);

function fixture(t, { runtime, cwd = '/usr', coldFiles = {} } = {}) {
  const mounts = [];
  const directories = [];
  const timers = new Set();
  const nativeSetInterval = globalThis.setInterval;
  const nativeClearInterval = globalThis.clearInterval;
  t.mock.method(globalThis, 'setInterval', (...args) => {
    const timer = nativeSetInterval(...args);
    timers.add(timer);
    return timer;
  });
  t.mock.method(globalThis, 'clearInterval', timer => {
    timers.delete(timer);
    nativeClearInterval(timer);
  });

  let nextId = 1;
  class ErrnoError extends Error {
    constructor(errno) { super(`errno ${errno}`); this.errno = errno; }
  }
  // Native FS boundary model; VFSFS operations and overlay/backends are real.
  const FS = {
    ErrnoError,
    isDir: mode => (mode & 0o170000) === 0o40000,
    isFile: mode => (mode & 0o170000) === 0o100000,
    cwd: () => cwd,
    mkdirTree(path) { directories.push(path); },
    createNode(parent, name, mode) {
      const node = { id: nextId++, name, mode, parent, mount: parent?.mount, node_ops: {}, stream_ops: {} };
      node.parent ??= node;
      return node;
    },
    mount(type, opts, mountpoint) {
      const mount = { opts, mountpoint };
      const root = type.mount(mount);
      root.mount = mount;
      mount.root = root;
      mounts.push({ mount, root, type });
      return root;
    },
  };
  const lazy = new LazyFS({ version: 1, generated: '2026-12-02T00:00:00.000Z', baseUrl: '/unused',
    files: Object.fromEntries(Object.entries(coldFiles).map(([path, data]) => [path, { size: data.length }])), bundles: {} });
  const files = new IDBFS('vfsfs-contract', { volatile: true });
  const tmp = new IDBFS('vfsfs-tmp', { volatile: true });
  const home = new IDBFS('vfsfs-home', { volatile: true });
  const overlay = new OverlayFS(lazy, files);
  overlay.mount('/tmp', tmp);
  overlay.mount('/home', home);
  const vfs = createVFSManager(overlay, lazy);
  const fetched = [];
  const fetchFile = vfs.fetchFile.bind(vfs);
  vfs.fetchFile = async path => {
    fetched.push(path);
    return Object.hasOwn(coldFiles, path) ? coldFiles[path] : fetchFile(path);
  };
  let exits = 0;
  const config = { onExit() { exits++; } };
  t.after(async () => {
    try {
      if (timers.size) config.onExit();
      assert.equal(timers.size, 0, 'process exit must release its activity timer');
    } finally {
      for (const timer of timers) nativeClearInterval(timer);
      await files.clear();
      await tmp.clear();
      await home.clear();
    }
  });
  const result = mountVFSFS(FS, config, vfs, { mountPoints: ['/usr', '/tmp', '/home'],
    pathAliases: new Map([['/sdk/include', '/usr/include']]), runtime });
  const root = mounts[0].root;
  return { FS, vfs, files, mounts, directories, config, fetched, root,
    ops: root.node_ops, streams: root.stream_ops, ...result, timers, exits: () => exits,
    file(name, data = bytes) {
      files.writeFileSync(`/usr/${name}`, new Uint8Array(data));
      return root.node_ops.lookup(root, name);
    },
    stream(node) { return { node, position: 0, flags: 0 }; },
  };
}

function errno(number) {
  return error => error.errno === number;
}

test('mount registers complete operation tables on self-parented roots without requiring a preexisting registry', t => {
  const f = fixture(t);
  assert.deepEqual(f.directories, ['/usr', '/tmp', '/home']);
  assert.equal(f.FS.filesystems.VFSFS, f.mounts[0].type);
  assert.equal(f.mounts.length, 3);
  for (const { root, type, mount } of f.mounts) {
    assert.equal(root.parent, root);
    assert.equal(root.mount, mount);
    assert.equal(mount.root, root);
    assert.equal(root.__vfsPath, mount.mountpoint);
    assert.equal(root.node_ops, type.node_ops);
    assert.equal(root.stream_ops, type.stream_ops);
    assert.deepEqual(root.contents, {});
    assert.deepEqual(Object.keys(root.node_ops), ['lookup', 'getattr', 'readdir', 'mknod', 'unlink', 'rmdir', 'rename', 'setattr']);
    assert.deepEqual(Object.keys(root.stream_ops), ['open', 'read', 'write', 'close', 'mmap', 'msync', 'llseek']);
  }
});

test('lookup and getattr retain backend metadata, process-local data precedence and directory metadata', t => {
  const f = fixture(t);
  const node = f.file('binary');
  assert.equal(node.parent, f.root);
  assert.equal(node.usedBytes, bytes.length);
  assert.equal(f.ops.getattr(node).size, bytes.length);
  assert.ok(f.ops.getattr(node).mtime instanceof Date);
  f.fileData.set('/usr/binary', new Uint8Array(513));
  const stat = f.ops.getattr(node);
  assert.equal(stat.size, 513);
  assert.equal(stat.blocks, 2);
  assert.equal(stat.blksize, 4096);
  assert.equal(stat.ino, node.id);
  assert.equal(f.ops.getattr(f.root).size, 4096);
  assert.equal(f.ops.getattr(f.root).nlink, 2);
});

test('lookup retains cached children, implicit process directories and ENOENT for missing children', t => {
  const f = fixture(t);
  const existing = f.FS.createNode(f.root, 'cached', FILE);
  f.root.contents.cached = existing;
  assert.equal(f.ops.lookup(f.root, 'cached'), existing);
  f.fileData.set('/usr/generated/deeper/value', bytes);
  const implicit = f.ops.lookup(f.root, 'generated');
  assert.equal(f.FS.isDir(implicit.mode), true);
  assert.deepEqual(implicit.contents, {});
  f.fileData.set('/usr/local-only', new Uint8Array());
  assert.equal(f.ops.lookup(f.root, 'local-only').usedBytes, 0);
  assert.throws(() => f.ops.lookup(f.root, 'absent'), errno(44));
});

test('open and binary read preserve offsets, zero bytes, EOF and directory handling', t => {
  const f = fixture(t);
  const node = f.file('binary');
  const stream = f.stream(node);
  f.streams.open(stream);
  assert.deepEqual(f.fileData.get('/usr/binary'), bytes);
  const target = new Uint8Array(7).fill(77);
  assert.equal(f.streams.read(stream, target, 2, 3, 1), 3);
  assert.deepEqual([...target], [77, 77, 128, 255, 4, 77, 77]);
  assert.equal(f.streams.read(stream, target, 0, 99, bytes.length), 0);
  assert.equal(f.streams.read(stream, target, 0, 1, 0), 1);
  assert.equal(target[0], 0);
  assert.doesNotThrow(() => f.streams.open(f.stream(f.root)));
});

test('write grows with zero-filled gaps and close flushes the latest process-local bytes', t => {
  const f = fixture(t);
  const node = f.ops.mknod(f.root, 'output', FILE, 0);
  const stream = f.stream(node);
  assert.equal(f.streams.write(stream, bytes, 1, 2, 3), 2);
  assert.deepEqual([...f.vfs.readFileSync('/usr/output')], [0, 0, 0, 128, 255]);
  assert.equal(node.usedBytes, 5);
  f.fileData.set('/usr/output', bytes);
  f.streams.close(stream);
  assert.deepEqual(f.vfs.readFileSync('/usr/output'), bytes);
  f.streams.close(f.stream(f.root));
});

test('native signed HEAP8 buffers preserve raw bytes on stream reads and writes', t => {
  const f = fixture(t);
  const stream = f.stream(f.file('signed'));
  f.streams.open(stream);
  const buffer = new Int8Array(7);
  assert.equal(f.streams.read(stream, buffer, 1, bytes.length, 0), bytes.length);
  assert.deepEqual([...buffer], [0, 0, -128, -1, 4, 5, 0]);
  assert.equal(f.streams.write(stream, Int8Array.of(-1, -128), 0, 2, 0), 2);
  assert.deepEqual([...f.vfs.readFileSync('/usr/signed')], [255, 128, 255, 4, 5]);
});

test('device writes remain process-local and do not persist into the shared VFS', t => {
  const f = fixture(t);
  const node = f.FS.createNode(f.root, 'stdout', FILE);
  node.__vfsPath = '/dev/stdout';
  const stream = f.stream(node);
  f.streams.write(stream, bytes, 0, bytes.length, 0);
  f.streams.close(stream);
  assert.deepEqual(f.fileData.get('/dev/stdout'), bytes);
  assert.equal(f.vfs.readFileSync('/dev/stdout'), null);
});

test('mknod, readdir and rmdir preserve directories and merge unique direct children', t => {
  const f = fixture(t);
  const dir = f.ops.mknod(f.root, 'directory', DIR, 0);
  assert.equal(f.vfs.statSync('/usr/directory').type, 'dir');
  assert.deepEqual(dir.contents, {});
  f.file('backend');
  f.root.contents.tracked = f.FS.createNode(f.root, 'tracked', FILE);
  f.fileData.set('/usr/generated/nested', bytes);
  f.fileData.set('/usr/backend', bytes);
  assert.deepEqual(new Set(f.ops.readdir(f.root)), new Set(['.', '..', 'directory', 'backend', 'tracked', 'generated']));
  f.root.contents.directory = dir;
  f.ops.rmdir(f.root, 'directory');
  assert.equal(Object.hasOwn(f.root.contents, 'directory'), false);
  assert.equal(f.vfs.statSync('/usr/directory'), null);
});

test('volatile directory removal is authoritative, nonrecursive and file-only deletion stays separate', () => {
  const fs = new IDBFS('remove-volatile', { volatile: true });
  assert.equal(fs.syncMetadataComplete, true);
  fs.mkdirSync('/empty');
  assert.equal(fs.deleteFileSync('/empty'), false);
  assert.equal(fs.removeDirectorySync('/empty/../empty'), 'removed');
  assert.equal(fs.statSync('/empty'), null);
  assert.equal(fs.removeDirectorySync('/empty'), 'not-found');
  assert.equal(fs.removeDirectorySync('/'), 'busy');
  fs.writeFileSync('/parent/deep/file', bytes);
  assert.equal(fs.removeDirectorySync('/parent'), 'not-empty');
  assert.equal(fs.removeDirectorySync('/parent/deep/file'), 'not-directory');
  assert.deepEqual(fs.readFileSync('/parent/deep/file'), bytes);
});

test('persistent partial metadata never permits synchronous removal or schedules persistence', () => {
  const fs = new IDBFS('remove-persistent');
  fs.mkdirSync('/cached');
  assert.equal(fs.syncMetadataComplete, false);
  assert.equal(fs.removeDirectorySync('/cached'), 'unsupported');
  assert.equal(fs.removeDirectorySync('/uncached'), 'unsupported');
  assert.equal(fs.statSync('/cached').type, 'dir');
});

test('readonly manifest directories cannot be removed or fetched', () => {
  const lazy = new LazyFS({ version: 1, generated: '2026-12-03', baseUrl: '/unused', files: { '/lib/file': { size: 1 } }, bundles: {} });
  assert.equal(lazy.syncMetadataComplete, true);
  assert.equal(lazy.removeDirectorySync('/lib'), 'read-only');
  assert.equal(lazy.removeDirectorySync('/lib/file'), 'not-directory');
  assert.equal(lazy.removeDirectorySync('/absent'), 'not-found');
  assert.equal(lazy.statSync('/lib').type, 'dir');
});

for (const source of ['backend', 'cached', 'buffered']) {
  test(`native rmdir preserves a directory containing ${source} children`, t => {
    const f = fixture(t);
    const dir = f.ops.mknod(f.root, 'parent', DIR, 0);
    f.root.contents.parent = dir;
    if (source === 'backend') f.files.writeFileSync('/usr/parent/deep/file', bytes);
    if (source === 'cached') dir.contents.child = f.FS.createNode(dir, 'child', DIR);
    if (source === 'buffered') f.fileData.set('/usr/parent/child', bytes);
    assert.throws(() => f.ops.rmdir(f.root, 'parent'), errno(55));
    assert.equal(f.root.contents.parent, dir);
    assert.equal(f.vfs.statSync('/usr/parent').type, 'dir');
  });
}

for (const [result, code] of [['not-found', 44], ['not-directory', 54], ['not-empty', 55], ['read-only', 69], ['busy', 10], ['unsupported', 52]]) {
  test(`native rmdir maps ${result} and preserves the cached child`, t => {
    const f = fixture(t);
    const dir = f.ops.mknod(f.root, 'empty', DIR, 0);
    f.root.contents.empty = dir;
    f.vfs.removeDirectorySync = () => result;
    assert.throws(() => f.ops.rmdir(f.root, 'empty'), errno(code));
    assert.equal(f.root.contents.empty, dir);
    assert.equal(f.vfs.statSync('/usr/empty').type, 'dir');
  });
}

test('native rmdir retains backend exceptions and missing capabilities without cache loss', t => {
  const f = fixture(t);
  const dir = f.ops.mknod(f.root, 'empty', DIR, 0);
  f.root.contents.empty = dir;
  const failure = new Error('storage failure');
  f.vfs.removeDirectorySync = () => { throw failure; };
  assert.throws(() => f.ops.rmdir(f.root, 'empty'), error => error === failure);
  f.vfs.removeDirectorySync = undefined;
  assert.throws(() => f.ops.rmdir(f.root, 'empty'), errno(52));
  assert.equal(f.root.contents.empty, dir);
});

test('native rmdir resolves aliases and removes only the confirmed cached child', t => {
  const f = fixture(t);
  f.files.mkdirSync('/usr/include/empty');
  const aliasRoot = f.FS.createNode(null, 'include', DIR);
  aliasRoot.__vfsPath = '/sdk/include';
  aliasRoot.contents = {};
  const child = f.ops.lookup(aliasRoot, 'empty');
  aliasRoot.contents.empty = child;
  f.ops.rmdir(aliasRoot, 'empty');
  assert.equal(f.vfs.statSync('/usr/include/empty'), null);
  assert.equal(Object.hasOwn(aliasRoot.contents, 'empty'), false);
});

test('the default persistent write layer makes incomplete native removals fail closed', t => {
  const f = fixture(t);
  const lazy = new LazyFS({ version: 1, generated: '2026-12-03', baseUrl: '/unused', files: {}, bundles: {} });
  const persistent = new IDBFS('partial-write-layer');
  const tmp = new IDBFS('volatile-mount', { volatile: true });
  tmp.mkdirSync('/empty');
  const overlay = new OverlayFS(lazy, persistent);
  overlay.mount('/tmp', tmp);
  const manager = createVFSManager(overlay, lazy);
  f.vfs.removeDirectorySync = path => manager.removeDirectorySync(path);
  const root = f.mounts.find(({ mount }) => mount.mountpoint === '/tmp').root;
  const child = f.FS.createNode(root, 'empty', DIR);
  root.contents.empty = child;
  assert.throws(() => f.ops.rmdir(root, 'empty'), errno(52));
  assert.equal(root.contents.empty, child);
  assert.equal(tmp.statSync('/empty').type, 'dir');
});

test('rename and unlink preserve write-through and protected process-file recovery', t => {
  const f = fixture(t);
  const root = f.mounts.find(({ mount }) => mount.mountpoint === '/tmp').root;
  f.vfs.writeFileSync('/tmp/old', new Uint8Array(bytes));
  const node = f.ops.lookup(root, 'old');
  f.streams.open(f.stream(node));
  f.ops.rename(node, root, 'new');
  assert.equal(node.name, 'new');
  assert.equal(node.__vfsPath, '/tmp/new');
  assert.equal(f.fileData.has('/tmp/old'), false);
  assert.equal(f.vfs.readFileSync('/tmp/old'), null);
  assert.deepEqual(f.vfs.readFileSync('/tmp/new'), bytes);
  f.ops.unlink(root, 'new');
  assert.equal(f.fileData.has('/tmp/new'), false);
  assert.equal(f.vfs.readFileSync('/tmp/new'), null);

  f.vfs.writeFileSync('/tmp/protected', new Uint8Array(bytes));
  const protectedNode = f.ops.lookup(root, 'protected');
  f.streams.open(f.stream(protectedNode));
  f.protectedPaths.add('/tmp/protected');
  root.contents.protected = protectedNode;
  f.ops.unlink(root, 'protected');
  assert.equal(Object.hasOwn(root.contents, 'protected'), false);
  assert.deepEqual(f.fileData.get('/tmp/protected'), bytes);
  assert.deepEqual(f.vfs.readFileSync('/tmp/protected'), bytes);
  assert.equal(f.ops.lookup(root, 'protected').usedBytes, bytes.length);
});

test('setattr preserves mode changes, shrink, zero-filled growth and truncation to zero', t => {
  const f = fixture(t);
  const node = f.file('resized');
  f.streams.open(f.stream(node));
  f.ops.setattr(node, { mode: 0o100600, size: 2 });
  assert.equal(node.mode, 0o100600);
  assert.deepEqual([...f.vfs.readFileSync('/usr/resized')], [0, 128]);
  f.ops.setattr(node, { size: 5 });
  assert.deepEqual([...f.vfs.readFileSync('/usr/resized')], [0, 128, 0, 0, 0]);
  f.ops.setattr(node, { size: 5 });
  assert.equal(node.usedBytes, 5);
  f.ops.setattr(node, { size: 0 });
  assert.deepEqual(f.vfs.readFileSync('/usr/resized'), new Uint8Array());
  assert.equal(node.usedBytes, 0);
});

for (const heapType of ['HEAPU8', 'HEAP8']) {
  test(`mmap/msync retain exact byte ranges and write-through using ${heapType}`, t => {
    const heap = new Uint8Array(128);
    const allocations = [];
    const runtime = { [heapType]: heapType === 'HEAPU8' ? heap : new Int8Array(heap.buffer),
      _malloc(length) { allocations.push(length); return 16; } };
    const f = fixture(t, { runtime });
    const stream = f.stream(f.file('mapped'));
    f.streams.open(stream);
    assert.deepEqual(f.streams.mmap(stream, 3, 1, 0, 0), { ptr: 16, allocated: true });
    assert.deepEqual(allocations, [3]);
    assert.deepEqual([...heap.subarray(16, 19)], [128, 255, 4]);
    heap.set([9, 8, 7], 16);
    const mapped = heapType === 'HEAPU8' ? heap.subarray(16, 19) : new Int8Array(heap.buffer, 16, 3);
    assert.equal(f.streams.msync(stream, mapped, 1, 3, 0), 0);
    assert.deepEqual([...f.vfs.readFileSync('/usr/mapped')], [0, 9, 8, 7, 5]);
  });
}

for (const [name, runtime, code, directory] of [
  ['missing runtime', undefined, 43, false],
  ['missing heap', { _malloc: () => 16 }, 43, false],
  ['missing allocator', { HEAPU8: new Uint8Array(128) }, 43, false],
  ['null allocation', { HEAPU8: new Uint8Array(128), _malloc: () => 0 }, 48, false],
  ['directory mapping', { HEAPU8: new Uint8Array(128), _malloc: () => 16 }, 43, true],
]) {
  test(`mmap rejects ${name} with the existing errno`, t => {
    const f = fixture(t, { runtime });
    const stream = f.stream(directory ? f.root : f.file('mapped'));
    assert.throws(() => f.streams.mmap(stream, 3, 0, 0, 0), errno(code));
  });
}

test('seek preserves start/current/end offsets and rejects negative resulting positions', t => {
  const f = fixture(t);
  const stream = f.stream(f.file('seek'));
  f.streams.open(stream);
  stream.position = 2;
  assert.equal(f.streams.llseek(stream, 1, 0), 1);
  assert.equal(f.streams.llseek(stream, 1, 1), 3);
  assert.equal(f.streams.llseek(stream, -1, 2), 4);
  assert.throws(() => f.streams.llseek(stream, -6, 2), errno(28));
  assert.equal(stream.position, 2);
});

test('async hooks preserve alias/cwd resolution and distinguish cached bytes from cold metadata', async t => {
  const f = fixture(t, { cwd: '/sdk/include', coldFiles: { '/usr/remote': bytes } });
  f.files.writeFileSync('/usr/include/local', bytes);
  assert.equal(f.config.isCachedSync('local'), true);
  await f.config.onPreOpen('local');
  assert.deepEqual(f.fileData.get('/sdk/include/local'), bytes);
  assert.deepEqual(f.fetched, []);
  assert.equal(f.config.isCachedSync('/usr/remote'), false);
  await f.config.onPreOpen('/usr/remote');
  assert.deepEqual(f.fileData.get('/usr/remote'), bytes);
  assert.deepEqual(f.fetched, ['/usr/remote']);
  assert.equal(f.config.isCachedSync('/usr/remote'), true);
  await f.config.onPreOpen('/usr/remote');
  assert.deepEqual(f.fetched, ['/usr/remote']);
});

for (const hook of ['onPreStat', 'onPreAccess']) {
  test(`${hook} retains metadata-only and negative-cache behavior without fetching missing bytes`, async t => {
    const f = fixture(t, { coldFiles: { '/usr/metadata': bytes } });
    await f.config[hook]('/usr/metadata');
    assert.equal(f.fileData.has('/usr/metadata'), false);
    assert.deepEqual(f.fetched, []);
    await f.config[hook]('/usr/absent');
    assert.equal(f.config.isCachedSync('/usr/absent'), true);
    await f.config.onPreOpen('/usr/absent');
    assert.deepEqual(f.fetched, []);
  });
}

test('work/device paths bypass cold loading while subprocess IPC never becomes a sync cache hit', async t => {
  const f = fixture(t);
  for (const path of ['/tmp/new', '/home/user/new', '/dev/stdin', '/proc/self']) {
    assert.equal(f.config.isCachedSync(path), true, path);
    await f.config.onPreOpen(path);
  }
  for (const path of ['/tmp/__dispatch_subprocess__', '/tmp/.subprocess_result']) {
    f.fileData.set(path, bytes);
    assert.equal(f.config.isCachedSync(path), false, path);
    await f.config.onPreOpen(path);
  }
  assert.deepEqual(f.fetched, []);
});

for (const cwdState of ['absent', 'throws']) {
  test(`relative hooks use root fallback when cwd ${cwdState}`, async t => {
    const f = fixture(t);
    f.files.writeFileSync('/fallback', bytes);
    if (cwdState === 'absent') delete f.FS.cwd;
    else f.FS.cwd = () => { throw new Error('cwd unavailable'); };
    await f.config.onPreOpen('fallback');
    assert.deepEqual(f.fileData.get('/fallback'), bytes);
  });
}

test('process exit releases the actual owned timer and forwards the previous callback', t => {
  const f = fixture(t);
  assert.equal(f.timers.size, 1);
  assert.equal(f.exits(), 0);
  f.config.onExit();
  assert.equal(f.timers.size, 0);
  assert.equal(f.exits(), 1);
});
