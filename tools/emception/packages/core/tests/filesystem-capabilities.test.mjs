import assert from 'node:assert/strict';
import test from 'node:test';
import { HeadlessIOProvider, OverlayFS } from '../dist/index.js';

const bytes = Uint8Array.of(0, 128, 255);
const metadata = { type: 'file', size: 3, mode: 0o644, mtimeNs: 1n };

function backend(overrides = {}) {
  return {
    calls: [],
    async readFile(path) { this.calls.push(['readFile', path]); return null; },
    async writeFile(path, data) { this.calls.push(['writeFile', path, data]); return false; },
    async exists(path) { this.calls.push(['exists', path]); return false; },
    async stat(path) { this.calls.push(['stat', path]); return null; },
    async readdir(path) { this.calls.push(['readdir', path]); return []; },
    async deleteFile(path) { this.calls.push(['deleteFile', path]); return false; },
    async mkdir(path) { this.calls.push(['mkdir', path]); return false; },
    ...overrides,
  };
}

function syncBackend(overrides = {}) {
  return backend({
    readFileSync(path) { this.calls.push(['readFileSync', path]); return null; },
    writeFileSync(path, data) { this.calls.push(['writeFileSync', path, data]); },
    existsSync(path) { this.calls.push(['existsSync', path]); return false; },
    statSync(path) { this.calls.push(['statSync', path]); return null; },
    readdirSync(path) { this.calls.push(['readdirSync', path]); return []; },
    deleteFileSync(path) { this.calls.push(['deleteFileSync', path]); return true; },
    mkdirSync(path) { this.calls.push(['mkdirSync', path]); },
    ...overrides,
  });
}

test('async-only backends retain routing, write fallback and merged directories', async () => {
  const base = backend();
  const write = backend({ async readdir(path) { this.calls.push(['readdir', path]); return ['written']; } });
  const mount = backend({ async readdir(path) { this.calls.push(['readdir', path]); return ['mounted']; } });
  const overlay = new OverlayFS(base, write);
  overlay.mount('/work', mount);
  overlay.mount('/work/nested', backend());

  assert.equal(await overlay.readFile('/work/file'), null);
  assert.equal(await overlay.writeFile('/work/file', bytes), false);
  assert.equal(await overlay.exists('/work/file'), false);
  assert.equal(await overlay.stat('/work/file'), null);
  assert.deepEqual(await overlay.readdir('/work'), ['mounted', 'written', 'nested']);
  assert.equal(await overlay.deleteFile('/work/file'), false);
  assert.equal(await overlay.mkdir('/work/dir'), false);
  assert.deepEqual(base.calls, []);
  assert.deepEqual(mount.calls, [
    ['readFile', '/file'], ['writeFile', '/file', bytes], ['exists', '/file'],
    ['stat', '/file'], ['readdir', '/'], ['deleteFile', '/file'],
    ['exists', '/dir'], ['mkdir', '/dir'],
  ]);
  assert.deepEqual(write.calls, [
    ['readFile', '/work/file'], ['writeFile', '/work/file', bytes],
    ['exists', '/work/file'], ['stat', '/work/file'], ['readdir', '/work'],
    ['mkdir', '/work/dir'],
  ]);
});

test('async mkdir on an existing mount directory never creates phantom write-layer directories', async () => {
  const write = backend();
  const mount = backend({ async exists(path) { this.calls.push(['exists', path]); return true; } });
  const overlay = new OverlayFS(backend(), write);
  overlay.mount('/tmp', mount);
  assert.equal(await overlay.mkdir('/tmp/already'), true);
  assert.deepEqual(mount.calls, [['exists', '/already']]);
  assert.deepEqual(write.calls, []);
});

