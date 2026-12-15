/** @file Checks homepage layout and keyboard navigation in both locales. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import { chromium } from 'playwright';

import { resolveChromiumExecutablePath } from './browser-executable.mjs';

const baseUrl = process.env.PUBLIC_E2E_BASE_URL ?? 'http://localhost:3011';
const cssBreakpoints = [
  360, 420, 460, 640, 768, 1024, 1120, 1280, 1472, 1536, 2045, 2400,
];
const representativeWidths = [
  320, 375, 390, 430, 568, 820, 844, 978, 1366, 1440, 1920, 2560, 3440,
  3840,
];
const breakpointWidths = cssBreakpoints.flatMap((width) => [
  width - 1, width, width + 1,
]);
const widths = [...new Set([...representativeWidths, ...breakpointWidths])]
  .toSorted((leftWidth, rightWidth) => leftWidth - rightWidth);

async function resize(page, width) {
  const height = width === 320 ? 568 : width === 568 ? 320 : width === 844 ? 390 : width < 768 ? 844 : width < 2400 ? 1080 : 2160;
  await page.setViewportSize({ width, height });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

function measureHome() {
  const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
  const onRow = (a, b) => Math.abs(rect(a).top - rect(b).top) < 2;
  const frame = rect('#projects');
  const header = rect('[data-public-masthead]');
  const hero = rect('main section[aria-roledescription]');
  const utilities = document.querySelector('footer a[href$="/sitemap"]').parentElement;
  const width = document.documentElement.clientWidth;
  const errors = [];
  function check(ok, label) {
    if (!ok) errors.push(label);
  }
  // The snap gallery may scroll horizontally. Its parent page must never do so.
  check(document.documentElement.scrollWidth <= width, 'document overflow');
  check(header.height === (width < 1024 ? 61 : 81), 'masthead wrapped');
  check(rect('header nav').width > 0 === width >= 1024, 'desktop navigation');
  check(rect('header button').width > 0 === width < 1024, 'mobile menu');
  check(Math.abs(hero.width - frame.width) < 3 && Math.abs(hero.x - frame.x) < 2, 'hero alignment');
  check(frame.width <= 1665 && Math.abs(frame.left + frame.right - width) < 2, 'centered frame');
  const ratio = rect('#projects li').width / rect('#projects ul').width;
  check(Math.abs(ratio - (width < 640 ? 0.89 : width < 768 ? 0.5 : 1 / 3)) < 0.01, 'gallery card width');
  check(rect('#guides ul').left > frame.left + 1 === width >= 768, 'guide columns');
  check(onRow('#opportunities li', '#opportunities li:nth-child(2)') === width >= 768, 'volunteer rows');
  check(onRow('#newsletter input', '#newsletter button') === width >= 640, 'newsletter stacking');
  check(rect('#newsletter input').width >= 175 && rect('#newsletter button').height >= 44, 'newsletter controls');
  check(rect('footer nav button').width > 0 === width < 640, 'footer disclosures');
  for (const link of utilities.querySelectorAll('a,button')) {
    const range = document.createRange();
    range.selectNodeContents(link);
    check(range.getBoundingClientRect().height < 32, 'wrapped utility ' + link.innerText);
  }
  return errors;
}

async function checkAnchor(page, id) {
  const trigger = page.locator('header button');
  const mobile = await trigger.isVisible();
  if (mobile) await trigger.press('Enter');
  const link = page.locator((mobile ? '[role="menu"]' : 'header nav') + ' a[href$="#' + id + '"]');
  await link.press('Enter');
  await page.waitForFunction(
    (id) =>
      location.hash === '#' + id &&
      document.activeElement === document.querySelector('#' + id + ' h2') &&
      document.activeElement.getBoundingClientRect().y >= document.querySelector('header').getBoundingClientRect().bottom &&
      document.activeElement.getBoundingClientRect().bottom < innerHeight,
    id,
  );
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate((id) => document.activeElement.closest('section')?.id === id, id), id + ' lost focus');
}

const browser = await chromium.launch({ executablePath: resolveChromiumExecutablePath({ exists: existsSync }) });
try {
  for (const [locale, path] of [
    ['en-US', '/'],
    ['pt-BR', '/pt-BR'],
  ]) {
    const page = await browser.newPage({
      baseURL: baseUrl,
      locale,
      reducedMotion: 'reduce',
      viewport: { width: 390, height: 844 },
    });
    await page.goto(path, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.locator('#projects nav button').last().waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const width of widths) {
      await resize(page, width);
      assert.deepEqual(await page.evaluate(measureHome), [], locale + ' at ' + width + 'px');
    }
    const dismiss = page.locator('main a[href$="/jobs"] + button');
    for (const show of [true, false]) {
      if (!show) {
        if (!(await dismiss.isVisible())) break;
        await resize(page, 320);
        await dismiss.press(locale === 'en-US' ? 'Space' : 'Enter');
        await dismiss.waitFor({ state: 'detached' });
        assert.equal(await page.evaluate(() => document.activeElement.id), 'featured-story-title');
        await page.keyboard.press('Tab');
        assert.ok(await page.evaluate(() => document.activeElement.matches('section[aria-roledescription] a')));
      }
      for (const width of [320, 390, 978, 1440]) {
        await resize(page, width);
        await checkAnchor(page, 'projects');
        await checkAnchor(page, 'guides');
      }
    }
    console.log(locale, widths.length, 'viewport checks and keyboard navigation passed');
    await page.close();
  }
} finally {
  await browser.close();
}
