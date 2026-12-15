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

export const detailHeading = 'text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl lg:text-4xl';
export const detailFocus = 'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';
export const detailAnchor = detailFocus + ' scroll-mt-24 lg:scroll-mt-28';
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
    <Link
      href={'/programs/' + program.slug}
      className={detailFocus + ' group inline-flex min-h-11 w-fit items-center gap-3 text-sm font-semibold text-guild-accent hover:underline'}
    >
      {t('learningPath')} · {title}
      <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
    </Link>
  );
}

export function CoursePractice({ slug }: { slug: PreviewSlug }) {
  const t = useTranslations('courseDetails');
  const catalog = useTranslations('courseCatalog');
  return (
    <section id="exercise" tabIndex={-1} aria-labelledby="exercise-title" className={detailAnchor}>
      <div className="relative aspect-[2.35] overflow-hidden rounded-2xl bg-guild-panel">
        <Image
          src={'/assets/images/' + illustrations[slug] + '.webp'}
          alt=""
          fill
          sizes="(min-width:1728px) 660px, (min-width:768px) 40vw, 100vw"
          className="object-cover"
        />
      </div>
      <p className="mt-5 text-sm font-semibold text-guild-accent">{catalog('exercise')}</p>
      <h2 id="exercise-title" className="mt-1 text-2xl leading-tight font-bold tracking-tight text-balance lg:text-3xl">
        {t('practice.' + slug + '.title')}
      </h2>
      <p className="mt-3 max-w-prose leading-relaxed text-pretty text-zinc-300 lg:text-lg">{catalog('previews.' + slug + '.task')}</p>
      <details className="group mt-2">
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
    </section>
  );
}
