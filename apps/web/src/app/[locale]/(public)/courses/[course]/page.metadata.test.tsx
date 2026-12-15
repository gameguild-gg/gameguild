import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getCachedPublicCourseBySlugMock } = vi.hoisted(() => ({
  getCachedPublicCourseBySlugMock: vi.fn(),
}));

vi.mock('@/lib/courses/cached-public-course', () => ({
  getCachedPublicCourseBySlug: getCachedPublicCourseBySlugMock,
}));
vi.mock('@/lib/courses/services/course-products', () => ({
  getPublicCourseProducts: vi.fn(),
}));
vi.mock('@/lib/courses/services/course-viewer-access', () => ({
  getCourseViewerAccess: vi.fn(),
}));
vi.mock('@/components/courses/course/course-landing-page', () => ({
  CourseLandingPage: () => null,
}));

vi.mock('next-intl/server', () => ({
  getTranslations: async ({ locale, namespace }: { locale: string; namespace: 'courseCatalog' | 'courseDetails' }) => {
    const { createTranslator } = await import('next-intl');
    const messages = locale === 'pt-BR' ? await import('@/i18n/messages/pt-BR.json') : await import('@/i18n/messages/en-US.json');
    return createTranslator({ locale, namespace, messages: messages.default });
  },
}));

import { generateMetadata } from './page';
import { SITE_BASE_URL } from '@/lib/seo';

describe('course page metadata', () => {
  beforeEach(() => {
    getCachedPublicCourseBySlugMock.mockReset();
  });

  it('only uses preview metadata for a known syllabus during an outage', async () => {
    const params = Promise.resolve({ locale: 'pt-BR', course: 'ai4games' });
    getCachedPublicCourseBySlugMock.mockResolvedValue({ success: false, reason: 'unavailable' });
    expect(await generateMetadata({ params })).toMatchObject({
      title: { absolute: expect.stringContaining('Prévia do curso') },
      alternates: { canonical: SITE_BASE_URL + '/pt-BR/courses/ai4games' },
    });
    getCachedPublicCourseBySlugMock.mockResolvedValue({ success: false, reason: 'not-found' });
    expect((await generateMetadata({ params })).title).not.toContain('Prévia');
  });

  it('uses the localized search description, real cover and canonical URL for AI for Games', async () => {
    getCachedPublicCourseBySlugMock.mockResolvedValue({ success: true, data: { title: 'AI for Games', thumbnail: 'https://placehold.co/400' } });
    const metadata = await generateMetadata({ params: Promise.resolve({ locale: 'pt-BR', course: 'ai4games' }) });
    expect(metadata).toMatchObject({
      title: { absolute: 'AI for Games | Curso de IA para jogos — GameGuild' },
      description: expect.stringContaining('labirinto'),
      alternates: { canonical: SITE_BASE_URL + '/pt-BR/courses/ai4games' },
      openGraph: { images: [SITE_BASE_URL + '/assets/images/course-ai.webp'] },
    });
  });

  it('uses the course title, canonical, and hreflang alternates', async () => {
    getCachedPublicCourseBySlugMock.mockResolvedValue({
      success: true,
      data: {
        title: 'Preview Course',
        description: 'The course description.',
        thumbnail: 'https://example.test/preview.png',
      },
    });

    const metadata = await generateMetadata({ params: Promise.resolve({ locale: 'en-US', course: 'preview-course' }) });

    expect(getCachedPublicCourseBySlugMock).toHaveBeenCalledWith('preview-course');
    expect((metadata.title as { absolute: string }).absolute).toBe('Preview Course — GameGuild');
    expect(metadata.description).toBe('The course description.');
    expect((metadata.openGraph as { images?: string[] }).images).toEqual(['https://example.test/preview.png']);
    expect(metadata.alternates?.canonical).toBe(`${SITE_BASE_URL}/courses/preview-course`);
    const languages = metadata.alternates?.languages as Record<string, string>;
    expect(languages['en-US']).toBe(`${SITE_BASE_URL}/courses/preview-course`);
    expect(languages['pt-BR']).toBe(`${SITE_BASE_URL}/pt-BR/courses/preview-course`);
    expect(languages['x-default']).toBe(`${SITE_BASE_URL}/courses/preview-course`);
  });
});
