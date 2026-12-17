// @ts-check
import { expect } from 'playwright/test';
/** @typedef {{ userId: string, tenantId: string }} QuizPersonaIdentity */
/** @typedef {{ title: string, scoreLabel: string, feedback: string | null, withheld: boolean }} QuizGradebookExpectation */

/** @param {unknown} session @param {QuizPersonaIdentity} expected */
export function assertQuizPersonaSession(session, expected) {
  if (!expected.userId.trim() || !expected.tenantId.trim() ||
    !session || typeof session !== 'object' || !('user' in session) ||
    !session.user || typeof session.user !== 'object' || !('id' in session.user) ||
    session.user.id !== expected.userId || !('tenantId' in session) || session.tenantId !== expected.tenantId) {
    throw new Error('Quiz browser session identity does not match the required persona and tenant.');
  }
}

/**
 * @param {import('playwright/test').Page} page
 * @param {QuizGradebookExpectation} expected
 * @param {number} [timeout]
 */
export async function expectQuizGradebookResult(page, expected, timeout = 60_000) {
  const heading = page.getByRole('heading', { name: expected.title, exact: true });
  await expect(heading).toBeVisible({ timeout });
  const row = page.getByRole('article').filter({ has: heading });
  await expect(row).toHaveCount(1, { timeout });
  await expect(row.locator('strong')).toHaveText(expected.withheld ? 'Graded, awaiting release' : expected.scoreLabel, { timeout });
  if (expected.feedback !== null) {
    const feedback = row.getByText(expected.feedback, { exact: true });
    if (expected.withheld) await expect(feedback).toHaveCount(0, { timeout });
    else await expect(feedback).toBeVisible({ timeout });
  }
}
