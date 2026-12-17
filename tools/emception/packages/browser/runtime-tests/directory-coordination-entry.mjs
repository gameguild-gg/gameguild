import { OverlayFS } from '../../core/dist/index.js';
import { IDBFS, LazyFS } from '../dist/vfs/index.js';

const directory = path => ({ path, dir: true, data: new Uint8Array(), mtime: 1 });
const file = path => ({ path, dir: false, data: Uint8Array.of(42), mtime: 1 });

function completed(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error ?? new DOMException('Aborted', 'AbortError'));
  });
}

async function open(stores) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(`sdk-coordination-${crypto.randomUUID()}`, 1);
    request.onupgradeneeded = () => {
      for (const name of stores) request.result.createObjectStore(name, { keyPath: 'path' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function put(db, entries, store = 'files') {
  const tx = db.transaction(store, 'readwrite');
  const done = completed(tx);
  for (const entry of entries) tx.objectStore(store).put(entry);
  await done;
}

async function entries(db, store = 'files') {
  const tx = db.transaction(store, 'readonly');
  const done = completed(tx);
  const request = tx.objectStore(store).getAll();
  await done;
  return request.result.map(entry => ({ path: entry.path, dir: entry.dir, bytes: Array.from(entry.data) }));
}

function lazy() {
  return new LazyFS({ version: 'diagnostic', files: {}, bundles: {} });
}

async function staleSnapshot(volatile) {
  const writes = await open(['files']);
  const home = await open(['files']);
  const writeFs = new IDBFS(writes.name);
  const mount = new IDBFS(home.name, { volatile });
  await writeFs.init();
  await mount.init();
  await mount.mkdir('/empty');
  await mount.writeFile('/empty/initial-child', Uint8Array.of(42));
  const overlay = new OverlayFS(lazy(), writeFs);
  overlay.mount('/mount', mount);
  try {
    // Deliberately rejected candidate: even a complete storage read is not a lease.
    const initialChildren = await overlay.readdir('/mount/empty');
    const snapshot = await entries(writes);
    await put(writes, [directory('/mount/empty'), file('/mount/empty/child')]);
    const overlappingChildren = await overlay.readdir('/mount/empty');
    await mount.deleteFile('/empty/initial-child');
    const beforeRemovalChildren = await overlay.readdir('/mount/empty');
    const removal = await mount.removeDirectory('/empty');
    return { initialChildren, snapshot, overlappingChildren, beforeRemovalChildren,
      removal, stillVisible: await overlay.exists('/mount/empty'),
      children: await overlay.readdir('/mount/empty'), stored: await entries(writes) };
  } finally { writes.close(); home.close(); }
}

export const cases = {
  staleVolatileSnapshot: () => staleSnapshot(true),
  stalePersistentSnapshot: () => staleSnapshot(false),

  async transactionScope() {
    const first = await open(['writes']);
    const second = await open(['home']);
    try {
      let error = 'no-error';
      try { first.transaction(['writes', 'home'], 'readwrite'); }
      catch (failure) { error = failure.name; }
      return { error, first: [...first.objectStoreNames], second: [...second.objectStoreNames] };
    } finally { first.close(); second.close(); }
  },

  async independentAbort() {
    const first = await open(['files']);
    const second = await open(['files']);
    try {
      await put(first, [directory('/empty')]);
      await put(second, [directory('/empty')]);
      const committed = first.transaction('files', 'readwrite');
      const firstDone = completed(committed);
      committed.objectStore('files').delete('/empty');
      await firstDone;
      const aborted = second.transaction('files', 'readwrite');
      const secondDone = completed(aborted).then(() => 'committed', error => error.name);
      aborted.objectStore('files').delete('/empty');
      aborted.abort();
      return { error: await secondDone, first: await entries(first), second: await entries(second) };
    } finally { first.close(); second.close(); }
  },

  async expiredTransaction() {
    const db = await open(['files']);
    try {
      const tx = db.transaction('files', 'readwrite');
      const store = tx.objectStore('files');
      const done = completed(tx);
      store.get('/empty');
      await done;
      let error = 'no-error';
      try { store.delete('/empty'); } catch (failure) { error = failure.name; }
      return { error, stored: await entries(db) };
    } finally { db.close(); }
  },

  async noncooperatingWriter() {
    const db = await open(['files']);
    const workerUrl = URL.createObjectURL(new Blob([`
      onmessage = ({ data }) => {
        const request = indexedDB.open(data);
        request.onerror = () => postMessage({ error: request.error.name });
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction('files', 'readwrite');
          tx.oncomplete = () => { db.close(); postMessage({ committed: true }); };
          tx.onabort = () => { db.close(); postMessage({ error: tx.error?.name }); };
          tx.objectStore('files').put({ path: '/empty/child', dir: false, data: Uint8Array.of(42), mtime: 1 });
        };
      };
    `], { type: 'text/javascript' }));
    const writer = new Worker(workerUrl);
    const lock = `sdk-coordination-${crypto.randomUUID()}`;
    try {
      return await navigator.locks.request(lock, async () => {
        const result = await new Promise((resolve, reject) => {
          writer.onmessage = event => resolve(event.data);
          writer.onerror = event => reject(new Error(event.message));
          writer.postMessage(db.name);
        });
        const held = (await navigator.locks.query()).held.some(entry => entry.name === lock);
        return { ...result, held, stored: await entries(db) };
      });
    } finally { writer.terminate(); URL.revokeObjectURL(workerUrl); db.close(); }
  },

  async sharedTransactionRollback() {
    const db = await open(['writes', 'home']);
    try {
      await put(db, [directory('/empty')], 'writes');
      await put(db, [directory('/empty')], 'home');
      const tx = db.transaction(['writes', 'home'], 'readwrite');
      const done = completed(tx).then(() => 'committed', error => error.name);
      tx.objectStore('writes').delete('/empty');
      const request = tx.objectStore('home').delete('/empty');
      request.onsuccess = () => tx.abort();
      return { error: await done, writes: await entries(db, 'writes'), home: await entries(db, 'home') };
    } finally { db.close(); }
  },

  async safeCurrentOverlay() {
    const writes = await open(['files']);
    const home = await open(['files']);
    try {
      await put(writes, [directory('/home/empty')]);
      await put(home, [directory('/empty'), file('/empty/child')]);
      const writeFs = new IDBFS(writes.name);
      const homeFs = new IDBFS(home.name);
      await writeFs.init();
      await homeFs.init();
      const overlay = new OverlayFS(lazy(), writeFs);
      overlay.mount('/home', homeFs);
      return { result: await overlay.removeDirectory('/home/empty'),
        writes: await entries(writes), home: await entries(home) };
    } finally { writes.close(); home.close(); }
  },
};
