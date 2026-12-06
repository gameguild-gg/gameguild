import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { expect, type Locator, type Page } from 'playwright/test';
import type { CodingNavigationEvidence } from './coding-navigation-contracts.mts';

// Native require(ESM) loads the existing TS helper without changing the web package's module type.
const { buildDashboardCoursePath, getCourseLookupSlug } = createRequire(import.meta.url)('../src/lib/learning/course-route.ts') as typeof import('../src/lib/learning/course-route');

type Locale = CodingNavigationEvidence['locale'];
interface Target {
  readonly origin: string;
  readonly courseSlug: string;
  readonly assessmentId: string;
  readonly family: CodingNavigationEvidence['family'];
  readonly locale: Locale;
}

export function codingLocalePath(locale: Locale, path: string): string {
  return locale === 'pt-BR' ? `/pt-BR${path}` : path;
}

/** A visible control must also be hit-testable in the current viewport. */
export async function assertCodingControlUnobscured(control: Locator): Promise<void> {
  await expect(control).toBeVisible();
  await control.scrollIntoViewIfNeeded();
  await expect.poll(() => control.evaluate(element => {
    const bounds = element.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false;
    const hit = document.elementFromPoint(x, y);
    return hit !== null && (element === hit || element.contains(hit));
  }), { message: 'The coding control is covered or outside the viewport.' }).toBe(true);
}

async function keyboardLink(page: Page, link: Locator, expected: string | readonly string[]): Promise<void> {
  const destinations = typeof expected === 'string' ? [expected] : expected;
  await assertCodingControlUnobscured(link);
  const href = await link.getAttribute('href');
  assert.ok(href && new URL(href, page.url()).origin === new URL(destinations[0]).origin, 'Natural navigation cannot leave the local application.');
  await link.focus();
  await expect(link).toBeFocused();
  await link.press('Enter');
  await expect(page).toHaveURL(url => destinations.includes(url.href), { timeout: 120_000 });
}

export async function learnerCodingNavigation(page: Page, target: Target): Promise<CodingNavigationEvidence> {
  const route = (path: string) => `${target.origin}${codingLocalePath(target.locale, path)}`;
  const course = `/learn/courses/${target.courseSlug}`;
  const activity = `${course}/activities/assessment-${target.assessmentId}`;
  await page.goto(route('/learn/courses'), { waitUntil: 'load' });
  await expect(page.getByRole('heading', { name: 'My courses', exact: true })).toBeVisible();
  await keyboardLink(page, page.locator(`a[href="${codingLocalePath(target.locale, course)}"]`), route(course));
  await keyboardLink(page, page.getByRole('navigation', { name: 'Course navigation' }).getByRole('link', { name: 'Activities', exact: true }), route(`${course}/activities`));
  await expect(page.getByRole('heading', { name: 'Assignments and activities', exact: true })).toBeVisible();
  const link = page.locator(`a[href="${codingLocalePath(target.locale, activity)}"]`);
  await keyboardLink(page, link, route(activity));
  await expect(page.getByRole('region', { name: 'Coding solving workspace' })).toBeVisible();
  await keyboardLink(page, page.getByRole('link', { name: 'All activities', exact: true }), route(`${course}/activities`));
  await expect(page.getByRole('heading', { name: 'Assignments and activities', exact: true })).toBeVisible();
  await keyboardLink(page, page.locator(`a[href="${codingLocalePath(target.locale, activity)}"]`), route(activity));
  await expect(page.getByRole('region', { name: 'Coding solving workspace' })).toBeVisible();
  return { family: target.family, locale: target.locale, route: 'learner', listLinkActivated: true,
    destinationObserved: true, keyboardActivated: true, contextPreserved: true, returnedToList: true };
}

/** next-intl explicitly prefixes locale-prop links, including the default locale. */
export function codingReviewerDestinations(origin: string, locale: Locale, path: string): readonly string[] {
  return locale === 'en-US' ? [`${origin}${path}`, `${origin}/en-US${path}`] : [`${origin}/pt-BR${path}`];
}

