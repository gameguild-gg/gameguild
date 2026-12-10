// @ts-check
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium } from 'playwright/test';
import { codingTextContrast, inCodingFeedbackThemes, observeCodingTextContrast } from './coding-feedback-browser-support.mts';

test('B2 contrast observer checks finite sRGB, symmetry and known contrast bounds', () => {
  assert.equal(codingTextContrast([0, 0, 0], [255, 255, 255]), 21);
  assert.equal(codingTextContrast([255, 255, 255], [0, 0, 0]), 21);
  assert.equal(codingTextContrast([70, 100, 200], [70, 100, 200]), 1);
  for (const channels of [[], [0, 0], [-1, 0, 0], [0, NaN, 0], [0, 0, Infinity], [256, 0, 0]]) {
    assert.throws(() => codingTextContrast(channels, [255, 255, 255]), /sRGB/);
    assert.throws(() => codingTextContrast([0, 0, 0], channels), /sRGB/);
  }
});

test('B2 actual learner stylesheet retains both host themes and the standalone dark fallback', async () => {
  const css = await readFile(new URL('../../../packages/features/coding-surface/src/learner-solving.css', import.meta.url), 'utf8');
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    for (const theme of ['light', 'dark', 'standalone']) {
      const variables = theme === 'standalone' ? '' : `--background: ${theme === 'light' ? '#fff' : '#09090b'}; --foreground: ${theme === 'light' ? '#0a0a0a' : '#fafafa'}`;
      await page.setContent(`<html class="${theme}"><head><style>${css}</style></head>
        <body><div class="cs-solver" style="${variables}">
          <section class="cs-practice-result" data-outcome="passed"><h3>Matches expectation</h3></section>
          <section class="cs-practice-result" data-outcome="failed"><h3>Does not match expectation</h3></section>
          <p class="cs-practice-stale">Outdated case result. Code or cases changed.</p>
        </div></body></html>`);
      for (const selector of ['[data-outcome="passed"] h3', '[data-outcome="failed"] h3', '.cs-practice-stale']) {
        const ratio = await observeCodingTextContrast(page.locator(selector));
        assert.ok(ratio >= 4.5, `${theme} ${selector}: observed ${ratio.toFixed(2)}:1, required 4.5:1.`);
      }
    }
    await page.setContent('<body><p style="background: white; color: black; opacity: 0.5">Unsupported blending</p></body>');
    await assert.rejects(() => observeCodingTextContrast(page.locator('p')), /opacity/);
    await page.setContent('<body style="background: rgb(255 255 255)"><section style="background: rgb(0 0 0 / 50%)"><p style="color: black">Composited text</p></section></body>');
    assert.ok(await observeCodingTextContrast(page.locator('p')) > 5);
    await page.setContent('<html class="dark retained-class" style="color-scheme: dark"><body>Theme control</body></html>');
    await assert.rejects(() => inCodingFeedbackThemes(page, async theme => {
      assert.equal(theme, 'light');
      assert.equal(await page.locator('html').evaluate(element => element.classList.contains('dark')), false);
      throw new Error('Synthetic observation failure');
    }), /Synthetic observation/);
    assert.equal(await page.locator('html').getAttribute('class'), 'retained-class dark');
    assert.equal(await page.locator('html').evaluate(element => element.style.colorScheme), 'dark');
  } finally { await browser.close(); }
});

test('B2 actual workbench failure message is readable in both themes and standalone', async () => {
  const source = await readFile(new URL('../../../packages/features/coding-surface/src/coding-workbench.tsx', import.meta.url), 'utf8');
  const match = /const workbenchStyles = `([^`]*)`;/.exec(source);
  assert.ok(match, 'The control must read the actual literal workbench stylesheet.');
  const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true });
  try {
    const page = await browser.newPage();
    for (const theme of ['light', 'dark', 'standalone']) {
      const variables = theme === 'standalone' ? '' : `--background: ${theme === 'light' ? '#fff' : '#09090b'}; --foreground: ${theme === 'light' ? '#0a0a0a' : '#fafafa'}`;
      await page.setContent(`<html class="${theme}"><head><style>${match[1]}</style></head><body>
        <section class="gg-coding-workbench" style="${variables}"><div class="gg-coding-retained-source">
          <p role="alert" class="gg-coding-error">Code editor could not load. Your files are retained.</p>
        </div></section></body></html>`);
      const contrast = await observeCodingTextContrast(page.getByRole('alert'));
      assert.ok(contrast >= 4.5, `${theme} workbench error: observed ${contrast}:1, required 4.5:1.`);
    }
  } finally { await browser.close(); }
});
