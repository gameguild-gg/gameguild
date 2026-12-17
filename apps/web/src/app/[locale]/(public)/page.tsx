import { getNow, getTranslations } from 'next-intl/server';

import { auth } from '@/auth';
import { isSocialFeedTab } from '@/components/feed/social-feed-tabs';
import { GuestSessionBanner } from '@/components/guest-session-banner';
import { redirect } from '@/i18n/navigation';
import { getBlogIndex } from '@/lib/blogs/queries';
import { featuredJobs, getIndustryJobs } from '@/lib/community/industry-jobs';
import { getPublicCourseCatalog } from '@/lib/courses/services/course.service';
import { getPublishedProjects } from '@/lib/projects/public-projects';
import { buildPageMetadata } from '@/lib/seo';
import { getPublicTestingEventsDirectory } from '@/lib/testing-lab/events-public-queries';

import { communityStories, coursePreviews, openPlaytests, projectPreviews } from './home/content';
import { upcomingEvents } from './home/events';
import { HomeMeasurement } from './home/measurement';
import { Masthead } from '@/components/app/masthead';
import { joinUrl, Showcase } from './home/showcase';

export async function generateMetadata({ params }: Pick<PageProps<'/[locale]'>, 'params'>) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  return buildPageMetadata({
    path: '/',
    locale,
    title: t('metaTitle'),
    description: t('metaDescription'),
    twitterLargeCard: true,
  });
}

export default async function Page({ params, searchParams }: PageProps<'/[locale]'>) {
  const [{ locale }, query, session] = await Promise.all([params, searchParams, auth()]);
  if (session && typeof session !== 'function') {
    const rawTab = typeof query?.tab === 'string' && isSocialFeedTab(query.tab) ? query.tab : undefined;
    const rawTag = typeof query?.tag === 'string' ? query.tag : undefined;
    const feedQuery = new URLSearchParams();
    if (rawTab) feedQuery.set('tab', rawTab);
    if (rawTag) feedQuery.set('tag', rawTag);
    redirect({ href: feedQuery.size > 0 ? `/feed?${feedQuery}` : '/feed', locale });
    throw new Error('Authenticated home redirect');
  }

  // All public fetches here use anonymous public API clients; only
  // getPublishedProjects attaches the visitor's token, and it retries
  // anonymously on a 401 so an expired token cannot blank the page (#1570).
  const [t, signIn, blog, catalog, projects, directory, industry, requestTime] = await Promise.all([
    getTranslations('home'),
    getTranslations('signIn'),
    getBlogIndex().catch(() => undefined),
    getPublicCourseCatalog().catch(() => null),
    getPublishedProjects().catch(() => []),
    getPublicTestingEventsDirectory({ take: 100 }).catch(() => null),
    getIndustryJobs(),
    getNow(),
  ]);
  const now = requestTime.getTime();

  const preview =
    process.env.NODE_ENV === 'development' && (query?.previewPlaytests === 'open' || query?.previewPlaytests === 'empty') ? query.previewPlaytests : undefined;
  const games =
    preview === 'open'
      ? (await import('./home/playtest-samples')).sampleGames(now, locale)
      : preview === 'empty'
        ? []
        : openPlaytests(directory?.events ?? [], now);

  const stories = communityStories(blog?.items ?? [], now);
  const work = projectPreviews(projects);
  const joinHref = joinUrl(locale, '/feed');
  const picks = featuredJobs(industry.jobs);
  const moreJobs = [...picks.slice(2), ...industry.jobs.filter((job) => !picks.some((pick) => pick.href === job.href))].slice(0, 4);

  return (
    <>
      <HomeMeasurement />
      <Masthead t={t} joinHref={joinHref} />
      <main className="dark bg-guild-canvas text-white">
        <h1 className="sr-only">{t('homeLink')}</h1>
        <GuestSessionBanner
          labels={{
            title: signIn('guest.bannerTitle'),
            description: signIn('guest.bannerDescription'),
            upgradeCta: signIn('guest.upgradeCta'),
            leaveGuestMode: signIn('guest.leaveGuestMode'),
            sessionLabel: signIn('guest.sessionLabel'),
            permissionsLabel: signIn('guest.permissionsLabel'),
          }}
        />
        <Showcase
          t={t}
          locale={locale}
          joinHref={joinHref}
          stories={stories}
          events={upcomingEvents(requestTime)}
          storiesUnavailable={blog === undefined}
          courses={coursePreviews(catalog?.success ? catalog.data : [])}
          coursesUnavailable={!catalog?.success}
          projects={work}
          jobs={picks}
          moreJobs={moreJobs}
          preview={preview}
          games={games}
          testsUnavailable={!preview && (!directory || Boolean(directory.accessIssues?.length))}
        />
      </main>
    </>
  );
}
