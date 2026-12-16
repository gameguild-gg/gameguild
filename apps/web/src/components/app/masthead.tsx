import { MastheadLink, MastheadMore } from './masthead-more';
import { GameGuildMark } from '@/components/brand/game-guild-logo';
import type { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

type Labels = Awaited<ReturnType<typeof getTranslations<'home'>>>;

const focus = 'rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent';

export function Masthead({ t, joinHref }: { t: Labels; joinHref: string }) {
  const destinations = [
    ['/#projects', t('navProjects'), 'project'],
    ['/blogs', t('navStories'), 'latest'],
    ['/#guides', t('navGuides'), 'guide'],
    ['/courses', t('courses'), 'course'],
    ['/community', t('community'), 'community'],
  ] as const;

  return (
    <header data-public-masthead className="sticky top-0 z-40 border-b border-white/10 bg-guild-canvas text-white">
      <div className="mx-auto flex max-w-guild flex-wrap items-center justify-between gap-x-1 px-3 py-2 min-[22.5rem]:px-4 sm:px-6 lg:min-h-20 lg:py-0 lg:px-8">
        <Link
          href="/"
          aria-label={t('homeLink')}
          className={`${focus} inline-flex min-h-11 items-center gap-1.5 text-[15px] font-bold min-[22.5rem]:gap-2 min-[22.5rem]:text-base tracking-tight sm:gap-3 sm:text-xl`}
        >
          <GameGuildMark className="size-6 min-[22.5rem]:size-7 sm:size-9" />
          <span>GameGuild</span>
        </Link>
        <nav
          aria-label={t('navigation')}
          className="mr-auto ml-5 hidden flex-wrap items-center gap-x-3 text-sm font-semibold text-zinc-200 lg:flex lg:gap-x-4 xl:ml-8 xl:gap-x-6 xl:text-base"
        >
          {destinations.map(([href, label, placement]) => (
            <MastheadLink
              key={href}
              href={href}
              data-home-placement={placement}
              className={`${focus} inline-flex min-h-11 min-w-11 items-center justify-center transition-colors hover:text-guild-accent`}
            >
              {label}
            </MastheadLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 text-sm font-semibold sm:gap-5">
          <Link href="/sign-in" className={`${focus} inline-flex min-h-11 items-center hover:text-guild-accent`}>
            {t('signIn')}
          </Link>
          <Link
            href={joinHref}
            data-home-placement="invitation"
            className={`${focus} inline-flex min-h-11 items-center bg-guild-accent px-2.5 min-[22.5rem]:px-3 text-zinc-950 shadow-sm transition-colors hover:bg-guild-hover active:bg-guild-pressed sm:px-5`}
          >
            {t('join')}
          </Link>
          <MastheadMore label={t('navMore')} items={destinations} />
        </div>
      </div>
    </header>
  );
}
