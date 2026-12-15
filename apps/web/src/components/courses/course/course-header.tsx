import { ArrowDown, ArrowRight, Play } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Program } from '@/lib/api/generated';
import type { Product } from '@/lib/courses/actions/enrollment.actions';
import { getProgramForCourse } from '@/lib/courses/public-programs';
import type { CourseViewerAccess } from '@/lib/courses/services/course-viewer-access';
import { getCourseLevelConfig } from '@/lib/courses/services/course.service';
import { getLearnerCourseContentHref } from '@/lib/learner/paths';
import { CourseFeature } from './course-feature';
import { CourseCheckoutButton } from './course-checkout-button';
import { CourseSelfEnrollButton } from './course-self-enroll-button';

interface CourseHeaderProps {
  course: Program;
  viewerAccess: CourseViewerAccess;
  products: Product[];
  lessonCount: number;
}

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';
const primary = `${focus} inline-flex h-auto min-h-12 max-w-full items-center justify-center gap-2 rounded-xl bg-guild-accent px-3 py-3 text-center text-sm leading-snug font-bold sm:px-5 sm:text-base whitespace-normal text-zinc-950 hover:bg-guild-hover active:bg-guild-pressed`;

function AccessAction({ course, viewerAccess, products }: Omit<CourseHeaderProps, 'lessonCount'>) {
  const t = useTranslations('courseDetails');
  const locale = useLocale();
  const slug = course.slug?.trim();
  if (viewerAccess.state === 'has-access' && slug) {
    return (
      <Link className={primary} href={getLearnerCourseContentHref(slug)}>
        {t('continue')} <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
      </Link>
    );
  }
  if (viewerAccess.state === 'signed-out') {
    const destination = `${locale === 'pt-BR' ? '/pt-BR' : ''}/courses/${encodeURIComponent(slug ?? '')}`;
    return (
      <Link className={primary} href={slug ? `/sign-in?redirectTo=${encodeURIComponent(destination)}` : '/sign-in'}>
        {course.isEnrollmentOpen ? t('signIn') : t('signInAccess')} <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
      </Link>
    );
  }
  if (viewerAccess.state === 'no-access' && course.isEnrollmentOpen && slug) {
    return products.length ? (
      <CourseCheckoutButton courseSlug={slug} products={products} buttonClassName={primary} />
    ) : (
      <CourseSelfEnrollButton courseSlug={slug} buttonClassName={primary} />
    );
  }
  return <p className="text-zinc-200">{viewerAccess.state === 'unavailable' ? t('accessError') : t('closed')}</p>;
}

export function CourseHeader({ course, viewerAccess, products, lessonCount }: CourseHeaderProps) {
  const t = useTranslations('courseDetails');
  const catalog = useTranslations('courseCatalog');
  const slug = course.slug?.trim();
  const title = course.title?.trim() || catalog('untitled');
  const program = getProgramForCourse(slug);
  const level = getCourseLevelConfig(course.difficulty).name;
  const summary = slug === 'ai4games' || slug === 'intro2gpro' ? t(`${slug}.summary`) : course.description;
  return (
    <CourseFeature
      detail
      course={course}
      lessonCount={lessonCount ? t('lessons', { count: lessonCount }) : undefined}
      title={title}
      summary={summary}
      discipline={program ? catalog(`programs.${program.area}`) : undefined}
      level={catalog.has(`levels.${level}`) ? catalog(`levels.${level}`) : level}
    >
      <AccessAction course={course} viewerAccess={viewerAccess} products={products} />
      {lessonCount > 0 && (
        <a
          href="#curriculum"
          className={`${focus} inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-white hover:text-guild-accent sm:text-base`}
        >
          {t('outlineAction')} <ArrowDown aria-hidden="true" className="size-4" />
        </a>
      )}
      {typeof course.videoShowcaseUrl === 'string' && /^https?:\/\//i.test(course.videoShowcaseUrl) && (
        <a href={course.videoShowcaseUrl} className={`${focus} inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold hover:underline`}>
          <Play aria-hidden="true" className="size-4" />
          {t('preview')}
        </a>
      )}
    </CourseFeature>
  );
}
