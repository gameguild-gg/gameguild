// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { observeCodingLearnerPrivacy } from './coding-private-browser-observation.mts';
import { observeCodingResponsePrivacy } from './coding-response-privacy.mts';

test('an independent HTTP observer composes without owning the learner console', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    /** @type {string[]} */ const errors = [];
    const leak = () => assert.fail('There is no private fixture value.');
    const learner = observeCodingLearnerPrivacy(page, 'PRIVATE-SOURCE', leak, value => errors.push(value));
    await learner.drain();
    const originalListeners = page.listenerCount('console');
    const http = observeCodingResponsePrivacy(page, 'OWNED-COURSE', leak, value => errors.push(value));
    await http.drain();
    assert.equal(page.listenerCount('console'), originalListeners, 'An HTTP observer must not subscribe to console.');
    await page.evaluate(() => console.log('Public log during a separate denied-course read.'));
    await learner.drain();
    assert.equal(learner.scannedLogs, 1);
    await http.finish();
    await page.evaluate(() => console.log('The learner observer remains active.'));
    await learner.drain();
    assert.equal(learner.scannedLogs, 2);
    await learner.finish();
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

test('a second learner console owner is rejected until the first is cleaned up', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    /** @type {string[]} */ const errors = [];
    const fail = () => assert.fail('There is no private fixture value.');
    const first = observeCodingLearnerPrivacy(page, 'PRIVATE-FIRST', fail, value => errors.push(value));
    await first.drain();
    assert.throws(() => observeCodingLearnerPrivacy(page, 'PRIVATE-SECOND', fail, value => errors.push(value)), /already has an owned/);
    await first.finish();
    const next = observeCodingLearnerPrivacy(page, 'PRIVATE-NEXT', fail, value => errors.push(value));
    await next.drain();
    await page.evaluate(() => console.log('A new owner can observe after cleanup.'));
    await next.drain();
    assert.equal(next.scannedLogs, 1);
    await next.finish();
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

for (const channel of ['log', 'error', 'pageerror', 'worker']) {
  test(`private browser channels: a ${channel} canary is a leak even without an HTTP body`, async () => {
    const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
    try {
      const page = await browser.newPage();
      let leaks = 0;
      /** @type {string[]} */ const errors = [];
      const marker = 'PRIVATE-BROWSER-CHANNEL';
      await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<h1>Public fixture</h1>' }));
      const collector = observeCodingLearnerPrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
      await page.goto('http://coding-privacy.test/start');
      await page.evaluate(({ channel, marker }) => {
        if (channel === 'pageerror') { setTimeout(() => { throw new Error(marker); }, 0); }
        else if (channel === 'worker') {
          const url = URL.createObjectURL(new Blob([`console.log(${JSON.stringify(marker)}); close();`], { type: 'text/javascript' }));
          new Worker(url);
          URL.revokeObjectURL(url);
        } else if (channel === 'error') console.error(marker);
        else console.log(marker);
      }, { channel, marker });
      await expect.poll(() => leaks, { timeout: 3000 }).toBe(1);
      await collector.finish();
      assert.equal(collector.scannedResponses, 1);
      assert.equal(errors.length, 1);
      assert.ok(!errors[0]?.includes(marker), 'The privacy observer must not copy the private message.');
    } finally { await browser.close(); }
  });
}

test('browser log identity is deduplicated across page/worker, not across two real identical messages', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    let leaks = 0;
    /** @type {string[]} */ const errors = [];
    const marker = 'PRIVATE-REPEATED-LOG';
    const collector = observeCodingLearnerPrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
    await page.evaluate(marker => { console.log({ nested: { value: marker } }); console.log({ nested: { value: marker } }); }, marker);
    await expect.poll(() => leaks).toBe(2);
    await collector.drain();
    assert.equal(collector.scannedLogs, 2);
    assert.equal(collector.privateLeaks, 2);
    assert.equal(errors.length, 2);
    assert.ok(errors.every(value => !value.includes(marker)));
    assert.equal(collector.logObserverActive, true);
    await collector.finish();
    assert.equal(collector.logObserverActive, false);
    await page.evaluate(marker => console.log(marker), marker);
    await collector.drain();
    assert.equal(leaks, 2, 'Only owned listeners must detach after finish.');
  } finally { await browser.close(); }
});

