import Image from 'next/image';
import { Check, ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { isPreviewSlug, type PreviewSlug } from '../course-picks';
import { OutlineToggle } from './course-section-nav';
import { LearningPathLink, detailAnchor, detailHeading, detailSummary } from './course-practice';

const overviewArt: Record<PreviewSlug, string> = {
  intro2gpro: 'community-studio',
  ai4games: 'project-cat',
  portfolio: 'project-reviewer',
  python: 'project-engine',
  'game-publishing': 'launch-checklists',
};

export const courseFrame = 'mx-auto w-full max-w-guild px-5 sm:px-6 lg:px-8';
export const sectionSpace = 'py-10 sm:py-14 lg:py-20';

export function CourseOverview({ slug, outcomes, requirements }: { slug?: string; outcomes: string[]; requirements: string[] }) {
  const t = useTranslations('courseDetails');
  const art = isPreviewSlug(slug) ? overviewArt[slug] : null;
  return (
    <section id="overview" aria-labelledby="overview-title" tabIndex={-1} className={detailAnchor}>
      <div className={courseFrame + ' ' + sectionSpace + ' grid items-center gap-7 ' + (art ? 'md:grid-cols-2 md:gap-10 lg:gap-16 xl:gap-20' : '')}>
        <div className="max-w-prose">
          {!!outcomes.length && (
            <>
              <h2 id="overview-title" className={detailHeading}>
                {t('outcomes')}
              </h2>
              <ul className="mt-5 space-y-3 lg:mt-6 lg:space-y-4">
                {outcomes.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-3 leading-relaxed text-pretty text-zinc-200 lg:text-lg">
                    <Check className="mt-1 size-5 shrink-0 text-guild-accent" aria-hidden="true" />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {!!requirements.length && (
            <div className={outcomes.length ? 'mt-6 border-t border-white/10 pt-5 lg:mt-8 lg:pt-6' : undefined}>
              {outcomes.length ? (
                <h3 className="text-xl font-bold tracking-tight lg:text-2xl">{t('prerequisites')}</h3>
              ) : (
                <h2 id="overview-title" className={detailHeading}>
                  {t('prerequisites')}
                </h2>
              )}
              <ul className="mt-2 space-y-1 leading-relaxed text-zinc-300 lg:text-lg">
                {requirements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          <LearningPathLink slug={slug} />
        </div>
        {art && (
          <div className="relative hidden aspect-[1.65] overflow-hidden rounded-2xl bg-guild-panel md:block md:aspect-[1.2] lg:aspect-[1.5] xl:aspect-video">
            <Image src={'/assets/images/' + art + '.webp'} alt="" fill sizes="(min-width:1728px) 800px, (min-width:768px) 48vw, 1px" className="object-cover" />
          </div>
        )}
      </div>
    </section>
  );
}

export function Curriculum({ children, count, expandable }: { children: ReactNode; count?: string; expandable: boolean }) {
  const t = useTranslations('courseDetails');
  return (
    <section id="curriculum" aria-labelledby="outline-title" tabIndex={-1} className={detailAnchor + ' border-y border-white/10 bg-guild-footer'}>
      <div className={courseFrame + ' ' + sectionSpace + ' grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] lg:gap-14'}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 lg:sticky lg:top-[var(--course-scroll-offset,10rem)] lg:block">
          <div className="contents sm:block">
            <h2 id="outline-title" className={detailHeading + ' max-sm:basis-full'}>
              {t('curriculum')}
            </h2>
            {count && <p className="text-sm text-zinc-300 sm:mt-2 lg:mb-3 lg:text-base">{count}</p>}
          </div>
          {expandable && <OutlineToggle />}
        </div>
        <div id="course-modules" className="min-w-0">
          {children}
        </div>
      </div>
    </section>
  );
}

export function CourseFaq({ items }: { items: Array<{ question: string; answer: string }> }) {
  const t = useTranslations('courseDetails');
  return (
    <section id="faq" aria-labelledby="faq-title" tabIndex={-1} className={detailAnchor + ' border-t border-white/10 bg-guild-footer'}>
      <div className={courseFrame + ' ' + sectionSpace + ' grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] lg:gap-14'}>
        <h2 id="faq-title" className={detailHeading}>
          {t('faq')}
        </h2>
        <div className="divide-y divide-white/10 border-y border-white/10">
          {items.map((item) => (
            <details key={item.question} className="group">
              <summary className={detailSummary}>
                {item.question}
                <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-guild-accent group-open:rotate-180" />
              </summary>
              <p className="max-w-prose pb-5 leading-relaxed text-zinc-300">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
