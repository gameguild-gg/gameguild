import { presentTestingEvents } from '@/components/testing-lab/landing/testing-events-presentation';
import type { TestingLabPublicTestingEventProjection } from '@game-guild/client';
import type { Program } from '@/lib/api/generated';
import type { BlogPostSummary } from '@/lib/blogs/types';
import { isReservedBlogSegment } from '@/lib/blogs/seo';
import type { PublicProject } from '@/lib/community/public-community';

export interface Story {
  title: string;
  href: string;
  kind: 'devlog' | 'tutorial' | 'story' | 'project' | 'design';
  author?: string;
  published?: number;
  minutes?: number;
  summary?: string;
  cover?: string;
}

function segment(value?: string | null) {
  const name = value?.trim();
  if (!name || name === '.' || name === '..' || /[/?#\\]/.test(name)) return;
  return encodeURIComponent(name);
}

function cover(value: unknown) {
  if (typeof value !== 'string' || !value.trim()) return;
  const path = value.trim();
  if (/^\/assets\//.test(path)) return path;
  try {
    const image = new URL(path);
    if (image.protocol !== 'https:' || image.username || image.password || image.hostname === 'placehold.co' || image.pathname.endsWith('/placeholder.svg'))
      return;
    return image.href;
  } catch {
    return;
  }
}

function unique<T extends { href: string }>(items: T[]) {
  const seen = new Set<string>();
  return items.filter(({ href }) => {
    if (seen.has(href)) return false;
    seen.add(href);
    return true;
  });
}

// The public index is the publication boundary. Publishing a new post refreshes
// the lead without a separate homepage pin, schedule or editor role.
export function communityStories(posts: BlogPostSummary[], now: number) {
  return unique(
    posts
      .flatMap((post): Story[] => {
        const handle = segment(post.primaryAuthorHandle);
        const slug = segment(post.slug);
        const title = post.title?.trim();
        const published = post.publishedAt ? Date.parse(post.publishedAt) : undefined;
        if (!title || !handle || !slug || isReservedBlogSegment(handle) || (published !== undefined && (!Number.isFinite(published) || published > now)))
          return [];
        const topics = [title, ...(post.tags ?? [])].join(' ');
        return [
          {
            title,
            href: `/blogs/${handle}/${slug}`,
            kind: /\bdevlog\b/i.test(topics) ? 'devlog' : /\btutorial\b/i.test(topics) ? 'tutorial' : 'story',
            author: [
              ...new Set(
                [post.primaryAuthorDisplayName?.trim() || post.primaryAuthorHandle?.trim(), ...(post.coAuthorHandles ?? []).map((name) => name.trim())].filter(
                  Boolean,
                ),
              ),
            ].join(', '),
            published,
            minutes: post.readTimeMinutes && post.readTimeMinutes > 0 ? post.readTimeMinutes : undefined,
            summary: post.excerpt?.trim(),
            cover: cover(post.ogImageUrl),
          },
        ];
      })
      .sort((a, b) => (b.published ?? 0) - (a.published ?? 0)),
  );
}

export function coursePreviews(courses: Program[]) {
  return unique(
    courses.flatMap((course) => {
      const slug = segment(course.slug);
      const title = course.title?.trim();
      if (!slug || !title) return [];
      return [{ title, href: `/courses/${slug}`, cover: cover(course.thumbnail), summary: course.description?.trim(), level: course.difficulty, slug }];
    }),
  ).slice(0, 4);
}

// Games in the public projection are approved for the event. Capacity belongs
// to a slot, so the card opens the event and never promises a per-game seat.
export function openPlaytests(events: TestingLabPublicTestingEventProjection[], now: number) {
  const entries = events
    .flatMap((event) => {
      const id = segment(event.id);
      const name = event.name?.trim();
      const start = Date.parse(event.startsAt ?? '');
      const end = Date.parse(event.endsAt ?? '');
      if (!id || !name || !Number.isFinite(start) || !(end > start) || end <= now || !event.games?.length) return [];
      const slots = (event.slots ?? []).filter((slot) => {
        const slotEnd = slot.endsAt ? Date.parse(slot.endsAt) : end;
        const slotStart = slot.startsAt ? Date.parse(slot.startsAt) : start;
        return slotEnd > now && slotEnd > slotStart && slotStart < end && (slot.availableTesterCount == null || slot.availableTesterCount > 0);
      });
      const [session] = presentTestingEvents([{ ...event, slots }], new Date(now));
      if (!session?.testerRegistrationOpen || session.availableTesterCount === 0) return [];
      return event.games.flatMap((game) => {
        const project = segment(game.projectId);
        const title = game.title?.trim();
        if (!project || !title) return [];
        return [
          {
            project,
            title,
            cover: cover(game.imageUrl),
            summary: game.shortDescription?.trim() || game.description?.trim(),
            name,
            start,
            live: start <= now,
            href: '/testing-lab/events/' + id,
          },
        ];
      });
    })
    .sort((a, b) => a.start - b.start);
  const byProject = new Map<string, (typeof entries)[number]>();
  for (const game of entries) if (!byProject.has(game.project)) byProject.set(game.project, game);
  return [...byProject.values()].slice(0, 6);
}

// The member workspace requires sign-in. Give guests an in-page, publicly
// sourced preview, reserving the workspace destination for participation.
export function projectPreviews(projects: PublicProject[]) {
  return unique(
    projects.flatMap((project) => {
      const slug = segment(project.slug);
      if (!slug || !project.title?.trim()) return [];
      return [
        {
          title: project.title.trim(),
          author: project.creator,
          category: project.tags?.[0] || project.buildType,
          summary: project.summary,
          kind: 'project' as const,
          cover: cover(project.previewImage),
          href: `#project-${slug}`,
          slug,
          description: project.description,
          website: project.media.find((item) => item.label === 'Project website')?.href,
          source: project.media.find((item) => item.label === 'Source repository')?.href,
        },
      ];
    }),
  ).slice(0, 3);
}
