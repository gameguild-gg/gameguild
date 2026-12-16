import type { Program } from '@/lib/api/generated';

export function courseSlug(course: Program) {
  const slug = course.slug?.trim();
  return slug && slug !== '.' && slug !== '..' && !/[/?#\\]/.test(slug) ? slug : undefined;
}

export function shouldUseUnoptimizedCourseImage(src: string): boolean {
  if (src.endsWith('.svg')) {
    return true;
  }

  try {
    const url = new URL(src);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

const courseArt = new Map([
  ['intro2gpro', '/assets/images/course-programming.webp'],
  ['ai4games', '/assets/images/course-ai.webp'],
]);

export function courseImage(value: unknown) {
  if (typeof value !== 'string') return undefined;
  const path = value.trim();
  if (/^\/(?!\/)/.test(path)) return path;
  try {
    const url = new URL(path);
    if (url.protocol !== 'https:' || url.username || url.password || url.hostname === 'placehold.co' || url.pathname.endsWith('/placeholder.svg'))
      return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

export function courseFallback(slug?: string | null) {
  return courseArt.get(slug ?? '') ?? '/assets/images/community-studio.webp';
}
