import { ArrowUpRight, MapPin } from 'lucide-react';
import type { IndustryJob } from '@/lib/community/industry-jobs';

export function JobList({ jobs }: { jobs: IndustryJob[] }) {
  return (
    <ul className="list-none divide-y divide-white/10 border-y border-white/10">
      {jobs.map((job) => (
        <li key={job.href}>
          <a
            href={job.href}
            data-home-placement="opportunities"
            className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 rounded-sm py-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-guild-accent md:grid-cols-[1fr_2.1fr_1.4fr_auto] md:gap-x-6 md:py-6"
          >
            <span className="text-sm font-semibold text-guild-accent md:text-base">{job.studio}</span>
            <span className="col-start-1 text-lg leading-snug font-semibold tracking-tight text-pretty underline-offset-4 group-hover:underline md:col-start-auto lg:text-xl">
              {job.title}
            </span>
            <span className="col-start-1 flex items-start gap-2 text-sm leading-relaxed text-zinc-300 md:col-start-auto">
              {job.location && <MapPin className="mt-1 size-4 shrink-0" aria-hidden="true" />}
              {job.location}
            </span>
            <ArrowUpRight
              className="col-start-2 row-span-3 row-start-1 size-5 text-zinc-400 group-hover:text-guild-accent md:col-start-auto md:row-auto"
              aria-hidden="true"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
