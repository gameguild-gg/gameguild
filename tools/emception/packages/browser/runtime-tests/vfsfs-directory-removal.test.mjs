import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { OverlayFS } from 'emception';
import { createVFSManager, IDBFS, LazyFS } from '../dist/vfs/index.js';
import { mountVFSFS } from '../dist/vfs/emscripten-vfsfs.js';

test('EMC-FS-RMDIR: removing an empty mounted directory must remove backend metadata', async () => {
  const lazy = new LazyFS({ version: 1, generated: '2026-12-02T00:00:00.000Z', baseUrl: '/unused', files: {}, bundles: {} });
  const writes = new IDBFS('rmdir-writes', { volatile: true });
  const tmp = new IDBFS('rmdir-tmp', { volatile: true });
  const overlay = new OverlayFS(lazy, writes);
  overlay.mount('/tmp', tmp);
  const vfs = createVFSManager(overlay, lazy);
  let root;
  let nextId = 1;
  // Only the native FS mount boundary is modeled; the adapter/backends are real.
  const FS = {
    isDir: mode => (mode & 0o170000) === 0o40000,
    isFile: mode => (mode & 0o170000) === 0o100000,
    ErrnoError: class extends Error {
      constructor(errno) { super(`errno ${errno}`); this.errno = errno; }
    },
    mkdirTree() {},
    createNode(parent, name, mode) {
      const node = { id: nextId++, parent, name, mode, mount: parent?.mount, node_ops: {}, stream_ops: {} };
      node.parent ??= node;
      return node;
    },
    mount(type, opts, mountpoint) {
      const mount = { opts, mountpoint };
      root = type.mount(mount);
      root.mount = mount;
      mount.root = root;
      return root;
    },
  };
  const config = {};
  const report = { candidateOnly: true, passed: false, backendDirectoryPresent: null, cachedChildPresent: null };
  const evidence = new URL('../../../../../apps/web/test-results/emception-strict-sdk/', import.meta.url);
  try {
    mountVFSFS(FS, config, vfs, { mountPoints: ['/tmp'] });
    const directory = root.node_ops.mknod(root, 'empty', 0o40755, 0);
    root.contents.empty = directory;
    assert.equal(vfs.statSync('/tmp/empty')?.type, 'dir', 'setup must create a real backend directory');
    root.node_ops.rmdir(root, 'empty');
    report.backendDirectoryPresent = vfs.statSync('/tmp/empty') !== null;
    report.cachedChildPresent = Object.hasOwn(root.contents, 'empty');
    assert.equal(report.backendDirectoryPresent, false, 'rmdir left the directory visible in the mounted backend');
    assert.equal(report.cachedChildPresent, false);
    report.passed = true;
  } finally {
    config.onExit?.();
    await writes.clear();
    await tmp.clear();
    await mkdir(evidence, { recursive: true });
    await writeFile(new URL('c2-directory-removal.json', evidence), JSON.stringify(report, null, 2) + '\n');
    console.log(`Directory-removal evidence: ${fileURLToPath(evidence)}`);
  }
});
