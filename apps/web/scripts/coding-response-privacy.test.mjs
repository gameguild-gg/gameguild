// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { observeCodingResponsePrivacy } from './coding-response-privacy.mts';

for (const channel of ['log', 'error', 'pageerror', 'worker']) {
  test(`private browser channels: a ${channel} canary is a leak even without an HTTP body`, async () => {
    const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
    try {
      const page = await browser.newPage();
      let leaks = 0;
      /** @type {string[]} */ const errors = [];
      const marker = 'PRIVATE-BROWSER-CHANNEL';
      await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<h1>Public fixture</h1>' }));
      const collector = observeCodingResponsePrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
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
    const collector = observeCodingResponsePrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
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
      const collector = observeCodingResponsePrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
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
    const collector = observeCodingResponsePrivacy(page, 'PRIVATE-UNREADABLE-ARGUMENT',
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
    const collector = observeCodingResponsePrivacy(page, 'PRIVATE-PRIMITIVE-CANARY',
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
    const collector = observeCodingResponsePrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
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
    const collector = observeCodingResponsePrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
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
    const collector = observeCodingResponsePrivacy(page, 'PRIVATE-CLOSING-WORKER', () => { leaks++; }, value => errors.push(value));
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
    const collector = observeCodingResponsePrivacy(page, 'PRIVATE-MAP-CANARY', () => { leaks++; }, value => errors.push(value));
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
    const collector = observeCodingResponsePrivacy(page, 'PRIVATE-SNAPSHOT-FAILURE', () => assert.fail('No private value was read.'), value => errors.push(value));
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
    const collector = observeCodingResponsePrivacy(page, 'PRIVATE-CLEANUP-CANARY', () => assert.fail('No private data exists.'), () => assert.fail('Observation failed.'));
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
    const collector = observeCodingResponsePrivacy(page, 'PRIVATE-STORAGE-CANARY', () => assert.fail('The public draft has no private data.'), value => errors.push(value));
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
      const collector = observeCodingResponsePrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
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
    const collector = observeCodingResponsePrivacy(page, marker, () => { leaks++; }, value => errors.push(value));
    await page.evaluate(marker => { document.body.dataset.hidden = marker; }, marker);
    await collector.inspectDocument();
    assert.equal(leaks, 1);
    assert.equal(errors.length, 1);
    assert.ok(!errors[0]?.includes(marker));
    await collector.finish();
  } finally { await browser.close(); }
});

test('live privacy drain waits for a completed read without stopping the next document observation', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  /** @type {() => void} */ let release = () => {};
  try {
    const page = await browser.newPage();
    const gate = new Promise(resolve => { release = () => resolve(undefined); });
    const marker = 'PRIVATE-LIVE-DRAIN';
    let leaks = 0;
    /** @type {string[]} */ const errors = [];
    page.on('response', response => {
      if (!response.url().endsWith('/late.json')) return;
      const read = response.text.bind(response);
      response.text = async () => { await gate; return read(); };
    });
    await page.route('**/*', route => route.fulfill(route.request().url().endsWith('/late.json')
      ? { contentType: 'application/json', body: JSON.stringify({ value: marker }) }
      : { contentType: 'text/html', body: route.request().url().endsWith('/second')
        ? `<h1>${marker}</h1>` : '<h1>Live drain fixture</h1><script>void fetch("/late.json")</script>' }));
    const collector = observeCodingResponsePrivacy(page, marker, () => { leaks++; }, message => errors.push(message));
    await page.goto('http://coding-privacy.test/start');
    await expect.poll(() => collector.scannedResponses).toBe(1);
    await expect.poll(() => collector.pendingReads).toBe(1);
    let finished = false;
    const barrier = collector.drain();
    void barrier.then(() => { finished = true; }, () => { finished = true; });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(finished, false);
    release();
    await barrier;
    assert.equal(collector.scannedResponses, 2);
    await page.goto('http://coding-privacy.test/second');
    await collector.drain();
    assert.equal(collector.scannedResponses, 3);
    assert.equal(leaks, 2, 'A live drain must not unsubscribe from the next document.');
    assert.deepEqual(errors, Array.from({ length: 2 }, () => 'A learner-visible response contains protected fixture data.'));
    await collector.finish();
  } finally { release(); await browser.close(); }
});

test('live privacy drain includes reads registered while an earlier body is pending', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  /** @type {(() => void)[]} */ const release = [];
  const gates = [0, 1].map(index => new Promise(resolve => { release[index] = () => resolve(undefined); }));
  try {
    const page = await browser.newPage();
    /** @type {string[]} */ const errors = [];
    page.on('response', response => {
      const index = response.url().endsWith('/first.json') ? 0 : response.url().endsWith('/second.json') ? 1 : -1;
      if (index < 0) return;
      const read = response.text.bind(response);
      response.text = async () => { await gates[index]; return read(); };
    });
    await page.route('**/*', route => route.fulfill(route.request().url().endsWith('.json')
      ? { contentType: 'application/json', body: '{"public":true}' }
      : { contentType: 'text/html', body: '<h1>Growing drain fixture</h1>' }));
    const collector = observeCodingResponsePrivacy(page, 'PRIVATE-GROWING-DRAIN',
      () => assert.fail('These bodies have no private data.'), message => errors.push(message));
    await page.goto('http://coding-privacy.test/start');
    await expect.poll(() => collector.scannedResponses).toBe(1);
    await page.evaluate(() => { void fetch('/first.json'); });
    await expect.poll(() => collector.pendingReads).toBe(1);
    let finished = false;
    const barrier = collector.drain();
    void barrier.then(() => { finished = true; }, () => { finished = true; });
    await page.evaluate(() => { void fetch('/second.json'); });
    await expect.poll(() => collector.pendingReads).toBe(2);
    release[0]?.();
    await expect.poll(() => collector.pendingReads).toBe(1);
    assert.equal(finished, false, 'The late registered read must stay inside the live drain.');
    release[1]?.();
    await barrier;
    assert.equal(collector.scannedResponses, 3);
    assert.equal(collector.pendingReads, 0);
    assert.deepEqual(errors, []);
    await collector.finish();
  } finally { for (const open of release) open(); await browser.close(); }
});

test('privacy teardown drains a completed response read and retains private-marker failures', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    /** @type {() => void} */ let release = () => { throw new Error('The read gate is not ready.'); };
    const gate = new Promise(resolve => { release = () => resolve(undefined); });
    const marker = 'PRIVATE-LATE-RESPONSE';
    let leaks = 0;
    /** @type {string[]} */ const errors = [];
    page.on('response', response => {
      if (!response.url().endsWith('/late.json')) return;
      const read = response.text.bind(response);
      response.text = async () => { await gate; return read(); };
    });
    await page.route('**/*', route => route.fulfill({
      contentType: route.request().url().endsWith('/late.json') ? 'application/json' : 'text/html',
      body: route.request().url().endsWith('/late.json') ? JSON.stringify({ value: marker }) : '<h1>Privacy fixture</h1><script>void fetch("/late.json")</script>',
    }));
    const collector = observeCodingResponsePrivacy(page, marker, () => { leaks++; }, message => errors.push(message));
    await page.goto('http://coding-privacy.test/start');
    await expect.poll(() => collector.scannedResponses).toBe(1);
    await expect.poll(() => collector.pendingReads).toBe(1);
    let finished = false;
    const barrier = collector.finish();
    assert.equal(collector.finish(), barrier);
    void barrier.then(() => { finished = true; });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(finished, false);
    release();
    await barrier;
    assert.equal(collector.pendingReads, 0);
    assert.equal(collector.scannedResponses, 2);
    assert.equal(leaks, 1);
    assert.deepEqual(errors, ['A learner-visible response contains protected fixture data.']);
    await context.close();
  } finally { await browser.close(); }
});

