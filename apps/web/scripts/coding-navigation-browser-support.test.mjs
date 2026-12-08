// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'node:http';
import { chromium } from 'playwright/test';
import { codingLocalePath, codingReviewerDestinations, resolveCodingReviewerCourse, reviewerCodingListNavigation, observeCodingUiDenial, assertCodingEditorReachable } from './coding-navigation-browser-support.mts';
import { readySolver } from './coding-learner-browser-proof.mts';
import { openCoreCodingLab } from './coding-lab-browser-support.mjs';

const origin = 'http://localhost:3000';

test('lab cleanup ownership distinguishes a failed owned prepare from a retained human scenario', async () => {
  const previous = { email: process.env.E2E_SYSTEM_ADMIN_EMAIL, password: process.env.E2E_SYSTEM_ADMIN_PASSWORD };
  process.env.E2E_SYSTEM_ADMIN_EMAIL = 'synthetic-lab@example.test';
  process.env.E2E_SYSTEM_ADMIN_PASSWORD = 'synthetic-lab-fixture';
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    for (const retained of [true, false]) {
      let exists = retained;
      let created = 0;
      let reset = 0;
      /** @type {string[]} */ const errors = [];
      const server = createServer((request, response) => {
        request.resume();
        response.setHeader('Content-Type', 'application/json');
        if (request.url === '/api/auth/csrf') { response.end(JSON.stringify({ csrfToken: 'synthetic-csrf' })); return; }
        if (request.url === '/api/auth/signin/credentials') {
          response.setHeader('Set-Cookie', 'gameguild.session-token=synthetic-lab-cookie; Path=/; HttpOnly; SameSite=Lax');
          response.end(JSON.stringify({ success: true })); return;
        }
        if (request.url === '/fixture') {
          if (request.method === 'POST') { exists = true; created++; }
          else if (request.method === 'DELETE') { exists = false; reset++; }
          response.end('{}'); return;
        }
        response.setHeader('Content-Type', 'text/html');
        response.end(`<div data-testid="grading-scenario-lab" data-hydrated="true">
          <select aria-label="Grading adapter"><option value="code">Code</option></select>
          <select aria-label="Scenario"><option value="basic-coding">Basic</option></select>
          <select aria-label="Checkpoint"><option value="learner-ready">Ready</option></select>
          <button role="switch" aria-label="Recreate owned scenario" aria-checked="false"></button>
          <button onclick="prepareFixture()">Prepare</button>
          <button data-testid="grading-scenario-reset-trigger" ${exists ? '' : 'disabled'}>Reset</button>
          <button data-testid="grading-scenario-reset-confirm" onclick="resetFixture()">Confirm</button>
          <div role="alert"></div></div><script>
          async function prepareFixture(){await fetch('/fixture',{method:'POST'});document.querySelector('[role=alert]').textContent='Operation failed: synthetic prepare failure';}
          async function resetFixture(){await fetch('/fixture',{method:'DELETE'});document.querySelector('[role=alert]').textContent='Removed 1 owned resources';}
          </script>`);
      });
      await new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(undefined)));
      const address = server.address();
      assert.ok(address && typeof address !== 'string');
      let lab;
      try {
        lab = await openCoreCodingLab(browser, `http://127.0.0.1:${address.port}`, error => errors.push(error));
        assert.equal(lab.ownsPreparation, false);
        await assert.rejects(lab.prepare(), retained ? /already owns a scenario/ : /synthetic prepare failure/);
        assert.equal(lab.ownsPreparation, !retained);
        assert.equal(created, retained ? 0 : 1);
        assert.equal(exists, true);
        if (!retained) {
          await lab.reset();
          assert.equal(lab.ownsPreparation, false);
          assert.equal(exists, false);
          assert.equal(reset, 1);
        } else assert.equal(reset, 0);
        assert.deepEqual(errors, []);
      } finally {
        await lab?.close();
        server.closeAllConnections();
        await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve(undefined)));
      }
    }
  } finally {
    await browser.close();
    for (const [key, value] of Object.entries({ E2E_SYSTEM_ADMIN_EMAIL: previous.email, E2E_SYSTEM_ADMIN_PASSWORD: previous.password })) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});

