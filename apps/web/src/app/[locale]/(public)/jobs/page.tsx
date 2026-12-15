import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { getIndustryJobs } from '@/lib/community/industry-jobs';
import { buildPageMetadata } from '@/lib/seo';

import { Opportunities } from '../home/showcase';
import { JobBrowser } from './job-browser';

export const metadata = buildPageMetadata({
  path: '/jobs',
  title: 'Game industry jobs and community opportunities — GameGuild',
  description: 'Find open positions at game studios, mentor playtesters or review projects from other game makers.',
  twitterLargeCard: true,
});

export default async function JobsPage({ searchParams }: { searchParams?: Promise<{ studio?: string }> } = {}) {
  const [t, { jobs, unavailable }] = await Promise.all([getTranslations('home'), getIndustryJobs()]);
  const studio = (await searchParams)?.studio;
  const initialSearch = jobs.find((job) => job.studio === studio)?.studio;
  return (
    <main className="dark bg-guild-canvas text-white">
      <div className="mx-auto w-full max-w-[92rem] space-y-14 px-5 py-12 sm:px-8 md:space-y-20 md:py-20">
        <div>
          <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-6xl">{t('jobsTitle')}</h1>
          <p className="mt-5 text-lg leading-relaxed text-zinc-300">{t('jobsIntro')}</p>
          <a
            href="#community"
            className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-guild-accent hover:underline focus-visible:outline-guild-accent"
          >
            {t('communityRoles')}
            <ArrowDown aria-hidden="true" className="size-4" />
          </a>
        </div>
        <section>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{t('industry')}</h2>
          <p className="mt-3 text-zinc-300">{t('jobsNotice')}</p>
          {unavailable.length > 0 && (
            <div className="mt-5 rounded-xl border border-white/15 p-4">
              <p>{t('jobsUnavailable')}</p>
              <div className="flex flex-wrap gap-x-6">
                {unavailable.map(({ careers, name }) => (
                  <a
                    key={name}
                    href={careers}
                    className="inline-flex min-h-11 items-center gap-2 text-guild-accent hover:underline focus-visible:outline-guild-accent"
                  >
                    {name}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}
          {jobs.length > 0 ? (
            <JobBrowser key={initialSearch} jobs={jobs} initialSearch={initialSearch} />
          ) : (
            unavailable.length === 0 && <p className="mt-6">{t('jobsEmpty')}</p>
          )}
        </section>
        <Opportunities t={t} directory />
      </div>
    </main>
  );
}
