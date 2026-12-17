import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  path: '/sitemap',
  title: 'Sitemap — GameGuild',
  description: 'Find the main GameGuild pages for learning, sharing work, and getting help.',
});

export default async function SitemapPage() {
  const t = await getTranslations('home');
  const groups = [
    [
      'catalogLinks',
      [
        ['homeLink', '/'],
        ['navProjects', '/projects'],
        ['navStories', '/blogs'],
        ['guides', '/guides'],
        ['courses', '/courses'],
        ['events', '/#events'],
      ],
    ],
    [
      'community',
      [
        ['communityHub', '/community'],
        ['memberCalendar', '/community/events'],
        ['testing', '/testing-lab'],
        ['opportunities', '/jobs'],
      ],
    ],
    [
      'help',
      [
        ['faq', '/faq'],
        ['helpDesk', '/contact?topic=support'],
        ['contact', '/contact'],
      ],
    ],
    [
      'company',
      [
        ['about', '/about'],
        ['roadmap', '/about/roadmap'],
        ['contributors', '/about/contributors'],
        ['policies', '/policies'],
        ['ethics', '/ethics'],
        ['termsShort', '/terms-of-service'],
        ['licenses', '/legal/licenses'],
      ],
    ],
  ] as const;

  return (
    <main className="dark bg-guild-canvas text-white">
      <div className="mx-auto max-w-guild px-5 py-9 sm:px-6 sm:py-14 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{t('sitemap')}</h1>
        <p className="mt-3 leading-relaxed text-zinc-300">{t('sitemapHint')}</p>
        <nav aria-label={t('sitemap')} className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {groups.map(([heading, links]) => (
            <section
              key={heading}
              aria-labelledby={`sitemap-${heading}`}
              className="min-w-0 rounded-xl border border-white/10 bg-guild-panel px-4 py-4 sm:px-5"
            >
              <h2 id={`sitemap-${heading}`} className="text-xl font-semibold">
                {t(heading)}
              </h2>
              <ul className="mt-2 divide-y divide-white/10">
                {links.map(([label, href]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="group flex min-h-11 items-center justify-between gap-2 rounded-sm text-sm text-zinc-200 hover:text-guild-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-guild-accent"
                    >
                      <span>{t(label)}</span>
                      <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-guild-accent opacity-70 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
        <a
          href="/sitemap.xml"
          className="mt-5 inline-flex min-h-11 items-center rounded-sm text-sm text-guild-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-guild-accent"
        >
          {t('sitemapXml')}
        </a>
      </div>
    </main>
  );
}
