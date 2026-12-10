// @ts-check
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { executeCodeLabOperation } from './coding-lab-browser-support.mjs';

const cases = [
  { name: 'acknowledges a committed lab operation without waiting for streaming EOF', status: 200, success: true, error: null },
  { name: 'rejects a failed UI operation even with HTTP 200', status: 200, success: false, error: /Code web lab:.*Operation failed/ },
  { name: 'rejects non-200 transport even when the fixture displays success', status: 500, success: true, error: /normal Server Action response/ },
];

for (const fixture of cases) test(fixture.name, async () => {
  /** @type {import('node:http').ServerResponse[]} */ const held = [];
  const server = createServer((request, response) => {
    if (request.method === 'POST') {
      response.writeHead(fixture.status, { 'Content-Type': 'text/x-component' });
      response.write(JSON.stringify({ success: fixture.success }) + '\n');
      held.push(response);
      return;
    }
    response.writeHead(200, { 'Content-Type': 'text/html' });
    response.end(`<button>Restore staff review</button><div role="alert"></div><script>
      const button = document.querySelector('button');
      button.onclick = async () => {
        button.disabled = true;
        const response = await fetch(location.pathname, { method: 'POST',
          headers: { 'Content-Type': 'application/json', 'next-action': 'fixture-operation' },
          body: JSON.stringify({ operationKey: 'restore-staff-review' }) });
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let text = '';
        while (!text.includes('\\n')) {
          const chunk = await reader.read();
          if (chunk.done) throw new Error('The fixture did not acknowledge its operation.');
          text += decoder.decode(chunk.value, { stream: true });
        }
        const value = JSON.parse(text.trim());
        document.querySelector('[role="alert"]').textContent = value.success
          ? 'Scenario operation completed.' : 'Operation failed: synthetic fixture rejection.';
        button.disabled = false;
      };
    </script>`);
  });
  /** @type {import('playwright/test').Browser | undefined} */ let browser;
  /** @type {Promise<void> | undefined} */ let task;
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(undefined)));
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${address.port}/`);
    let outcome = 'pending';
    let message = '';
    task = executeCodeLabOperation(page, 'restore-staff-review',
      () => page.getByRole('button', { name: 'Restore staff review', exact: true }).click())
      .then(() => { outcome = 'success'; }, /** @param {unknown} error */ error => {
        outcome = 'error'; message = error instanceof Error ? error.message : 'Unexpected fixture rejection.';
      });
    await expect(page.getByRole('alert')).toHaveText(fixture.success
      ? 'Scenario operation completed.' : 'Operation failed: synthetic fixture rejection.');
    await expect.poll(() => outcome, { timeout: 1500 }).not.toBe('pending');
    assert.equal(held.length, 1);
    assert.equal(held[0]?.writableEnded, false, 'The fixture must retain its streaming transport until cleanup.');
    if (fixture.error) {
      assert.equal(outcome, 'error');
      assert.match(message, fixture.error);
    } else {
      assert.equal(outcome, 'success');
      await expect(page.getByRole('button', { name: 'Restore staff review', exact: true })).toBeEnabled();
    }
  } finally {
    for (const response of held) response.end();
    await task;
    await browser?.close();
    server.closeAllConnections();
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve(undefined)));
  }
});
