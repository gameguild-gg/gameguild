import type { Program } from '@/lib/api/generated';
import { courseSlug, courseImage } from '@/components/courses/course/course-image';
import { getCourseLevelConfig } from '@/lib/courses/services/course.service';

export type CoursePick = {
  slug: string;
  title: string;
  thumbnail?: string | null;
  summary?: string | null;
  level: string;
  estimatedHours?: number | null;
  href: string;
  preview: boolean;
};

// These public syllabi in src/data/courses have editorial previews only.
// A published catalog entry always takes precedence, including its access rules.
export const previewCovers = {
  intro2gpro: '/assets/images/course-programming.webp',
  ai4games: '/assets/images/course-ai.webp',
  portfolio: '/assets/images/course-hero.webp',
  python: '/assets/images/course-python.webp',
  'game-publishing': '/assets/images/course-publishing.webp',
};
export type PreviewSlug = keyof typeof previewCovers;

export function isPreviewSlug(slug?: string | null): slug is PreviewSlug {
  return !!slug && Object.hasOwn(previewCovers, slug);
}

export function coursePicks(courses: Program[], t: (key: string) => string): CoursePick[] {
  const seen = new Set<string>();
  const picks: CoursePick[] = [];
  for (const course of courses) {
    const slug = courseSlug(course);
    const title = course.title?.trim();
    if (!slug || !title || seen.has(slug)) continue;
    seen.add(slug);
    const level = getCourseLevelConfig(course.difficulty).name;
    picks.push({
      slug,
      title,
      href: '/courses/' + encodeURIComponent(slug),
      thumbnail: courseImage(course.thumbnail),
      preview: false,
      estimatedHours: course.estimatedHours,
      level: t('levels.' + level),
      summary: slug === 'intro2gpro' || slug === 'ai4games' ? t('previews.' + slug + '.summary') : course.description,
    });
  }
  for (const [slug, thumbnail] of Object.entries(previewCovers)) {
    if (seen.has(slug)) continue;
    picks.push({
      slug,
      thumbnail,
      preview: true,
      title: t('previews.' + slug + '.title'),
      summary: t('previews.' + slug + '.summary'),
      href: '/courses/preview/' + slug,
      level: t('preview'),
    });
  }
  return picks;
}