export function resolveCodingReviewerCourse(href: string, expected: Pick<Target, 'origin' | 'locale' | 'courseSlug'>): string {
  const url = new URL(href);
  const route = /^\/(?:(en-US|pt-BR)\/)?workspace\/learning\/courses\/([^/]+)\/overview$/.exec(url.pathname);
  assert.ok(url.origin === expected.origin && !url.search && !url.hash && route, 'Reviewer entry must resolve to the known local course overview.');
  assert.equal(route[1] ?? 'en-US', expected.locale, 'Reviewer entry changed the actual locale.');
  const courseParam = decodeURIComponent(route[2]);
  assert.ok(!courseParam.includes('/') && !courseParam.includes('\\'), 'A course route parameter cannot contain path separators.');
  assert.equal(getCourseLookupSlug(courseParam), expected.courseSlug, 'Reviewer entry resolved another course.');
  return courseParam;
}

export async function reviewerCodingListNavigation(page: Page, target: Target): Promise<{ readonly courseParam: string; readonly submissions: string }> {
  await page.goto(`${target.origin}/${target.locale}${buildDashboardCoursePath(target.courseSlug)}`, { waitUntil: 'load' });
  await page.waitForURL(url => url.pathname.endsWith('/overview'), { waitUntil: 'load', timeout: 120_000 });
  const courseParam = resolveCodingReviewerCourse(page.url(), target);
  const route = (path: string) => codingReviewerDestinations(target.origin, target.locale, path);
  const course = buildDashboardCoursePath(courseParam);
  const submissions = `${course}/assessments/${target.assessmentId}/submissions`;
  await keyboardLink(page, page.getByRole('link', { name: 'Assessments', exact: true }), route(`${course}/assessments`));
  await keyboardLink(page, page.getByTestId(`grade-link-${target.assessmentId}`), route(submissions));
  await expect(page.getByRole('heading', { name: 'Submissions', exact: true })).toBeVisible();
  return { courseParam, submissions };
}

export async function reviewerCodingNavigation(page: Page, target: Target & { readonly submissionId: string }): Promise<CodingNavigationEvidence> {
  const { courseParam, submissions } = await reviewerCodingListNavigation(page, target);
  const route = (path: string) => codingReviewerDestinations(target.origin, target.locale, path);
  const grader = `/speedgrader/assessments/${target.assessmentId}?course=${encodeURIComponent(courseParam)}&submission=${target.submissionId}`;
  await keyboardLink(page, page.getByTestId(`submission-grade-link-${target.submissionId}`), route(grader));
  await expect(page.getByTestId('code-grader-panel')).toBeVisible({ timeout: 120_000 });
  await keyboardLink(page, page.getByRole('link', { name: 'Back to submissions', exact: true }), route(submissions));
  await expect(page.getByTestId(`submission-row-${target.submissionId}`)).toBeVisible();
  await keyboardLink(page, page.getByTestId(`submission-grade-link-${target.submissionId}`), route(grader));
  await expect(page.getByTestId('code-grader-panel')).toBeVisible({ timeout: 120_000 });
  return { family: target.family, locale: target.locale, route: 'reviewer', listLinkActivated: true,
    destinationObserved: true, keyboardActivated: true, contextPreserved: true, returnedToList: true };
}

export async function selectCodingHostTheme(page: Page, theme: 'light' | 'dark'): Promise<void> {
  await expect(page.locator('[data-learning-ready="true"]')).toBeVisible();
  await page.getByRole('button', { name: 'Toggle theme', exact: true }).click();
  const saved = page.waitForResponse(response => response.request().method() === 'POST' &&
    Boolean(response.request().headers()['next-action']) && new URL(response.url()).pathname === new URL(page.url()).pathname);
  const [response] = await Promise.all([saved, page.getByRole('menuitem', { name: theme === 'dark' ? 'Dark' : 'Light', exact: true }).click()]);
  assert.equal(response.status(), 200, 'The supported theme action must complete successfully.');
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(theme === 'dark');
}

export async function checkCodingMobileNavigation(page: Page): Promise<void> {
  const button = page.getByRole('button', { name: 'Toggle navigation', exact: true });
  await assertCodingControlUnobscured(button);
  await button.focus();
  await button.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'GameGuild Learning', exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'My courses', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
}
