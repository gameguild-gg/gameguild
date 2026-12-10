// @ts-check
import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright/test';
import { assertQuizPersonaSession, expectQuizGradebookResult } from './result-readback.mjs';

const identity = { userId: 'learner-fixture', tenantId: 'tenant-fixture' };
const expected = { title: 'Selected quiz', scoreLabel: '1.75 / 2', feedback: 'Persisted instructor feedback.', withheld: false };

test('Quiz readback identity accepts only the exact learner and tenant', () => {
  assert.doesNotThrow(() => assertQuizPersonaSession({ user: { id: identity.userId }, tenantId: identity.tenantId }, identity));
  for (const session of [null, {}, { user: { id: 'instructor-fixture' }, tenantId: identity.tenantId },
    { user: { id: identity.userId }, tenantId: 'other-tenant' }, { user: { id: identity.userId } }]) {
    assert.throws(() => assertQuizPersonaSession(session, identity), /Quiz browser session identity/);
  }
});

test('Quiz gradebook readback rejects unrelated scores, wrong feedback and premature disclosure', async () => {
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    /** @param {string} score @param {string} feedback */
    const render = (score, feedback) => page.setContent(`<main>
      <article><h2>Another quiz</h2><strong>1.75 / 2</strong><p>Persisted instructor feedback.</p></article>
      <article><h2>Selected quiz</h2><strong>${score}</strong><p>${feedback}</p></article></main>`);
    await render(expected.scoreLabel, expected.feedback);
    await expectQuizGradebookResult(page, expected, 100);
    await render('0 / 2', '');
    await expectQuizGradebookResult(page, { ...expected, scoreLabel: '0 / 2', feedback: null }, 100);
    await render('Graded, awaiting release', '');
    await expectQuizGradebookResult(page, { ...expected, withheld: true, feedback: null }, 100);
    await expectQuizGradebookResult(page, { ...expected, withheld: true }, 100);

    for (const [score, feedback] of [['Awaiting grade', ''], ['0 / 2', expected.feedback],
      [expected.scoreLabel, ''], [expected.scoreLabel, 'Different feedback.']]) {
      await render(score, feedback);
      await assert.rejects(expectQuizGradebookResult(page, expected, 100));
    }
    for (const [score, feedback] of [[expected.scoreLabel, ''], ['Graded, awaiting release', expected.feedback]]) {
      await render(score, feedback);
      await assert.rejects(expectQuizGradebookResult(page, { ...expected, withheld: true }, 100));
    }
  } finally {
    await browser.close();
  }
});
