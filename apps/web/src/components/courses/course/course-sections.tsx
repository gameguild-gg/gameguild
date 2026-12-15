import Image from 'next/image';
import { Check, ChevronDown, Box, CodeXml, GitBranch, Gamepad2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { isPreviewSlug, type PreviewSlug } from '../course-picks';
import { OutlineToggle } from './course-section-nav';
import { detailAnchor, detailHeading, detailSummary } from './course-practice';

const overviewArt: Record<PreviewSlug, string> = {
  intro2gpro: 'community-studio',
  ai4games: 'project-cat',
  portfolio: 'project-reviewer',
  python: 'project-engine',
  'game-publishing': 'launch-checklists',
};

export const courseFrame = 'mx-auto w-full max-w-guild px-5 sm:px-6 lg:px-8';
export const sectionSpace = 'py-10 sm:py-14 lg:py-20';

export function CourseOverview({ slug, outcomes, requirements, facts }: { slug?: string; outcomes: string[]; requirements: string[]; facts?: ReactNode }) {
  const t = useTranslations('courseDetails');
  const art = !facts && isPreviewSlug(slug) ? overviewArt[slug] : null;
  return (
    <section id="overview" aria-labelledby="overview-title" tabIndex={-1} className={detailAnchor}>
      {facts}
      <div
        className={
          courseFrame +
          ' ' +
          (facts ? 'pt-8 sm:pt-12 lg:pt-16' : sectionSpace) +
          ' grid items-center gap-6 ' +
          (art ? 'md:grid-cols-2 md:gap-10 lg:gap-16 xl:gap-20' : '')
        }
      >
        <div className={facts ? 'grid gap-7 md:grid-cols-[1.2fr_1fr] md:gap-10 lg:gap-16 xl:gap-20' : 'max-w-prose'}>
          {!!outcomes.length && (
            <div>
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
            </div>
          )}
          {!!requirements.length && (
            <div
              className={
                facts
                  ? 'border-t border-white/10 pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-10 lg:pl-16'
                  : outcomes.length
                    ? 'mt-6 border-t border-white/10 pt-5 lg:mt-8 lg:pt-6'
                    : undefined
              }
            >
              {outcomes.length ? (
                <h3 className={facts ? detailHeading : 'text-xl font-bold tracking-tight lg:text-2xl'}>{t('prerequisites')}</h3>
              ) : (
                <h2 id="overview-title" className={detailHeading}>
                  {t('prerequisites')}
                </h2>
              )}
              <ul
                className={
                  facts
                    ? 'mt-5 space-y-3 leading-relaxed text-zinc-200 lg:mt-6 lg:space-y-4 lg:text-lg'
                    : 'mt-2 space-y-1 leading-relaxed text-zinc-300 lg:text-lg'
                }
              >
                {requirements.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    {facts && <Check className="mt-1 size-5 shrink-0 text-guild-accent" aria-hidden="true" />}
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {art && (
          <figure className="relative isolate overflow-hidden rounded-2xl bg-guild-footer md:flex md:min-h-[21rem] md:items-end xl:aspect-[1.65]">
            <div className="relative aspect-[2.1] md:absolute md:inset-0 md:-z-10 md:aspect-auto">
              <Image
                src={'/assets/images/' + art + '.webp'}
                alt=""
                fill
                sizes="(min-width:1728px) 800px, (min-width:768px) 48vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-guild-footer to-transparent to-35% md:via-black/75 md:via-30% md:to-80%" />
            </div>
            <figcaption className="relative -mt-2 px-5 pb-5 md:m-0 md:p-6 lg:p-8">
              <p className="text-xs font-bold tracking-widest text-guild-accent uppercase">{t('sample')}</p>
              <p className="mt-2 text-xl leading-tight font-bold tracking-tight sm:text-2xl lg:text-3xl">{t('examples.' + slug + '.title')}</p>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-pretty text-zinc-200 lg:text-base">{t('examples.' + slug + '.text')}</p>
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

// Match the course shelf's cover crops and give every module a single keyboard target.
export function CourseModule({
  label,
  title,
  image,
  meta,
  children,
  open,
}: {
  label?: string | null;
  title: string;
  image?: string;
  meta?: string;
  children: ReactNode;
  open: boolean;
}) {
  return (
    <details className="group border-b border-white/10 last:border-b-0 open:bg-guild-panel open:shadow-[inset_3px_0_var(--color-guild-accent)]" open={open}>
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-3 py-3 hover:bg-white/[.035] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-guild-accent sm:gap-5 sm:px-5 sm:py-4 [&::-webkit-details-marker]:hidden">
        {image && (
          <span className="relative aspect-square w-14 shrink-0 overflow-hidden rounded-lg min-[24rem]:aspect-[1.3] min-[24rem]:w-20 sm:aspect-[1.85] sm:w-28 lg:w-32">
            <Image src={'/assets/images/' + image + '.webp'} alt="" fill sizes="(min-width:640px) 128px, 80px" className="object-cover" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          {(label || meta) && (
            <span className="mb-1 flex flex-wrap items-baseline gap-x-2 text-xs font-semibold tabular-nums sm:text-sm">
              {label && <span className="text-guild-accent">{label}</span>}
              {label && meta && (
                <span className="text-zinc-500" aria-hidden="true">
                  ·
                </span>
              )}
              {meta && <span className="font-normal text-zinc-300">{meta}</span>}
            </span>
          )}
          <span className="block text-base font-bold leading-tight tracking-tight text-pretty sm:text-lg xl:text-xl">{title}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 text-zinc-400 group-open:rotate-180 group-open:text-guild-accent group-hover:text-guild-accent motion-safe:transition-transform"
        />
      </summary>
      <div className="mx-4 border-t border-white/10 sm:mx-5">{children}</div>
    </details>
  );
}

type CuratedSlug = 'ai4games' | 'intro2gpro';

const tools = {
  ai4games: [
    { icon: CodeXml, title: 'C++ & CMake', key: 'code' },
    { icon: GitBranch, title: 'Git', key: 'git' },
    { icon: Gamepad2, title: 'MoBaGEn', key: 'engine' },
  ],
  intro2gpro: [{ icon: Box, title: 'Unity', key: 'unity' }],
};

function CourseTools({ slug }: { slug: CuratedSlug }) {
  const t = useTranslations('courseDetails');
  return (
    <section aria-labelledby="tools-heading" className="order-last mt-3 mb-3 border-t border-white/10 pt-5 md:mt-7 md:pt-6">
      <h3 id="tools-heading" className="text-xl font-bold tracking-tight lg:text-2xl">
        {t('setup')}
      </h3>
      <dl className="mt-4 grid gap-4 sm:grid-cols-3 md:grid-cols-1 md:gap-5">
        {tools[slug].map(({ icon: Icon, title, key }) => (
          <div key={key} className="grid grid-cols-[2.5rem_1fr] gap-x-3 gap-y-0.5">
            <dt className="contents">
              <span className="row-span-2 flex size-10 items-center justify-center rounded-xl bg-guild-panel text-guild-accent">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="font-semibold">{title}</span>
            </dt>
            <dd className="text-sm leading-relaxed text-pretty text-zinc-300">{t(slug + '.tools.' + key)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function CourseProjects({ slug }: { slug: CuratedSlug }) {
  const t = useTranslations('courseDetails');
  const extra = slug === 'ai4games' ? ['pathfinding', 'project-engine'] : ['platform-jump', 'playtest-mentor'];
  return (
    <section id="projects" tabIndex={-1} aria-labelledby="project-examples-title" className={detailAnchor}>
      <div className={courseFrame + ' ' + sectionSpace}>
        <h2 id="project-examples-title" className={detailHeading}>
          {t('projectsTitle')}
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-[1.1fr_1fr] md:gap-x-9 lg:mt-8 lg:gap-x-12">
          {[overviewArt[slug], ...extra].map((art, index) => {
            const key = index === 0 ? 'examples.' + slug : slug + '.projects.' + (index - 1);
            return (
              <figure
                key={art}
                className={
                  index === 0
                    ? 'relative isolate flex min-h-72 items-end overflow-hidden rounded-2xl md:row-span-2 lg:min-h-80 xl:min-h-96'
                    : 'flex items-center gap-4 sm:gap-6'
                }
              >
                <div
                  className={
                    index === 0
                      ? 'absolute inset-0 -z-10'
                      : 'relative aspect-square w-[32%] shrink-0 overflow-hidden rounded-xl sm:aspect-[1.3] md:aspect-square xl:aspect-[1.35]'
                  }
                >
                  <Image
                    src={'/assets/images/' + art + '.webp'}
                    fill
                    alt=""
                    sizes={index === 0 ? '(min-width:1728px) 830px, (min-width:768px) 50vw, 100vw' : '(min-width:1728px) 250px, (min-width:768px) 16vw, 32vw'}
                    className="object-cover"
                  />
                  {index === 0 && <div className="absolute inset-0 bg-linear-to-t from-black via-black/70 via-28% to-transparent to-85%" />}
                </div>
                <figcaption className={index === 0 ? 'p-5 sm:p-7 lg:p-9' : ''}>
                  <h3 className={index === 0 ? 'text-2xl font-bold tracking-tight lg:text-3xl' : 'text-lg font-bold leading-tight tracking-tight lg:text-2xl'}>
                    {t(key + '.title')}
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-pretty text-zinc-200 lg:text-base">{t(key + '.text')}</p>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Curriculum({ children, count, expandable, slug }: { children: ReactNode; count?: string; expandable: boolean; slug?: CuratedSlug | null }) {
  const t = useTranslations('courseDetails');
  return (
    <section id="curriculum" aria-labelledby="outline-title" tabIndex={-1} className={detailAnchor + ' border-y border-white/10 bg-guild-footer'}>
      <div className={courseFrame + ' ' + sectionSpace + ' grid items-start gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-8 lg:gap-12 xl:gap-16'}>
        <div className="contents md:[@media(min-height:700px)]:sticky md:top-[var(--course-scroll-offset,10rem)] md:block">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 md:block">
            <div className="contents sm:block">
              <h2
                id="outline-title"
                className="text-3xl font-bold tracking-tight text-balance leading-tight max-sm:basis-full sm:text-4xl md:text-[clamp(1.7rem,3.2vw,2.625rem)]"
              >
                {t('curriculum')}
              </h2>
              {count && <p className="text-sm text-zinc-300 sm:mt-2 md:mb-4 md:text-base">{count}</p>}
            </div>
            {expandable && <OutlineToggle />}
          </div>
          {slug && <CourseTools slug={slug} />}
        </div>
        <div id="course-modules" className="min-w-0 overflow-clip rounded-2xl border border-white/10 bg-guild-canvas">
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