test('missing sync capabilities return defaults without invoking async backends', () => {
  const base = backend();
  const write = backend();
  const overlay = new OverlayFS(base, write);
  overlay.mount('/child', base);
  assert.equal(overlay.readFileSync('/file'), null);
  assert.equal(overlay.statSync('/file'), null);
  assert.equal(overlay.existsSync('/file'), false);
  assert.deepEqual(overlay.readdirSync('/'), ['child']);
  assert.equal(overlay.writeFileSync('/file', bytes), undefined);
  assert.equal(overlay.mkdirSync('/dir'), undefined);
  assert.equal(overlay.deleteFileSync('/file'), false);
  assert.deepEqual(base.calls, []);
  assert.deepEqual(write.calls, []);
});

for (const [method, hit, miss] of [
  ['readFileSync', bytes, null], ['statSync', metadata, null], ['existsSync', true, false],
]) {
  test(`${method} preserves write-layer priority and only falls back on a miss`, () => {
    const mount = syncBackend({ [method](path) { this.calls.push([method, path]); return hit; } });
    const write = syncBackend({ [method](path) { this.calls.push([method, path]); return hit; } });
    const overlay = new OverlayFS(backend(), write);
    overlay.mount('/work', mount);
    assert.equal(overlay[method]('/work/file'), hit);
    assert.deepEqual(write.calls, [[method, '/work/file']]);
    assert.deepEqual(mount.calls, []);
    write[method] = function (path) { this.calls.push([method, path]); return miss; };
    assert.equal(overlay[method]('/work/file'), hit);
    assert.deepEqual(mount.calls, [[method, '/file']]);
  });
}

for (const method of ['writeFileSync', 'mkdirSync']) {
  test(`${method} uses the longest normalized mount and preserves its receiver`, () => {
    const base = syncBackend();
    const write = syncBackend();
    const outer = syncBackend();
    const inner = syncBackend();
    const overlay = new OverlayFS(base, write);
    overlay.mount('/work', outer);
    overlay.mount('/work/inner', inner);
    overlay[method]('/work/unused/../inner/./file', bytes);
    assert.deepEqual(inner.calls, [[method, '/file', ...(method === 'writeFileSync' ? [bytes] : [])]]);
    assert.deepEqual([...base.calls, ...write.calls, ...outer.calls], []);
  });

  test(`${method} falls back to the write-layer full path, not the mount-relative path`, () => {
    const write = syncBackend();
    const overlay = new OverlayFS(backend(), write);
    overlay.mount('/work', backend());
    overlay[method]('/work/file', bytes);
    assert.deepEqual(write.calls, [[method, '/work/file', ...(method === 'writeFileSync' ? [bytes] : [])]]);
  });
}

test('a zero-length cached file shadows the mounted bytes instead of falling through', () => {
  const empty = new Uint8Array();
  const write = backend({ readFileSync(path) { this.calls.push(['readFileSync', path]); return empty; } });
  const mount = backend({ readFileSync(path) { this.calls.push(['readFileSync', path]); return bytes; } });
  const overlay = new OverlayFS(backend(), write);
  overlay.mount('/work', mount);
  assert.equal(overlay.readFileSync('/work/empty'), empty);
  assert.deepEqual(write.calls, [['readFileSync', '/work/empty']]);
  assert.deepEqual(mount.calls, []);
});

test('partial sync capabilities remain independent and mount names require a path boundary', () => {
  const base = backend({ readFileSync(path) { this.calls.push(['readFileSync', path]); return bytes; } });
  const write = backend();
  const overlay = new OverlayFS(base, write);
  overlay.mount('/work', backend());
  assert.equal(overlay.readFileSync('/worker/file'), bytes);
  assert.equal(overlay.statSync('/worker/file'), null);
  assert.equal(overlay.existsSync('/worker/file'), false);
  assert.deepEqual(base.calls, [['readFileSync', '/worker/file']]);
  assert.deepEqual(write.calls, []);
});