test('reviewer editor reachability allows long code but rejects clipped frames and covered source', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.setContent(`<style>body{margin:0}.monaco-editor{width:340px;height:260px;overflow:auto}.view-line{width:2000px;height:24px}</style>
      <div class="monaco-editor"><div class="view-line"><span><span>int</span> long source line</span></div></div>`);
    const editor = page.locator('.monaco-editor');
    await assertCodingEditorReachable(editor);
    await editor.evaluate(element => { element.style.width = '800px'; });
    await assert.rejects(assertCodingEditorReachable(editor), /editor frame/);
    await editor.evaluate(element => { element.style.width = '340px'; });
    await page.evaluate(() => {
      const cover = document.createElement('div');
      cover.id = 'cover';
      cover.style.cssText = 'position:fixed;inset:0;z-index:100;background:white';
      document.body.append(cover);
    });
    await assert.rejects(assertCodingEditorReachable(editor), /covered or outside/);
    await page.locator('#cover').evaluate(element => element.remove());
    await assertCodingEditorReachable(editor);
    await page.close();
  } finally { await browser.close(); }
});

test('solver preparation waits for a lazy editor, not only the outer workspace, and rejects a closed page', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: `
      <div data-coding-mode="learner"><section role="region" aria-label="Coding solving workspace">
        <div id="editor">Loading...</div><button>Run public tests</button>
      </section></div>
      <script>setTimeout(() => { document.querySelector('#editor').className = 'monaco-editor'; }, 5500);</script>
    ` }));
    await page.goto(`${origin}/lazy-editor`);
    const surface = await readySolver({ page });
    assert.equal(await surface.locator('.monaco-editor').count(), 1);
    await page.close();
    assert.equal(page.isClosed(), true);
    await assert.rejects(readySolver({ page }), /expect\(locator\)\.toBeVisible\(\) failed/);
  } finally { await browser.close(); }
});

test('B3 consumes existing author-qualified course routes without accepting another course or locale', () => {
  for (const locale of /** @type {const} */ (['en-US', 'pt-BR'])) {
    const expected = { origin, courseSlug: 'addition', locale };
    for (const param of ['addition', 'addition-by-course-owner']) {
      assert.equal(resolveCodingReviewerCourse(`${origin}${codingLocalePath(locale, `/workspace/learning/courses/${param}/overview`)}`, expected), param);
    }
    for (const href of [
      `https://example.com${codingLocalePath(locale, '/workspace/learning/courses/addition/overview')}`,
      `${origin}${codingLocalePath(locale, '/workspace/learning/courses/other-by-course-owner/overview')}`,
      `${origin}${codingLocalePath(locale, '/workspace/learning/courses/addition/assessments')}`,
      `${origin}${codingLocalePath(locale, '/workspace/learning/courses/addition%2Fextra/overview')}`,
      `${origin}${codingLocalePath(locale, '/workspace/learning/courses/addition/overview')}?course=other`,
      `${origin}${codingLocalePath(locale, '/workspace/learning/courses/addition/overview')}#other`,
      `${origin}${codingLocalePath(locale === 'en-US' ? 'pt-BR' : 'en-US', '/workspace/learning/courses/addition/overview')}`,
    ]) assert.throws(() => resolveCodingReviewerCourse(href, expected), /course|locale|Reviewer/);
  }
  assert.equal(resolveCodingReviewerCourse(`${origin}/en-US/workspace/learning/courses/addition-by-course-owner/overview`, {
    origin, courseSlug: 'addition', locale: 'en-US',
  }), 'addition-by-course-owner');
});

test('B3 permits only the installed locale-link variants for the exact requested reviewer destination', () => {
  const path = '/speedgrader/assessments/assessment-1?course=addition-by-owner&submission=submission-1';
  assert.deepEqual(codingReviewerDestinations(origin, 'en-US', path), [`${origin}${path}`, `${origin}/en-US${path}`]);
  assert.deepEqual(codingReviewerDestinations(origin, 'pt-BR', path), [`${origin}/pt-BR${path}`]);
});

