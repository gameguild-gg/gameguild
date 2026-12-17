// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'node:http';
import { chromium } from 'playwright/test';
import { observeCodingLearnerPrivacy } from './coding-private-browser-observation.mts';
import { closePage } from './coding-learner-browser-proof.mts';

test('a worker closed during module loading settles only its optional snapshot installation', async t => {
  /** @type {Set<import('node:http').ServerResponse>} */ const held = new Set();
  const dependency = Promise.withResolvers();
  const server = createServer((request, response) => {
    response.writeHead(200, { 'Content-Type': request.url === '/' ? 'text/html' : 'application/javascript' });
    if (request.url === '/dependency.js') {
      response.write('// intentionally incomplete module\n');
      held.add(response);
      response.once('close', () => held.delete(response));
      dependency.resolve(undefined);
    } else response.end(request.url === '/worker.js'
      ? 'import "./dependency.js"; postMessage("ready");' : '<h1>Public worker-lifetime fixture</h1>');
  });
  t.after(async () => {
    for (const response of held) response.end();
    server.closeAllConnections();
    if (server.listening) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve(undefined)));
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(undefined));
  });
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const address = server.address();
    assert.ok(address && typeof address === 'object');
    const page = await browser.newPage();
    /** @type {string[]} */ const errors = [];
    const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-WORKER-LIFETIME',
      () => assert.fail('No private fixture exists.'), message => errors.push(message));
    await page.goto(`http://127.0.0.1:${address.port}`);
    await collector.drain();
    await page.evaluate(() => console.log('An actual public log must remain inspected.'));
    await collector.drain();
    const born = page.waitForEvent('worker', { timeout: 5000 });
    await page.evaluate(() => { Reflect.set(globalThis, '__ownedLoadingWorker', new Worker('/worker.js', { type: 'module' })); });
    const worker = await born;
    let timer;
    try {
      await Promise.race([dependency.promise, new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('The controlled module dependency was not observed.')), 5000);
      })]);
    } finally { clearTimeout(timer); }
    const closed = worker.waitForEvent('close', { timeout: 5000 });
    await page.evaluate(() => {
      /** @type {unknown} */ const owned = Reflect.get(globalThis, '__ownedLoadingWorker');
      if (!(owned instanceof Worker)) throw new Error('The controlled worker is absent.');
      owned.terminate();
    });
    await closed;
    await assert.doesNotReject(collector.finish());
    assert.equal(collector.snapshotInstallFailures, 1, 'A closed worker is a missed installation, not an installed snapshot.');
    assert.equal(collector.scannedLogs, 1);
    assert.equal(collector.privateLeaks, 0);
    assert.deepEqual(errors, []);
  } finally {
    for (const response of held) response.end();
    await browser.close();
  }
});

test('a worker closing during snapshot restoration preserves unrelated close listeners', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    /** @type {string[]} */ const errors = [];
    const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-RESTORE-LIFETIME',
      () => assert.fail('No private fixture exists.'), message => errors.push(message));
    await collector.drain();
    const born = page.waitForEvent('worker');
    await page.evaluate(() => {
      const url = URL.createObjectURL(new Blob(['onmessage = () => {};'], { type: 'text/javascript' }));
      Reflect.set(globalThis, '__ownedRestoringWorker', new Worker(url));
      URL.revokeObjectURL(url);
    });
    const worker = await born;
    await collector.drain();
    let externalCloseObserved = false;
    worker.on('close', () => { externalCloseObserved = true; });
    const attempted = Promise.withResolvers();
    /** @type {Promise<never>} */ const held = new Promise(() => {});
    worker.evaluate = () => { attempted.resolve(undefined); return held; };
    const closing = collector.finish();
    await attempted.promise;
    await page.evaluate(() => {
      /** @type {unknown} */ const owned = Reflect.get(globalThis, '__ownedRestoringWorker');
      if (!(owned instanceof Worker)) throw new Error('The controlled worker is absent.');
      owned.terminate();
    });
    await assert.doesNotReject(closing);
    assert.equal(externalCloseObserved, true);
    assert.equal(collector.snapshotInstallFailures, 0);
    assert.equal(page.workers().length, 0);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

test('an unfinished snapshot installation on a live worker remains a required failure', async t => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    const attempted = Promise.withResolvers();
    /** @type {Promise<never>} */ const held = new Promise(() => {});
    page.on('worker', worker => {
      const original = worker.evaluate.bind(worker);
      worker.evaluate = () => {
        worker.evaluate = original;
        attempted.resolve(undefined);
        return held;
      };
    });
    /** @type {string[]} */ const errors = [];
    const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-LIVE-SETUP',
      () => assert.fail('No private fixture exists.'), message => errors.push(message));
    await collector.drain();
    const born = page.waitForEvent('worker');
    await page.evaluate(() => {
      const url = URL.createObjectURL(new Blob(['onmessage = () => {};'], { type: 'text/javascript' }));
      Reflect.set(globalThis, '__ownedLiveWorker', new Worker(url));
      URL.revokeObjectURL(url);
    });
    const worker = await born;
    await attempted.promise;
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const rejected = assert.rejects(collector.finish(), error => {
      assert.ok(error instanceof AggregateError);
      assert.match(error.message, /worker-snapshot-install/);
      assert.ok(error.errors.some(value => value instanceof Error && /unfinished browser read/.test(value.message)));
      return true;
    });
    t.mock.timers.tick(30_000);
    await rejected;
    assert.equal(collector.snapshotInstallFailures, 0, 'A live pending setup is not a closed-worker fallback.');
    assert.ok(page.workers().includes(worker));
    assert.deepEqual(errors, []);
  } finally { t.mock.timers.reset(); await browser.close(); }
});