for (const shape of ['bigint', 'cycle']) {
  test(`browser log inspection preserves ${shape} values instead of requiring JSON.stringify serialization`, async () => {
    const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
    try {
      const page = await browser.newPage();
      let leaks = 0;
      /** @type {string[]} */ const errors = [];
      const marker = 'PRIVATE-STRUCTURED-CONSOLE';
      const collector = observeCodingLearnerPrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
      await page.evaluate(({ shape, marker }) => {
        if (shape === 'bigint') console.log({ number: 42n, nested: { value: marker } });
        else {
          /** @type {{ value: string; self?: unknown }} */ const value = { value: marker };
          value.self = value;
          console.log({ nested: value });
        }
      }, { shape, marker });
      await collector.drain();
      await expect.poll(() => leaks, { timeout: 3000 }).toBe(1);
      assert.equal(errors.length, 1);
      assert.ok(errors.every(value => !value.includes(marker) && !value.includes('observation failed')));
      await collector.finish();
    } finally { await browser.close(); }
  });
}

test('an unreadable console argument remains an explicit sanitized error, never an inspected pass', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    page.on('console', message => {
      const first = message.args()[0];
      assert.ok(first);
      first.jsonValue = async () => { throw new Error('PRIVATE-UNREADABLE-ARGUMENT'); };
    });
    /** @type {string[]} */ const errors = [];
    const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-UNREADABLE-ARGUMENT',
      () => assert.fail('The argument could not be inspected.'), value => errors.push(value));
    await page.evaluate(() => console.log({ public: true }));
    await collector.drain();
    assert.equal(collector.scannedLogs, 0);
    assert.deepEqual(errors, ['Browser log privacy observation failed (unreadable-value).']);
    await collector.finish();
  } finally { await browser.close(); }
});

test('a complete primitive console snapshot does not depend on a second read from a closed context', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    let remoteReads = 0;
    page.on('console', message => {
      for (const arg of message.args()) arg.jsonValue = async () => {
        remoteReads++;
        throw new Error('Execution context was destroyed.');
      };
    });
    /** @type {string[]} */ const errors = [];
    const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-PRIMITIVE-CANARY',
      () => assert.fail('The public snapshot has no private content.'), value => errors.push(value));
    await collector.drain();
    await page.evaluate(() => console.log('Public captured log', 42, true, null, undefined, 42n));
    await collector.drain();
    assert.equal(remoteReads, 0);
    assert.equal(collector.scannedLogs, 1);
    assert.deepEqual(errors, []);
    await collector.finish();
  } finally { await browser.close(); }
});

test('a long primitive snapshot retains a private canary beyond a preview-sized prefix', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    const marker = 'PRIVATE-LONG-PRIMITIVE';
    let leaks = 0;
    /** @type {string[]} */ const errors = [];
    const collector = observeCodingLearnerPrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
    await page.evaluate(marker => console.log('p'.repeat(70_000) + marker), marker);
    await collector.drain();
    await expect.poll(() => leaks).toBe(1);
    assert.equal(collector.scannedLogs, 1);
    assert.equal(errors.length, 1);
    assert.ok(!errors[0]?.includes(marker));
    await collector.finish();
  } finally { await browser.close(); }
});

test('a synchronous structured log snapshot survives its execution context without accepting an unreadable fallback', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    let remoteReads = 0;
    page.on('console', message => {
      for (const arg of message.args()) arg.jsonValue = async () => {
        remoteReads++;
        throw new Error('Execution context was destroyed.');
      };
    });
    const marker = 'PRIVATE-STRUCTURED-SNAPSHOT';
    let leaks = 0;
    /** @type {string[]} */ const errors = [];
    const collector = observeCodingLearnerPrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
    await collector.drain();
    await page.evaluate(marker => console.log({ deeply: { nested: { value: marker } } }), marker);
    await collector.drain();
    await expect.poll(() => leaks, { timeout: 3000 }).toBe(1);
    assert.equal(remoteReads, 0);
    assert.equal(collector.scannedLogs, 1);
    assert.equal(errors.length, 1);
    assert.ok(!errors[0]?.includes('observation failed') && !errors[0]?.includes(marker));
    await collector.finish();
  } finally { await browser.close(); }
});

