// @ts-check
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'node:http';
import { chromium } from 'playwright/test';
import { codingLocalePath, codingReviewerDestinations, resolveCodingReviewerCourse, learnerCodingNavigation, reviewerCodingListNavigation, observeCodingUiDenial, assertCodingEditorReachable, submitCodingReviewerActionsTogether, codingReviewActionMatches } from './coding-navigation-browser-support.mts';
import { readySolver } from './coding-learner-browser-proof.mts';
import { openCoreCodingLab } from './coding-lab-browser-support.mjs';

const origin = 'http://localhost:3000';

test('learner navigation waits for unique links but rejects persistent duplicate course destinations', { timeout: 30_000 }, async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    for (const locale of /** @type {const} */ (['en-US', 'pt-BR'])) {
      const page = await browser.newPage();
      const course = codingLocalePath(locale, '/learn/courses/addition');
      const courses = codingLocalePath(locale, '/learn/courses');
      const activities = `${course}/activities`;
      const activity = `${activities}/assessment-known`;
      let persistent = false;
      await page.route('**/*', route => {
        const path = new URL(route.request().url()).pathname;
        let body;
        if (path === courses) body = `<h1>My courses</h1><a href="${course}">Addition</a>
          <div hidden id="fragment"><a href="${course}">Addition in pending fragment</a></div>
          ${persistent ? '' : '<script>setTimeout(() => document.querySelector("#fragment").remove(), 1000)</script>'}`;
        else if (path === course) body = `<nav aria-label="Course navigation"><a href="${activities}">Activities</a></nav>`;
        else if (path === activities) body = `<h1>Assignments and activities</h1><a href="${activity}">Exercise</a>`;
        else if (path === activity) body = `<section role="region" aria-label="Coding solving workspace">Synthetic workspace</section><a href="${activities}">All activities</a>`;
        else body = '<h1>Unexpected destination</h1>';
        return route.fulfill({ contentType: 'text/html', body });
      });
      const target = { origin, locale, courseSlug: 'addition', assessmentId: 'known', family: /** @type {const} */ ('function') };
      const result = await learnerCodingNavigation(page, target);
      assert.equal(result.keyboardActivated, true);
      assert.equal(result.returnedToList, true);
      assert.equal(page.url(), `${origin}${activity}`);
      persistent = true;
      await assert.rejects(learnerCodingNavigation(page, target), /toHaveCount/);
      assert.equal(page.url(), `${origin}${courses}`, 'An ambiguous course link must not be activated.');
      await page.close();
    }
  } finally { await browser.close(); }
});

test('a review action must bind exact structured submission, feedback, score and idempotency arguments', () => {
  const target = { submissionId: 'fixture-submission', feedback: 'draft-0', score: 10_000 };
  const resolution = { schemaVersion: 1, items: [{ itemId: 'code', score: 10_000, feedback: null }], feedback: 'draft-0', overrideReason: null };
  const args = ['fixture-submission', resolution, 'fixture-key'];
  const request = { method: () => 'POST', headers: () => ({ 'next-action': 'opaque-fixture-action' }), postDataJSON: () => args };
  assert.equal(codingReviewActionMatches(request, target), true);
  for (const body of [null, {}, ['preferences'], [...args, 'extra'], ['foreign', resolution, 'key'],
    [args[0], resolution, ''], [args[0], resolution, 123],
    ...[{ schemaVersion: 2 }, { feedback: 'different' }, { items: [] }, { items: [{ itemId: 'quiz', score: 10_000 }] },
      { items: [{ itemId: 'code', score: 0 }] }].map(patch => [args[0], { ...resolution, ...patch }, args[2]]),
  ]) assert.equal(codingReviewActionMatches({ ...request, postDataJSON: () => body }, target), false);
  assert.equal(codingReviewActionMatches({ ...request, method: () => 'GET' }, target), false);
  assert.equal(codingReviewActionMatches({ ...request, headers: () => ({}) }, target), false);
  assert.equal(codingReviewActionMatches({ ...request, postDataJSON: () => { throw new SyntaxError('synthetic multipart body'); } }, target), false);
});

