import { getSession } from '@/auth';
import { Link } from '@/i18n/navigation';
import { Gamepad2, GraduationCap, Heart, MessageCircle, Users } from 'lucide-react';
import { Github, Twitter, Youtube } from '@/components/ui/brand-icons';
import { WorkspaceUserMenu, type WorkspaceUser } from '@/components/console/workspace-user-menu';
import { CurrencySwitcher } from '@/components/currency/currency-switcher';
import type { ReactNode } from 'react';
import { PublicDesktopNav, PublicMobileNav } from './public-website-nav';
import { publicWebsiteDesktopNav, publicWebsiteNav } from './website-navigation';

const footerSections = [
  {
    title: 'Learn',
    accentClass: 'text-primary',
    hoverClass: 'hover:text-primary',
    links: [{ label: 'Courses', href: '/courses' }],
  },
  {
    title: 'Build & test',
    accentClass: 'text-highlight',
    hoverClass: 'hover:text-highlight',
    links: [
      { label: 'Testing Lab', href: '/testing-lab' },
      { label: 'Launch Pad', href: '/launch-pad' },
      { label: 'Project showcase', href: '/projects' },
      { label: 'Blogs', href: '/blogs' },
    ],
  },
  {
    title: 'Community',
    accentClass: 'text-success',
    hoverClass: 'hover:text-success',
    links: [
      { label: 'Join community', href: '/sign-up' },
      { label: 'Community hub', href: '/community' },
      { label: 'Feed', href: '/' },
      { label: 'Jobs', href: '/jobs' },
    ],
  },
  {
    title: 'Company',
    accentClass: 'text-primary',
    hoverClass: 'hover:text-primary',
    links: [
      { label: 'About GameGuild', href: '/about' },
      { label: 'Roadmap', href: '/about/roadmap' },
      { label: 'Contributors', href: '/about/contributors' },
      { label: 'Contact', href: '/contact' },
    ],
  },
] as const;

const footerSocialLinks = [
  { label: 'Discord', href: 'https://discord.gg/9CdJeQ2XKB', icon: MessageCircle },
  { label: 'Twitter', href: 'https://twitter.com/gameguild_gg', icon: Twitter },
  { label: 'GitHub', href: 'https://github.com/gameguild-gg/gameguild', icon: Github },
  { label: 'YouTube', href: 'https://youtube.com/@gameguild', icon: Youtube },
] as const;

function BrandMark() {
  return (
    <span className="flex size-9 items-center justify-center rounded-xl border border-sidebar-border bg-sidebar-foreground text-sidebar shadow-sm">
      <GraduationCap className="size-5" aria-hidden="true" />
    </span>
  );
}

function FooterBrandMark() {
  return (
    <span className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-highlight text-primary-foreground shadow-lg">
      <Gamepad2 className="size-5" aria-hidden="true" />
    </span>
  );
}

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

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-sidebar/90 text-sidebar-foreground backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" aria-label="GameGuild home" className="flex min-w-0 items-center gap-3">
          <BrandMark />
          <span className="truncate text-base font-semibold tracking-tight text-sidebar-foreground">GameGuild</span>
        </Link>
        <PublicDesktopNav items={publicWebsiteDesktopNav} />
        <div className="flex items-center gap-2">
          {/* Currency indicator in the public navigation bar (issue #412 spec E). */}
          <CurrencySwitcher className="hidden sm:flex" />
          <a
            href="https://github.com/gameguild-gg/gameguild"
            aria-label="GameGuild on GitHub"
            title="GitHub"
            className="hidden size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground xl:inline-flex"
          >
            <Github className="size-4" aria-hidden="true" />
          </a>
          {user ? (
            <WorkspaceUserMenu user={user} />
          ) : (
            <>
              <Link
                href="/sign-in"
                className="hidden rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-accent sm:inline-flex"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="hidden items-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/85 sm:inline-flex"
              >
                Join community
              </Link>
            </>
          )}
          <PublicMobileNav items={publicWebsiteNav} user={user} />
        </div>
      </div>
    </header>
  );
}

export function PublicWebsiteFooter() {
  return (
    <footer className="border-t-2 border-border bg-gradient-to-b from-card via-secondary to-sidebar text-sidebar-foreground">
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div data-testid="footer-primary-grid" className="grid gap-10 lg:grid-cols-6 lg:gap-12">
          <div className="max-w-sm lg:col-span-2">
            <div className="flex items-center gap-3">
              <FooterBrandMark />
              <span className="bg-gradient-to-r from-primary to-highlight bg-clip-text text-xl font-bold text-transparent">GameGuild</span>
            </div>
            <p className="mt-5 text-sm leading-6 text-muted-foreground">
              A thriving gaming community dedicated to education, collaboration, and innovation. Join us as we grow together and shape the future of gaming.
            </p>
            <div className="mt-5 space-y-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-3 transition-colors hover:text-primary">
                <Users className="size-4 shrink-0" aria-hidden="true" />
                <span>Community-driven learning and development</span>
              </div>
              <div className="flex items-center gap-3 transition-colors hover:text-highlight">
                <Heart className="size-4 shrink-0" aria-hidden="true" />
                <span>Open source and collaborative</span>
              </div>
            </div>
          </div>

          <nav aria-label="Footer" className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-4">
            {footerSections.map((section) => (
              <div key={section.title} className="min-w-0">
                <h2 className={`mb-4 text-sm font-semibold ${section.accentClass}`}>{section.title}</h2>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {section.links.map((link) => (
                    <li key={link.href} className="flex items-start gap-2">
                      <span className="mt-0.5 shrink-0 text-muted-foreground/50" aria-hidden="true">
                        •
                      </span>
                      <Link href={link.href} className={`leading-5 transition-colors ${section.hoverClass}`}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-10 border-t border-border pt-6 lg:mt-12 lg:pt-8">
          <div className="flex justify-center sm:justify-start">
            <div className="flex gap-3">
              {footerSocialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="group flex size-10 items-center justify-center rounded-lg border border-border bg-accent/50 text-muted-foreground transition hover:border-primary/50 hover:bg-accent hover:text-primary hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-border pt-5 text-sm text-muted-foreground/70 sm:flex-row lg:mt-8 lg:pt-6">
            <p className="text-center sm:text-left">© 2026 GameGuild. All rights reserved.</p>
            <nav aria-label="Legal" className="flex flex-wrap justify-center gap-x-6 gap-y-3 sm:justify-end">
              <Link href="/legal/licenses" className="transition-colors hover:text-primary">
                Licenses
              </Link>
              <Link href="/terms-of-service" className="transition-colors hover:text-primary">
                Terms of Service
              </Link>
              <Link href="/polices/privacy" className="transition-colors hover:text-primary">
                Privacy
              </Link>
            </nav>
          </div>
        </div>
      </div>
      <div className="h-1 bg-gradient-to-r from-success via-primary to-highlight" aria-hidden="true" />
    </footer>
  );
}

export async function PublicWebsiteShell({ children }: { readonly children: ReactNode }) {
  const header = await PublicWebsiteHeader();

  return (
    <div className="min-h-svh bg-background text-foreground">
      {header}
      {children}
      <PublicWebsiteFooter />
    </div>
  );
}
