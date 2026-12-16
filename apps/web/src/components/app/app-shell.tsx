import { getSession } from '@/auth';
import { Link } from '@/i18n/navigation';
import { GameGuildMark } from '@/components/brand/game-guild-logo';
import { Activity, MessageCircle } from 'lucide-react';
import { Github, Twitter, Youtube } from '@/components/ui/brand-icons';
import { WorkspaceUserMenu, type WorkspaceUser } from '@/components/console/workspace-user-menu';
import { getLocale, getTranslations } from 'next-intl/server';
import { Masthead } from './masthead';
import { CookiePreferences, FooterSection, LanguageSelect, ReportProblem } from './footer-preferences';
import type { ReactNode } from 'react';
import { PublicHeaderSlot } from './public-header-slot';
import { PublicDesktopNav, PublicMobileNav } from './public-website-nav';
import { publicWebsiteDesktopNav, publicWebsiteNav } from './website-navigation';

const footerSocialLinks = [
  { label: 'Discord', href: 'https://discord.gg/9CdJeQ2XKB', icon: MessageCircle },
  { label: 'Twitter', href: 'https://twitter.com/gameguild_gg', icon: Twitter },
  { label: 'GitHub', href: 'https://github.com/gameguild-gg/gameguild', icon: Github },
  { label: 'YouTube', href: 'https://youtube.com/@gameguild', icon: Youtube },
] as const;

/** The signed-in member shown by the public header, in the shared account-menu shape. */
async function getHeaderUser(): Promise<WorkspaceUser | null> {
  try {
    const session = await getSession();
    const user = session?.user;
    // An incomplete session is treated like no session: the header falls back
    // to the sign-in actions rather than showing a member it cannot identify.
    if (!user?.id) return null;
    if (!user.email && !user.name) return null;

    return {
      id: user.id,
      name: user.name?.trim() || user.email?.trim() || 'GameGuild member',
      email: user.email?.trim() ?? '',
      image: user.image?.trim() || null,
    };
  } catch {
    return null;
  }
}

export async function PublicWebsiteHeader() {
  const user = await getHeaderUser();
  if (!user) return <Masthead t={await getTranslations('home')} joinHref="/sign-up" />;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-sidebar/90 text-sidebar-foreground backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" aria-label="GameGuild home" className="flex min-w-0 items-center gap-3">
          <GameGuildMark className="size-8" />
          <span className="truncate text-base font-semibold tracking-tight text-sidebar-foreground">GameGuild</span>
        </Link>
        <PublicDesktopNav items={publicWebsiteDesktopNav} />
        <div className="flex items-center gap-2">
          <a
            href="https://github.com/gameguild-gg/gameguild"
            aria-label="GameGuild on GitHub"
            title="GitHub"
            className="hidden size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground xl:inline-flex"
          >
            <Github className="size-4" aria-hidden="true" />
          </a>
          <WorkspaceUserMenu user={user} />
          <PublicMobileNav items={publicWebsiteNav} user={user} />
        </div>
      </div>
    </header>
  );
}

const footerLink =
  'inline-flex min-h-11 items-center rounded-sm text-left text-sm text-zinc-300 md:min-h-9 transition-colors hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-guild-accent';

export async function PublicWebsiteFooter() {
  const [t, locale] = await Promise.all([getTranslations('home'), getLocale()]);
  const sections = [
    [
      'catalogLinks',
      [
        [t('navProjects'), '/#projects'],
        [t('courses'), '/courses'],
        [t('navGuides'), '/#guides'],
        [t('events'), '/#events'],
      ],
    ],
    [
      'community',
      [
        [t('about'), '/about'],
        [t('navStories'), '/blogs'],
        [t('testing'), '/testing-lab'],
        [t('opportunities'), '/jobs'],
      ],
    ],
    [
      'help',
      [
        [t('faq'), '/faq'],
        [t('helpDesk'), '/contact?topic=support'],
        [t('contact'), '/contact'],
      ],
    ],
  ] as const;
  const hasTracking = Boolean(
    process.env.NEXT_PUBLIC_GTM_CONTAINER_ID?.trim() || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim(),
  );
  return (
    <footer className="border-t border-white/10 bg-guild-footer text-white">
      <div className="mx-auto max-w-guild px-5 pt-8 pb-6 sm:px-6 sm:pt-10 lg:px-8 lg:pt-14">
        <div className="grid gap-4 sm:gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)] xl:gap-16">
          <div className="max-w-xs">
            <div className="flex items-center gap-3 text-2xl font-bold tracking-tight">
              <GameGuildMark className="size-9" />
              GameGuild
            </div>
            <p className="mt-4 max-w-[17rem] text-sm leading-6 text-zinc-400">{t('description')}</p>
            <div className="-ml-3 mt-4 flex gap-1">
              {footerSocialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  title={label}
                  className="grid size-11 place-items-center rounded-lg text-zinc-300 transition-colors hover:bg-white/10 hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-guild-accent"
                >
                  <Icon className="size-5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
          <nav aria-label={t('footer')} className="grid gap-x-4 [overflow-wrap:anywhere] sm:grid-cols-3 lg:gap-x-8">
            {sections.map(([title, links]) => (
              <FooterSection key={title} title={t(title)}>
                {links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className={footerLink}>
                      {label}
                    </Link>
                  </li>
                ))}
                {title === 'help' && (
                  <li>
                    <ReportProblem
                      className={footerLink}
                      label={t('reportIssue')}
                      security={t('security')}
                      securityHint={t('securityHint')}
                      bug={t('reportBug')}
                      hint={t('reportHint')}
                      close={t('close')}
                    />
                  </li>
                )}
              </FooterSection>
            ))}
          </nav>
        </div>
        <div className="flex flex-col-reverse items-center gap-3 border-t border-white/10 pt-4 text-sm sm:mt-8 min-[70rem]:flex-row min-[70rem]:justify-between">
          <p className="text-center text-balance text-zinc-400">© 2026 GameGuild. {t('copyright')}</p>
          <div className="flex w-full flex-col items-center justify-between md:flex-row min-[70rem]:w-auto min-[70rem]:gap-x-10">
            <div className="flex flex-col items-center gap-x-5 min-[26.25rem]:flex-row">
              <div className="flex items-center gap-x-5">
                <Link href="/terms-of-service" className={footerLink}>
                  {t('termsShort')}
                </Link>
                <Link href="/policies" className={footerLink}>
                  {t('policies')}
                </Link>
                <Link href="/legal/licenses" className={footerLink}>
                  {t('licenses')}
                </Link>
              </div>
              <CookiePreferences
                className={footerLink}
                label={t('cookies')}
                hasTracking={hasTracking}
                necessary={t('necessary')}
                close={t('close')}
              />
            </div>
            <div className="flex items-center gap-x-3 min-[22.5rem]:gap-x-5">
              <Link href="/sitemap" className={footerLink}>
                {t('sitemap')}
              </Link>
              <a href="https://status.gameguild.gg/" className={`${footerLink} gap-2`}>
                <Activity className="size-4" aria-hidden="true" />
                {t('status')}
              </a>
              <LanguageSelect locale={locale} label={t('language')} />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export async function PublicWebsiteShell({ children }: { readonly children: ReactNode }) {
  const [header, footer] = await Promise.all([PublicWebsiteHeader(), PublicWebsiteFooter()]);

  return (
    <div className="min-h-svh bg-background text-foreground has-[>main.bg-guild-canvas]:bg-guild-footer">
      <PublicHeaderSlot>{header}</PublicHeaderSlot>
      {children}
      {footer}
    </div>
  );
}
