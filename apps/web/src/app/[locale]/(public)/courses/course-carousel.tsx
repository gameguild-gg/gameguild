'use client';

import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CourseArtwork } from '@/components/courses/course/course-artwork';
import { CourseFeature } from '@/components/courses/course/course-feature';
import type { CoursePick } from '@/components/courses/course-picks';

import { useFeaturedCarousel } from '../use-featured-carousel';

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';

export function CourseCarousel({ picks }: { picks: CoursePick[] }) {
  const t = useTranslations('courseCatalog');
  const {
    index: active,
    select,
    handlers,
    arrows,
    pagination,
  } = useFeaturedCarousel(
    picks,
    {
      title: t('featured'),
      previous: t('previous'),
      next: t('next'),
    },
    'full',
  );
  const current = picks[active];
  const stage = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusSelection = useRef(false);

  // The selection belongs to this history entry. A fresh visit starts at the first course.
  useEffect(() => {
    const entry = window.history.state as { featuredCourse?: unknown } | null;
    if (typeof entry?.featuredCourse !== 'string') return;
    const index = picks.findIndex((item) => item.slug === entry.featuredCourse);
    if (index < 0) return;
    const frame = requestAnimationFrame(() => {
      window.history.replaceState({ ...window.history.state, featuredCourse: null }, '');
      if (index === active) heading.current?.focus({ preventScroll: true });
      else {
        focusSelection.current = true;
        select(index);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [active, picks, select]);
  useEffect(() => {
    if (!focusSelection.current) return;
    focusSelection.current = false;
    heading.current?.focus({ preventScroll: true });
  }, [active]);

  if (!current) return null;
  const others = picks.filter((item) => item !== current);
  return (
    <section aria-label={t('featured')} aria-roledescription={t('carousel')} className="bg-guild-footer">
      <div ref={stage} className="relative touch-pan-y touch-pinch-zoom scroll-mt-16 lg:scroll-mt-20" {...handlers}>
        {arrows}
        <CourseFeature
          headingRef={heading}
          course={current}
          title={current.title}
          summary={current.summary}
          discipline={t('featuredLabel')}
          level={current.level}
        >
          <Link
            href={current.href}
            onClick={(event) => {
              if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              window.history.replaceState({ ...window.history.state, featuredCourse: current.slug }, '');
            }}
            className={`${focus} inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-guild-accent px-4 text-sm font-bold text-zinc-950 hover:bg-guild-hover active:bg-guild-pressed sm:px-6 sm:text-base`}
          >
            {t(current.preview ? 'viewPreview' : 'view')} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link
            href="/courses/all"
            className={`${focus} inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold hover:text-guild-accent sm:text-base`}
          >
            {t('browse')}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </CourseFeature>
        {pagination}
      </div>
      <div className="border-y border-white/10">
        <ul
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
            event.preventDefault();
            const direction = event.key === 'ArrowLeft' ? -1 : 1;
            const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
            const slot = buttons.indexOf(event.target as HTMLButtonElement);
            buttons[(slot + direction + buttons.length) % buttons.length]?.focus();
          }}
          className="mx-auto grid max-w-guild grid-cols-2 gap-x-4 gap-y-5 px-5 py-5 sm:grid-cols-4 sm:px-6 lg:gap-6 lg:px-8 lg:py-6"
        >
          {others.map((item, slot) => (
            <li key={slot}>
              <button
                type="button"
                className={`${focus} group flex w-full flex-col items-start gap-2 rounded-lg text-left`}
                onClick={(event) => {
                  focusSelection.current = event.detail === 0;
                  select(picks.indexOf(item));
                  if (stage.current && stage.current.getBoundingClientRect().top < 0) stage.current.scrollIntoView({ block: 'start' });
                }}
              >
                <span className="relative block aspect-[2.3] w-full overflow-hidden rounded-lg bg-guild-panel sm:aspect-[1.75] md:aspect-[2.1] xl:aspect-[2.5]">
                  <CourseArtwork slug={item.slug} thumbnail={item.thumbnail} wide />
                </span>
                <span>
                  <span className="block text-xs font-semibold text-guild-accent sm:text-sm">{item.level}</span>
                  <span className="mt-1 block min-h-[2lh] text-sm leading-tight min-[90rem]:min-h-[1lh] font-semibold tracking-tight text-balance underline-offset-4 group-hover:underline md:text-base xl:text-lg">
                    {item.title}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
