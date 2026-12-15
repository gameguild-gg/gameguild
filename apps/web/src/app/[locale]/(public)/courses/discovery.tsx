import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CourseArtwork } from '@/components/courses/course/course-artwork';
import { PUBLIC_PROGRAM_PACKAGES } from '@/lib/courses/public-programs';
import { fieldGuides } from '../guides/data';
import { Cover } from '../home/cover';
import { IllustratedBanner, joinUrl } from '../home/showcase';
import type { CoursePick } from '@/components/courses/course-picks';

export const frame = 'mx-auto w-full max-w-guild px-5 sm:px-6 lg:px-8';
const focus = 'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';
export const textLink = focus + ' inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-guild-accent hover:underline';
export const primary =
  focus +
  ' inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-guild-accent px-5 text-base font-bold text-zinc-950 hover:bg-guild-hover active:bg-guild-pressed';
const heading = 'text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl';
const row = 'mb-3 flex flex-wrap items-center justify-between gap-x-4 sm:mb-5';
const previewGrid = 'grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:gap-x-8 lg:gap-y-6';
const previewLink = 'h-full items-center gap-3 md:gap-4 xl:gap-5';

export function CourseShelf({ items }: { items: CoursePick[] }) {
  const t = useTranslations('courseCatalog');
  return (
    <section id="catalog" className="min-w-0 scroll-mt-24 lg:scroll-mt-28" aria-labelledby="courses-heading">
      <div className={row}>
        <h2 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl lg:text-[2.5rem]" id="courses-heading">
          {t('title')}
        </h2>
        <div className="flex flex-wrap items-center gap-x-6">
          <Link
            href="/learn/courses"
            className={focus + ' inline-flex min-h-11 items-center text-sm font-semibold text-zinc-300 hover:text-white hover:underline'}
          >
            {t('myCourses')}
          </Link>
          <Link href="/courses/all" className={textLink}>
            {t('browse')}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-6 sm:gap-y-8 lg:gap-x-8">
        {items.map((course, index) => {
          const lead = index < 2;
          return (
            <li key={course.slug} className={lead ? 'min-w-0 sm:col-span-3' : 'min-w-0 sm:col-span-2'}>
              <Link className={`${focus} group rounded-xl ${lead ? 'block' : 'grid grid-cols-[6rem_1fr] items-center gap-x-4 sm:block'}`} href={course.href}>
                <div className={`relative overflow-hidden rounded-xl ${lead ? 'aspect-video' : 'row-span-2 aspect-[4/3] sm:aspect-video'}`}>
                  <CourseArtwork card slug={course.slug} thumbnail={course.thumbnail} />
                </div>
                <p className={`font-semibold text-guild-accent ${lead ? 'mt-4 text-sm' : 'self-end text-xs sm:mt-4 sm:text-sm'}`}>
                  {course.level}
                  {!!course.estimatedHours && ' · ' + t('hours', { count: course.estimatedHours })}
                </p>
                <h3
                  className={`flex items-start justify-between gap-2 font-bold tracking-tight text-balance underline-offset-4 group-hover:underline ${lead ? 'mt-2 text-xl sm:text-2xl lg:text-3xl' : 'mt-1 self-start text-base leading-tight sm:mt-2 sm:text-lg lg:text-2xl'}`}
                >
                  {course.title}
                  <ArrowRight
                    className={`mt-1 shrink-0 text-guild-accent motion-safe:transition-transform motion-safe:group-hover:translate-x-1 ${lead ? 'size-5' : 'hidden size-4 sm:block'}`}
                    aria-hidden="true"
                  />
                </h3>
                <p className={`mt-2 leading-relaxed text-pretty text-zinc-300 ${lead ? 'text-base lg:text-lg' : 'hidden text-sm sm:block lg:text-base'}`}>
                  {course.summary}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function LearningPaths({ directory = false }: { directory?: boolean }) {
  const t = useTranslations('courseCatalog');
  const paths = directory ? PUBLIC_PROGRAM_PACKAGES : PUBLIC_PROGRAM_PACKAGES.slice(0, 2);
  return (
    <section aria-labelledby="paths-title">
      {!directory && (
        <div className={row}>
          <h2 className={heading} id="paths-title">
            {t('paths')}
          </h2>
          <Link href="/courses/paths" className={textLink}>
            {t('allPaths')} <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      )}
      <ul className={directory ? 'grid gap-7 sm:grid-cols-2' : previewGrid}>
        {paths.map((path) => {
          const local = path.area === 'programming' || path.area === 'ai-systems';
          const Title = directory ? 'h2' : 'h3';
          return (
            <li key={path.slug} className="min-w-0">
              <Link href={`/programs/${path.slug}`} className={`${focus} group flex rounded-xl ${directory ? 'flex-col gap-4' : previewLink}`}>
                <div
                  className={`relative shrink-0 overflow-hidden rounded-xl ${directory ? 'aspect-[2.2] w-full' : 'aspect-square w-[34%] max-w-60 min-[28rem]:aspect-[4/3] sm:aspect-square md:aspect-[4/3] lg:aspect-[1.5]'}`}
                >
                  <Cover
                    fallback={
                      path.area === 'programming'
                        ? '/assets/images/platform-jump.webp'
                        : path.area === 'ai-systems'
                          ? '/assets/images/pathfinding.webp'
                          : path.image
                    }
                    sizes={directory ? '(min-width:640px) 50vw, 100vw' : '(min-width: 1440px) 240px, (min-width: 1024px) 17vw, (min-width: 640px) 192px, 240px'}
                  />
                </div>
                <div className="min-w-0">
                  <Title
                    className={`flex items-center gap-2 font-semibold tracking-tight text-balance group-hover:text-guild-accent ${directory ? 'text-2xl sm:text-3xl' : 'text-lg leading-tight md:text-xl xl:text-2xl'}`}
                  >
                    {local ? t(`pathTitles.${path.area}`) : path.title}
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-guild-accent" />
                  </Title>
                  <p className="mt-1 max-w-[50ch] text-sm leading-relaxed text-pretty text-zinc-300 lg:text-base">
                    {local ? t(`pathIntros.${path.area}`) : path.summary}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function PracticeGuides({ locale }: { locale: string }) {
  const t = useTranslations('courseCatalog');
  return (
    <section aria-labelledby="practice-title">
      <div className={row}>
        <h2 id="practice-title" className={heading}>
          {t('practice')}
        </h2>
        <Link href="/guides" className={textLink}>
          {t('allGuides')} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <ul className={previewGrid}>
        {fieldGuides(locale).map((guide) => (
          <li key={guide.slug} className="min-w-0">
            <Link href={guide.href} className={`${focus} group flex rounded-xl ${previewLink}`}>
              <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl md:w-24 lg:aspect-[1.5] lg:w-32 xl:w-40">
                <Cover fallback={guide.cover} sizes="(min-width: 1280px) 160px, (min-width: 1024px) 128px, (min-width: 768px) 144px, 120px" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-guild-accent sm:text-sm">{guide.topic}</p>
                <h3 className="mt-1 text-base leading-snug font-semibold text-balance underline-offset-4 group-hover:underline lg:text-lg">{guide.title}</h3>
              </div>
              <ArrowRight className="ml-auto hidden size-4 shrink-0 text-zinc-400 group-hover:text-guild-accent md:block" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TeachBanner({ locale }: { locale: string }) {
  const t = useTranslations('courseCatalog');
  return (
    <section id="teach">
      <IllustratedBanner image="/assets/images/community-studio.webp" title={t('teachHeading')} description={t('teachBody')}>
        <Link className={primary} href={joinUrl(locale, '/content-creators/apply')}>
          {t('join')}
          <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
        <Link className={textLink} href="/content-creators/apply">
          {t('propose')}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </IllustratedBanner>
    </section>
  );
}
