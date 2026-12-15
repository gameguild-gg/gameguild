import Image from 'next/image';
import { ArrowRight, ChevronDown, Route } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { getProgramForCourse } from '@/lib/courses/public-programs';
import type { PreviewSlug } from '../course-picks';

const illustrations: Record<PreviewSlug, string> = {
  intro2gpro: 'platform-jump',
  ai4games: 'pathfinding',
  portfolio: 'community-studio',
  python: 'project-cat',
  'game-publishing': 'guide-launch',
};

export const detailHeading = 'text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl xl:text-[2.625rem]';
export const detailFocus = 'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';
export const detailAnchor = '-scroll-mt-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-guild-accent';
export const detailSummary =
  detailFocus +
  ' flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-4 font-semibold hover:text-guild-accent sm:text-lg [&::-webkit-details-marker]:hidden';

export function LearningPathLink({ slug }: { slug?: string }) {
  const t = useTranslations('courseDetails');
  const catalog = useTranslations('courseCatalog');
  const program = getProgramForCourse(slug);
  if (!program) return null;
  const title = catalog.has('pathTitles.' + program.area) ? catalog('pathTitles.' + program.area) : program.title;
  return (
    <aside
      id="path"
      tabIndex={-1}
      className={detailAnchor + ' mx-auto max-w-guild px-5 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20'}
      aria-label={t('learningPath')}
    >
      <Link
        href={'/programs/' + program.slug}
        className="group relative isolate grid overflow-hidden rounded-2xl bg-guild-panel focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent md:grid-cols-[1.15fr_1fr]"
      >
        <div className="relative aspect-[2] overflow-hidden md:order-last md:aspect-auto md:h-full">
          <Image
            src="/assets/images/guild-campfire.webp"
            alt=""
            fill
            sizes="(min-width:1728px) 800px, (min-width:768px) 48vw, 100vw"
            className="object-cover object-[50%_53%] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"
          />
          <div className="absolute inset-0 bg-linear-to-t from-guild-panel to-transparent to-35% md:bg-linear-to-r" />
        </div>
        <div className="self-center px-5 pb-5 sm:px-8 sm:pb-8 md:py-9 md:pr-0 lg:py-12 lg:pl-12 xl:py-16 xl:pl-16">
          <p className="flex items-center gap-2 text-sm font-semibold text-guild-accent">
            <Route className="size-5" aria-hidden="true" /> {t('learningPath')}
          </p>
          <h2 className={'mt-3 ' + detailHeading}>{title}</h2>
          <p className="mt-3 max-w-lg leading-relaxed text-pretty text-zinc-200 lg:text-lg">{t('trackPromo.' + program.area)}</p>
          <span className="mt-4 inline-flex min-h-12 items-center gap-3 rounded-xl border border-guild-accent px-4 py-2 text-sm font-bold text-guild-accent group-hover:bg-guild-accent group-hover:text-zinc-950 sm:mt-6 sm:px-6 sm:text-base">
            {t('fullPath')} <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
          </span>
        </div>
      </Link>
    </aside>
  );
}

export function CoursePractice({ slug }: { slug: PreviewSlug }) {
  const t = useTranslations('courseDetails');
  const catalog = useTranslations('courseCatalog');
  return (
    <section id="exercise" tabIndex={-1} aria-labelledby="exercise-title" className={detailAnchor}>
      <div className="mx-auto grid w-full max-w-guild items-center gap-6 px-5 py-10 sm:px-6 sm:py-14 md:grid-cols-2 md:gap-10 lg:gap-16 lg:px-8 lg:py-20 xl:gap-20">
        <div className="relative aspect-[2] overflow-hidden rounded-2xl bg-guild-panel md:aspect-[1.2] lg:aspect-[1.5] xl:aspect-video">
          <Image
            src={'/assets/images/' + illustrations[slug] + '.webp'}
            alt=""
            fill
            sizes="(min-width:1728px) 810px, (min-width:768px) 48vw, 100vw"
            className="object-cover"
          />
        </div>
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-guild-accent sm:text-sm">{catalog('exercise')}</p>
          <h2 id="exercise-title" className={detailHeading}>
            {t('practice.' + slug + '.title')}
          </h2>
          <p className="mt-3 max-w-prose leading-relaxed text-pretty text-zinc-300 lg:text-lg">{catalog('previews.' + slug + '.task')}</p>
          <details className="group mt-4">
            <summary
              className={
                detailFocus +
                ' flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 text-sm font-semibold text-guild-accent hover:underline [&::-webkit-details-marker]:hidden'
              }
            >
              {t('solution')} <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
            </summary>
            <p className="max-w-prose border-l-2 border-guild-accent/70 pl-4 leading-relaxed text-zinc-200">{t('practice.' + slug + '.example')}</p>
          </details>
        </div>
      </div>
    </section>
  );
}
