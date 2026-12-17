// Read public job-board listings server-side. Only link to each studio's own
// posting, and let that studio handle the application and any applicant data.
const studios = [
  {
    name: 'Wildlife Studios',
    board: 'wildlifestudios',
    posting: 'https://job-boards.greenhouse.io/wildlifestudios/jobs/',
    careers: 'https://job-boards.greenhouse.io/wildlifestudios',
  },
  { name: 'Epic Games', board: 'epicgames', posting: 'https://epicgames.com/careers/jobs/', careers: 'https://www.epicgames.com/site/en-US/careers/jobs' },
  {
    name: 'Riot Games',
    board: 'riotgames',
    posting: 'https://www.riotgames.com/en/work-with-us/job/',
    careers: 'https://www.riotgames.com/en/work-with-us/jobs',
  },
] as const;

export type IndustryJob = { title: string; studio: string; location: string; href: string };
export type JobDirectory = { jobs: IndustryJob[]; unavailable: { name: string; careers: string }[] };

async function studioJobs(studio: (typeof studios)[number]) {
  const response = await fetch(`https://boards-api.greenhouse.io/v1/boards/${studio.board}/jobs`, {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(2500),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Studio job board unavailable');
  const payload: unknown = await response.json();
  if (!payload || typeof payload !== 'object' || !('jobs' in payload) || !Array.isArray(payload.jobs)) throw new Error('Missing job list');
  const jobs: IndustryJob[] = [];
  const seen = new Set<number>();
  for (const entry of payload.jobs as unknown[]) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as { id?: unknown; title?: unknown; absolute_url?: unknown; location?: { name?: unknown } };
    if (typeof item.id !== 'number') continue;
    if (!Number.isSafeInteger(item?.id) || item.id <= 0 || seen.has(item.id) || typeof item.title !== 'string' || !item.title.trim()) continue;
    const href = item.absolute_url;
    if (typeof href !== 'string' || href.split('?')[0] !== studio.posting + item.id) continue;
    const location =
      typeof item.location?.name === 'string'
        ? item.location.name
            .split(',')
            .map((part: string) => part.trim())
            .filter((part: string) => part && part !== 'BLANK')
            .join(', ')
        : '';
    seen.add(item.id);
    jobs.push({ title: item.title.trim(), studio: studio.name, location, href });
  }
  if (payload.jobs.length && !jobs.length) throw new Error('No usable job postings');
  return jobs;
}

export async function getIndustryJobs(): Promise<JobDirectory> {
  const results = await Promise.allSettled(studios.map(studioJobs));
  const jobs = results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
  jobs.sort((a, b) => rank(b.title) - rank(a.title) || a.title.localeCompare(b.title, 'en'));
  return {
    jobs,
    unavailable: studios.filter((_, i) => results[i].status === 'rejected').map(({ name, careers }) => ({ name, careers })),
  };
}

const rank = (title: string) =>
  (/\b(art|design|artist|programmer|gameplay|animation|animator|designer|producer)\b/i.test(title) ? 2 : 0) +
  (/\b(intern|junior|associate)\b/i.test(title) ? 1 : 0);

// Give each studio a spot, with preference for early career roles in game production.
export function featuredJobs(jobs: IndustryJob[]) {
  const picks = new Map<string, IndustryJob>();
  for (const job of jobs) {
    const existing = picks.get(job.studio);
    if (!existing || rank(job.title) > rank(existing.title)) picks.set(job.studio, job);
  }
  return [...picks.values()].slice(0, 3);
}
