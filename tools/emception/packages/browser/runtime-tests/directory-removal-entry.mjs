import { OverlayFS } from 'emception';
import { IDBFS, LazyFS } from '../dist/vfs/index.js';

export async function observeDirectoryRemoval() {
  const manifest = { version: 1, generated: '2026-12-03', baseUrl: '/unused', files: {}, bundles: {} };
  const volatile = new IDBFS('volatile', { volatile: true });
  const writes = new IDBFS('writes', { volatile: true });
  const overlay = new OverlayFS(new LazyFS(manifest), writes);
  overlay.mount('/tmp', volatile);
  volatile.mkdirSync('/empty');
  const removed = overlay.removeDirectorySync('/tmp/empty');
  const absent = await volatile.stat('/empty');

  const dbName = `sdk-directory-safety-${crypto.randomUUID()}`;
  // Seed through native IDB, then reopen through the real SDK with a cold cache.
  const seed = await new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files', { keyPath: 'path' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  await new Promise((resolve, reject) => {
    const tx = seed.transaction('files', 'readwrite');
    const store = tx.objectStore('files');
    for (const entry of [
      { path: '/parent', dir: true, data: new Uint8Array() },
      { path: '/parent/child', dir: false, data: Uint8Array.of(42) },
      { path: '/empty', dir: true, data: new Uint8Array() },
    ]) store.put({ ...entry, mtime: Date.now() });
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
  seed.close();
  const persistent = new IDBFS(dbName);
  await persistent.init();
  await persistent.stat('/parent');
  await persistent.stat('/empty');
  const coldChildren = persistent.readdirSync('/parent');
  const coldMetadata = persistent.statSync('/parent/child');
  const persistedNonempty = persistent.removeDirectorySync('/parent');
  const persistedEmpty = persistent.removeDirectorySync('/empty');
  const storageChildren = await persistent.readdir('/parent');
  const childBytes = Array.from(await persistent.readFile('/parent/child'));
  const parent = await persistent.stat('/parent');
  const empty = await persistent.stat('/empty');
  const mixed = new OverlayFS(new LazyFS(manifest), persistent);
  mixed.mount('/tmp', volatile);
  volatile.mkdirSync('/another');
  const mixedResult = mixed.removeDirectorySync('/tmp/another');
  const mixedPresent = await volatile.stat('/another');
  await persistent.clear();
  await volatile.clear();
  await writes.clear();
  // The isolated browser context owns the IDB connection and is closed by the runner.
  return { removed, absent, coldChildren, coldMetadata, persistedNonempty, persistedEmpty,
    storageChildren, childBytes, parentType: parent?.type, emptyType: empty?.type,
    mixedResult, mixedType: mixedPresent?.type };
}
