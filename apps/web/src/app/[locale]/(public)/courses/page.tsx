import { ArrowRight } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import { PublicCourseCatalog } from '@/components/courses/public-course-catalog';
import { Link } from '@/i18n/navigation';
import { getPublicCourseCatalog } from '@/lib/courses/services/course.service';
import { buildPageMetadata } from '@/lib/seo';
import { Cover } from '../home/cover';

export async function generateMetadata({ params }: Pick<PageProps<'/[locale]/courses'>, 'params'>) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'courseCatalog' });
  return buildPageMetadata({
    path: '/courses',
    locale,
    title: t('metaTitle'),
    description: t('metaDescription'),
    twitterLargeCard: true,
  });
}

const outline = 'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';
const button =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-guild-accent px-5 font-semibold text-zinc-950 hover:bg-guild-hover active:bg-guild-pressed focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';

export default async function CoursesPage() {
  const [catalog, t, locale] = await Promise.all([getPublicCourseCatalog().catch(() => null), getTranslations('courseCatalog'), getLocale()]);

  return (
    <main className="dark min-h-svh bg-guild-canvas text-white [color-scheme:dark]">
      <div className="mx-auto max-w-guild px-5 pt-3 pb-12 min-[22.5rem]:pt-4 sm:px-6 sm:pt-6 sm:pb-16 lg:px-8">
        <section className="relative isolate grid overflow-hidden rounded-2xl border border-white/10 bg-guild-panel md:grid-cols-2">
          <div className="min-w-0 p-4 sm:px-8 sm:py-9 lg:px-12 lg:py-12">
            <h1 className="text-balance text-[1.625rem] leading-tight font-bold tracking-tight sm:text-4xl lg:text-6xl">{t('title')}</h1>
            <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-pretty text-zinc-200 sm:mt-5 sm:text-lg">{t('description')}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 sm:mt-7 sm:gap-x-5">
              <Link href="#catalog" className={`${button} max-sm:min-h-11 max-sm:px-3 max-sm:text-sm`}>
                {t('browse')} <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link href="/learn/courses" className={`${outline} inline-flex min-h-11 items-center text-sm font-semibold text-guild-accent hover:underline`}>
                {t('myCourses')}
              </Link>
            </div>
          </div>
          <div className="absolute inset-0 -z-10 overflow-hidden md:relative md:z-auto">
            <Cover fallback="/assets/images/platform-jump.webp" sizes="(min-width: 1728px) 840px, (min-width: 768px) 50vw, 100vw" />
            <div className="absolute inset-0 bg-linear-to-r from-guild-panel via-guild-panel/85 to-guild-panel/60 md:hidden" />
          </div>
        </section>

        <section id="catalog" tabIndex={-1} aria-labelledby="catalog-heading" className="scroll-mt-4 pt-3 min-[22.5rem]:pt-5 sm:pt-10">
          <h2 id="catalog-heading" className="sr-only font-bold tracking-tight sm:not-sr-only sm:text-4xl">
            {t('browse')}
          </h2>
          {catalog?.success ? (
            <PublicCourseCatalog initialCourses={catalog.data} />
          ) : (
            <div className="mt-5 rounded-xl border border-white/10 bg-guild-panel p-5 sm:p-7">
              <h3 className="text-xl font-semibold">{t('unavailable')}</h3>
              <p className="mt-2 text-zinc-300">{t('unavailableHint')}</p>
              <a href={locale === 'pt-BR' ? '/pt-BR/courses#catalog' : '/courses#catalog'} className={`${button} mt-4`}>
                {t('retry')}
              </a>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
