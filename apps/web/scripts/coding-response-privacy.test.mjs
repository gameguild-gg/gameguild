// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { observeCodingResponsePrivacy } from './coding-response-privacy.mts';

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
