// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { codingGradebookTotal, navigateCodingGradebook } from './coding-learner-browser-proof.mts';
import { observeCodingResponsePrivacy } from './coding-response-privacy.mts';

test('gradebook navigation fixture refreshes the current document exactly once', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    let documents = 0;
    /** @type {string[]} */ const errors = [];
    page.on('request', request => { if (request.isNavigationRequest()) documents++; });
    await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<h1>Gradebook navigation fixture</h1>' }));
    const privacy = observeCodingResponsePrivacy(page, 'PRIVATE-GRADEBOOK-FIXTURE',
      () => assert.fail('This fixture has no private data.'), message => errors.push(message));
    const url = 'http://coding-gradebook.test/grades';
    await navigateCodingGradebook({ page, privacy }, url, false);
    await expect(page.getByRole('heading', { name: 'Gradebook navigation fixture', exact: true })).toBeVisible();
    assert.equal(documents, 1);
    await navigateCodingGradebook({ page, privacy }, url, true);
    assert.equal(documents, 2, 'Refresh must not first navigate to a replacement document.');
    assert.equal(privacy.scannedResponses, 2);
    await assert.rejects(navigateCodingGradebook({ page, privacy }, `${url}/other`, true),
      { name: 'AssertionError' });
    await assert.rejects(navigateCodingGradebook({ page }, url, false), /requires a response privacy observer/);
    assert.equal(documents, 2);
    await privacy.finish();
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

for (const hidden of ['hidden', 'style="display:none"']) {
  test(`gradebook score excludes an inert retained segment (${hidden}) without choosing the first match`, async () => {
    const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
    try {
      const page = await browser.newPage();
      /** @param {string} value */
      const card = value => `<div data-slot="card"><div data-slot="card-title">Current score</div><div data-slot="card-content">${value}</div></div>`;
      await page.setContent(`<div ${hidden}>${card('Awaiting release')}</div><main>${card('0%')}<div ${hidden}>${card('Awaiting release')}</div></main>`);
      assert.equal(await page.locator('[data-slot="card"]').count(), 3);
      const total = codingGradebookTotal(page);
      await expect(total).toHaveCount(1, { timeout: 200 });
      await expect(total.locator('[data-slot="card-content"]')).toHaveText('0%');
      await assert.rejects(expect(total.locator('[data-slot="card-content"]')).toHaveText('Awaiting release', { timeout: 200 }));
    } finally { await browser.close(); }
  });
}

test('gradebook score still exposes two genuinely visible indicators as an ambiguity', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    await page.setContent('<main><div data-slot="card"><div>Current score</div><div data-slot="card-content">0%</div></div>' +
      '<div data-slot="card"><div>Current score</div><div data-slot="card-content">100%</div></div></main>');
    const total = codingGradebookTotal(page);
    await expect(total).toHaveCount(2);
    await assert.rejects(expect(total).toHaveCount(1, { timeout: 200 }));
  } finally { await browser.close(); }
});

test('gradebook refresh waits for an inspected completed RSC body and keeps the next document observed', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  /** @type {() => void} */ let release = () => {};
  /** @type {Promise<void> | undefined} */ let navigation;
  try {
    const page = await browser.newPage();
    let documents = 0;
    let leaks = 0;
    /** @type {string[]} */ const errors = [];
    const gate = new Promise(resolve => { release = () => resolve(undefined); });
    const marker = 'PRIVATE-GRADEBOOK-LATE-RSC';
    page.on('request', request => { if (request.isNavigationRequest()) documents++; });
    page.on('response', response => {
      if (!response.url().endsWith('/late.rsc')) return;
      const read = response.text.bind(response);
      response.text = async () => { await gate; return read(); };
    });
    await page.route('**/*', route => route.fulfill(route.request().url().endsWith('/late.rsc')
      ? { contentType: 'text/x-component', body: JSON.stringify({ value: marker }) }
      : { contentType: 'text/html', body: '<h1>Gradebook read fixture</h1>' }));
    const privacy = observeCodingResponsePrivacy(page, marker, () => { leaks++; }, message => errors.push(message));
    const url = 'http://coding-gradebook.test/grades';
    await page.goto(url);
    await expect.poll(() => privacy.scannedResponses).toBe(1);
    await page.evaluate(() => { void fetch('/late.rsc'); });
    await expect.poll(() => privacy.pendingReads).toBe(1);
    let navigationCalls = 0;
    const goto = page.goto.bind(page);
    const reload = page.reload.bind(page);
    page.goto = (destination, options) => { navigationCalls++; return goto(destination, options); };
    page.reload = options => { navigationCalls++; return reload(options); };
    let finished = false;
    navigation = navigateCodingGradebook({ page, privacy }, url, true);
    void navigation.then(() => { finished = true; }, () => { finished = true; });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(finished, false, 'Navigation must wait for the current completed-body read.');
    assert.equal(navigationCalls, 0, 'No navigation command may race the completed-body read.');
    assert.equal(documents, 1);
    release();
    await navigation;
    assert.equal(documents, 2);
    assert.equal(privacy.scannedResponses, 3);
    assert.equal(privacy.pendingReads, 0);
    assert.equal(leaks, 1);
    assert.deepEqual(errors, ['A learner-visible response contains protected fixture data.']);
    await privacy.finish();
  } finally {
    release();
    if (navigation) await Promise.allSettled([navigation]);
    await browser.close();
  }
});
