import { expect, type Locator, type Page } from 'playwright/test';
import { CODING_FEEDBACK_THEMES } from './coding-feedback-contracts.mts';

/** Exercise the host's existing root-class themes without persisting a user preference. */
export async function inCodingFeedbackThemes(page: Page, observe: (theme: 'light' | 'dark') => Promise<void>): Promise<void> {
  const previous = await page.evaluate(() => ({ dark: document.documentElement.classList.contains('dark'), scheme: document.documentElement.style.colorScheme }));
  try {
    for (const theme of CODING_FEEDBACK_THEMES) {
      await page.evaluate(value => {
        document.documentElement.classList.toggle('dark', value === 'dark');
        document.documentElement.style.colorScheme = value;
      }, theme);
      await observe(theme);
    }
  } finally {
    await page.evaluate(value => {
      document.documentElement.classList.toggle('dark', value.dark);
      document.documentElement.style.colorScheme = value.scheme;
    }, previous);
  }
}

export function codingTextContrast(foreground: readonly number[], background: readonly number[]): number {
  function luminance(channels: readonly number[]): number {
    if (channels.length !== 3 || channels.some(value => !Number.isFinite(value) || value < 0 || value > 255)) {
      throw new TypeError('Contrast requires three finite sRGB channels.');
    }
    const linear = channels.map(value => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  }
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/** Read actual painted colors; never assume a white background or parse OKLCH as RGB. */
export async function observeCodingTextContrast(locator: Locator): Promise<number> {
  await expect(locator).toBeVisible();
  const colors = await locator.evaluate(element => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Contrast observation requires browser color conversion.');
    const rgba = (color: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const pixel = context.getImageData(0, 0, 1, 1).data;
      return [pixel[0], pixel[1], pixel[2], pixel[3] / 255] as const;
    };
    const text = rgba(getComputedStyle(element).color);
    const background = [0, 0, 0];
    let alpha = 0;
    for (let ancestor: Element | null = element; ancestor; ancestor = ancestor.parentElement) {
      const style = getComputedStyle(ancestor);
      if (style.backgroundImage !== 'none' || Number(style.opacity) !== 1 || style.filter !== 'none' || style.mixBlendMode !== 'normal') {
        throw new Error('Contrast observation does not support layered images, filters, opacity or blending.');
      }
      if (alpha < 1) {
        const color = rgba(style.backgroundColor);
        const contribution = color[3] * (1 - alpha);
        for (let index = 0; index < 3; index++) background[index] = background[index] + color[index] * contribution;
        alpha += contribution;
      }
    }
    if (alpha < 1) throw new Error('Contrast observation requires an opaque ancestor background.');
    return { foreground: background.map((value, index) => text[index] * text[3] + value * (1 - text[3])), background };
  });
  return codingTextContrast(colors.foreground, colors.background);
}
