import { getLocale, getTranslations } from 'next-intl/server';
import { Guides, Opportunities } from '../home/showcase';
import { Link } from '@/i18n/navigation';
import { getPublicActivities, getPublicCommunityGroups, getPublicMemberSpotlights, getPublicPlaytests } from '@/lib/community/public-community-queries';
import { getPublishedProjects } from '@/lib/projects/public-projects';
import { ArrowRight, CalendarDays, MessageSquare, Sparkles, Users } from 'lucide-react';
import React from 'react';

import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  path: '/community',
  title: 'Community — GameGuild',
  description:
    'Meet builders, follow project progress, join critique rooms, and move from course exercises to public project outcomes with the GameGuild community.',
  twitterLargeCard: true,
});

export default async function CommunityPage(): Promise<React.JSX.Element> {
  const [publishedProjects, memberSpotlights, playtests, activities, groups, locale, t] = await Promise.all([
    getPublishedProjects(),
    getPublicMemberSpotlights(),
    getPublicPlaytests(),
    getPublicActivities(),
    getPublicCommunityGroups(),
    getLocale(),
    getTranslations('home'),
  ]);
  const creatorCount = new Set(publishedProjects.map((project) => project.creator.trim().toLowerCase()).filter(Boolean)).size;

  const hasProjectData = publishedProjects.length > 0;
  return (
    <main className="bg-slate-950 text-white">
      <section className="border-b border-white/10 bg-[radial-gradient(circle_at_12%_0%,rgba(14,165,233,0.16),transparent_34%),radial-gradient(circle_at_88%_12%,rgba(168,85,247,0.14),transparent_30%),linear-gradient(180deg,#111827,#020617)]">
        <div className={`mx-auto grid w-full max-w-[92rem] gap-10 px-5 py-20 sm:px-6 lg:px-8 ${hasProjectData ? 'lg:grid-cols-[0.95fr_1.05fr]' : ''}`}>
          <div className="max-w-3xl space-y-6">
            <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">Community hub</h1>
            <p className="text-lg leading-8 text-slate-300">
              Meet builders, follow project progress, join critique rooms, and move from course exercises to public project outcomes with people who can test
              and review the work.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={activities.length ? '#activity' : '/blogs'}
                className="inline-flex items-center rounded-full bg-sky-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-200"
              >
                {activities.length ? 'View recent activity' : 'Read community stories'}
                <ArrowRight className="ml-2 size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/testing-lab"
                className="inline-flex items-center rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Browse playtests
              </Link>
            </div>
          </div>

          {hasProjectData && (
            <div className="grid gap-4 md:grid-cols-2">
              <article className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                <Users className="mb-5 size-6 text-sky-200" aria-hidden="true" />
                <p className="text-3xl font-semibold">{creatorCount}</p>
                <p className="mt-1 text-sm text-slate-400">Project creators</p>
              </article>
              <article className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                <Sparkles className="mb-5 size-6 text-violet-200" aria-hidden="true" />
                <p className="text-3xl font-semibold">{publishedProjects.length}</p>
                <p className="mt-1 text-sm text-slate-400">Published projects</p>
              </article>
              {playtests.length > 0 && (
                <article className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 md:col-span-2">
                  <CalendarDays className="mb-5 size-6 text-emerald-200" aria-hidden="true" />
                  <p className="text-3xl font-semibold">{playtests.length}</p>
                  <p className="mt-1 text-sm text-slate-400">Upcoming critique and playtest sessions</p>
                </article>
              )}
            </div>
          )}
        </div>
      </section>

      {!hasProjectData ? (
        <div className="mx-auto max-w-[92rem] space-y-16 px-5 py-14 sm:px-6 lg:px-8">
          <Opportunities t={t} />
          <Guides locale={locale} t={t} />
        </div>
      ) : (
        <>
          <section className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">Member spotlights</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
                Spotlighted members make the community useful by hosting critique, publishing notes, and helping students frame their work as professional
                proof.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {memberSpotlights.length === 0 ? (
                <p className="text-sm leading-6 text-slate-400">Member spotlights will appear here as projects are published.</p>
              ) : (
                memberSpotlights.map((member) => (
                  <article key={member.handle} className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-200">{member.handle}</p>
                    <h3 className="mt-3 text-xl font-semibold text-white">{member.name}</h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {member.role} - {member.focus}
                    </p>
                    <p className="mt-4 text-sm leading-6 text-slate-300">{member.contribution}</p>
                  </article>
                ))
              )}
            </div>
          </section>

          <section className="border-y border-white/10 bg-white/[0.03]">
            <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-3 lg:px-8">
              {groups.length === 0 ? (
                <p className="text-sm leading-6 text-slate-400">Project communities will appear here as projects are published.</p>
              ) : (
                groups.map((group) => (
                  <article key={group.name} className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
                    <h2 className="text-xl font-semibold text-white">{group.name}</h2>
                    <p className="mt-3 text-sm leading-6 text-slate-400">{group.description}</p>
                    <p className="mt-5 text-sm font-semibold text-sky-200">
                      {group.projectCount} {group.projectCount === 1 ? 'project' : 'projects'}
                    </p>
                  </article>
                ))
              )}
            </div>
          </section>

          <section id="activity" className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
            <div className="max-w-xl">
              <div className="mb-4 flex items-center gap-3 text-sky-200">
                <MessageSquare className="size-5" aria-hidden="true" />
                <h2 className="text-3xl font-semibold tracking-tight text-white">Recent activity</h2>
              </div>
              <p className="text-sm leading-6 text-slate-400">
                Public activity helps visitors understand that GameGuild is not just a catalog. It is a working community where project updates, testing notes,
                and portfolio changes are visible.
              </p>
            </div>
            <div className="space-y-3">
              {activities.length === 0 ? (
                <p className="text-sm leading-6 text-slate-400">Community activity will appear here as projects are updated.</p>
              ) : (
                activities.map((activity) => (
                  <article key={`${activity.actor}-${activity.target}`} className="block rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                    <p className="text-sm leading-6 text-slate-300">
                      <span className="font-semibold text-white">{activity.actor}</span> {activity.action}{' '}
                      <span className="font-semibold text-sky-200">{activity.target}</span>
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">
                      {publishedProjects.find((project) => activity.href === `/projects/${project.slug}`)?.summary}
                    </p>
                  </article>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
