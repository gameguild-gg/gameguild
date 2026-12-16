/** @file Homepage layout and keyboard navigation across public locales. */
import { expect, test, type Page } from 'playwright/test';

const baseURL = process.env.PUBLIC_E2E_BASE_URL ?? 'http://localhost:3011';
const breakpoints = [360, 420, 460, 640, 768, 1024, 1120, 1280, 1472, 1536, 2045, 2400];
const typicalWidths = [
  320, 375, 390, 430, 568, 820, 844, 978, 1366, 1440, 1920, 2560, 3440, 3840,
];
const adjacentWidths = breakpoints.flatMap((width) => [width - 1, width, width + 1]);
const widths = [...new Set([...typicalWidths, ...adjacentWidths])].sort((a, b) => a - b);
const keyboardWidths = [320, 390, 978, 1440];

test.use({
  baseURL,
  reducedMotion: 'reduce',
  viewport: { width: 390, height: 844 },
  launchOptions: { executablePath: process.env.CODING_CYCLE_CHROMIUM_EXECUTABLE },
});

async function resize(page: Page, width: number) {
  let height = 2160;
  if (width === 320) height = 568;
  else if (width === 568) height = 320;
  else if (width === 844) height = 390;
  else if (width < 768) height = 844;
  else if (width < 2400) height = 1080;

  await page.setViewportSize({ width, height });
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  }));
}

function measureHome() {
  function element(selector: string) {
    const result = document.querySelector<HTMLElement>(selector);
    if (!result) throw new Error('Missing layout element: ' + selector);
    return result;
  }

  const rect = (selector: string) => element(selector).getBoundingClientRect();
  const onRow = (a: string, b: string) => Math.abs(rect(a).top - rect(b).top) < 2;
  const frame = rect('#projects');
  const header = rect('[data-public-masthead]');
  const hero = rect('main section[aria-roledescription]');
  const utilities = element('footer a[href$="/sitemap"]').parentElement;
  const width = document.documentElement.clientWidth;
  const desktopNav = width >= 1024;
  const twoColumns = width >= 768;
  const inlineNewsletter = width >= 640;
  const errors: string[] = [];

  function check(ok: boolean, label: string) {
    if (!ok) errors.push(label);
  }

  // The snap gallery can scroll horizontally within the page.
  check(document.documentElement.scrollWidth <= width, 'document overflow');
  check(header.height === (desktopNav ? 81 : 61), 'masthead wrapped');
  check((rect('header nav').width > 0) === desktopNav, 'desktop navigation');
  check((rect('header button').width > 0) === !desktopNav, 'mobile menu');
  check(Math.abs(hero.width - frame.width) < 3 && Math.abs(hero.x - frame.x) < 2, 'hero alignment');
  check(frame.width <= 1665 && Math.abs(frame.left + frame.right - width) < 2, 'centered frame');

  const ratio = rect('#projects li').width / rect('#projects ul').width;
  const expectedRatio = twoColumns ? 1 / 3 : inlineNewsletter ? 0.5 : 0.89;
  check(Math.abs(ratio - expectedRatio) < 0.01, 'gallery card width');
  check((rect('#guides ul').left > frame.left + 1) === twoColumns, 'guide columns');
  check(onRow('#opportunities li', '#opportunities li:nth-child(2)') === twoColumns, 'volunteer rows');
  check(onRow('#newsletter input', '#newsletter button') === inlineNewsletter, 'newsletter stacking');
  check(rect('#newsletter input').width >= 175 && rect('#newsletter button').height >= 44, 'newsletter controls');
  check((rect('footer nav button').width > 0) === !inlineNewsletter, 'footer disclosures');

  if (!utilities) throw new Error('Missing footer utilities');
  for (const control of utilities.querySelectorAll<HTMLElement>('a,button')) {
    const range = document.createRange();
    range.selectNodeContents(control);
    check(range.getBoundingClientRect().height < 32, 'wrapped utility ' + control.innerText);
  }
  return errors;
}

async function checkAnchor(page: Page, id: string) {
  const trigger = page.locator('header button');
  const mobile = await trigger.isVisible();
  if (mobile) await trigger.press('Enter');
  const navigation = page.locator(mobile ? '[role="menu"]' : 'header nav');
  await navigation.locator('a[href$="#' + id + '"]').press('Enter');

  const heading = page.locator('#' + id + ' h2');
  await expect(page).toHaveURL(new RegExp('#' + id + '$'));
  await expect(heading).toBeFocused();
  await expect.poll(async () => heading.evaluate((headingElement) => {
    const header = document.querySelector('header');
    const title = headingElement.getBoundingClientRect();
    return header !== null && title.top >= header.getBoundingClientRect().bottom &&
      title.bottom < window.innerHeight;
  })).toBe(true);
  await page.keyboard.press('Tab');
  await expect(page.locator('#' + id + ' :focus')).toBeVisible();
}

for (const { locale, path, dismissKey } of [
  { locale: 'en-US', path: '/', dismissKey: 'Space' },
  { locale: 'pt-BR', path: '/pt-BR', dismissKey: 'Enter' },
]) {
  test.describe('Homepage in ' + locale, () => {
    test.use({ locale });

    test('fits around responsive breakpoints and preserves keyboard navigation', async ({ page }) => {
      test.setTimeout(240_000);
      await page.goto(path, { waitUntil: 'domcontentloaded', timeout: 120_000 });
      await page.locator('#projects nav button').last().waitFor();
      await page.evaluate(() => document.fonts.ready);

      await test.step('Validate the layout at each viewport', async () => {
        for (const width of widths) {
          await resize(page, width);
          expect(await page.evaluate(measureHome), 'viewport ' + width + 'px').toEqual([]);
        }
      });

      const checkSectionLinks = async () => {
        for (const width of keyboardWidths) {
          await resize(page, width);
          await checkAnchor(page, 'projects');
          await checkAnchor(page, 'guides');
        }
      };

      await test.step('Reach Projects and Guides with the keyboard', checkSectionLinks);

      const dismiss = page.locator('main a[href$="/jobs"] + button');
      if (await dismiss.isVisible()) {
        await test.step('Dismiss the announcement and retest keyboard navigation', async () => {
          await resize(page, 320);
          await dismiss.press(dismissKey);
          await expect(dismiss).toHaveCount(0);
          await expect(page.locator('#featured-story-title')).toBeFocused();
          await page.keyboard.press('Tab');
          await expect(page.locator('section[aria-roledescription] a:focus')).toBeVisible();
          await checkSectionLinks();
        });
      }
    });
  });
}
