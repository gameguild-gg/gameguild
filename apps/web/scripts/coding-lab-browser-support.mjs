// @ts-check
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { assertSharedAuthCookie } from './learning-browser-e2e-support.mjs';
import { completeMfaSignInWithReplayRetry, createMfaSignInContinuation } from './sign-in-mfa-support.mjs';

const continueMfa = createMfaSignInContinuation();
class LabMfaFailure extends Error {
  /** @param {number} status */
  constructor(status) { super(`Code lab administrator MFA failed (HTTP ${status}).`); this.status = status; }
}
/** @param {import('playwright/test').BrowserContext} context @param {string} origin @param {Record<string, unknown>} body */
async function credentials(context, origin, body) {
  const csrfResponse = await context.request.get(`${origin}/api/auth/csrf`, { timeout: 180_000 });
  /** @type {unknown} */ const csrf = await csrfResponse.json();
  assert.ok(csrfResponse.ok() && csrf && typeof csrf === 'object' && 'csrfToken' in csrf && typeof csrf.csrfToken === 'string');
  const response = await context.request.post(`${origin}/api/auth/signin/credentials`, {
    timeout: 180_000, data: { ...body, csrfToken: csrf.csrfToken, redirect: false, redirectTo: '/workspace/learning/grading-validation' },
  });
  /** @type {unknown} */ const data = await response.json();
  assert.ok(data && typeof data === 'object' && !Array.isArray(data));
  return { status: response.status(), ok: response.ok(), data };
}
/** @param {import('playwright/test').BrowserContext} context @param {string} origin */
async function signIn(context, origin) {
  const email = process.env.E2E_SYSTEM_ADMIN_EMAIL ?? 'admin@game-guild.com';
  await completeMfaSignInWithReplayRetry({
    accountKey: email, continuation: continueMfa,
    begin: async () => {
      const response = await credentials(context, origin, { email, password: process.env.E2E_SYSTEM_ADMIN_PASSWORD ?? 'Admin123!' });
      assert.ok(response.ok || ('error' in response.data && response.data.error === 'MfaRequired'), `Code lab administrator sign-in failed (HTTP ${response.status}).`);
      return response.data;
    },
    isReplayFailure: (/** @type {unknown} */ error) => error instanceof LabMfaFailure && error.status === 401,
    send: async (/** @type {string} */ action, /** @type {Record<string, unknown>} */ body) => {
      assert.equal(action, 'complete');
      const response = await credentials(context, origin, body);
      if (!response.ok) throw new LabMfaFailure(response.status);
      return response.data;
    },
  });
  assertSharedAuthCookie(await context.cookies([origin]));
}
/** @param {import('playwright/test').Page} page @param {RegExp} success @param {number} [deadline] */
async function settle(page, success, deadline = Date.now() + 900_000) {
  while (Date.now() < deadline) {
    const text = (await page.getByRole('alert').allTextContents()).join('\n');
    if (text.includes('Operation failed')) throw new Error(`Code web lab: ${text}`);
    if (success.test(text)) return;
    await page.waitForTimeout(500);
  }
  throw new Error('The Code web-lab operation did not settle within its infrastructure budget.');
}

/**
 * @param {import('playwright/test').Page} page
 * @param {string} key
 * @param {() => Promise<void>} perform
 * @returns {Promise<void>}
 */
export async function executeCodeLabOperation(page, key, perform) {
  const deadline = Date.now() + 900_000;
  const destination = new URL(page.url());
  const done = page.waitForResponse(response => {
    const request = response.request();
    const url = new URL(response.url());
    return url.origin === destination.origin && url.pathname === destination.pathname &&
      request.method() === 'POST' && Boolean(request.headers()['next-action']) &&
      request.postData()?.includes(`"operationKey":"${key}"`) === true;
  }, { timeout: Math.max(1, deadline - Date.now()) }).then(response => ({ response }), error => ({ error }));
  await perform();
  const settled = await done;
  if ('error' in settled) throw settled.error;
  const { response } = settled;
  assert.equal(response.status(), 200, 'The lab operation did not return its normal Server Action response.');
  // A committed streamed action can update the UI before its transport closes.
  await settle(page, /Scenario operation completed\./, deadline);
}

/**
 * The administrator only operates the protected lab, never solves or grades.
 * @param {import('playwright/test').Browser} browser
 * @param {string} origin
 * @param {(message: string) => void} onError
 */
export async function openCoreCodingLab(browser, origin, onError) {
  const context = await browser.newContext();
  let ownsPreparation = false;
  const page = await context.newPage();
  page.on('pageerror', (error) => onError(`Code lab browser ${error.name}: ${error.message}`));
  page.setDefaultTimeout(60_000);
  async function open() {
    await signIn(context, origin);
    await page.goto(`${origin}/workspace/learning/grading-validation`, { waitUntil: 'domcontentloaded', timeout: 180_000 });
    await expect(page.locator('[data-testid="grading-scenario-lab"][data-hydrated="true"]')).toBeVisible({ timeout: 180_000 });
    await page.getByLabel('Grading adapter', { exact: true }).selectOption('code');
    await page.getByLabel('Scenario', { exact: true }).selectOption('basic-coding');
  }
  try { await open(); }
  catch (error) { await context.close(); throw error; }
  return {
    get ownsPreparation() { return ownsPreparation; },
    async prepare() {
      await page.getByLabel('Checkpoint', { exact: true }).selectOption('learner-ready');
      const fresh = page.getByRole('switch', { name: 'Recreate owned scenario' });
      // Never delete a human's retained scenario implicitly to run automation.
      if (await page.getByTestId('grading-scenario-reset-trigger').isEnabled()) throw new Error('The Code lab already owns a scenario. Reset it explicitly before the isolated core proof.');
      if (await fresh.isChecked()) await fresh.click();
      ownsPreparation = true;
      await page.getByRole('button', { name: 'Prepare', exact: true }).click();
      await settle(page, /Scenario prepared through learner-ready\./);
    },
    /** @param {boolean} enabled */
    async setStaffReviewAccess(enabled) {
      assert.equal(ownsPreparation, true, 'Staff access changes require this driver\'s owned scenario.');
      await open();
      const key = enabled ? 'restore-staff-review' : 'revoke-staff-review';
      const button = page.getByRole('button', { name: enabled ? 'Restore staff review' : 'Revoke staff review', exact: true });
      await executeCodeLabOperation(page, key, () => button.click());
      await expect(button).toBeEnabled();
    },
    async reset() {
      await open();
      const button = page.getByTestId('grading-scenario-reset-trigger');
      if (await button.isDisabled()) throw new Error('The owned Code scenario disappeared before teardown.');
      await button.click();
      await page.getByTestId('grading-scenario-reset-confirm').click();
      await settle(page, /Removed \d+ owned resources|No owned resources required removal/);
      ownsPreparation = false;
    },
    close: () => context.close(),
  };
}
