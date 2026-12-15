'use client';

import { useEffect, useState, useRef } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CourseArtwork } from '@/components/courses/course/course-artwork';
import { CourseFeature } from '@/components/courses/course/course-feature';
import type { CoursePick } from '@/components/courses/course-picks';

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';
const control = focus + ' grid size-11 shrink-0 place-items-center rounded-full text-white hover:bg-white/10 hover:text-guild-accent';

export function CourseCarousel({ picks }: { picks: CoursePick[] }) {
  const t = useTranslations('courseCatalog');
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reduced, setReduced] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusSelection = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const current = picks[active] ?? picks[0];
  const playing = !paused && !reduced;
  const rotate = playing && !hovered && picks.length > 1;

  useEffect(() => {
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!motion) return;
    const sync = () => setReduced(motion.matches);
    sync();
    motion.addEventListener('change', sync);
    return () => motion.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    if (!rotate) return;
    const timer = window.setInterval(() => {
      const bounds = stage.current?.getBoundingClientRect();
      if (!document.hidden && bounds && bounds.top > -80 && bounds.bottom > 0) setActive((value) => (value + 1) % picks.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [rotate, picks.length]);

  useEffect(() => {
    if (!focusSelection.current) return;
    focusSelection.current = false;
    heading.current?.focus({ preventScroll: true });
  }, [active]);

  function choose(index: number) {
    setPaused(true);
    setActive((index + picks.length) % picks.length);
  }
  if (!current) return null;
  const others = picks.filter((item) => item !== current);
  return (
    <section
      aria-label={t('featured')}
      aria-roledescription={t('carousel')}
      className="bg-guild-footer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (event.target.matches(':focus-visible')) setPaused(true);
      }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const direction = event.key === 'ArrowLeft' ? -1 : 1;
        if (stage.current?.contains(event.target as Node)) {
          choose(active + direction);
        } else {
          const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('li button'));
          const slot = buttons.indexOf(event.target as HTMLButtonElement);
          buttons[(slot + direction + buttons.length) % buttons.length]?.focus();
        }
      }}
    >
      <div
        ref={stage}
        className="relative scroll-mt-16 lg:scroll-mt-20"
        onTouchStart={(event) => {
          const point = event.touches[0];
          touch.current = { x: point.clientX, y: point.clientY };
        }}
        onTouchEnd={(event) => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const end = event.changedTouches[0],
            dx = start.x - end.clientX;
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(start.y - end.clientY) * 1.5) choose(active + (dx > 0 ? 1 : -1));
        }}
      >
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
        <div className="absolute inset-x-0 bottom-1 mx-auto flex max-w-guild items-center gap-1 px-3 sm:bottom-3 sm:px-4 lg:px-6">
          <button type="button" aria-label={t('previous')} onClick={() => choose(active - 1)} className={control}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <span className="flex items-center gap-3 text-sm font-medium tabular-nums" aria-hidden="true">
            {String(active + 1).padStart(2, '0')}
            <span className="h-1 w-20 overflow-hidden rounded-full bg-white/25 sm:w-28">
              <span
                className="block h-full rounded-full bg-guild-accent motion-safe:transition-transform"
                style={{ width: 100 / picks.length + '%', transform: 'translateX(' + active * 100 + '%)' }}
              />
            </span>
            {String(picks.length).padStart(2, '0')}
          </span>
          <button type="button" aria-label={t('next')} onClick={() => choose(active + 1)} className={control}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={control}
            aria-label={t(playing ? 'pause' : 'play')}
            onClick={() => {
              setPaused(playing);
              setReduced(false);
              setHovered(false);
            }}
          >
            {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          </button>
          <span aria-live={rotate ? 'off' : 'polite'} aria-atomic="true" className="sr-only">
            {current.title}
          </span>
        </div>
      </div>
      <div className="border-y border-white/10">
        <ul className="mx-auto grid max-w-guild grid-cols-2 gap-x-4 gap-y-5 px-5 py-5 sm:grid-cols-4 sm:px-6 lg:gap-6 lg:px-8 lg:py-6">
          {others.map((item, slot) => (
            <li key={slot}>
              <button
                type="button"
                className={`${focus} group flex w-full flex-col items-start gap-2 rounded-lg text-left`}
                onClick={(event) => {
                  focusSelection.current = event.detail === 0;
                  choose(picks.indexOf(item));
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