test('B3 UI denial observer rejects missing boundaries, private controls, leaks and wrong destinations', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(250);
    const target = { origin, locale: /** @type {const} */ ('en-US'), path: '/speedgrader/assessments/known?course=addition&submission=known', enrollment: false, privateMarkers: ['PRIVATE-DENIAL-MARKER'] };
    let status = 403;
    let body = '<meta name="robots" content="noindex"><h1>403</h1>';
    await page.route('**/*', route => route.fulfill({ status, contentType: 'text/html', body }));
    for (const validStatus of [403, 200]) {
      status = validStatus;
      const observed = await observeCodingUiDenial(page, target);
      assert.equal(observed.status, validStatus);
      assert.equal(observed.denial, 'forbidden');
    }
    for (const invalidStatus of [401, 404, 500]) {
      status = invalidStatus;
      await assert.rejects(observeCodingUiDenial(page, target), /HTTP/);
    }
    status = 200;
    for (const invalidBody of [
      '<meta name="robots" content="noindex"><h1>Classroom unavailable</h1>',
      '<h1>403</h1>',
      '<meta name="robots" content="noindex"><h1>403</h1><div class="monaco-editor"></div>',
      '<meta name="robots" content="noindex"><h1>403</h1><span hidden>PRIVATE-DENIAL-MARKER</span>',
      '<script>history.replaceState(null, "", "/sign-in")</script><meta name="robots" content="noindex"><h1>403</h1>',
    ]) {
      body = invalidBody;
      await assert.rejects(observeCodingUiDenial(page, target));
    }
    body = '<h1>Join this course</h1>';
    const enrolled = await observeCodingUiDenial(page, { ...target, path: '/learn/courses/addition/activities/assessment-known', enrollment: true });
    assert.equal(enrolled.denial, 'enrollment-required');
    await context.close();
  } finally { await browser.close(); }
});

test('B3 waits for streamed redirects and explicitly selects English after persisted Portuguese navigation', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const context = await browser.newContext();
    for (const locale of /** @type {const} */ (['en-US', 'pt-BR', 'en-US'])) {
      const page = await context.newPage();
      const target = { origin, courseSlug: 'addition', assessmentId: 'assessment-1', family: /** @type {const} */ ('function'), locale };
      const entry = codingLocalePath(locale, '/workspace/learning/courses/addition');
      const overview = codingLocalePath(locale, '/workspace/learning/courses/addition-by-owner/overview');
      const explicitPrefix = `/${locale}`;
      const assessments = `${explicitPrefix}/workspace/learning/courses/addition-by-owner/assessments`;
      const submissions = `${assessments}/assessment-1/submissions`;
      /** @type {string[]} */ const unexpected = [];
      await page.route('**/*', async route => {
        const url = new URL(route.request().url());
        assert.equal(url.origin, origin);
        if (url.pathname === '/en-US/workspace/learning/courses/addition') {
          await route.fulfill({ contentType: 'text/html', headers: { 'Set-Cookie': 'NEXT_LOCALE=en-US; Path=/' },
            body: `<p>Course loading</p><script>setTimeout(() => location.replace(${JSON.stringify(overview)}), 100)</script>` });
        } else if (url.pathname === entry) {
          const persistedPortuguese = locale === 'en-US' && (route.request().headers().cookie ?? '').includes('NEXT_LOCALE=pt-BR');
          const destination = persistedPortuguese ? `/pt-BR/workspace/learning/courses/addition-by-owner/overview` : overview;
          await route.fulfill({ contentType: 'text/html', headers: locale === 'pt-BR' ? { 'Set-Cookie': 'NEXT_LOCALE=pt-BR; Path=/' } : {},
            body: `<p>Course loading</p><script>setTimeout(() => location.replace(${JSON.stringify(destination)}), 100)</script>` });
        } else if (url.pathname === overview) {
          await route.fulfill({ contentType: 'text/html', body: `<a href="${assessments}">Assessments</a>` });
        } else if (url.pathname === '/pt-BR/workspace/learning/courses/addition-by-owner/overview') {
          await route.fulfill({ contentType: 'text/html', body: '<p>Persisted Portuguese course</p>' });
        } else if (url.pathname === assessments) {
          await route.fulfill({ contentType: 'text/html', body: `<a data-testid="grade-link-assessment-1" href="${submissions}">Grade</a>` });
        } else if (url.pathname === submissions) {
          await route.fulfill({ contentType: 'text/html', body: '<h1>Submissions</h1>' });
        } else if (url.pathname === '/favicon.ico') {
          await route.fulfill({ status: 204, body: '' });
        } else {
          unexpected.push(url.pathname);
          await route.abort();
        }
      });
      assert.deepEqual(await reviewerCodingListNavigation(page, target), {
        courseParam: 'addition-by-owner', submissions: '/workspace/learning/courses/addition-by-owner/assessments/assessment-1/submissions',
      });
      assert.equal(page.url(), `${origin}${submissions}`);
      assert.deepEqual(unexpected, []);
      await page.close();
    }
  } finally { await browser.close(); }
});
