import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fieldGuides } from './data';
import GuidePage, { generateMetadata } from './[slug]/page';

vi.mock('next/navigation', () => ({
  notFound() {
    throw new Error('404');
  },
}));
vi.mock('@/i18n/navigation', () => ({ Link: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a> }));
vi.mock('next-intl/server', () => ({ getTranslations: async () => (key: string) => key }));

describe('public field guides', () => {
  afterEach(cleanup);
  it.each(['en-US', 'pt-BR'])('offers a complete reading loop for %s', async (locale) => {
    const guides = fieldGuides(locale);
    expect(new Set(guides.map((g) => g.slug)).size).toBe(4);
    for (const [index, guide] of guides.entries()) {
      const props = { params: Promise.resolve({ locale, slug: guide.slug }) };
      const { unmount } = render(await GuidePage(props));
      expect(await generateMetadata(props)).toEqual({ title: guide.title, description: guide.intro });
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(guide.title);
      expect(screen.getAllByRole('listitem')).toHaveLength(guide.slug === 'launch' ? 4 : 3);
      expect(screen.getByText(guide.mistakes)).toBeInTheDocument();
      expect(screen.getByText(guide.exercise)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'backGuides' })).toHaveAttribute('href', '/#guides');
      expect(screen.getByRole('link', { name: /nextGuide/ })).toHaveAttribute('href', guides[(index + 1) % guides.length].href);
      unmount();
    }
  });
  it('returns not found for unknown guide URLs', async () => {
    const props = { params: Promise.resolve({ locale: 'en-US', slug: 'unknown' }) };
    await expect(GuidePage(props)).rejects.toThrow('404');
    await expect(generateMetadata(props)).rejects.toThrow('404');
  });
});
