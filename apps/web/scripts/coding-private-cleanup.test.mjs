// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright/test';
import { observeCodingLearnerPrivacy } from './coding-private-browser-observation.mts';
import { closePage } from './coding-learner-browser-proof.mts';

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

test('privacy cleanup rejects an unfinished log read without hanging on it again', async t => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    /** @type {Promise<never>} */ const held = new Promise(() => {});
    const attempted = Promise.withResolvers();
    page.on('console', message => {
      for (const arg of message.args()) arg.jsonValue = () => { attempted.resolve(undefined); return held; };
    });
    /** @type {string[]} */ const errors = [];
    const collector = observeCodingLearnerPrivacy(page, 'PRIVATE-HELD-LOG',
      () => assert.fail('An unreadable value cannot certify privacy.'), message => errors.push(message));
    await page.evaluate(() => console.log({ public: true }));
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