test('sync readdir merges unique backend entries and only immediate mount children', () => {
  const base = syncBackend({ readdirSync(path) { this.calls.push(['readdirSync', path]); return ['shared', 'base']; } });
  const write = syncBackend({ readdirSync(path) { this.calls.push(['readdirSync', path]); return ['shared', 'written']; } });
  const overlay = new OverlayFS(base, write);
  overlay.mount('/direct', backend());
  overlay.mount('/nested/deep', backend());
  assert.deepEqual(overlay.readdirSync('/./'), ['shared', 'base', 'written', 'direct']);
  assert.deepEqual(base.calls, [['readdirSync', '/']]);
  assert.deepEqual(write.calls, [['readdirSync', '/']]);
});

test('sync deletion belongs only to the routed backend and preserves false', () => {
  const write = syncBackend();
  const mount = syncBackend({ deleteFileSync(path) { this.calls.push(['deleteFileSync', path]); return false; } });
  const overlay = new OverlayFS(backend(), write);
  overlay.mount('/work', mount);
  assert.equal(overlay.deleteFileSync('/work/file'), false);
  assert.deepEqual(mount.calls, [['deleteFileSync', '/file']]);
  assert.deepEqual(write.calls, []);
});

for (const method of ['readFileSync', 'writeFileSync', 'statSync', 'existsSync', 'readdirSync', 'mkdirSync', 'deleteFileSync']) {
  test(`${method} propagates backend errors instead of reporting unsupported or trying async I/O`, () => {
    const failure = new Error(`failed ${method}`);
    const mount = backend({ [method]() { throw failure; } });
    const write = backend();
    const overlay = new OverlayFS(backend(), write);
    overlay.mount('/work', mount);
    assert.throws(() => overlay[method]('/work/file', bytes), error => error === failure);
    assert.deepEqual(write.calls, []);
  });
}

test('clearMount awaits only the selected capable backend, including rejection', async () => {
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  const mount = backend({ async clear() { this.calls.push(['clear']); await pending; } });
  const base = syncBackend();
  const write = syncBackend();
  const overlay = new OverlayFS(base, write);
  overlay.mount('/work', mount);
  let complete = false;
  const clearing = overlay.clearMount('/work/./').then(() => { complete = true; });
  await Promise.resolve();
  assert.equal(complete, false);
  release();
  await clearing;
  assert.equal(complete, true);
  assert.deepEqual(mount.calls, [['clear']]);
  await overlay.clearMount('/absent');
  const unsupported = backend();
  overlay.mount('/unsupported', unsupported);
  await overlay.clearMount('/unsupported');
  assert.deepEqual(unsupported.calls, []);
  const failure = new Error('clear failed');
  mount.clear = async () => { throw failure; };
  await assert.rejects(overlay.clearMount('/work'), error => error === failure);
  const synchronous = backend({ clear() { this.calls.push(['clear']); } });
  overlay.mount('/sync', synchronous);
  await overlay.clearMount('/sync');
  assert.deepEqual(synchronous.calls, [['clear']]);
  assert.deepEqual([...base.calls, ...write.calls], []);
});

test('headless echo and exclusive modes never acquire input or change output channels', () => {
  const stdout = [];
  const stderr = [];
  const io = new HeadlessIOProvider({ onStdout: text => stdout.push(text), onStderr: text => stderr.push(text) });
  for (const enabled of [true, false, true]) {
    io.setStdinEcho(enabled);
    io.enterExclusiveStdin();
    assert.equal(io.readByte(), null);
    assert.equal(io.readByteExclusive(), null);
    io.exitExclusiveStdin();
    io.clear();
  }
  assert.equal(io.supportsSynchronousExclusiveStdin, false);
  assert.deepEqual(stdout, []);
  assert.deepEqual(stderr, []);
  io.write('raw');
  io.writeLine('line');
  io.writeError('failure');
  assert.deepEqual(stdout, ['raw', 'line\n']);
  assert.deepEqual(stderr, ['failure\n']);
});