test('an instrumented worker can close immediately after a deeply structured private log', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    let leaks = 0;
    let remoteReads = 0;
    /** @type {string[]} */ const errors = [];
    const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-CLOSING-WORKER', () => { leaks++; }, value => errors.push(value));
    await collector.drain();
    const born = page.waitForEvent('worker');
    await page.evaluate(() => {
      const url = URL.createObjectURL(new Blob(['onmessage = () => { console.log({deep: {nested: {value: "PRIVATE-CLOSING-WORKER"}}}); close(); };'], { type: 'text/javascript' }));
      Reflect.set(globalThis, '__ownedWorker', new Worker(url));
      URL.revokeObjectURL(url);
    });
    const worker = await born;
    worker.on('console', message => {
      for (const arg of message.args()) arg.jsonValue = async () => { remoteReads++; throw new Error('Execution context was destroyed.'); };
    });
    await collector.drain();
    const closed = worker.waitForEvent('close');
    await page.evaluate(() => {
      /** @type {unknown} */ const worker = Reflect.get(globalThis, '__ownedWorker');
      if (!(worker instanceof Worker)) throw new Error('The owned worker is absent.');
      worker.postMessage('run');
    });
    await closed;
    await collector.drain();
    assert.equal(remoteReads, 0);
    assert.equal(leaks, 1);
    assert.equal(errors.length, 1);
    assert.ok(!errors[0]?.includes('observation failed'));
    await collector.finish();
  } finally { await browser.close(); }
});

test('snapshot inspection covers Map/Set and invokes no argument getter', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    let leaks = 0;
    /** @type {string[]} */ const errors = [];
    const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-MAP-CANARY', () => { leaks++; }, value => errors.push(value));
    await collector.drain();
    const getterCalls = await page.evaluate(() => {
      let calls = 0;
      const value = { map: new Map([['public-key', new Set(['PRIVATE-MAP-CANARY'])]]) };
      Object.defineProperty(value, 'getter', { get() { calls++; return 'not materialized'; } });
      console.log(value);
      return calls;
    });
    await collector.drain();
    assert.equal(getterCalls, 0);
    assert.equal(leaks, 1);
    assert.equal(errors.length, 1);
    await collector.finish();
  } finally { await browser.close(); }
});

test('unreadable and over-budget synchronous snapshots fail explicitly instead of truncating or passing', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    /** @type {string[]} */ const errors = [];
    const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-SNAPSHOT-FAILURE', () => assert.fail('No private value was read.'), value => errors.push(value));
    await collector.drain();
    await page.evaluate(() => console.log(new Proxy({}, { ownKeys() { throw new Error('PRIVATE-SNAPSHOT-FAILURE'); } })));
    await collector.drain();
    assert.deepEqual(errors, ['Browser log privacy observation failed (unreadable-value).']);
    await page.evaluate(() => console.log('p'.repeat(1_048_577)));
    await collector.drain();
    assert.deepEqual(errors, ['Browser log privacy observation failed (unreadable-value).', 'Browser log privacy observation failed (snapshot-limit).']);
    assert.equal(collector.scannedLogs, 0);
    await collector.finish();
  } finally { await browser.close(); }
});

test('snapshot cleanup restores the original console and disposes future-document instrumentation', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    await page.evaluate(() => Reflect.set(globalThis, '__originalConsoleLog', console.log));
    const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-CLEANUP-CANARY', () => assert.fail('No private data exists.'), () => assert.fail('Observation failed.'));
    await collector.drain();
    assert.equal(await page.evaluate(() => console.log === Reflect.get(globalThis, '__originalConsoleLog')), false);
    await collector.finish();
    assert.equal(await page.evaluate(() => console.log === Reflect.get(globalThis, '__originalConsoleLog')), true);
    const installed = () => Object.getOwnPropertyNames(globalThis).filter(key => key.startsWith('__coding_console_')).length;
    assert.equal(await page.evaluate(installed), 0);
    await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<h1>Uninstrumented document</h1>' }));
    await page.goto('http://coding-privacy.test/after-finish');
    assert.equal(await page.evaluate(installed), 0);
  } finally { await browser.close(); }
});

