'use client';

import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { IndustryJob } from '@/lib/community/industry-jobs';
import { JobList } from './job-list';

const batch = 12;
const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
export function JobBrowser({ jobs, initialSearch = '' }: { jobs: IndustryJob[]; initialSearch?: string }) {
  const t = useTranslations('home');
  const [query, setQuery] = useState(initialSearch);
  const [limit, setLimit] = useState(batch);
  const terms = normalize(query.trim()).split(/\s+/);
  const matches = query.trim()
    ? jobs.filter((job) => {
        const haystack = normalize([job.title, job.studio, job.location].join(' '));
        return terms.every((term) => haystack.includes(term));
      })
    : jobs;
  function search(value: string) {
    setQuery(value);
    setLimit(batch);
  }
  return (
    <>
      <div className="mt-7 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex w-full max-w-lg items-center">
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 size-5 text-zinc-400" />
          <input
            type="text"
            role="searchbox"
            className="min-h-12 w-full rounded-xl border border-white/25 bg-white/5 px-12 placeholder:text-zinc-400 focus-visible:outline-guild-accent"
            aria-label={t('jobsSearch')}
            value={query}
            placeholder={t('jobsSearch')}
            onChange={(e) => search(e.target.value)}
          />
          {query && (
            <button
              type="button"
              aria-label={t('clearJobs')}
              className="absolute right-1 grid size-11 place-items-center rounded-lg hover:bg-white/10 focus-visible:outline-guild-accent"
              onClick={() => search('')}
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          )}
        </div>
        <p role="status" className="text-sm text-zinc-300">
          {matches.length ? t('jobCount', { n: matches.length }) : t('noJobResults')}
        </p>
      </div>
      {matches.length > 0 && <JobList jobs={matches.slice(0, limit)} />}
      {limit < matches.length && (
        <button
          type="button"
          onClick={() => setLimit(limit + batch)}
          className="mt-6 inline-flex min-h-11 items-center rounded-xl border border-white/25 px-5 font-semibold hover:border-guild-accent hover:text-guild-accent focus-visible:outline-guild-accent"
        >
          {t('jobsMore')}
        </button>
      )}
    </>
  );
}
