'use client';

import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import { ArrowRight, BookOpen, Search, SlidersHorizontal } from 'lucide-react';
import { Input } from '@game-guild/ui/components/input';
import { NativeSelect, NativeSelectOption } from '@game-guild/ui/components/native-select';
import { Link } from '@/i18n/navigation';
import type { Program } from '@/lib/api/generated';
import { getCourseCategoryName, getCourseLevelConfig } from '@/lib/courses/services/course.service';
import { getCourseShowcase, getProgramForCourse, PUBLIC_PROGRAM_PACKAGES } from '@/lib/courses/public-programs';
import { Cover } from '@/app/[locale]/(public)/home/cover';

const subscribeToHydration = () => () => undefined;
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';
const selectStyle =
  'w-full min-w-0 [&_select]:h-11 [&_select]:rounded-xl [&_select]:border-white/15 [&_select]:bg-guild-panel [&_select]:text-base [&_select:focus-visible]:border-guild-accent [&_select:focus-visible]:ring-guild-accent/35';
const courseArt = new Map([
  ['intro2gpro', '/assets/images/platform-jump.webp'],
  ['ai4games', '/assets/images/pathfinding.webp'],
]);

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();
}

function filterKey(value: string) {
  return normalize(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function courseSlug(course: Program) {
  const slug = course.slug?.trim();
  return slug && slug !== '.' && slug !== '..' && !/[/?#\\]/.test(slug) ? slug : undefined;
}

function courseImage(value: unknown) {
  if (typeof value !== 'string') return undefined;
  const path = value.trim();
  if (/^\/(?!\/)/.test(path)) return path;
  try {
    const url = new URL(path);
    if (url.protocol !== 'https:' || url.username || url.password || url.hostname === 'placehold.co' || url.pathname.endsWith('/placeholder.svg'))
      return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

function Catalog({
  initialCourses,
  initialCategory,
  initialProgram,
}: {
  initialCourses: Program[];
  initialCategory: string | null;
  initialProgram: string | null;
}) {
  const t = useTranslations('courseCatalog');
  const home = useTranslations('home');
  const interactive = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  const disciplines = new Map<string, string>();
  const courses = initialCourses.flatMap((course) => {
    const slug = courseSlug(course);
    if (!slug) return [];
    const category = getCourseCategoryName(course.category);
    const categoryKey = filterKey(category);
    const translationKey = `categories.${categoryKey.replaceAll('-', '')}`;
    const categoryLabel = t.has(translationKey) ? t(translationKey) : category;
    const program = getProgramForCourse(slug);
    const programKey = program ? `programs.${program.area}` : undefined;
    const programLabel = programKey && t.has(programKey) ? t(programKey) : program?.shortTitle;
    disciplines.set(categoryKey, categoryLabel);
    const level = getCourseLevelConfig(course.difficulty).name;
    const levelKey = `levels.${level}`;
    const title = course.title?.trim() || t('untitled');
    const showcase = getCourseShowcase(slug);
    const outcome = slug === 'intro2gpro' ? home('introOutcome') : slug === 'ai4games' ? home('aiOutcome') : showcase?.projectResult || course.description;
    return [
      {
        course,
        slug,
        categoryKey,
        categoryLabel,
        program,
        programLabel,
        title,
        outcome,
        level: t.has(levelKey) ? t(levelKey) : level,
        search: normalize(
          [title, course.description, outcome, slug, category, categoryLabel, program?.title, programLabel, showcase?.headline, ...(program?.tools ?? [])]
            .filter(Boolean)
            .join(' '),
        ),
      },
    ];
  });

  const programs = PUBLIC_PROGRAM_PACKAGES.filter((program) => courses.some((item) => item.program?.slug === program.slug));
  const [query, setQuery] = useState('');
  const [activeProgram, setActiveProgram] = useState(programs.find((program) => program.slug === initialProgram)?.slug ?? 'all');
  const [activeCategory, setActiveCategory] = useState(initialCategory && disciplines.has(filterKey(initialCategory)) ? filterKey(initialCategory) : 'all');

  const [filtersOpen, setFiltersOpen] = useState(activeProgram !== 'all' || activeCategory !== 'all');

  if (!courses.length) {
    return <p className="mt-5 rounded-xl border border-white/10 bg-guild-panel px-5 py-7 text-zinc-200">{t('empty')}</p>;
  }

  const visible = courses.filter(
    (item) =>
      (activeProgram === 'all' || item.program?.slug === activeProgram) &&
      (activeCategory === 'all' || item.categoryKey === activeCategory) &&
      item.search.includes(normalize(query)),
  );
  const filtered = query.trim() !== '' || activeProgram !== 'all' || activeCategory !== 'all';
  function resetFilters() {
    setQuery('');
    setActiveProgram('all');
    setActiveCategory('all');
  }

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 sm:mt-6 sm:grid-cols-1 lg:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor="course-search" className="sr-only mb-1.5 text-sm font-semibold sm:not-sr-only sm:block">
            {t('placeholder')}
          </label>
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
            <Input
              id="course-search"
              type="search"
              aria-label={t('search')}
              placeholder={t('placeholder')}
              value={query}
              disabled={!interactive}
              onChange={(event) => setQuery(event.target.value)}
              className="h-11 rounded-xl border-white/15 bg-guild-panel pl-9 text-base text-white placeholder:text-zinc-400 focus-visible:border-guild-accent focus-visible:ring-guild-accent/35 dark:bg-guild-panel"
            />
          </div>
        </div>
        <button
          type="button"
          disabled={!interactive}
          aria-expanded={filtersOpen}
          aria-controls="course-filters"
          onClick={() => setFiltersOpen((value) => !value)}
          className={`${focus} inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-guild-panel px-3 text-sm font-semibold sm:hidden`}
        >
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          {t('filters')}
        </button>
        <div id="course-filters" className={`col-span-full gap-3 sm:grid sm:grid-cols-2 lg:col-span-1 ${filtersOpen ? 'grid' : 'hidden'}`}>
          <div className="min-w-0">
            <label htmlFor="course-program" className="mb-1.5 block text-sm font-semibold">
              {t('program')}
            </label>
            <NativeSelect
              id="course-program"
              disabled={!interactive}
              value={activeProgram}
              onChange={(event) => setActiveProgram(event.target.value)}
              className={selectStyle}
            >
              <NativeSelectOption value="all">{t('allPrograms')}</NativeSelectOption>
              {programs.map((program) => (
                <NativeSelectOption key={program.slug} value={program.slug}>
                  {courses.find((item) => item.program?.slug === program.slug)?.programLabel ?? program.shortTitle}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          <div className="min-w-0">
            <label htmlFor="course-discipline" className="mb-1.5 block text-sm font-semibold">
              {t('discipline')}
            </label>
            <NativeSelect
              id="course-discipline"
              disabled={!interactive}
              value={activeCategory}
              onChange={(event) => setActiveCategory(event.target.value)}
              className={selectStyle}
            >
              <NativeSelectOption value="all">{t('allDisciplines')}</NativeSelectOption>
              {[...disciplines].map(([key, label]) => (
                <NativeSelectOption key={key} value={key}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </div>
      </div>
      <div className="mt-1 flex min-h-11 sm:mt-4 flex-wrap items-center justify-between gap-x-4 border-b border-white/10 pb-1 text-sm">
        <p aria-live="polite" className="text-zinc-300">
          {t('resultCount', { count: visible.length })}
        </p>
        {filtered && (
          <button type="button" onClick={resetFilters} className={`${focus} min-h-11 rounded-sm font-semibold text-guild-accent hover:underline`}>
            {t('reset')}
          </button>
        )}
      </div>
      {visible.length ? (
        <ul className="mt-3 grid gap-4 sm:mt-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
          {visible.map(({ course, slug, title, outcome, level, categoryLabel, programLabel }) => (
            <li key={course.id ?? slug} className="min-w-0">
              <Link
                href={`/courses/${encodeURIComponent(slug)}`}
                aria-label={title}
                className={`${focus} group grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)] items-center overflow-hidden rounded-xl border border-white/10 bg-guild-panel hover:border-guild-accent/50 sm:block`}
              >
                <div className="relative grid h-full min-h-28 place-items-center overflow-hidden bg-zinc-800 sm:aspect-video sm:h-auto sm:min-h-0">
                  <BookOpen aria-hidden="true" className="size-7 text-zinc-500 sm:size-10" />
                  <Cover src={courseImage(course.thumbnail)} fallback={courseArt.get(slug)} sizes="(min-width:1280px) 28vw, (min-width:640px) 46vw, 28vw" />
                </div>
                <div className="min-w-0 px-3 py-3 sm:p-5">
                  <p className="flex flex-wrap items-center gap-x-2 text-xs font-semibold text-guild-accent">
                    {level}
                    {typeof course.estimatedHours === 'number' && course.estimatedHours > 0 && (
                      <span className="text-zinc-400">{t('hours', { count: course.estimatedHours })}</span>
                    )}
                  </p>
                  <h3 className="mt-1 flex items-start justify-between gap-2 text-base leading-snug font-semibold tracking-tight group-hover:underline sm:text-xl">
                    <span className="[overflow-wrap:anywhere]">{title}</span>
                    <ArrowRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-guild-accent" />
                  </h3>
                  <p className="mt-1 text-xs leading-snug text-zinc-400 sm:mt-2 sm:text-sm">{programLabel ?? categoryLabel}</p>
                  {outcome && <p className="mt-3 hidden text-sm leading-relaxed text-zinc-300 sm:line-clamp-3">{outcome}</p>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5 rounded-xl border border-white/10 bg-guild-panel p-5">
          <p className="font-semibold">{t('noMatches')}</p>
          <p className="mt-1 text-sm text-zinc-300">{t('noMatchesHint')}</p>
          <button type="button" onClick={resetFilters} className={`${focus} mt-2 min-h-11 rounded-sm text-sm font-semibold text-guild-accent hover:underline`}>
            {t('clear')}
          </button>
        </div>
      )}
    </>
  );
}

export function PublicCourseCatalog({ initialCourses }: { initialCourses: Program[] }) {
  const params = useSearchParams();
  const initialCategory = params?.get('category') ?? null;
  const initialProgram = params?.get('program') ?? null;
  return (
    <Catalog
      key={JSON.stringify([initialCategory, initialProgram])}
      initialCourses={initialCourses}
      initialCategory={initialCategory}
      initialProgram={initialProgram}
    />
  );
}
