import { OverlayFS } from 'emception';
import { IDBFS, LazyFS } from '../dist/vfs/index.js';

const manifest = () => ({ version: 1, generated: '2026-12-03', baseUrl: '/unused', files: {}, bundles: {} });
const directory = path => ({ path, dir: true, data: new Uint8Array(), mtime: 1 });
const file = path => ({ path, dir: false, data: Uint8Array.of(42), mtime: 1 });
function completed(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error ?? new DOMException('Aborted', 'AbortError'));
  });
}
async function fixture(entries) {
  const name = `sdk-overlay-removal-${crypto.randomUUID()}`;
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files', { keyPath: 'path' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const tx = db.transaction('files', 'readwrite');
  const done = completed(tx);
  for (const entry of entries) tx.objectStore('files').put(entry);
  await done;
  const fs = new IDBFS(name);
  await fs.init();
  return { fs, db };
}
async function stored(db) {
  const tx = db.transaction('files', 'readonly');
  const done = completed(tx);
  const request = tx.objectStore('files').getAll();
  await done;
  return request.result.map(entry => ({ path: entry.path, dir: entry.dir, bytes: Array.from(entry.data) }));
}

export const cases = {
  async readonlyFallback() {
    const { fs, db } = await fixture([directory('/empty')]);
    const overlay = new OverlayFS(new LazyFS(manifest()), fs);
    const cold = fs.statSync('/empty');
    const result = await overlay.removeDirectory('/other/../empty');
    const reopened = new IDBFS(db.name);
    await reopened.init();
    return { cold, result, reopened: await reopened.stat('/empty'), stored: await stored(db) };
  },
  async readonlyWritesMounted() {
    const { fs, db } = await fixture([directory('/empty')]);
    const overlay = new OverlayFS(new LazyFS(manifest()), new LazyFS(manifest()));
    overlay.mount('/home/nested', fs);
    return { result: await overlay.removeDirectory('/home/nested/./empty'), stored: await stored(db) };
  },
  async coldChildren() {
    const { fs, db } = await fixture([directory('/parent'), file('/parent/deep/child')]);
    const overlay = new OverlayFS(new LazyFS(manifest()), fs);
    return { cold: fs.readdirSync('/parent'), result: await overlay.removeDirectory('/parent'), stored: await stored(db) };
  },
  async defaultTmpRefusal() {
    const { fs, db } = await fixture([]);
    const tmp = new IDBFS('tmp', { volatile: true });
    tmp.mkdirSync('/empty');
    const overlay = new OverlayFS(new LazyFS(manifest()), fs);
    overlay.mount('/tmp', tmp);
    return { result: await overlay.removeDirectory('/tmp/empty'), retained: tmp.statSync('/empty')?.type, stored: await stored(db) };
  },
  async dualPersistentRefusal() {
    const writes = await fixture([]);
    const home = await fixture([directory('/empty'), file('/empty/child')]);
    const overlay = new OverlayFS(new LazyFS(manifest()), writes.fs);
    overlay.mount('/home', home.fs);
    return { result: await overlay.removeDirectory('/home/empty'), writes: await stored(writes.db), home: await stored(home.db) };
  },
  async readonlyOverlap() {
    const { fs, db } = await fixture([directory('/parent')]);
    const definition = manifest();
    definition.files['/parent/child'] = { size: 1 };
    const overlay = new OverlayFS(new LazyFS(definition), fs);
    return { result: await overlay.removeDirectory('/parent'), stored: await stored(db) };
  },
  async abortRetry() {
    const { fs, db } = await fixture([directory('/empty')]);
    await fs.stat('/empty');
    const overlay = new OverlayFS(new LazyFS(manifest()), fs);
    const original = IDBObjectStore.prototype.delete;
    let requested = false;
    IDBObjectStore.prototype.delete = function (...args) {
      const request = original.apply(this, args);
      if (this.transaction.db.name === db.name && args[0] === '/empty') {
        request.addEventListener('success', () => { requested = true; this.transaction.abort(); });
      }
      return request;
    };
    let error = 'no-error';
    try { await overlay.removeDirectory('/empty'); } catch (failure) { error = failure.name; }
    finally { IDBObjectStore.prototype.delete = original; }
    const retained = await stored(db);
    const cached = fs.statSync('/empty')?.type;
    const retry = await overlay.removeDirectory('/empty');
    return { requested, error, retained, cached, retry, after: await stored(db) };
  },
  async manifestSnapshot() {
    const definition = manifest();
    definition.files['/kept'] = { size: 1, symlink: '/target' };
    const lazy = new LazyFS(definition);
    const { fs, db } = await fixture([directory('/empty')]);
    // Caller-owned metadata cannot change the readonly layer during a pending transaction.
    const overlay = new OverlayFS(lazy, fs);
    const pending = overlay.removeDirectory('/empty');
    definition.files['/kept'].symlink = undefined;
    delete definition.files['/kept'];
    definition.files['/empty'] = { size: 1 };
    definition.generated = 'invalid';
    return { immutable: lazy.metadataImmutable, result: await pending,
      kept: lazy.statSync('/kept')?.type, empty: lazy.statSync('/empty'), stored: await stored(db) };
  },
  async sameBackend() {
    const { fs, db } = await fixture([directory('/empty')]);
    const overlay = new OverlayFS(fs, fs);
    return { result: await overlay.removeDirectory('/empty'), stored: await stored(db) };
  },
  async rootsAndMounts() {
    const { fs, db } = await fixture([directory('/empty')]);
    const overlay = new OverlayFS(new LazyFS(manifest()), fs);
    overlay.mount('/work/nested', new IDBFS('tmp', { volatile: true }));
    return { results: await Promise.all(['/', '/work', '/work/nested'].map(path => overlay.removeDirectory(path))), stored: await stored(db) };
  },
};