test('a terminated worker fetch without a response is not an inspected body or an unfinished read', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  /** @type {() => void} */ let release = () => {};
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const gate = new Promise(resolve => { release = () => resolve(undefined); });
    /** @type {string[]} */ const errors = [];
    let leaks = 0;
    await context.route('**/*', async route => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/worker.js') await route.fulfill({ contentType: 'application/javascript', body: 'void fetch("http://coding-privacy.test/pending.json").catch(() => {});' });
      else if (path === '/pending.json') {
        await gate;
        try { await route.abort('failed'); } catch { /* The worker target is already closed. */ }
      } else await route.fulfill({ contentType: 'text/html', body: '<h1>Worker fixture</h1><button>Stop worker</button><script>const worker = new Worker("/worker.js"); document.querySelector("button").onclick = () => worker.terminate();</script>' });
    });
    const collector = observeCodingResponsePrivacy(page, 'PRIVATE-WORKER-FIXTURE', () => { leaks++; }, message => errors.push(message));
    const born = page.waitForEvent('worker');
    const requested = page.waitForRequest('**/pending.json');
    await page.goto('http://coding-privacy.test/start');
    const worker = await born;
    await requested;
    const closed = worker.waitForEvent('close');
    await page.getByRole('button', { name: 'Stop worker', exact: true }).click();
    await closed;
    await expect.poll(() => collector.scannedResponses).toBe(1);
    assert.equal(collector.pendingReads, 0, 'No response body was delivered by the terminated worker.');
    await collector.finish();
    assert.equal(collector.scannedResponses, 1);
    assert.equal(leaks, 0);
    assert.deepEqual(errors, []);
    release();
    await context.close();
  } finally { release(); await browser.close(); }
});

test('a completed body read failure remains an error and is never counted as inspected', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    /** @type {string[]} */ const errors = [];
    page.on('response', response => { response.text = async () => { throw new Error('Synthetic completed-body read failure.'); }; });
    await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<h1>Read failure fixture</h1>' }));
    const collector = observeCodingResponsePrivacy(page, 'PRIVATE-READ-FIXTURE', () => assert.fail('No body was read.'), message => errors.push(message));
    await page.goto('http://coding-privacy.test/start');
    await expect.poll(() => errors.length).toBe(1);
    await collector.finish();
    assert.equal(collector.scannedResponses, 0);
    assert.deepEqual(errors, ['Synthetic completed-body read failure.']);
  } finally { await browser.close(); }
});
