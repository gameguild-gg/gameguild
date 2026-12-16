'use client';

import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { type ReactNode, useState, useSyncExternalStore } from 'react';
import { ArrowRight, Search, SlidersHorizontal } from 'lucide-react';
import { Input } from '@game-guild/ui/components/input';
import { NativeSelect, NativeSelectOption } from '@game-guild/ui/components/native-select';
import { Link } from '@/i18n/navigation';
import type { Program } from '@/lib/api/generated';
import { getCourseCategoryName, getCourseLevelConfig } from '@/lib/courses/services/course.service';
import { getCourseShowcase, getProgramForCourse, PUBLIC_PROGRAM_PACKAGES } from '@/lib/courses/public-programs';
import { courseSlug } from './course/course-image';
import type { CoursePick } from './course-picks';
import { CourseArtwork } from './course/course-artwork';

const subscribeToHydration = () => () => undefined;
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';
const selectStyle =
  'w-full min-w-0 [&_select]:h-11 [&_select]:rounded-xl [&_select]:border-white/15 [&_select]:bg-guild-panel [&_select]:text-base [&_select:focus-visible]:border-guild-accent [&_select:focus-visible]:ring-guild-accent/35';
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

function Catalog({
  initialCourses,
  previews,
  notice,
  initialCategory,
  initialProgram,
}: {
  initialCourses: Program[];
  previews: CoursePick[];
  notice?: ReactNode;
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
  function programName(program: ReturnType<typeof getProgramForCourse>) {
    if (!program) return undefined;
    const key = `programs.${program.area}`;
    return t.has(key) ? t(key) : program.shortTitle;
  }
  const published = initialCourses.flatMap((course) => {
    const slug = courseSlug(course);
    if (!slug) return [];
    const category = getCourseCategoryName(course.category);
    const categoryKey = filterKey(category);
    const translationKey = `categories.${categoryKey.replaceAll('-', '')}`;
    const categoryLabel = t.has(translationKey) ? t(translationKey) : category;
    const program = getProgramForCourse(slug);
    const programLabel = programName(program);
    disciplines.set(categoryKey, categoryLabel);
    const level = getCourseLevelConfig(course.difficulty).name;
    const levelKey = `levels.${level}`;
    const title = course.title?.trim() || t('untitled');
    const showcase = getCourseShowcase(slug);
    const outcome = slug === 'intro2gpro' ? home('introOutcome') : slug === 'ai4games' ? home('aiOutcome') : showcase?.projectResult || course.description;
    return [
      {
        course,
        preview: false,
        href: `/courses/${encodeURIComponent(slug)}`,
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

  const courses = [
    ...published,
    ...previews.map((course) => {
      const { slug, title, href, level, summary: outcome } = course;
      const categoryKey = slug === 'game-publishing' ? 'business' : slug === 'portfolio' ? 'design' : slug === 'ai4games' ? 'ai' : 'programming';
      const categoryLabel = t('categories.' + categoryKey);
      disciplines.set(categoryKey, categoryLabel);
      const program = getProgramForCourse(slug);
      const programLabel = programName(program);
      return {
        course,
        preview: true,
        slug,
        title,
        href,
        level,
        outcome,
        categoryKey,
        categoryLabel,
        program,
        programLabel,
        search: normalize([slug, title, categoryLabel, programLabel, outcome, level].join(' ')),
      };
    }),
  ];
  const programs = PUBLIC_PROGRAM_PACKAGES.filter((program) => courses.some((item) => item.program?.slug === program.slug));
  const [query, setQuery] = useState('');
  const [activeProgram, setActiveProgram] = useState(programs.find((program) => program.slug === initialProgram)?.slug ?? 'all');
  const [activeCategory, setActiveCategory] = useState(initialCategory && disciplines.has(filterKey(initialCategory)) ? filterKey(initialCategory) : 'all');

  const [filtersOpen, setFiltersOpen] = useState(activeProgram !== 'all' || activeCategory !== 'all');

  if (!courses.length) {
    return (
      <p id="courses-heading" className="col-span-full rounded-xl border border-white/10 bg-guild-panel px-5 py-7 text-zinc-200">
        {t('empty')}
      </p>
    );
  }

  const visible = courses.filter(
    (item) =>
      (activeProgram === 'all' || item.program?.slug === activeProgram) &&
      (activeCategory === 'all' || item.categoryKey === activeCategory) &&
      item.search.includes(normalize(query)),
  );
  const previewsOnly = visible.length > 0 && visible.every((item) => item.preview);
  const filtered = query.trim() !== '' || activeProgram !== 'all' || activeCategory !== 'all';
  function resetFilters() {
    setQuery('');
    setActiveProgram('all');
    setActiveCategory('all');
  }

  return (
    <div className="grid min-w-0 items-center gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-y-7">
      <h1 id="courses-heading" className="text-balance text-[1.625rem] leading-tight font-bold tracking-[-.035em] sm:text-4xl lg:text-[2.5rem]">
        {t('browse')}
      </h1>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:w-96">
        <div className="min-w-0">
          <label htmlFor="course-search" className="sr-only">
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
              className="h-11 rounded-xl border-white/15 bg-guild-panel pl-9 text-base text-white placeholder:text-zinc-300 disabled:opacity-100 focus-visible:border-guild-accent focus-visible:ring-guild-accent/35 dark:bg-guild-panel"
            />
          </div>
        </div>
        <button
          type="button"
          disabled={!interactive}
          aria-expanded={filtersOpen}
          aria-controls="course-filters"
          onClick={() => setFiltersOpen((value) => !value)}
          className={`${focus} inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-guild-panel px-3 text-sm font-semibold hover:border-guild-accent/60 aria-expanded:text-guild-accent`}
        >
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          {t('filters')}
        </button>
      </div>
      <div id="course-filters" className={`col-span-full gap-4 sm:grid-cols-2 md:w-full md:max-w-2xl md:justify-self-end ${filtersOpen ? 'grid' : 'hidden'}`}>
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
                {programName(program)}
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
      {notice}
      <div className={filtered || previewsOnly ? 'col-span-full flex flex-wrap items-center justify-between gap-x-3 text-sm' : 'sr-only'}>
        <p aria-live="polite" className="text-zinc-300">
          {t(previewsOnly ? 'previewCount' : 'resultCount', { count: visible.length })}
        </p>
        {filtered && visible.length > 0 && (
          <button type="button" onClick={resetFilters} className={`${focus} min-h-11 rounded-sm font-semibold text-guild-accent hover:underline`}>
            {t('reset')}
          </button>
        )}
      </div>
      {visible.length ? (
        <ul className="col-span-full divide-y divide-white/10 border-y border-white/10">
          {visible.map(({ course, slug, href, title, level, outcome, programLabel, categoryLabel }) => (
            <li key={slug} className="min-w-0">
              <Link
                href={href}
                aria-label={title}
                className={`${focus} group grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-sm py-4 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:gap-6 sm:py-6 lg:grid-cols-[10rem_minmax(0,1fr)_auto_auto] lg:gap-10`}
              >
                <div className="relative row-span-2 aspect-[4/3] overflow-hidden rounded-lg sm:aspect-video lg:row-auto">
                  <CourseArtwork slug={slug} thumbnail={course.thumbnail} />
                </div>
                <div>
                  <p className="hidden text-sm font-semibold text-guild-accent sm:block">{programLabel ?? categoryLabel}</p>
                  <h2 className="text-base leading-tight font-semibold tracking-tight text-balance underline-offset-4 [overflow-wrap:anywhere] group-hover:underline sm:mt-1 sm:text-xl lg:text-2xl">
                    {title}
                  </h2>
                  {outcome && <p className="mt-2 hidden max-w-[72ch] text-pretty text-zinc-300 [overflow-wrap:anywhere] lg:block">{outcome}</p>}
                </div>
                <p className="col-start-2 -mt-2 flex flex-wrap items-center gap-x-2 text-xs text-zinc-300 sm:text-sm lg:col-auto lg:mt-0 lg:text-base">
                  {level}
                  {typeof course.estimatedHours === 'number' && course.estimatedHours > 0 && (
                    <>
                      <span aria-hidden="true">·</span> {t('hours', { count: course.estimatedHours })}
                    </>
                  )}
                </p>
                <ArrowRight
                  aria-hidden="true"
                  className="col-start-3 row-span-2 row-start-1 size-4 text-guild-accent motion-safe:transition-transform motion-safe:group-hover:translate-x-1 sm:size-5 lg:col-auto lg:row-auto"
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="col-span-full rounded-xl border border-white/10 bg-guild-panel p-5">
          <p className="font-semibold">{t('noMatches')}</p>
          <p className="mt-1 text-sm text-zinc-300">{t('noMatchesHint')}</p>
          <button type="button" onClick={resetFilters} className={`${focus} mt-2 min-h-11 rounded-sm text-sm font-semibold text-guild-accent hover:underline`}>
            {t('clear')}
          </button>
        </div>
      )}
    </div>
  );
}

export function PublicCourseCatalog({ initialCourses, previews = [], notice }: { initialCourses: Program[]; previews?: CoursePick[]; notice?: ReactNode }) {
  const params = useSearchParams();
  const initialCategory = params?.get('category') ?? null;
  const initialProgram = params?.get('program') ?? null;
  return (
    <Catalog
      key={JSON.stringify([initialCategory, initialProgram])}
      initialCourses={initialCourses}
      previews={previews}
      notice={notice}
      initialCategory={initialCategory}
      initialProgram={initialProgram}
    />
  );
}
