import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { designStories } from '../stories/data';
import { Cover } from '../home/cover';

import { BlogPostCard } from '@/components/blogs/blog-post-card';
import { BLOG_INDEX_PATH } from '@/lib/blogs/seo';
import { getBlogIndex } from '@/lib/blogs/queries';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  path: BLOG_INDEX_PATH,
  title: 'Blog — GameGuild',
  description: 'Posts from the GameGuild community — tutorials, devlogs, and deep dives from working game developers.',
  twitterLargeCard: true,
});

interface BlogIndexPageProps {
  readonly searchParams: Promise<{ before?: string; beforeId?: string }>;
}

function cursorFromParams(searchParams: { before?: string; beforeId?: string }): { beforePublishedAt: string; beforeId: string } | undefined {
  return searchParams.before && searchParams.beforeId ? { beforePublishedAt: searchParams.before, beforeId: searchParams.beforeId } : undefined;
}

export default async function BlogIndexPage({ searchParams }: BlogIndexPageProps) {
  const params = await searchParams;
  const cursor = cursorFromParams(params);
  const [page, locale, t] = await Promise.all([getBlogIndex(cursor).catch(() => undefined), getLocale(), getTranslations('home')]);
  const items = page?.items ?? [];
  const last = items[items.length - 1];
  const nextCursor = page?.hasMore && last ? `?before=${encodeURIComponent(last.publishedAt ?? '')}&beforeId=${encodeURIComponent(last.id ?? '')}` : null;

  return (
    <main className="min-h-screen bg-guild-canvas text-white">
      <section className="border-b border-white/10">
        <div className="container mx-auto flex flex-col gap-4 px-4 py-16">
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">{t('stories')}</h1>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <h2 className="mb-7 text-3xl font-semibold tracking-tight">{t('communityPosts')}</h2>
        {items.length === 0 ? (
          <p className="text-zinc-300">{page ? t('noPosts') : t('unavailable')}</p>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((post) => (
                <BlogPostCard key={post.id} post={post} />
              ))}
            </div>
            {nextCursor ? (
              <div className="mt-10 flex justify-center">
                <Link
                  href={`${BLOG_INDEX_PATH}${nextCursor}`}
                  className="rounded-full border border-white/15 bg-white/5 px-6 py-2 text-sm text-white transition-colors hover:bg-white/10"
                >
                  {t('olderPosts')}
                </Link>
              </div>
            ) : null}
          </>
        )}
      </section>
      {!cursor && (
        <section className="container mx-auto px-4 pb-16">
          <h2 className="mb-7 text-3xl font-semibold tracking-tight">{t('designStories')}</h2>
          <div className="grid gap-8 sm:grid-cols-2">
            {designStories(locale).map((story) => (
              <Link key={story.slug} href={story.href} className="group rounded-xl focus-visible:outline-guild-accent">
                <div className="relative aspect-[2/1] overflow-hidden rounded-xl">
                  <Cover fallback={story.cover} sizes="(min-width:640px) 50vw, 100vw" />
                </div>
                <h3 className="mt-5 text-2xl font-semibold tracking-tight group-hover:underline">{story.title}</h3>
                <p className="mt-2 max-w-xl leading-relaxed text-zinc-300">{story.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
