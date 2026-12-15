import { ArrowDown, ArrowRight, ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { previewCovers, type PreviewSlug } from '../course-picks';
import { CourseArtwork } from './course-artwork';
import { CourseFeature } from './course-feature';
import { CoursePractice, LearningPathLink, detailAnchor, detailFocus, detailHeading, detailSummary } from './course-practice';

function MorePreviews({ current }: { current: PreviewSlug }) {
  const t = useTranslations('courseDetails');
  const catalog = useTranslations('courseCatalog');
  const covers = Object.entries(previewCovers);
  const index = covers.findIndex(([slug]) => slug === current);
  const others = [...covers.slice(index + 1), ...covers.slice(0, index)].slice(0, 3);
  if (!others.length) return null;
  return (
    <section aria-labelledby="more-previews" className="mt-10 border-t border-white/10 pt-8 lg:mt-16 lg:pt-12">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 sm:mb-6">
        <h2 id="more-previews" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t('morePreviews')}
        </h2>
        <Link href="/courses/all" className={detailFocus + ' inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-guild-accent hover:underline'}>
          {catalog('browse')} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <ul className="grid gap-5 sm:grid-cols-3 lg:gap-8">
        {others.map(([slug, thumbnail]) => (
          <li key={slug}>
            <Link href={'/courses/preview/' + slug} className={detailFocus + ' group flex items-center gap-4 sm:flex-col sm:items-start'}>
              <span className="relative aspect-[1.4] w-[33%] shrink-0 overflow-hidden rounded-xl sm:aspect-[2.25] sm:w-full">
                <CourseArtwork slug={slug} thumbnail={thumbnail} card />
              </span>
              <span className="flex flex-1 items-start justify-between gap-2 font-semibold tracking-tight text-balance group-hover:text-guild-accent sm:w-full sm:text-lg lg:text-xl">
                {catalog('previews.' + slug + '.title')} <ArrowRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-guild-accent lg:size-5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CoursePreview({ slug, retryHref }: { slug: PreviewSlug; retryHref?: string }) {
  const catalog = useTranslations('courseCatalog');
  const t = useTranslations('courseDetails');
  const key = 'previews.' + slug;
  const sections = 'practice.' + slug + '.sections.';
  const topics = catalog.raw(key + '.topics') as string[];
  return (
    <div className="[overflow-wrap:anywhere]">
      <CourseFeature
        detail
        course={{ slug, thumbnail: previewCovers[slug] }}
        title={catalog(key + '.title')}
        discipline={catalog('preview')}
        summary={catalog(key + '.summary')}
      >
        <a
          href="#curriculum"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-guild-accent px-4 text-sm font-bold text-zinc-950 hover:bg-guild-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent sm:px-6 sm:text-base"
        >
          {t('outlineAction')} <ArrowDown aria-hidden="true" className="size-4" />
        </a>
        <a href="#exercise" className={detailFocus + ' inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:text-guild-accent sm:text-base'}>
          {t('practiceAction')} <ArrowDown aria-hidden="true" className="size-4" />
        </a>
        <p className="basis-full pt-1 text-sm text-zinc-300">
          {retryHref ? (
            <>
              {t('offline')}{' '}
              <a href={retryHref} className={detailFocus + ' font-semibold text-guild-accent underline underline-offset-4'}>
                {catalog('retry')}
              </a>
            </>
          ) : (
            catalog('previewNotice')
          )}
        </p>
      </CourseFeature>
      <div className="mx-auto max-w-guild px-5 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-10 lg:gap-16 xl:gap-24">
          <section id="curriculum" tabIndex={-1} aria-labelledby="outline-title" className={detailAnchor}>
            <h2 id="outline-title" className={detailHeading}>
              {t('curriculum')}
            </h2>
            <ol className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {topics.map((topic, index) => (
                <li key={topic}>
                  <details open={index === 0} className="group">
                    <summary className={detailSummary}>
                      <span aria-hidden="true" className="w-6 shrink-0 text-sm font-bold text-guild-accent tabular-nums">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="flex-1 leading-snug text-balance lg:text-xl">{t(sections + index + '.title')}</span>
                      <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-guild-accent group-open:rotate-180" />
                    </summary>
                    <div className="max-w-prose space-y-2 pb-6 leading-relaxed sm:pl-9 lg:text-lg">
                      <p className="font-medium text-zinc-100">{topic}</p>
                      <p className="text-pretty text-zinc-300">{t(sections + index + '.example')}</p>
                    </div>
                  </details>
                </li>
              ))}
            </ol>
            {(slug === 'intro2gpro' || slug === 'ai4games') && (
              <div className="mt-6">
                <h3 className="text-xl font-semibold tracking-tight">{t('prerequisites')}</h3>
                <p className="mt-2 mb-1 leading-relaxed whitespace-pre-line text-zinc-300">{t(slug + '.prerequisites')}</p>
                <LearningPathLink slug={slug} />
              </div>
            )}
          </section>
          <CoursePractice slug={slug} />
        </div>
        <MorePreviews current={slug} />
      </div>
    </div>
  );
}
