import { ArrowLeft, ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { CourseArtwork } from '@/components/courses/course/course-artwork';
import { coursePicks } from '@/components/courses/course-picks';
import { getPublicCourseCatalog } from '@/lib/courses/services/course.service';
import { PUBLIC_PROGRAM_PACKAGES, getCoursesForProgram, getPublicProgramPackage } from '@/lib/courses/public-programs';
import { buildPageMetadata, SITE_BASE_URL } from '@/lib/seo';
import { buildCourseJsonLd, JsonLd } from '@/lib/seo/jsonld';
import { frame, textLink, primary } from '../../courses/discovery';
import { Cover } from '../../home/cover';

interface ProgramDetailPageProps {
  readonly params: Promise<{ program: string; locale: string }>;
}

export function generateStaticParams() {
  return PUBLIC_PROGRAM_PACKAGES.map((program) => ({ program: program.slug }));
}

export async function generateMetadata({ params }: ProgramDetailPageProps) {
  const { program: slug, locale } = await params;
  const program = getPublicProgramPackage(slug);
  const t = await getTranslations({ locale, namespace: 'courseCatalog' });
  if (!program) return { title: t('pathDetail.missing') + ' — GameGuild' };

  return buildPageMetadata({
    path: `/programs/${slug}`,
    locale,
    title: t(`pathTitles.${program.area}`) + ' — GameGuild',
    description: t(`pathIntros.${program.area}`),
    twitterLargeCard: true,
  });
}

export default async function ProgramDetailPage({ params }: ProgramDetailPageProps) {
  const { program: slug, locale } = await params;
  const program = getPublicProgramPackage(slug);
  if (!program) notFound();

  const [catalog, t] = await Promise.all([getPublicCourseCatalog().catch(() => null), getTranslations({ locale, namespace: 'courseCatalog' })]);
  const courses = getCoursesForProgram(program, coursePicks(catalog?.success ? catalog.data : [], t));
  const area = program.area;
  const title = t(`pathTitles.${area}`);
  const summary = t(`pathIntros.${area}`);
  const cover = area === 'programming' ? '/assets/images/platform-jump.webp' : '/assets/images/pathfinding.webp';

  return (
    <main className="dark bg-guild-canvas text-white [color-scheme:dark]">
      <JsonLd
        data={buildCourseJsonLd({
          name: title,
          description: summary,
          url: `${locale === 'pt-BR' ? '/pt-BR' : ''}/programs/${slug}`,
          imageUrl: SITE_BASE_URL + cover,
        })}
      />
      <div className={`${frame} pt-4 pb-12 sm:pt-6 sm:pb-20`}>
        <Link href="/courses/paths" className={textLink}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t('allPaths')}
        </Link>
        <div className="mt-4 grid items-center gap-6 md:grid-cols-2 lg:gap-12">
          <div className="relative aspect-[2.5] overflow-hidden rounded-2xl md:order-last md:aspect-video">
            <Cover fallback={cover} featured sizes="(min-width:768px) 50vw, 100vw" />
          </div>
          <div>
            <p className="text-sm font-semibold text-guild-accent">{t(`pathDetail.${area}.level`)}</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">{title}</h1>
            <p className="mt-4 max-w-prose text-pretty text-zinc-200 sm:text-lg">{summary}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <a href="#courses" className={primary}>
                {t('pathDetail.included')}
              </a>
              <Link href="/courses/all" className={textLink}>
                {t('browse')}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
        <dl className="my-10 grid gap-6 border-y border-white/10 py-7 sm:my-14 md:grid-cols-3 lg:gap-12">
          {(['audience', 'format', 'project'] as const).map((key) => (
            <div key={key}>
              <dt className="text-xl font-semibold tracking-tight">{t(`pathDetail.${key}`)}</dt>
              <dd className="mt-2 leading-relaxed text-pretty text-zinc-300">{t(`pathDetail.${area}.${key}`)}</dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <section>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('pathDetail.outcomes')}</h2>
            <ul className="mt-5 list-disc space-y-3 pl-5 leading-relaxed text-zinc-300 marker:text-guild-accent">
              {[0, 1, 2].map((index) => (
                <li key={index}>{t(`pathDetail.${area}.skills.${index}`)}</li>
              ))}
            </ul>
          </section>
          <section
            id="courses"
            tabIndex={-1}
            className="scroll-mt-24 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('pathDetail.included')}</h2>
              <Link href={`/courses/all?program=${slug}`} className={textLink}>
                {t('pathDetail.filter')}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-2 divide-y divide-white/10">
              {courses.map((course) => (
                <li key={course.slug}>
                  <Link
                    href={course.href}
                    className="group flex items-center gap-4 rounded-lg py-3 hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent"
                  >
                    <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-lg sm:aspect-video sm:w-1/3">
                      <CourseArtwork slug={course.slug} thumbnail={course.thumbnail} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-guild-accent">
                        {course.level}
                        {!!course.estimatedHours && ' · ' + t('hours', { count: course.estimatedHours })}
                      </p>
                      <h3 className="mt-1 text-lg leading-tight font-semibold tracking-tight text-balance sm:text-2xl">{course.title}</h3>
                    </div>
                    <ArrowRight className="ml-auto size-4 shrink-0 text-guild-accent" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
