import { getLocale, getTranslations } from 'next-intl/server';
import { Link, redirect } from '@/i18n/navigation';
import { getPublicCourseCatalog } from '@/lib/courses/services/course.service';
import { buildPageMetadata } from '@/lib/seo';
import { CourseCarousel } from './course-carousel';
import { coursePicks } from '@/components/courses/course-picks';
import { CourseShelf, LearningPaths, PracticeGuides, TeachBanner, frame, primary, textLink } from './discovery';

export async function generateMetadata({ params }: Pick<PageProps<'/[locale]/courses'>, 'params'>) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'courseCatalog' });
  return buildPageMetadata({ path: '/courses', locale, title: t('metaTitle'), description: t('metaDescription'), twitterLargeCard: true });
}

export default async function CoursesPage({ searchParams }: Pick<PageProps<'/[locale]/courses'>, 'searchParams'>) {
  const [locale, t, query] = await Promise.all([getLocale(), getTranslations('courseCatalog'), searchParams]);
  if (query?.category || query?.program) {
    const filters = new URLSearchParams();
    for (const key of ['category', 'program']) {
      const value = query[key];
      if (typeof value === 'string') filters.set(key, value);
    }
    redirect({ locale, href: '/courses/all?' + filters.toString() });
  }
  const catalog = await getPublicCourseCatalog().catch(() => null);
  const picks = coursePicks(catalog?.success ? catalog.data : [], t);
  const available = picks.some((item) => !item.preview);
  return (
    <main className="dark bg-guild-canvas text-white [color-scheme:dark]">
      <CourseCarousel picks={picks.slice(0, 5)} />
      <div className={`${frame} grid gap-10 py-10 sm:gap-14 sm:py-14 lg:gap-16 lg:py-16`}>
        <CourseShelf items={picks} />
        {!available && (
          <section className="-mt-4 border-t border-white/10 pt-5">
            <h2 className="text-lg font-semibold">{t(catalog?.success ? 'empty' : 'unavailable')}</h2>
            {!catalog?.success && (
              <>
                <p className="mt-2 text-zinc-300">{t('unavailableHint')}</p>
                <a href={locale === 'pt-BR' ? '/pt-BR/courses#catalog' : '/courses#catalog'} className={`${primary} mt-4 mr-5`}>
                  {t('retry')}
                </a>
              </>
            )}
            <Link href="/learn/courses" className={textLink}>
              {t('myCourses')}
            </Link>
          </section>
        )}
        <LearningPaths />
        <PracticeGuides locale={locale} />
      </div>
      <TeachBanner locale={locale} />
    </main>
  );
}
