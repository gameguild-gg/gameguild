import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { designStories } from './data';
import DesignStory, { generateMetadata } from './[slug]/page';
import BlogIndexPage from '../blogs/page';

vi.mock('next/navigation', () => ({
  notFound() {
    throw new Error('404');
  },
}));
vi.mock('@/i18n/navigation', () => ({ Link: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a> }));
vi.mock('next-intl/server', () => ({ getLocale: async () => 'en-US', getTranslations: async () => (key: string) => key }));
vi.mock('@/lib/blogs/queries', () => ({ getBlogIndex: vi.fn().mockResolvedValue({ items: [], hasMore: false }) }));
vi.mock('@/components/blogs/blog-post-card', () => ({ BlogPostCard: () => null }));

describe('design stories', () => {
  afterEach(cleanup);
  it.each(['en-US', 'pt-BR'])('provides localized reading and navigation in %s', async (locale) => {
    const entries = designStories(locale);
    expect(entries.length).toBeGreaterThanOrEqual(2);
    for (const [index, entry] of entries.entries()) {
      const props = { params: Promise.resolve({ locale, slug: entry.slug }) };
      const { unmount } = render(await DesignStory(props));
      expect(await generateMetadata(props)).toEqual({ title: entry.title, description: entry.summary });
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(entry.title);
      expect(screen.getByRole('link', { name: /nextStory/ })).toHaveAttribute('href', entries[(index + 1) % entries.length].href);
      expect(screen.getByRole('link', { name: 'stories' })).toHaveAttribute('href', '/blogs');
      unmount();
    }
  });
  it('returns a 404 for a missing story', async () => {
    const props = { params: Promise.resolve({ locale: 'en-US', slug: 'missing' }) };
    await expect(DesignStory(props)).rejects.toThrow('404');
    await expect(generateMetadata(props)).rejects.toThrow('404');
  });
  it('keeps the two editorial pieces discoverable when community posts are unavailable', async () => {
    const { getBlogIndex } = await import('@/lib/blogs/queries');
    vi.mocked(getBlogIndex).mockRejectedValueOnce(new Error('unavailable'));
    render(await BlogIndexPage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByText('unavailable')).toBeInTheDocument();
    for (const entry of designStories('en-US')) expect(screen.getByText(entry.title).closest('a')).toHaveAttribute('href', entry.href);
  });
});
