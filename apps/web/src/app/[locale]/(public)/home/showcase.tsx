import { ArrowRight, ArrowUpRight, BookOpen, Gamepad2 } from 'lucide-react';
import type { getTranslations } from 'next-intl/server';
import { communityOpportunities } from '@/lib/community/public-community';
import { Link } from '@/i18n/navigation';
import type { IndustryJob } from '@/lib/community/industry-jobs';
import { NewsletterForm } from './newsletter';
import { ProjectGallery } from './project-gallery';
import { Announcement } from './announcement';
import { MapPin } from 'lucide-react';
import { fieldGuides } from '../guides/data';
import { Cover } from './cover';
import { StoryCarousel } from './story-carousel';
import { designStories } from '../stories/data';
import type { upcomingEvents } from './events';
import type { Story, coursePreviews, projectPreviews, openPlaytests } from './content';

type Labels = Awaited<ReturnType<typeof getTranslations<'home'>>>;
type HomeProps = {
  t: Labels;
  locale: string;
  stories: Story[];
  events: ReturnType<typeof upcomingEvents>;
  projects: ReturnType<typeof projectPreviews>;
  courses: ReturnType<typeof coursePreviews>;
  coursesUnavailable: boolean;
  games: ReturnType<typeof openPlaytests>;
  jobs: IndustryJob[];
  moreJobs: IndustryJob[];
  preview?: 'open' | 'empty';
  testsUnavailable: boolean;
  storiesUnavailable: boolean;
  joinHref: string;
};

const focus = 'rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';
const textLink = `${focus} inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-guild-accent underline-offset-4 hover:underline`;
const primary =
  'inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-guild-accent px-4 text-sm font-bold text-zinc-950 shadow-sm transition-colors hover:bg-guild-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent active:bg-guild-pressed sm:px-6 sm:text-base';
const heading = 'text-balance text-[1.625rem] leading-tight font-bold tracking-[-.035em] sm:text-4xl lg:text-[2.5rem]';
const compactRow = 'grid grid-cols-[30%_1fr] items-center gap-4 sm:block';
const frame = 'mx-auto max-w-guild px-5 sm:px-6 lg:px-8';
// First-party site icons, with the studio initials underneath if an image fails.
const studioMarks: Record<string, string> = {
  'Epic Games': 'https://dev.epicgames.com/cosmos/static/favicons/favicon-96x96.png',
  'Riot Games': 'https://www.riotgames.com/assets/img/meta/87021767499a895b42bbe1e6a9edaf27/apple-touch-icon-precomposed-180x180.png',
  'Wildlife Studios': 'https://careers.wildlifestudios.com/wp-content/themes/wildlife/assets/images/favicon-152.png',
};
const studio = '/assets/images/community-studio.webp';