test('real browser storage distinguishes a public owned draft from a fresh read-only session and a foreign namespace', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<h1>Public storage fixture</h1>' }));
    await page.goto('http://coding-privacy.test/storage');
    /** @type {string[]} */ const errors = [];
    const scope = { tenantId: 'tenant', userId: 'actor', revisionId: 'revision', submissionId: 'attempt', publicPath: '/home/user/main.cpp', workspaceId: 'default' };
    const key = 'gameguild.coding.workspace.tenant.revision.actor.attempt.default.v1';
    const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-STORAGE-CANARY', () => assert.fail('The public draft has no private data.'), value => errors.push(value));
    assert.deepEqual(await collector.inspectStorage(scope), { localRecords: 0, sessionRecords: 0,
      ownedWorkspaceRecords: 0, publicWorkspaceFiles: 0, workspaceMatchesScope: true, privateLeaks: 0 });
    await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ schemaVersion: 1, files: [] })), key);
    assert.deepEqual(await collector.inspectStorage(scope), { localRecords: 1, sessionRecords: 0,
      ownedWorkspaceRecords: 1, publicWorkspaceFiles: 0, workspaceMatchesScope: true, privateLeaks: 0 });
    await page.evaluate(({ key, path }) => localStorage.setItem(key, JSON.stringify({ schemaVersion: 1,
      files: [{ fileId: 'source', path, encoding: 'text', content: 'int main() {}' }] })), { key, path: scope.publicPath });
    assert.deepEqual(await collector.inspectStorage(scope), { localRecords: 1, sessionRecords: 0,
      ownedWorkspaceRecords: 1, publicWorkspaceFiles: 1, workspaceMatchesScope: true, privateLeaks: 0 });
    assert.equal((await collector.inspectStorage({ ...scope, userId: 'act' })).ownedWorkspaceRecords, 0);
    await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ schemaVersion: 1,
      files: [{ fileId: 'private', path: '/home/user/teacher-notes.txt', encoding: 'text', content: 'not public' }] })), key);
    assert.equal((await collector.inspectStorage(scope)).workspaceMatchesScope, false);
    await page.evaluate(key => localStorage.setItem(key, '{invalid JSON'), key);
    await assert.rejects(collector.inspectStorage(scope), /unreadable JSON/);
    await assert.rejects(collector.inspectStorage({ ...scope, tenantId: '' }), /complete/);
    await collector.finish();
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

for (const storage of ['local', 'session']) for (const location of ['key', 'value']) {
  test(`real browser storage: a private canary in a ${storage} ${location} is rejected without copying it`, async () => {
    const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
    try {
      const page = await browser.newPage();
      await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<h1>Public storage fixture</h1>' }));
      await page.goto('http://coding-privacy.test/storage');
      const marker = 'PRIVATE-STORAGE-CANARY';
      let leaks = 0;
      /** @type {string[]} */ const errors = [];
      const collector = observeCodingLearnerPrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
      await page.evaluate(({ storage, location, marker }) => (storage === 'local' ? localStorage : sessionStorage)
        .setItem(location === 'key' ? marker : 'public-key', location === 'value' ? marker : 'public-value'), { storage, location, marker });
      const result = await collector.inspectStorage({ tenantId: 't', userId: 'a', revisionId: 'r', submissionId: 's', publicPath: '/home/user/main.cpp', workspaceId: 'default' });
      assert.equal(result.privateLeaks, 1);
      assert.equal(leaks, 1);
      assert.equal(errors.length, 1);
      assert.ok(!JSON.stringify({ result, errors }).includes(marker));
      await collector.finish();
    } finally { await browser.close(); }
  });
}

test('actual serialized document scan detects data outside the visible text without exporting it', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    let leaks = 0;
    /** @type {string[]} */ const errors = [];
    const marker = 'PRIVATE-HIDDEN-DOCUMENT';
    const collector = observeCodingLearnerPrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
    await page.evaluate(marker => { document.body.dataset.hidden = marker; }, marker);
    await collector.inspectDocument();
    assert.equal(leaks, 1);
    assert.equal(errors.length, 1);
    assert.ok(!errors[0]?.includes(marker));
    await collector.finish();
  } finally { await browser.close(); }
});
