import Image from 'next/image';
import { ArrowRight, ChevronDown } from 'lucide-react';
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
    <aside className="mx-auto max-w-guild px-5 sm:px-6 lg:px-8" aria-label={t('learningPath')}>
      <Link href={'/programs/' + program.slug} className={detailFocus + ' group flex items-center gap-4 border-y border-white/10 py-5 sm:gap-6 sm:py-7'}>
        <span className="relative aspect-square w-16 shrink-0 overflow-hidden rounded-xl sm:aspect-[1.75] sm:w-36 lg:w-44">
          <Image
            src={program.area === 'ai-systems' ? '/assets/images/pathfinding.webp' : '/assets/images/platform-jump.webp'}
            alt=""
            fill
            sizes="(min-width:640px) 176px, 64px"
            className="object-cover"
          />
        </span>
        <span className="flex-1">
          <span className="block text-sm font-semibold text-guild-accent">{t('learningPath')}</span>
          <span className="mt-1 block text-lg leading-tight font-bold tracking-tight group-hover:underline sm:text-2xl">{title}</span>
          {catalog.has('pathIntros.' + program.area) && <span className="mt-1 hidden text-zinc-300 sm:block">{catalog('pathIntros.' + program.area)}</span>}
        </span>
        <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-guild-accent motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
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