test('competing actions forward both untouched browser requests and accept either server-selected winner', { timeout: 30_000 }, async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    for (const winner of [0, 1]) {
      /** @type {{request: import('node:http').IncomingMessage, response: import('node:http').ServerResponse, body: string}[]} */
      const arrivals = [];
      const server = createServer(async (request, response) => {
        if (request.headers['next-action'] === 'synthetic-follow-up') { request.resume(); response.end('{}'); return; }
        if (request.headers['next-action'] === 'synthetic-background') { request.resume(); response.end('{}'); return; }
        if (request.method === 'POST') {
          let body = '';
          for await (const chunk of request) body += chunk;
          arrivals.push({ request, response, body });
          if (arrivals.length === 2) for (const arrival of arrivals) {
            arrival.response.setHeader('Content-Type', 'application/json');
            arrival.response.end(JSON.stringify({ accepted: arrival.request.headers.cookie === `fixture-client=${winner}` }));
          }
          return;
        }
        response.setHeader('Content-Type', 'text/html');
        const client = request.headers.cookie === 'fixture-client=0' ? 0 : 1;
        response.end(`<textarea aria-label="Overall feedback">draft-${client}</textarea>
          <button data-testid="resolve-instructor-review" onclick="submitReview()">Review</button><div role="status"></div>
          <script>async function submitReview(){await fetch(location.href,{method:'POST',headers:{'Next-Action':'synthetic-background'},body:'["preferences"]'});
          const response=await fetch(location.href,{method:'POST',
          headers:{'Next-Action':'synthetic-action','Content-Type':'application/json'},
          body:JSON.stringify(['fixture-submission',{schemaVersion:1,items:[{itemId:'code',score:10000,feedback:null}],
          feedback:document.querySelector('textarea').value,overrideReason:null},'fixture-key-${client}'])});
          const result=await response.json();document.querySelector('[role=status]').textContent=result.accepted?'finalized':'conflict';}</script>`);
      });
      await new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(undefined)));
      const address = server.address();
      assert.ok(address && typeof address !== 'string');
      const url = `http://127.0.0.1:${address.port}/review`;
      const contexts = [await browser.newContext(), await browser.newContext()];
      try {
        const pages = /** @type {const} */ ([await contexts[0].newPage(), await contexts[1].newPage()]);
        const backgroundFallbacks = [0, 0];
        for (const [index, context] of contexts.entries()) {
          await context.addCookies([{ name: 'fixture-client', value: String(index), url }]);
          await pages[index].goto(url);
          await pages[index].route(url, async route => {
            if (route.request().headers()['next-action'] === 'synthetic-background') backgroundFallbacks[index]++;
            await route.continue();
          });
        }
        const observation = await submitCodingReviewerActionsTogether(pages, [
          { submissionId: 'fixture-submission', feedback: 'draft-0', score: 10_000 },
          { submissionId: 'fixture-submission', feedback: 'draft-1', score: 10_000 },
        ]);
        assert.deepEqual(observation, { requestsHeldBeforeForwarding: 2, requestsForwarded: 2, clientRequestsOverlapped: true });
        for (const [index, page] of pages.entries()) {
          await page.getByRole('status').filter({ hasText: index === winner ? 'finalized' : 'conflict' }).waitFor();
          assert.equal(await page.getByLabel('Overall feedback').inputValue(), `draft-${index}`);
        }
        assert.equal(arrivals.length, 2);
        assert.deepEqual(backgroundFallbacks, [1, 1], 'Background actions must reach their existing interceptors instead of counting as review requests.');
        for (const [index, context] of contexts.entries()) {
          const arrival = arrivals.find(value => value.request.headers.cookie === `fixture-client=${index}`);
          assert.ok(arrival);
          assert.equal(arrival.body, JSON.stringify(['fixture-submission', { schemaVersion: 1,
            items: [{ itemId: 'code', score: 10_000, feedback: null }], feedback: `draft-${index}`, overrideReason: null }, `fixture-key-${index}`]));
          assert.equal(arrival.request.headers['next-action'], 'synthetic-action');
          assert.equal(arrival.request.headers.cookie, `fixture-client=${index}`);
          assert.equal((await context.cookies(url))[0].value, String(index));
        }
        // Its exact interceptors must be gone after success.
        await pages[0].evaluate(() => fetch(location.href, { method: 'POST', headers: { 'Next-Action': 'synthetic-follow-up' } }));
      } finally {
        for (const context of contexts) await context.close();
        server.closeAllConnections();
        await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve(undefined)));
      }
    }
  } finally { await browser.close(); }
});

test('a missing second action forwards no first review and removes only its owned interceptors', { timeout: 15_000 }, async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  let posts = 0;
  const server = createServer((request, response) => {
    request.resume();
    if (request.method === 'POST') { posts++; response.end('{}'); return; }
    response.setHeader('Content-Type', 'text/html');
    response.end(`<button data-testid="resolve-instructor-review" onclick="submitReview()">Review</button>
      <script>function submitReview(){if(document.cookie==='fixture-client=0')fetch(location.href,
      {method:'POST',headers:{'Next-Action':'synthetic-action','Content-Type':'application/json'},
      body:JSON.stringify(['fixture-submission',{schemaVersion:1,items:[{itemId:'code',score:10000}],feedback:'draft-0'},'fixture-key'])}).catch(()=>{});}</script>`);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(undefined)));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const url = `http://127.0.0.1:${address.port}/review`;
  try {
    const contexts = [await browser.newContext(), await browser.newContext()];
    try {
      const pages = /** @type {const} */ ([await contexts[0].newPage(), await contexts[1].newPage()]);
      for (const [index, context] of contexts.entries()) {
        await context.addCookies([{ name: 'fixture-client', value: String(index), url }]);
        await pages[index].goto(url);
      }
      const targets = /** @type {const} */ ([
        { submissionId: 'fixture-submission', feedback: 'draft-0', score: 10_000 },
        { submissionId: 'fixture-submission', feedback: 'draft-1', score: 10_000 },
      ]);
      await assert.rejects(submitCodingReviewerActionsTogether([pages[0], await contexts[0].newPage()], targets, 1000), /two separate browser contexts/);
      await assert.rejects(submitCodingReviewerActionsTogether(pages, targets, 1000), /Both review actions must reach the barrier/);
      assert.equal(posts, 0, 'A failed barrier must not commit a lone review.');
      await pages[0].evaluate(() => fetch(location.href, { method: 'POST', headers: { 'Next-Action': 'synthetic-follow-up' } }));
      assert.equal(posts, 1, 'The failed barrier left an interceptor installed.');
    } finally { for (const context of contexts) await context.close(); }
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve(undefined)));
    await browser.close();
  }
});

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
