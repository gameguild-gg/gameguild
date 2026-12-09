import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright/test';
import { observeCodingRoute } from './coding-route-observation.mjs';

function fixture() {
  let current;
  const removals = [];
  return {
    page: {
      async route(matcher, handler) { assert.equal(matcher, '/owned'); current = handler; },
      async unroute(matcher, handler) { assert.equal(matcher, '/owned'); assert.equal(handler, current); removals.push(handler); },
    },
    invoke: value => current(value),
    removals,
  };
}

test('a complete action retains its exact result and removes only its own observer', async () => {
  const owned = fixture();
  const result = { complete: true };
  const observed = [];
  assert.equal(await observeCodingRoute(owned.page, '/owned', async value => { observed.push(value); }, async () => {
    await owned.invoke('actual request');
    return result;
  }), result);
  assert.deepEqual(observed, ['actual request']);
  assert.equal(owned.removals.length, 1);
});

test('an asynchronous route assertion fails the action and allows the outer owner to restore its resource', async () => {
  const owned = fixture();
  const failure = new Error('The request differs from the expected visible work.');
  let restored = false;
  async function outer() {
    try {
      return await observeCodingRoute(owned.page, '/owned', async () => { await Promise.resolve(); throw failure; }, async () => {
        await owned.invoke('failed request');
        return new Promise(() => {});
      });
    } finally { restored = true; }
  }
  await assert.rejects(outer(), error => error === failure);
  assert.equal(restored, true);
  assert.equal(owned.removals.length, 1);
});

test('a failed action is not transformed into a success or hidden by observer cleanup', async () => {
  const owned = fixture();
  const failure = new Error('The expected UI did not appear.');
  await assert.rejects(observeCodingRoute(owned.page, '/owned', async () => {}, async () => { throw failure; }), error => error === failure);
  assert.equal(owned.removals.length, 1);
});

test('real Chromium propagates the intercepted assertion without an uncaught rejection or surviving browser', { timeout: 20_000 }, async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    const failure = new Error('Controlled browser-route assertion.');
    const url = 'http://127.0.0.1:12345/controlled-coding-observation';
    await assert.rejects(observeCodingRoute(page, url, async () => { throw failure; }, () => page.goto(url)), error => error === failure);
  } finally { await browser.close(); }
  assert.equal(browser.isConnected(), false);
});
