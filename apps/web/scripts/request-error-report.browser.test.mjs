// @ts-check
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import ts from 'typescript';
import { chromium } from 'playwright/test';

test('request-error reports run in browsers with actual Web Crypto and without Node dependencies', async () => {
  const marker = 'synthetic-browser-error-private-marker';
  const request = { method: 'POST', path: `/private/${marker}?token=${marker}`, headers: { cookie: marker } };
  const context = { routerKind: /** @type {const} */ ('App Router'), routePath: '/[locale]/learn/[slug]',
    routeType: /** @type {const} */ ('action'), revalidateReason: undefined };
  const error = Object.assign(new TypeError(marker), { stack: `TypeError: ${marker}\n at fixture.ts:1:2`, digest: marker });
  const expected = {
    source: 'next.request', timestamp: '2026-12-08T00:00:00.000Z',
    error: { kind: 'TypeError', fingerprint: `sha256:${createHash('sha256').update(JSON.stringify({
      kind: 'TypeError', message: marker, stack: error.stack, digest: marker,
    })).digest('hex')}` },
    request: { method: 'POST' },
    context: { routerKind: context.routerKind, routePath: context.routePath, routeType: context.routeType },
  };
  const helper = await readFile(new URL('../src/lib/server/request-error-report.ts', import.meta.url), 'utf8');
  const compiled = ts.transpileModule(helper, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }, reportDiagnostics: true,
  });
  assert.deepEqual(compiled.diagnostics?.filter(item => item.category === ts.DiagnosticCategory.Error), []);
  const source = `${compiled.outputText}
    const error = Object.assign(new TypeError(${JSON.stringify(marker)}), ${JSON.stringify({ stack: error.stack, digest: marker })});
    createRequestErrorReport(error, ${JSON.stringify(request)}, ${JSON.stringify(context)})
      .then(report => { document.querySelector('pre').textContent = JSON.stringify(report); })
      .catch(() => { document.querySelector('pre').textContent = 'fixture failed'; });`;
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    /** @type {string[]} */
    const errors = [];
    page.on('pageerror', () => errors.push('uncaught browser error'));
    let requests = 0;
    await page.route('**/*', async route => {
      assert.equal(route.request().url(), 'https://request-error.example.test/');
      requests += 1;
      await route.fulfill({ contentType: 'text/html', body: '<!doctype html><pre>pending</pre>' });
    });
    await page.goto('https://request-error.example.test/');
    assert.equal(await page.evaluate(() => isSecureContext && typeof crypto.subtle.digest === 'function'), true);
    assert.equal(await page.evaluate(() => typeof Reflect.get(globalThis, 'process')), 'undefined');
    await page.addScriptTag({ type: 'module', content: source });
    await page.waitForFunction(() => document.querySelector('pre')?.textContent !== 'pending');
    const body = await page.locator('pre').textContent();
    assert.ok(typeof body === 'string');
    assert.ok(!body.includes(marker));
    /** @type {unknown} */
    const report = JSON.parse(body);
    assert.ok(report !== null && typeof report === 'object' && 'timestamp' in report);
    assert.equal(typeof report.timestamp, 'string');
    assert.deepEqual({ ...report, timestamp: expected.timestamp }, expected);
    assert.deepEqual(errors, []);
    assert.equal(requests, 1);
  } finally {
    await browser.close();
  }
});
