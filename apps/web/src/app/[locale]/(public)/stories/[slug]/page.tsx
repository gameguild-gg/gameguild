import { ArrowLeft, ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Cover } from '../../home/cover';
import { designStories } from '../data';

type Props = { params: Promise<{ locale: string; slug: string }> };

function findStory({ locale, slug }: { locale: string; slug: string }) {
  const entries = designStories(locale);
  const index = entries.findIndex((entry) => entry.slug === slug);
  if (index === -1) notFound();
  return { story: entries[index], next: entries[(index + 1) % entries.length] };
}

export async function generateMetadata({ params }: Props) {
  const { story } = findStory(await params);
  return { title: story.title, description: story.summary };
}

export default async function DesignStory({ params }: Props) {
  const [route, t] = await Promise.all([params, getTranslations('home')]);
  const { story, next } = findStory(route);
  return (
    <main className="bg-guild-canvas text-white">
      <article className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-14">
        <Link href="/blogs" className="inline-flex min-h-11 items-center gap-2 text-guild-accent hover:underline">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t('stories')}
        </Link>
        <header className="my-8 sm:my-12">
          <p className="text-sm font-semibold text-guild-accent">{t('design')}</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-balance sm:text-6xl">{story.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-zinc-300 sm:text-xl">{story.summary}</p>
        </header>
        <div className="relative aspect-[3/2] overflow-hidden rounded-xl sm:aspect-[2/1]">
          <Cover fallback={story.cover} featured />
        </div>
        <div className="mx-auto max-w-2xl">
          {story.sections.map(([heading, body]) => (
            <section key={heading} className="mt-10">
              <h2 className="text-2xl font-semibold tracking-tight">{heading}</h2>
              <p className="mt-3 text-lg leading-relaxed text-zinc-300">{body}</p>
            </section>
          ))}
          <Link href={next.href} className="mt-14 flex items-center justify-between gap-4 border-t border-white/15 py-8 hover:text-guild-accent">
            <div>
              <span className="text-sm font-medium text-guild-accent">{t('nextStory')}</span>
              <p className="mt-2 text-xl font-semibold">{next.title}</p>
            </div>
            <ArrowRight aria-hidden="true" className="size-6 shrink-0" />
          </Link>
        </div>
      </article>
    </main>
  );
}
