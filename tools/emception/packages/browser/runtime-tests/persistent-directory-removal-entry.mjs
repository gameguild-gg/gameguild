import { IDBFS } from '../dist/vfs/index.js';

const directory = path => ({ path, dir: true, data: new Uint8Array(), mtime: 1 });
const file = path => ({ path, dir: false, data: Uint8Array.of(42), mtime: 1 });

function completed(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error ?? new DOMException('Aborted', 'AbortError'));
  });
}

async function fixture(entries = [directory('/empty')]) {
  const name = `sdk-persistent-removal-${crypto.randomUUID()}`;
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
  let connection;
  const open = indexedDB.open;
  indexedDB.open = function (...args) {
    const request = open.apply(this, args);
    request.addEventListener('success', () => { connection = request.result; });
    return request;
  };
  try { await fs.init(); } finally { indexedDB.open = open; }
  return { fs, db, connection };
}

async function stored(db) {
  const tx = db.transaction('files', 'readonly');
  const done = completed(tx);
  const request = tx.objectStore('files').getAll();
  await done;
  return request.result.map(entry => ({ path: entry.path, dir: entry.dir, bytes: Array.from(entry.data) }));
}

async function errorName(operation) {
  try { await operation(); return 'no-error'; } catch (error) { return error.name; }
}