for (const channel of ['page', 'worker']) {
  test(`privacy cleanup bounds a held ${channel} restoration and retains failure`, async t => {
    const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
    try {
      const page = await browser.newPage();
      /** @type {string[]} */ const errors = [];
      const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-CLEANUP-HELD',
        () => assert.fail('No private fixture exists.'), message => errors.push(message));
      await collector.drain();
      const born = channel === 'worker' ? page.waitForEvent('worker') : undefined;
      if (channel === 'worker') await page.evaluate(() => {
        const url = URL.createObjectURL(new Blob(['onmessage = () => {};'], { type: 'text/javascript' }));
        Reflect.set(globalThis, '__ownedCleanupWorker', new Worker(url));
        URL.revokeObjectURL(url);
      });
      const target = born ? await born : page;
      await collector.drain();
      const evaluatePage = page.evaluate.bind(page);
      const attempted = Promise.withResolvers();
      /** @type {Promise<never>} */ const held = new Promise(() => {});
      target.evaluate = () => { attempted.resolve(undefined); return held; };
      t.mock.timers.enable({ apis: ['setTimeout'] });
      const closing = collector.finish();
      let settled = false;
      void closing.then(() => { settled = true; }, () => { settled = true; });
      const rejected = assert.rejects(closing, error => {
        assert.ok(error instanceof AggregateError);
        assert.ok(error.errors.some(value => value instanceof Error && /restoration.*unfinished/.test(value.message)));
        assert.match(error.message, new RegExp(`${channel}-snapshot-restore`));
        assert.doesNotMatch(error.message, /PRIVATE-CLEANUP-HELD/);
        return true;
      });
      await attempted.promise;
      t.mock.timers.tick(30_000);
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(settled, true, 'Restoration must settle within the observation deadline.');
      await rejected;
      assert.equal(collector.finish(), closing, 'Repeated cleanup retains the same failed operation.');
      assert.equal(collector.logObserverActive, false);
      await evaluatePage(() => console.log('PRIVATE-CLEANUP-HELD'));
      assert.deepEqual(errors, []);
    } finally { t.mock.timers.reset(); await browser.close(); }
  });
}

for (const terminateWorker of [false, true]) {
  test(`privacy cleanup rejects an unfinished log read${terminateWorker ? ' even when another worker closes' : ' without hanging on it again'}`, async t => {
    const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
    try {
      const page = await browser.newPage();
      const rawLog = await page.evaluateHandle(() => console.log.bind(console));
      /** @type {Promise<never>} */ const held = new Promise(() => {});
      const attempted = Promise.withResolvers();
      page.on('console', message => {
        for (const arg of message.args()) arg.jsonValue = () => { attempted.resolve(undefined); return held; };
      });
      /** @type {string[]} */ const errors = [];
      const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-HELD-LOG',
        () => assert.fail('An unreadable value cannot certify privacy.'), message => errors.push(message));
      if (terminateWorker) {
        await collector.drain();
        const born = page.waitForEvent('worker');
        await page.evaluate(() => {
          const url = URL.createObjectURL(new Blob(['onmessage = () => {};'], { type: 'text/javascript' }));
          Reflect.set(globalThis, '__ownedOtherWorker', new Worker(url));
          URL.revokeObjectURL(url);
        });
        const worker = await born;
        await collector.drain();
        const closed = worker.waitForEvent('close');
        await page.evaluate(() => {
          /** @type {unknown} */ const owned = Reflect.get(globalThis, '__ownedOtherWorker');
          if (!(owned instanceof Worker)) throw new Error('The controlled worker is absent.');
          owned.terminate();
        });
        await closed;
      }
      await rawLog.evaluate(log => log({ public: true }));
      await attempted.promise;
      t.mock.timers.enable({ apis: ['setTimeout'] });
      const rejected = assert.rejects(collector.finish(), error => {
        assert.ok(error instanceof AggregateError);
        assert.ok(error.errors.some(value => value instanceof Error && /unfinished browser read/.test(value.message)));
        assert.match(error.message, /console-argument-read/);
        assert.doesNotMatch(error.message, /PRIVATE-HELD-LOG/);
        return true;
      });
      t.mock.timers.tick(30_000);
      await rejected;
      assert.equal(collector.scannedLogs, 0);
      assert.equal(collector.logObserverActive, false);
      assert.deepEqual(errors, []);
    } finally { t.mock.timers.reset(); await browser.close(); }
  });
}

test('the owned proof context closes even when privacy finish fails and reads remain pending', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const failure = new Error('Required privacy inspection did not settle.');
    const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-CLOSE-CONTROL',
      () => assert.fail('No private fixture exists.'), () => assert.fail('No log was inspected.'));
    await collector.finish();
    collector.finish = async () => { throw failure; };
    await assert.rejects(closePage({ context, privacy: collector, workers: new Set(),
      pending: [new Promise(() => {})] }), failure);
    assert.equal(page.isClosed(), true, 'Failure must not prevent the owned context from closing.');
    assert.equal(browser.contexts().length, 0);
  } finally { await browser.close(); }
});