function SectionHeading({ title, href, action, subtitle }: { subtitle: string; title: string; href: string; action: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 sm:mb-8">
      <div>
        <h2 tabIndex={-1} className={`${heading} ${focus}`}>
          {title}
        </h2>
        <p className="mt-2 text-pretty leading-relaxed text-zinc-300">{subtitle}</p>
      </div>
      <Link
        href={href}
        data-home-placement={href.startsWith('/jobs') ? 'opportunities' : href === '/courses' ? 'course' : href === '/guides' ? 'guide' : 'latest'}
        className={textLink}
      >
        {action}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

function Byline({ item, locale, t }: { item: Story } & Pick<HomeProps, 'locale' | 't'>) {
  const date = item.published === undefined ? undefined : new Date(item.published);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm max-[22.5rem]:text-xs">
      {item.author && <span className="w-full font-semibold text-white sm:w-auto">{t('by', { authors: item.author })}</span>}
      {date ? <time dateTime={date.toISOString()}>{date.toLocaleDateString(locale, { dateStyle: 'medium', timeZone: 'UTC' })}</time> : null}
      {item.minutes && <span>{t('minutes', { n: item.minutes })}</span>}
    </div>
  );
}

function prepareSlide(item: Story, t: Labels, locale: string) {
  const summary = item.href === '/blogs/tolstenko/devlog-september-2026' ? t('septemberDevlog') : item.summary;
  return {
    title: item.title,
    href: item.href,
    summary,
    label: item.kind === 'design' ? t('design') : item.kind === 'devlog' ? t('featuredDevlog') : item.kind === 'project' ? t('featuredProject') : t('featured'),
    byline: item.kind === 'design' ? null : <Byline item={item} t={t} locale={locale} />,
    image: <Cover key={item.href} src={item.cover} fallback={studio} featured />,
    actions: (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6">
        <Link href={item.href} data-home-placement="feature" className={primary}>
          {item.kind === 'project' ? t('projectLink') : t('read')}
          <ArrowRight className="size-[1.15rem]" aria-hidden="true" />
        </Link>
        <Link href="/blogs" data-home-placement="latest" className={`${textLink} max-[22.5rem]:text-xs`}>
          {t('browse')}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    ),
  };
}

export function IllustratedBanner({ image, title, description, children }: { image: string; title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="relative isolate mx-auto max-w-guild overflow-hidden bg-guild-canvas">
      <div className="relative aspect-[2/1] md:absolute md:inset-y-0 md:right-0 md:w-[59%] md:aspect-auto min-[92rem]:right-8 min-[92rem]:max-w-[55rem] min-[92rem]:overflow-hidden min-[92rem]:rounded-r-2xl">
        <Cover fallback={image} sizes="(min-width: 1472px) 880px, (min-width:768px) 59vw, 100vw" />
        <div className="absolute inset-0 bg-linear-to-t from-guild-canvas to-transparent to-40% md:bg-linear-to-r md:to-50%" />
        <div className="absolute inset-0 bg-linear-to-b from-guild-canvas via-transparent via-25% to-guild-canvas/30" />
      </div>
      <div className={`${frame} relative pb-8 sm:pb-10 md:flex md:items-center md:py-16 lg:py-20 2xl:min-h-[27rem]`}>
        <div className="md:w-1/2">
          <h2 className="max-w-lg text-3xl leading-[1.08] sm:text-4xl font-bold tracking-tight text-balance lg:text-5xl">{title}</h2>
          <p className="mt-3 max-w-md text-base sm:mt-5 leading-relaxed text-pretty text-zinc-300 lg:text-lg">{description}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 sm:mt-6 sm:gap-x-6 sm:gap-y-2">{children}</div>
        </div>
      </div>
    </div>
  );
}

function Invitation({ t, href }: Pick<HomeProps, 't'> & { href: string }) {
  return (
    <section>
      <IllustratedBanner image="/assets/images/guild-campfire.webp" title={t('joinTitle')} description={t('intro')}>
        <Link href={href} data-home-placement="invitation" className={primary}>
          {t('join')}
          <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
      </IllustratedBanner>
    </section>
  );
}

export function Opportunities({ t, directory = false }: Pick<HomeProps, 't'> & { directory?: boolean }) {
  const roles = {
    'playtest-mentor': { title: t('mentor'), detail: t('mentorDetail'), tag: t('mentorTag') },
    'project-reviewer': { title: t('review'), detail: t('reviewDetail'), tag: t('reviewTag') },
    'launch-checklists': { title: t('launch'), detail: t('launchDetail'), tag: t('launchTag') },
  };
  return (
    <section id={directory ? 'community' : 'opportunities'} className="scroll-mt-8">
      {directory ? (
        <h2 className={`${heading} mb-8`}>{t('communityRoles')}</h2>
      ) : (
        <SectionHeading title={t('communityRoles')} subtitle={t('rolesHint')} action={t('allRoles')} href="/jobs#community" />
      )}
      <ul className={`grid md:grid-cols-3 md:gap-6 lg:gap-8 ${directory ? 'gap-9' : 'gap-4 sm:gap-9'}`}>
        {communityOpportunities.map(({ id }) => {
          const role = roles[id];
          return (
            <li key={id} id={directory ? id : undefined} className="scroll-mt-8">
              <Link
                href={directory ? '/contact' : `/jobs#${id}`}
                data-home-placement="opportunities"
                className={`${focus} group ${directory ? 'block' : 'grid grid-cols-[30%_1fr] items-center gap-4 sm:gap-6 md:block'}`}
              >
                <div className={`relative overflow-hidden rounded-xl bg-zinc-800 ${directory ? 'aspect-[1.8]' : 'aspect-square sm:aspect-[1.6] md:aspect-[1.8]'}`}>
                  <Cover
                    fallback={`/assets/images/${id}.webp`}
                    sizes={directory ? '(min-width: 768px) 33vw, 100vw' : '(min-width: 1728px) 534px, (min-width: 768px) 33vw, 30vw'}
                  />
                </div>
                <div>
                  <p className={`font-semibold text-guild-accent ${directory ? 'mt-5 text-sm' : 'text-xs sm:text-sm md:mt-5'}`}>{role.tag}</p>
                  <h3
                    className={`flex items-start justify-between gap-3 leading-tight font-semibold tracking-tight underline-offset-4 group-hover:underline ${directory ? 'mt-2 text-2xl' : 'mt-1 text-lg sm:mt-2 sm:text-2xl'}`}
                  >
                    {role.title}
                    {!directory && <ArrowUpRight className="mt-1 size-5 shrink-0 text-zinc-400 group-hover:text-guild-accent" aria-hidden="true" />}
                  </h3>
                  <p className={`mt-3 leading-relaxed text-zinc-300 ${directory ? '' : 'hidden sm:block'}`}>{role.detail}</p>
                </div>
                {directory && (
                  <span className={textLink}>
                    {t('jobsContact')}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function TestingLab({ t, locale, games, preview, testsUnavailable }: Pick<HomeProps, 't' | 'locale' | 'games' | 'preview' | 'testsUnavailable'>) {
  const browse = (
    <Link data-home-placement="playtest" href="/testing-lab" className={textLink}>
      {games.length ? t('schedule') : t('visitLab')}
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
  return (
    <section id="playtests" className="scroll-mt-8 [overflow-wrap:anywhere]">
      {preview && (
        <div className={`${frame} mb-6 flex flex-wrap items-center gap-x-6 rounded-lg border border-dashed border-guild-accent/50 text-sm`}>
          <strong className="mr-auto py-2">{preview === 'open' ? t('sampleGames') : t('emptyGames')}</strong>
          <Link className={textLink} href={`/?previewPlaytests=${preview === 'open' ? 'empty' : 'open'}#playtests`}>
            {preview === 'open' ? t('showEmpty') : t('showGames')}
          </Link>
          <Link className={textLink} href="/#playtests">
            {t('exitPreview')}
          </Link>
        </div>
      )}
      {games.length === 0 ? (
        <IllustratedBanner
          image="/assets/images/playtest-mentor.webp"
          title={testsUnavailable ? t('playtestHeading') : t('inviteTest')}
          description={testsUnavailable ? t('playtestError') : t('playtestEmpty')}
        >
          {!testsUnavailable && (
            <Link className={primary} data-home-placement="playtest" href={joinUrl(locale, '/workspace/projects/new')}>
              {t('prepareGame')}
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
          )}
          {browse}
        </IllustratedBanner>
      ) : (
        <div className={frame}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 sm:mb-8">
            <div>
              <h2 className={heading}>{t('playtestHeading')}</h2>
              <p className="mt-2 text-zinc-300">{t('playtestIntro')}</p>
            </div>
            {browse}
          </div>
          <div className={games.length === 1 ? '' : games.length === 2 ? 'grid gap-8 sm:grid-cols-2' : 'grid gap-8 sm:grid-cols-2 lg:grid-cols-3'}>
            {games.map((game) => (
              <article key={game.project}>
                <Link
                  href={game.href}
                  data-home-placement="playtest"
                  className={`${focus} group ${games.length === 1 ? 'grid items-center gap-4 sm:gap-6 md:grid-cols-2 md:gap-12' : compactRow}`}
                >
                  <div
                    className={`relative grid place-items-center overflow-hidden rounded-xl bg-zinc-800 ${games.length === 1 ? 'aspect-video' : 'aspect-square sm:aspect-video'}`}
                  >
                    <Gamepad2 aria-hidden="true" className="size-16 text-zinc-400" />
                    <Cover src={game.cover} sizes="(min-width:640px) 50vw, 100vw" />
                  </div>
                  <div className={games.length === 1 ? '' : 'sm:mt-5'}>
                    <p className="text-sm font-semibold text-emerald-300">{game.live ? t('playing') : t('openTester')}</p>
                    <h3 className="mt-1 text-xl font-semibold tracking-tight group-hover:underline sm:mt-2 sm:text-2xl">{game.title}</h3>
                    {game.summary && (
                      <p className={`mt-3 leading-relaxed text-zinc-300 ${games.length === 1 ? 'line-clamp-3' : 'hidden sm:line-clamp-3'}`}>{game.summary}</p>
                    )}
                    <p className="mt-2 text-sm text-zinc-300 sm:mt-4">{game.name}</p>
                    <time dateTime={new Date(game.start).toISOString()} className="text-sm text-zinc-400">
                      {new Date(game.start).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC
                    </time>
                    <div className="mt-2 flex items-center gap-2 font-semibold text-guild-accent sm:mt-5">
                      {preview ? t('schedule') : t('viewTest')}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </div>
                  </div>
                </Link>
                {!preview && (
                  <Link data-home-placement="playtest" className={textLink} href={joinUrl(locale, game.href + '#schedule')}>
                    {t('joinTest')} <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function Guides({ locale, t, directory = false }: Pick<HomeProps, 'locale' | 't'> & { directory?: boolean }) {
  const [featured, ...others] = fieldGuides(locale);
  return (
    <section id="guides" tabIndex={-1} className={`scroll-mt-8 ${focus}`}>
      {directory ? (
        <h1 className={`${heading} mb-7 sm:mb-9`}>{t('guides')}</h1>
      ) : (
        <SectionHeading title={t('guideHook')} subtitle={t('guidesHint')} href="/guides" action={t('browseGuides')} />
      )}

      <div className="grid gap-5 sm:gap-8 md:grid-cols-2 lg:gap-12">
        <Link href={featured.href} data-home-placement="guide" className={`${focus} group min-w-0`}>
          <div className="relative aspect-[1.85] overflow-hidden rounded-xl bg-white/10">
            <Cover fallback={featured.cover} sizes="(min-width: 1728px) 808px, (min-width: 768px) 47vw, 100vw" />
          </div>
          <p className="mt-3 text-sm font-semibold text-guild-accent sm:mt-5">{featured.topic}</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-pretty underline-offset-4 group-hover:underline sm:text-3xl xl:text-4xl">
            {featured.title}
          </h3>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-pretty text-zinc-300 lg:text-lg">{featured.intro}</p>
        </Link>
        <ul className="grid list-none divide-y divide-white/10">
          {others.map((guide) => (
            <li key={guide.href} className="flex items-center py-4 first:pt-0 last:pb-0 sm:py-5">
              <Link href={guide.href} data-home-placement="guide" className={`${focus} group flex w-full items-center gap-4 lg:gap-6`}>
                <div className="relative aspect-square w-[31%] max-w-44 shrink-0 overflow-hidden rounded-xl bg-white/10 min-[28.75rem]:aspect-[1.4] md:aspect-square md:max-w-none lg:aspect-[1.45] lg:w-[35%]">
                  <Cover fallback={guide.cover} sizes="(min-width: 1728px) 283px, (min-width: 1024px) 16vw, (min-width: 768px) 15vw, 31vw" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-guild-accent sm:text-sm">{guide.topic}</p>
                  <h3 className="mt-1.5 text-lg leading-tight font-semibold tracking-tight text-pretty underline-offset-4 group-hover:underline lg:text-xl xl:text-2xl">
                    {guide.title}
                  </h3>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const courseFeatures: Record<string, { art: string; outcome: 'introOutcome' | 'aiOutcome' }> = {
  intro2gpro: { art: '/assets/images/platform-jump.webp', outcome: 'introOutcome' },
  ai4games: { art: '/assets/images/pathfinding.webp', outcome: 'aiOutcome' },
};

function Courses({ t, courses }: Pick<HomeProps, 't' | 'courses'>) {
  return (
    <section id="courses">
      <SectionHeading title={t('coursesHeading')} subtitle={t('coursesHint')} action={t('catalog')} href="/courses" />
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-8">
        {courses.map(({ title, href, cover, level, slug, summary }) => {
          const feature = Object.hasOwn(courseFeatures, slug) ? courseFeatures[slug] : undefined;
          const outcome = feature ? t(feature.outcome) : summary;
          return (
            <Link key={href} href={href} data-home-placement="course" className={`${focus} group ${compactRow}`}>
              <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-white/10 sm:aspect-video">
                <BookOpen className="size-10 text-zinc-400" aria-hidden="true" />
                <Cover src={cover} fallback={feature?.art} sizes="(min-width: 1728px) 816px, (min-width: 640px) 48vw, 30vw" />
              </div>
              <div>
                <div className="text-xs font-semibold text-guild-accent sm:mt-4 sm:text-sm sm:font-medium">
                  {t('course')}
                  {['Beginner', 'Intermediate', 'Advanced'].includes(String(level)) && ' · '}
                  {level === 'Beginner' && t('beginner')}
                  {level === 'Intermediate' && t('intermediate')}
                  {level === 'Advanced' && t('advanced')}
                </div>
                <h3 className="mt-1 text-lg leading-tight font-semibold tracking-tight group-hover:underline sm:mt-2 sm:text-2xl sm:leading-snug md:text-3xl">
                  {title}
                </h3>
                {outcome && <p className="mt-3 hidden max-w-xl text-base leading-relaxed text-zinc-300 sm:line-clamp-3 lg:text-lg">{outcome}</p>}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function Preview({ item, t }: { item: HomeProps['projects'][number]; t: Labels }) {
  return (
    <div className="mt-2">
      <p className="text-sm leading-relaxed text-zinc-300">{item.description || item.summary}</p>
      <div className="flex flex-wrap gap-x-5">
        {item.website && (
          <a className={textLink} href={item.website}>
            {t('visit')}
          </a>
        )}
        {item.source && (
          <a className={textLink} href={item.source}>
            {t('source')}
          </a>
        )}
      </div>
    </div>
  );
}

const galleryItem = 'w-[89%] shrink-0 snap-start scroll-mt-10 px-2 py-2 sm:w-1/2 md:w-1/3';

function ProjectArtwork({ cover, label }: { cover?: string; label: string }) {
  return (
    <div className="relative grid aspect-[1.4] place-items-center overflow-hidden rounded-xl bg-zinc-800 ring-1 ring-white/10 ring-inset lg:aspect-[1.55]">
      <Gamepad2 aria-hidden="true" className="size-14 text-zinc-500" />
      <Cover src={cover} sizes="(min-width: 1728px) 544px, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 88vw" />
      <div className="absolute inset-0 bg-linear-to-t from-black/75 to-transparent to-35%" />
      <span className="absolute bottom-3 left-4 text-xs font-semibold tracking-wide text-white">{label}</span>
    </div>
  );
}

function EventsBanner({ t, locale, events }: Pick<HomeProps, 't' | 'locale' | 'events'>) {
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  return (
    <section id="events" tabIndex={-1} aria-labelledby="events-heading" className="overflow-hidden rounded-2xl border border-white/10 bg-guild-panel">
      <div className="grid md:grid-cols-2">
        <div className="min-w-0 px-5 pt-5 pb-3 sm:px-8 sm:py-6 lg:px-10 lg:py-8">
          <h2 id="events-heading" className={heading}>
            {events.length ? t('upcomingEvents') : t('events')}
          </h2>
          <p className="mt-2 max-w-[50ch] text-pretty leading-relaxed text-zinc-300">{t('eventsHint')}</p>
          <Link href="/community/events" className={`${textLink} mt-2 sm:mt-3`}>
            {t('memberCalendar')} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <div className="relative order-first aspect-[2.4] overflow-hidden md:order-last md:aspect-auto">
          <Cover fallback="/assets/images/community-events.webp" sizes="(min-width: 1728px) 840px, (min-width: 768px) 50vw, 100vw" />
        </div>
      </div>
      {events.length > 0 && (
        <ul
          aria-label={t('publicEvents')}
          className="grid divide-y divide-white/10 border-t border-white/10 bg-guild-canvas px-5 md:auto-cols-fr md:grid-flow-col md:divide-x md:divide-y-0 md:px-0 md:py-5"
        >
          {events.map((event) => {
            const start = new Date(event.start);
            return (
              <li key={event.href + event.start} className="min-w-0 md:px-5 lg:px-8">
                <a className={`${focus} group flex h-full items-center justify-between gap-3 py-3.5 md:py-0`} href={event.href}>
                  <div>
                    <time dateTime={event.start} className="text-sm font-semibold text-guild-accent">
                      {event.end ? date.formatRange(start, new Date(event.end)) : date.format(start)}
                    </time>
                    <h3 className="mt-1 text-lg leading-tight font-semibold tracking-tight underline-offset-4 group-hover:underline">{event.title}</h3>
                    <p className="mt-1 text-sm text-zinc-300">{t(`eventLocation.${event.location}`)}</p>
                  </div>
                  <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 text-zinc-400 group-hover:text-guild-accent" />
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// Public guild repositories fill vacant slots in the first row. Keep them
// out of the story rotation and never count them as project API records.
const guildRepositories = [
  { repo: 'catch-the-cat-ai-competition', title: 'Catch the Cat', category: 'aiCompetition', image: 'project-cat' },
  { repo: 'mobagen', title: 'MoBaGEn', category: 'gameEngine', image: 'project-engine' },
  { repo: 'chess-competition', title: 'Chess Competition', category: 'chessEngine', image: 'project-chess' },
] as const;

function Projects({ projects, t, locale, lead }: Pick<HomeProps, 'projects' | 't' | 'locale'> & { lead?: Story }) {
  const cards = projects.filter((item) => item.href !== lead?.href).slice(0, 6);
  const featured = projects.find((item) => item.href === lead?.href);
  const repositories = guildRepositories
    .filter(
      ({ repo, title }) =>
        !projects.some(
          (item) =>
            item.title.toLowerCase() === title.toLowerCase() ||
            item.source?.toLowerCase().replace(/(?:\.git)?\/?$/, '') === `https://github.com/gameguild-gg/${repo}`,
        ),
    )
    .slice(0, Math.max(0, 3 - cards.length));
  return (
    <section id="projects" tabIndex={-1} className={`scroll-mt-6 ${focus}`}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 sm:mb-6 sm:gap-y-2">
        <div>
          <h2 tabIndex={-1} className={`${heading} ${focus}`}>
            {t('projects')}
          </h2>
          <p className="mt-2 leading-relaxed text-zinc-300">{t('galleryHint')}</p>
        </div>
        <Link className={textLink} href={joinUrl(locale, '/workspace/projects/new')} data-home-placement="project">
          {t('projectsAction')}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      {featured && (
        <div id={decodeURIComponent(featured.href.slice(1))} className="mb-6 max-w-2xl scroll-mt-8 border-l-2 border-guild-accent pl-4">
          <p className="font-semibold">
            {featured.title} · {featured.author}
          </p>
          <Preview item={featured} t={t} />
        </div>
      )}
      <ProjectGallery label={t('projects')} previous={t('backProjects')} next={t('nextProjects')}>
        {cards.map((item) => (
          <li key={item.href} id={decodeURIComponent(item.href.slice(1))} className={galleryItem}>
            <details>
              <summary className={`${focus} group cursor-pointer list-none`}>
                <ProjectArtwork cover={item.cover} label={item.category} />
                <span className="mt-4 block text-xl font-semibold">{item.title}</span>
                <span className="text-sm text-zinc-300">
                  {item.author} · <span className="text-guild-accent">{t('projectLink')}</span>
                </span>
              </summary>
              <Preview item={item} t={t} />
            </details>
          </li>
        ))}
        {repositories.map(({ repo, title, category, image }) => (
          <li key={repo} className={galleryItem}>
            <a href={`https://github.com/gameguild-gg/${repo}`} className={`${focus} group block`}>
              <ProjectArtwork cover={`/assets/images/${image}.webp`} label={t(category)} />
              <h3 className="mt-4 flex items-start justify-between gap-2 text-xl leading-tight font-semibold tracking-tight underline-offset-4 group-hover:underline lg:text-2xl">
                {title}
                <ArrowUpRight aria-hidden="true" className="mt-1 size-5 shrink-0 text-zinc-400 group-hover:text-guild-accent" />
              </h3>
              <p className="mt-1 text-sm text-zinc-300">gameguild-gg · GitHub</p>
            </a>
          </li>
        ))}
      </ProjectGallery>
    </section>
  );
}

export function joinUrl(locale: string, path: string) {
  return `/sign-up?redirectTo=${encodeURIComponent((locale === 'en-US' ? '' : '/' + locale) + path)}`;
}

function StudioMark({ name }: { name: string }) {
  const tone = name === 'Epic Games' ? 'bg-white text-zinc-950' : 'bg-black text-white';
  return (
    <div aria-hidden="true" className={`relative grid size-10 shrink-0 sm:size-12 place-items-center overflow-hidden rounded-xl font-bold ${tone}`}>
      <span>
        {name
          .split(' ')
          .map((part) => part[0])
          .join('')}
      </span>
      <div className="absolute inset-0 has-[img]:bg-inherit">
        <div className="absolute inset-1">
          <Cover src={studioMarks[name]} sizes="48px" />
        </div>
      </div>
    </div>
  );
}

function JobListing({ job, featured = false }: { job: IndustryJob; featured?: boolean }) {
  return (
    <a
      href={job.href}
      data-home-placement="opportunities"
      className={`${focus} group flex h-full items-center gap-3 py-4 ${featured ? 'md:mt-4 md:items-start md:border-t md:border-white/10 md:pt-5 md:pb-0' : 'sm:gap-5'}`}
    >
      <div className={featured ? 'md:hidden' : undefined}>
        <StudioMark name={job.studio} />
      </div>
      <div className="min-w-0 flex-1">
        <h3
          className={`text-lg leading-tight font-semibold tracking-tight text-pretty group-hover:text-guild-accent ${featured ? 'md:text-2xl 2xl:text-3xl' : 'xl:text-xl'}`}
        >
          {job.title}
        </h3>
        <div className={`mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-300 ${featured ? 'md:mt-3' : 'sm:mt-1.5'}`}>
          <span className={featured ? 'md:hidden' : undefined}>{job.studio}</span>
          {job.location && (
            <span className="inline-flex items-start gap-1.5 text-zinc-400">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {job.location}
            </span>
          )}
        </div>
      </div>
      <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 text-zinc-400 group-hover:text-guild-accent" />
    </a>
  );
}

function StoryLinks({ items, t }: { items: Story[] } & Pick<HomeProps, 't'>) {
  if (!items.length) return null;
  return (
    <section className="border-t border-white/10 p-3 sm:px-8 sm:py-5">
      <h2 className="sr-only">{t('moreToRead')}</h2>
      <div className="grid grid-cols-3 gap-2 sm:gap-5">
        {items.map((item) => (
          <Link key={item.href} href={item.href} data-home-placement="latest" className={`${focus} group min-w-0 items-center gap-3 md:flex lg:gap-4`}>
            <div className="relative aspect-[1.5] shrink-0 overflow-hidden rounded-lg md:h-12 md:w-16 lg:h-14 lg:w-24">
              <Cover src={item.cover} fallback={studio} sizes="(min-width: 1024px) 96px, (min-width: 768px) 64px, 28vw" />
            </div>
            <div>
              <p className="sr-only text-xs font-semibold text-guild-accent md:not-sr-only">{t(item.kind)}</p>
              <h3 className="mt-2 text-[13px] leading-tight font-semibold tracking-tight text-pretty group-hover:underline sm:text-base md:mt-1 lg:text-lg">
                {item.title}
              </h3>
              {item.author && <p className="sr-only mt-1 text-xs text-zinc-300 md:not-sr-only">{t('by', { authors: item.author })}</p>}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Showcase({
  t,
  locale,
  stories,
  events,
  projects,
  courses,
  coursesUnavailable,
  games,
  jobs,
  moreJobs,
  preview,
  testsUnavailable,
  storiesUnavailable,
  joinHref,
}: HomeProps) {
  const memberStories = stories.length ? stories.slice(0, 3) : projects.slice(0, 1);
  const reading: Story[] = [...memberStories, ...designStories(locale)].slice(0, 4);

  return (
    <>
      {jobs.length > 0 && (
        <Announcement label={t('hideBanner')}>
          <Link data-home-placement="opportunities" className={`${focus} group flex min-w-0 flex-1 items-center gap-3 p-2 sm:gap-5 sm:pr-5`} href="/jobs">
            <div className="relative h-9 w-14 shrink-0 overflow-hidden rounded-lg sm:h-14 sm:w-20 md:w-28">
              <Cover fallback="/assets/images/project-reviewer.webp" sizes="112px" />
            </div>
            <div className="flex flex-1 flex-wrap items-center justify-between gap-x-3">
              <div className="hidden sm:block">
                <p className="text-sm font-semibold sm:text-lg">{t('bannerTitle')}</p>
                <p className="hidden text-sm text-zinc-300 sm:block">{jobs.map((job) => job.studio).join(' · ')}</p>
              </div>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-guild-accent group-hover:underline">
                {t('bannerLink')}
                <ArrowRight className="size-4" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </Announcement>
      )}
      <div className={`${frame} mt-3 [overflow-wrap:anywhere] sm:mt-4`}>
        <StoryCarousel
          slides={reading.slice(0, 3).map((item) => {
            const others = reading.filter((other) => other.href !== item.href);
            return { ...prepareSlide(item, t, locale), related: <StoryLinks items={others} t={t} /> };
          })}
          labels={{
            title: t('carousel'),
            type: t('carouselType'),
            previous: t('previousStory'),
            next: t('nextStory'),
          }}
        />
      </div>
      <div className={`${frame} space-y-10 pt-8 pb-8 sm:space-y-14 sm:pt-9 sm:pb-14 [overflow-wrap:anywhere] md:space-y-20 md:pt-14 md:pb-20`}>
        <Projects lead={reading[0]} projects={projects} t={t} locale={locale} />
        <EventsBanner t={t} locale={locale} events={events} />
        {storiesUnavailable && (
          <p className="text-zinc-400">
            {t('unavailable')}{' '}
            <a className={textLink} href={locale === 'en-US' ? '/' : '/' + locale}>
              {t('retry')}
            </a>
          </p>
        )}
      </div>
      <TestingLab t={t} locale={locale} games={games} preview={preview} testsUnavailable={testsUnavailable} />
      <div className={`${frame} space-y-10 pt-4 pb-8 sm:space-y-14 sm:pt-14 sm:pb-10 [overflow-wrap:anywhere] md:space-y-20 md:pt-20 md:pb-14`}>
        <Guides t={t} locale={locale} />
        {courses.length > 0 && <Courses courses={courses} t={t} />}
        {coursesUnavailable && (
          <section id="courses">
            <SectionHeading title={t('coursesHeading')} subtitle={t('coursesUnavailable')} action={t('catalog')} href="/courses" />
          </section>
        )}
        {jobs.length > 0 && (
          <section id="industry-jobs">
            <SectionHeading title={t('jobsHook')} subtitle={jobs.map((job) => job.studio).join(' · ')} action={t('allJobs')} href="/jobs" />
            <div className={moreJobs.length ? 'grid md:gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10 xl:gap-12' : ''}>
              <ul
                className={`grid list-none divide-y divide-white/10 border-y border-white/10 md:gap-5 md:divide-y-0 md:border-0 ${jobs.length > 1 ? 'md:grid-cols-2' : ''} ${moreJobs.length ? 'lg:grid-cols-1' : ''}`}
              >
                {jobs.slice(0, 2).map((job) => (
                  <li key={job.href} className="md:flex md:flex-col md:rounded-2xl md:border md:border-white/10 md:bg-guild-panel md:p-4 lg:px-7 lg:pt-5 lg:pb-7">
                    <div className="hidden flex-wrap items-center justify-between gap-x-3 gap-y-1 md:flex">
                      <div className="flex items-center gap-3">
                        <StudioMark name={job.studio} />
                        <span className="text-lg font-semibold">{job.studio}</span>
                      </div>
                      <Link
                        className={textLink}
                        data-home-placement="opportunities"
                        href={`/jobs?studio=${encodeURIComponent(job.studio)}`}
                        aria-label={job.studio + ' · ' + t('studioLink')}
                      >
                        {t('studioLink')}
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </div>
                    <JobListing job={job} featured />
                  </li>
                ))}
              </ul>
              {moreJobs.length > 0 && (
                <ul className={`list-none divide-y divide-white/10 border-white/10 md:grid md:border-y ${jobs.length < 3 ? 'hidden' : 'grid border-b'}`}>
                  {moreJobs.map((job) => (
                    <li key={job.href} className={job.href === jobs[2]?.href ? undefined : 'hidden md:block'}>
                      <JobListing job={job} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="mt-4 flex flex-wrap items-center justify-center gap-x-1 text-center text-sm text-zinc-300">
              {t('hiringPrompt')}{' '}
              <Link
                href="/contact?topic=other&context=job-listing"
                data-home-placement="opportunities"
                className={`${focus} inline-flex min-h-11 items-center font-semibold text-white underline decoration-white/40 underline-offset-4 hover:text-guild-accent`}
              >
                {t('sendOpening')}
              </Link>
            </p>
          </section>
        )}
        <Opportunities t={t} />
      </div>
      <Invitation href={joinHref} t={t} />
      <section
        id="newsletter"
        aria-labelledby="newsletter-heading"
        className="border-t border-white/10 bg-guild-panel bg-[radial-gradient(ellipse_at_top,#3a2948,transparent_80%)] sm:bg-[radial-gradient(ellipse_at_18%_60%,#362749,transparent_70%)]"
      >
        <div className={`${frame} grid items-center gap-5 py-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-x-8 sm:py-10 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,0.95fr)] xl:gap-12`}>
          <div
            aria-hidden="true"
            className="mx-auto aspect-[80/52] w-24 bg-[url(/assets/images/guild-mail.svg)] bg-contain bg-center bg-no-repeat sm:row-span-2 sm:w-36 lg:row-span-1 lg:w-28 xl:w-40"
          />
          <div className="text-center sm:text-left">
            <h2 id="newsletter-heading" className="text-balance text-2xl font-bold tracking-tight sm:text-3xl xl:text-4xl">
              {t('newsletterTitle')}
            </h2>
            <p className="mt-2 max-w-[54ch] text-pretty leading-relaxed text-zinc-300">{t('newsletterDescription')}</p>
          </div>
          <NewsletterForm
            locale={locale}
            labels={{
              email: t('newsletterEmail'),
              subscribe: t('newsletterAction'),
              pending: t('newsletterPending'),
              invalid: t('newsletterInvalid'),
              error: t('newsletterError'),
              success: t('newsletterSuccess'),
            }}
          />
        </div>
      </section>
    </>
  );
}
