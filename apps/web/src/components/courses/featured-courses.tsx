import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Program } from '@/lib/api/generated';
import { getCourseLevelConfig } from '@/lib/courses/services/course.service';
import { CourseArtwork } from './course/course-artwork';
import { courseSlug } from './course/course-image';

export function FeaturedCourses({ courses, current }: { courses: Program[]; current?: string }) {
  const t = useTranslations('courseCatalog');
  const seen = new Set([current]);
  const featured = courses
    .flatMap((course) => {
      const slug = courseSlug(course);
      if (!slug || seen.has(slug) || !course.title?.trim()) return [];
      seen.add(slug);
      return [{ course, slug }];
    })
    .slice(0, 3);
  if (!featured.length) return null;
  const columns = featured.length === 3 ? 'md:grid-cols-3' : featured.length === 2 ? 'sm:grid-cols-2' : '';
  return (
    <section className="relative border-y border-white/10 bg-guild-footer" aria-labelledby="featured-courses-heading">
      <h2 id="featured-courses-heading" className="sr-only">
        {current ? t('otherFeatured') : t('featured')}
      </h2>
      <div className="mx-auto flex max-w-guild items-center justify-between gap-4 px-5 py-2 sm:px-6 sm:py-5 lg:px-8">
        <ul className={`grid min-w-0 flex-1 gap-x-6 divide-y divide-white/10 ${columns} ${featured.length === 3 ? 'md:divide-y-0' : 'sm:divide-y-0'}`}>
          {featured.map(({ course, slug }) => {
            const level = getCourseLevelConfig(course.difficulty).name;
            return (
              <li key={slug} className="min-w-0">
                <Link
                  href={`/courses/${encodeURIComponent(slug)}`}
                  className="group flex h-full items-center gap-3 rounded-lg py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent sm:gap-4 md:py-0"
                >
                  <div className="relative aspect-video w-[28%] max-w-36 shrink-0 overflow-hidden rounded-lg sm:w-[32%] lg:w-36">
                    <CourseArtwork slug={slug} thumbnail={course.thumbnail} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-guild-accent sm:text-sm">
                      {t('featuredLabel')} · {t.has(`levels.${level}`) ? t(`levels.${level}`) : level}
                    </p>
                    <h3 className="mt-1 text-base leading-tight font-semibold tracking-tight text-balance underline-offset-4 [overflow-wrap:anywhere] group-hover:underline sm:text-lg lg:text-xl">
                      {course.title}
                    </h3>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        {current && featured.length === 1 && (
          <Link
            href="/courses/all"
            className="hidden min-h-11 shrink-0 items-center gap-2 rounded-sm font-semibold text-guild-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent sm:inline-flex"
          >
            {t('browse')} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </div>
    </section>
  );
}
