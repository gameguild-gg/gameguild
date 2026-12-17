import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { expect, type Locator, type Page, type Request, type Route } from 'playwright/test';
import type { CodingNavigationEvidence, CodingAccessUiEvidence } from './coding-navigation-contracts.mts';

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

export interface CodingReviewActionTarget {
  readonly submissionId: string;
  readonly feedback: string;
  readonly score: number;
}

export function codingReviewActionMatches(
  request: Pick<Request, 'method' | 'headers' | 'postDataJSON'>, target: CodingReviewActionTarget,
): boolean {
  if (request.method() !== 'POST' || !request.headers()['next-action']) return false;
  try {
    const args: unknown = request.postDataJSON();
    if (!Array.isArray(args) || args.length !== 3 || args[0] !== target.submissionId || typeof args[2] !== 'string' || !args[2]) return false;
    const resolution: unknown = args[1];
    if (resolution === null || typeof resolution !== 'object' || !('schemaVersion' in resolution) || resolution.schemaVersion !== 1 ||
        !('feedback' in resolution) || resolution.feedback !== target.feedback || !('items' in resolution) ||
        !Array.isArray(resolution.items) || resolution.items.length !== 1) return false;
    const item: unknown = resolution.items[0];
    return item !== null && typeof item === 'object' && 'itemId' in item && item.itemId === 'code' && 'score' in item && item.score === target.score;
  } catch {
    return false;
  }
}

export async function submitCodingReviewerActionsTogether(
  pages: readonly [Page, Page], targets: readonly [CodingReviewActionTarget, CodingReviewActionTarget], timeoutMs = 30_000,
): Promise<{ requestsHeldBeforeForwarding: number; requestsForwarded: number; clientRequestsOverlapped: boolean }> {
  assert.notEqual(pages[0].context(), pages[1].context(), 'Competing review actions require two separate browser contexts.');
  assert.equal(pages[0].url(), pages[1].url(), 'Competing review actions must target the same frozen review URL.');
  assert.equal(targets[0].submissionId, targets[1].submissionId, 'Competing actions must review the same submission.');
  assert.equal(targets[0].score, targets[1].score, 'Competing actions must retain the same valid score.');
  assert.notEqual(targets[0].feedback, targets[1].feedback, 'Competing actions require distinct feedback.');
  const target = pages[0].url();
  const held = new Map<number, Route>();
  const forwarded = new Set<Route>();
  let duplicate = false;
  const handlers = pages.map((_, index) => async (route: Route): Promise<void> => {
    if (!codingReviewActionMatches(route.request(), targets[index])) { await route.fallback(); return; }
    if (held.has(index)) { duplicate = true; await route.abort('failed'); return; }
    held.set(index, route);
  });
  try {
    for (const [index, page] of pages.entries()) await page.route(target, handlers[index]);
    await Promise.all(pages.map(page => page.getByTestId('resolve-instructor-review').click({ timeout: timeoutMs })));
    await expect.poll(() => held.size, { timeout: timeoutMs, message: 'Both review actions must reach the barrier before forwarding.' }).toBe(2);
    assert.equal(duplicate, false, 'A reviewer dispatched an unexpected duplicate action.');
    const requestsHeldBeforeForwarding = held.size;
    const clientRequestsOverlapped = [...held.values()].every(route => route.request().timing().responseStart === -1);
    assert.equal(clientRequestsOverlapped, true, 'A competing request completed before the other action reached the barrier.');
    await Promise.all([...held.values()].map(async route => { forwarded.add(route); await route.continue(); }));
    return { requestsHeldBeforeForwarding, requestsForwarded: forwarded.size, clientRequestsOverlapped };
  } finally {
    for (const route of held.values()) if (!forwarded.has(route)) await route.abort('aborted');
    for (const [index, page] of pages.entries()) await page.unroute(target, handlers[index]);
  }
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

/** Monaco lines may exceed the viewport; its frame and a source token must be reachable. */
export async function assertCodingEditorReachable(editor: Locator): Promise<void> {
  await expect(editor).toBeVisible();
  await editor.scrollIntoViewIfNeeded();
  await expect.poll(() => editor.evaluate(element => {
    const bounds = element.getBoundingClientRect();
    return bounds.width > 0 && bounds.left >= -1 && bounds.right <= innerWidth + 1;
  }), { message: 'The reviewer editor frame is outside the viewport.' }).toBe(true);
  await assertCodingControlUnobscured(editor.locator('.view-line span span').first());
}

async function keyboardLink(page: Page, link: Locator, expected: string | readonly string[]): Promise<void> {
  const destinations = typeof expected === 'string' ? [expected] : expected;
  await expect(link).toHaveCount(1);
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

/** A streamed 200 is not a denial unless the actual forbidden boundary renders. */
export async function observeCodingUiDenial(page: Page, target: {
  readonly origin: string;
  readonly locale: Locale;
  readonly path: string;
  readonly enrollment: boolean;
  readonly privateMarkers: readonly string[];
}): Promise<Pick<CodingAccessUiEvidence, 'status' | 'denial' | 'destinationRetained' | 'denialVisible' | 'privateDataAbsent' | 'privateControlsAbsent'>> {
  const destinations = codingReviewerDestinations(target.origin, target.locale, target.path);
  const bodies: Promise<void>[] = [];
  let observedBody = false;
  let leaked = false;
  let unreadable = false;
  const scan = (request: Request) => {
    if (!['document', 'fetch', 'xhr'].includes(request.resourceType()) || new URL(request.url()).origin !== target.origin) return;
    bodies.push((async () => {
      const response = await request.response();
      if (!response || !/text\/html|text\/x-component|application\/json/.test(response.headers()['content-type'] ?? '')) return;
      const body = await response.text();
      observedBody = true;
      if (target.privateMarkers.some(marker => body.includes(marker))) leaked = true;
    })().catch(() => { unreadable = true; }));
  };
  page.on('requestfinished', scan);
  try {
    const response = await page.goto(`${target.origin}/${target.locale}${target.path}`, { waitUntil: 'load' });
    assert.ok(response, 'A known UI denial requires an actual document response.');
    const status = response.status();
    assert.ok(target.enrollment ? status === 200 : status === 200 || status === 403,
      `A known UI denial returned HTTP ${status}, not its enrollment/forbidden boundary.`);
    await expect(page).toHaveURL(url => destinations.includes(url.href));
    if (target.enrollment) {
      await expect(page.getByRole('heading', { name: 'Join this course', exact: true })).toBeVisible();
    } else {
      await expect(page.getByRole('heading', { name: /^(Access denied|403)$/ }).first()).toBeVisible();
      await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
    }
    await expect(page.locator('.monaco-editor, [data-coding-mode], [data-testid="code-grader-panel"], [data-testid="item-score-code"], [data-testid="release-result"], [data-testid="resolve-instructor-review"], [data-testid^="submission-row-"]')).toHaveCount(0);
    assert.ok(!target.privateMarkers.some(marker => (page.url()).includes(marker)), 'A denial URL disclosed protected material.');
    await expect.poll(() => observedBody, { message: 'The denial document was not observed.' }).toBe(true);
    await Promise.all(bodies);
    assert.equal(unreadable, false, 'A UI denial body could not be inspected.');
    assert.equal(leaked, false, 'A UI denial disclosed protected work or definition material.');
    return { status, denial: target.enrollment ? 'enrollment-required' : 'forbidden', destinationRetained: true,
      denialVisible: true, privateDataAbsent: true, privateControlsAbsent: true };
  } finally { page.off('requestfinished', scan); }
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
