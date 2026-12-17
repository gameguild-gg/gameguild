import type { ReactNode, Ref } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { Program } from '@/lib/api/generated';
import { CourseArtwork } from './course-artwork';
import styles from './course-feature.module.css';

interface FeatureProps {
  course: Pick<Program, 'slug' | 'estimatedHours'> & { thumbnail?: unknown };
  title: string;
  discipline?: string;
  level?: string;
  summary?: string | null;
  detail?: boolean;
  lessonCount?: string;
  headingRef?: Ref<HTMLHeadingElement>;
  children: ReactNode;
}

export function CourseFeature({ course, title, discipline, level, summary, detail = false, lessonCount, headingRef, children }: FeatureProps) {
  const catalog = useTranslations('courseCatalog');
  return (
    <div className={styles.stage} data-detail={detail || undefined} id={detail ? 'course-top' : undefined} tabIndex={detail ? -1 : undefined}>
      <div className={`${styles.visual} pointer-events-none`}>
        <CourseArtwork key={course.slug} slug={course.slug} thumbnail={course.thumbnail} title={detail ? title : ''} hero />
      </div>
      <div className={`${styles.frame} mx-auto max-w-guild px-5 sm:px-6 lg:px-8`}>
        {detail && (
          <Link
            href="/courses"
            className={`${styles.back} inline-flex min-h-11 w-fit items-center gap-2 rounded-sm text-sm font-semibold text-white hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent`}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {catalog('title')}
          </Link>
        )}
        <div className={styles.copy}>
          <div>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-zinc-100 sm:gap-x-3 sm:text-sm">
              {discipline && <span className="font-bold tracking-widest text-guild-accent uppercase">{discipline}</span>}
              {discipline && level && (
                <span aria-hidden="true" className={lessonCount ? 'max-[24rem]:hidden' : undefined}>
                  ·
                </span>
              )}
              <span className={lessonCount ? 'max-[24rem]:basis-full' : undefined}>
                {[
                  level,
                  typeof course.estimatedHours === 'number' && course.estimatedHours > 0 ? catalog('hours', { count: course.estimatedHours }) : null,
                  lessonCount,
                ]
                  .filter(Boolean)
                  .join('  ·  ')}
              </span>
            </p>
            <h1
              ref={headingRef}
              tabIndex={headingRef ? -1 : undefined}
              className={`${styles.title} font-bold text-balance uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent`}
            >
              {title}
            </h1>
            {summary && <p className={`${styles.summary} text-pretty text-zinc-100`}>{summary}</p>}
          </div>
          <div className={styles.actions}>{children}</div>
        </div>
      </div>
    </div>
  );
}