export const cases = {
  async coldEmpty() {
    const { fs, db } = await fixture();
    const before = fs.statSync('/empty');
    const result = await fs.removeDirectory('/a/../empty/');
    const reopened = new IDBFS(db.name);
    await reopened.init();
    return { before, result, cached: fs.statSync('/empty'), reopened: await reopened.stat('/empty'), stored: await stored(db) };
  },
  async coldChild() {
    const { fs, db } = await fixture([directory('/parent'), file('/parent/child')]);
    await fs.stat('/parent');
    const cold = fs.readdirSync('/parent');
    const result = await fs.removeDirectory('/parent');
    return { cold, result, cached: fs.statSync('/parent')?.type, stored: await stored(db) };
  },
  async nestedAndUnicodeChildren() {
    const { fs, db } = await fixture([directory('/parent'), file('/parent/deep/child'), directory('/other'), file('/other/\uffffchild')]);
    return { nested: await fs.removeDirectory('/parent'), unicode: await fs.removeDirectory('/other'), stored: await stored(db) };
  },
  async refusals() {
    const { fs, db } = await fixture([file('/file'), directory('/sibling'), file('/sibling-more')]);
    return { root: await fs.removeDirectory('/'), missing: await fs.removeDirectory('/missing'),
      file: await fs.removeDirectory('/file'), sibling: await fs.removeDirectory('/sibling'), stored: await stored(db) };
  },
  async cachedOnly() {
    const { fs, db } = await fixture([]);
    fs.writeFileSync('/uncommitted/child', Uint8Array.of(42));
    fs.deleteFileSync('/uncommitted/child');
    const result = await fs.removeDirectory('/uncommitted');
    return { result, cached: fs.statSync('/uncommitted')?.type, stored: await stored(db) };
  },
  async abortAfterDelete() {
    const { fs, db } = await fixture();
    await fs.stat('/empty');
    const original = IDBObjectStore.prototype.delete;
    let requested = false;
    let cacheBeforeAbort;
    IDBObjectStore.prototype.delete = function (...args) {
      const request = original.apply(this, args);
      if (this.transaction.db.name === db.name && args[0] === '/empty') {
        request.addEventListener('success', () => {
          requested = true;
          cacheBeforeAbort = fs.statSync('/empty')?.type;
          this.transaction.abort();
        });
      }
      return request;
    };
    let error;
    try { error = await errorName(() => fs.removeDirectory('/empty')); }
    finally { IDBObjectStore.prototype.delete = original; }
    const retained = await stored(db);
    const cached = fs.statSync('/empty')?.type;
    const retry = await fs.removeDirectory('/empty');
    return { requested, cacheBeforeAbort, error, retained, cached, retry, after: await stored(db) };
  },
  async cursorFailure() {
    const { fs, db } = await fixture();
    await fs.stat('/empty');
    const original = IDBObjectStore.prototype.openKeyCursor;
    IDBObjectStore.prototype.openKeyCursor = function (...args) {
      if (this.transaction.db.name === db.name) throw new DOMException('Injected storage failure', 'UnknownError');
      return original.apply(this, args);
    };
    let error;
    try { error = await errorName(() => fs.removeDirectory('/empty')); }
    finally { IDBObjectStore.prototype.openKeyCursor = original; }
    const retained = await stored(db);
    return { error, retained, cached: fs.statSync('/empty')?.type, retry: await fs.removeDirectory('/empty') };
  },
  async closedDatabase() {
    const { fs, db, connection } = await fixture();
    await fs.stat('/empty');
    connection.close();
    const error = await errorName(() => fs.removeDirectory('/empty'));
    const retained = await stored(db);
    const cached = fs.statSync('/empty')?.type;
    await fs.init();
    return { error, retained, cached, retry: await fs.removeDirectory('/empty') };
  },
  async requestFailure() {
    const { fs, db } = await fixture();
    await fs.stat('/empty');
    const original = IDBObjectStore.prototype.openKeyCursor;
    IDBObjectStore.prototype.openKeyCursor = function (...args) {
      // A real duplicate-key request aborts this transaction, not a mocked promise.
      if (this.transaction.db.name === db.name) this.add(directory('/empty'));
      return original.apply(this, args);
    };
    let error;
    try { error = await errorName(() => fs.removeDirectory('/empty')); }
    finally { IDBObjectStore.prototype.openKeyCursor = original; }
    const retained = await stored(db);
    return { error, retained, cached: fs.statSync('/empty')?.type, retry: await fs.removeDirectory('/empty') };
  },
  async overlappingMutations() {
    const { fs, db } = await fixture();
    await fs.stat('/empty');
    const removal = fs.removeDirectory('/empty');
    const operations = [
      () => fs.writeFileSync('/empty/sync', Uint8Array.of(42)),
      () => fs.mkdirSync('/empty/sync-dir'),
      () => fs.deleteFileSync('/empty'),
      () => fs.writeFile('/empty/async', Uint8Array.of(42)),
      () => fs.mkdir('/empty/async-dir'),
      () => fs.deleteFile('/empty'),
      () => fs.clear(),
    ];
    // Start every attempted mutation before awaiting the removal transaction.
    const errors = operations.map(operation => errorName(operation));
    const unrelated = fs.writeFile('/unrelated', Uint8Array.of(42));
    return { result: await removal, errors: await Promise.all(errors), unrelated: await unrelated, stored: await stored(db) };
  },
  async priorMutation() {
    const { fs, db } = await fixture();
    const mutation = fs.mkdir('/empty/child');
    const busy = await fs.removeDirectory('/empty');
    await mutation;
    return { busy, later: await fs.removeDirectory('/empty'), stored: await stored(db) };
  },
  async refusalReleasesGuard() {
    const { fs, db } = await fixture([directory('/parent'), file('/parent/child')]);
    const refusal = await fs.removeDirectory('/parent');
    const preserved = await stored(db);
    const deleted = await fs.deleteFile('/parent/child');
    return { refusal, preserved, deleted, retry: await fs.removeDirectory('/parent'), stored: await stored(db) };
  },
  async priorClear() {
    const { fs, db } = await fixture();
    const clear = fs.clear();
    const busy = await fs.removeDirectory('/empty');
    await clear;
    return { busy, later: await fs.removeDirectory('/empty'), stored: await stored(db) };
  },
  async simultaneousRemoval() {
    const { fs, db } = await fixture([directory('/empty'), directory('/other')]);
    const first = fs.removeDirectory('/empty');
    const overlapping = fs.removeDirectory('/empty/child');
    const duplicate = fs.removeDirectory('/empty');
    const unrelated = fs.removeDirectory('/other');
    return { results: await Promise.all([first, overlapping, duplicate, unrelated]), stored: await stored(db) };
  },
  async externalWriterBefore() {
    const { fs, db } = await fixture();
    const tx = db.transaction('files', 'readwrite');
    const done = completed(tx);
    tx.objectStore('files').put(file('/empty/child'));
    const result = await fs.removeDirectory('/empty');
    await done;
    return { result, stored: await stored(db) };
  },
  async externalWriterAfter() {
    const { fs, db } = await fixture();
    const removal = fs.removeDirectory('/empty');
    const tx = db.transaction('files', 'readwrite');
    const done = completed(tx);
    tx.objectStore('files').put(directory('/empty'));
    tx.objectStore('files').put(file('/empty/child'));
    const result = await removal;
    await done;
    return { result, stored: await stored(db) };
  },
  async volatileAndUnavailable() {
    const fs = new IDBFS('memory', { volatile: true });
    fs.mkdirSync('/empty');
    const cold = new IDBFS('not-initialized');
    return { volatile: await fs.removeDirectory('/empty'), absent: fs.statSync('/empty'),
      unavailable: await cold.removeDirectory('/empty'), root: await cold.removeDirectory('/') };
  },
};
