import { coursePicks } from '@/components/courses/course-picks';
import { getLocale, getTranslations } from 'next-intl/server';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { getPublicCourseCatalog } from '@/lib/courses/services/course.service';
import { PublicCourseCatalog } from '@/components/courses/public-course-catalog';
import { buildPageMetadata } from '@/lib/seo';
import { frame, textLink, primary, TeachBanner } from '../discovery';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'courseCatalog' });
  return buildPageMetadata({ path: '/courses/all', locale, title: t('browse') + ' — GameGuild', description: t('metaDescription') });
}

export default async function AllCourses() {
  const [catalog, t, locale] = await Promise.all([getPublicCourseCatalog().catch(() => null), getTranslations('courseCatalog'), getLocale()]);
  const courses = catalog?.success ? catalog.data : [];
  const previews = coursePicks(courses, t).filter((course) => course.preview);
  return (
    <main className="dark bg-guild-canvas text-white [color-scheme:dark]">
      <div className={`${frame} py-6 sm:py-12`}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4">
          <Link href="/courses" className={textLink}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t('title')}
          </Link>
          <Link href="/learn/courses" className={textLink}>
            {t('myCourses')}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <PublicCourseCatalog initialCourses={courses} previews={previews} />
        {!courses.length && (
          <>
            <p className="mt-5 text-xl">{t(catalog?.success ? 'empty' : 'unavailable')}</p>
            {!catalog?.success && (
              <>
                <p className="mt-2 text-zinc-300">{t('unavailableHint')}</p>
                <a href={locale === 'pt-BR' ? '/pt-BR/courses/all' : '/courses/all'} className={`${primary} mt-4`}>
                  {t('retry')}
                </a>
              </>
            )}
          </>
        )}
      </div>
      <TeachBanner locale={locale} />
    </main>
  );
}
