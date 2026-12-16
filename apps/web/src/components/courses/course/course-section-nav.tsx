'use client';

import { ArrowUp, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export type CourseSection = 'overview' | 'curriculum' | 'exercise' | 'projects' | 'enrollment' | 'path' | 'faq' | 'more';
const focus = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-guild-accent';

export function CourseSectionNav({
  sections,
  title,
  preview = false,
  floating,
}: {
  sections: CourseSection[];
  title: string;
  preview?: boolean;
  floating?: ReactNode;
}) {
  const t = useTranslations('courseDetails.sections');
  const [showShortcut, setShowShortcut] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState(sections[0]);

  useEffect(() => {
    const bar = nav.current;
    if (!bar) return;
    const masthead = document.querySelector<HTMLElement>('[data-public-masthead]');
    const targets = sections.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const hero = document.getElementById('course-top');
    const enrollment = document.getElementById('enrollment');
    const enrollmentActions = enrollment?.querySelector('[data-enrollment-actions]');
    let pending = 0;
    const update = () => {
      pending = 0;
      const edge = bar.getBoundingClientRect().bottom + 32;
      let current = sections[0];
      for (const target of targets) {
        if (target.getBoundingClientRect().top > edge) break;
        current = target.id as CourseSection;
      }
      // Short final sections may never reach the top edge above the footer.
      if (Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight && window.scrollY > 0) {
        const requested = targets.find((target) => '#' + target.id === window.location.hash && target.getBoundingClientRect().top >= edge - 32);
        current = (requested?.id as CourseSection | undefined) ?? sections[sections.length - 1];
      }
      if (floating && enrollment && hero) {
        const rect = (enrollmentActions ?? enrollment).getBoundingClientRect();
        const mastheadBottom = masthead?.getBoundingClientRect().bottom ?? 0;
        const pastHero = hero.getBoundingClientRect().bottom <= mastheadBottom + 1;
        const onOffer = current === 'enrollment' || (rect.top < window.innerHeight && rect.bottom > edge);
        const inCourse = bar.getBoundingClientRect().top >= mastheadBottom - 1;
        setShowShortcut(pastHero && inCourse && !onOffer);
      }
      setActive(current);
    };
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(update);
    };
    const rail = bar.querySelector<HTMLElement>('[data-course-links]');
    const updateEdges = () => {
      if (!rail) return;
      rail.style.setProperty('--start', rail.scrollLeft > 1 ? '1.5rem' : '0px');
      rail.style.setProperty('--end', rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 1 ? '1.5rem' : '0px');
    };
    rail?.addEventListener('scroll', updateEdges, { passive: true });
    const measure = () => {
      updateEdges();
      const top = masthead?.offsetHeight ?? 0;
      bar.style.top = top + 'px';
      document.documentElement.style.setProperty('--course-scroll-offset', top + bar.offsetHeight + 16 + 'px');
      schedule();
    };
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : undefined;
    if (masthead) observer?.observe(masthead);
    observer?.observe(bar);
    if (bar.parentElement) observer?.observe(bar.parentElement);
    window.addEventListener('resize', schedule);
    for (const target of targets) observer?.observe(target);
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('hashchange', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
      rail?.removeEventListener('scroll', updateEdges);
      observer?.disconnect();
      cancelAnimationFrame(pending);
      document.documentElement.style.removeProperty('--course-scroll-offset');
    };
  }, [sections, floating]);

  useEffect(() => {
    const link = nav.current?.querySelector<HTMLElement>('[aria-current]');
    const list = link?.parentElement;
    if (!list || !link) return;
    const shift = link.getBoundingClientRect().left - list.getBoundingClientRect().left;
    const inset = 28;
    if (shift < inset) list.scrollLeft += shift - inset;
    else if (shift + link.offsetWidth > list.clientWidth - inset) list.scrollLeft += shift + link.offsetWidth - list.clientWidth + inset;
  }, [active]);

  if (sections.length < 2) return null;
  return (
    <>
      <nav
        ref={nav}
        data-course-nav
        aria-label={t('navigation')}
        className="sticky top-[61px] z-30 border-y border-white/10 bg-guild-panel text-sm font-semibold lg:top-[81px]"
      >
        <div className="mx-auto flex max-w-guild items-center justify-between gap-6 px-3 min-[23rem]:px-5 sm:px-6 lg:px-8">
          <div
            data-course-links
            style={{ maskImage: 'linear-gradient(to right, transparent, black var(--start, 0px), black calc(100% - var(--end, 0px)), transparent)' }}
            className="scrollbar-hide flex min-w-0 flex-1 scroll-px-7 items-center gap-x-4 overflow-x-auto text-[13px] whitespace-nowrap min-[24rem]:gap-x-6 min-[24rem]:text-sm sm:gap-x-5 sm:text-base min-[58rem]:gap-x-9"
          >
            {sections.map((id) => (
              <a
                key={id}
                className={
                  focus +
                  ' relative inline-flex min-h-12 shrink-0 items-center justify-center px-0.5 text-zinc-300 transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] hover:text-white aria-[current=location]:text-guild-accent aria-[current=location]:after:bg-guild-accent sm:min-h-14'
                }
                href={'#' + id}
                aria-current={active === id ? 'location' : undefined}
              >
                {t(id === 'curriculum' && preview ? 'previewTopics' : id)}
              </a>
            ))}
          </div>
          <a
            href="#course-top"
            aria-label={t('top')}
            className={
              focus + ' hidden min-h-11 max-w-[19%] items-center gap-3 truncate text-zinc-300 hover:text-guild-accent md:inline-flex min-[58rem]:max-w-[38%]'
            }
          >
            <span className="truncate">{title}</span>
            <ArrowUp aria-hidden="true" className="size-4 shrink-0" />
          </a>
        </div>
      </nav>
      {showShortcut && (
        <div data-course-shortcut className="fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] left-1/2 z-30 w-max max-w-[85vw] -translate-x-1/2">
          {floating}
        </div>
      )}
    </>
  );
}

export function OutlineToggle() {
  const t = useTranslations('courseDetails.sections');
  const control = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const outline = control.current?.closest('section');
    if (!outline) return;
    const sync = () => setExpanded(!outline.querySelector('details:not([open])'));
    outline.addEventListener('toggle', sync, true);
    sync();
    return () => outline.removeEventListener('toggle', sync, true);
  }, []);
  const Icon = expanded ? ChevronsDownUp : ChevronsUpDown;
  return (
    <button
      ref={control}
      type="button"
      aria-controls="course-modules"
      onClick={() => {
        control.current
          ?.closest('section')
          ?.querySelectorAll('details')
          .forEach((el) => {
            el.open = !expanded;
          });
        setExpanded(!expanded);
      }}
      className={
        focus +
        ' inline-flex min-h-11 items-center gap-2 rounded-lg px-1 text-sm font-semibold text-guild-accent hover:underline md:border md:border-white/15 md:bg-guild-canvas md:px-4 md:hover:border-guild-accent md:hover:no-underline'
      }
    >
      <Icon className="size-4" aria-hidden="true" />
      {t(expanded ? 'collapse' : 'expand')}
    </button>
  );
}
