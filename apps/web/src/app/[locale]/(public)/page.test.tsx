import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  redirect: vi.fn(() => {
    throw new Error('NEXT_REDIRECT');
  }),
}));

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({ get: () => undefined })),
}));

const sessionMock = { session: null, token: null, tenantId: null };
vi.mock('@/auth', async () => {
  const actual = await vi.importActual<typeof import('@/auth')>('@/auth');
  return {
    ...actual,
    auth: vi.fn(async () => sessionMock.session),
    getRequestAuthContext: vi.fn(async () => sessionMock),
  };
});

// Issue #1563: every home-page public fetcher failing (stale token → 401, or
// API outage → 502/503) must degrade to empty data, not throw into the
// global-error boundary.
vi.mock('@/lib/projects/public-projects', () => ({
  PUBLIC_PROJECT_PAGE_SIZE: 9,
  getPublishedProjects: vi.fn(async () => {
    throw new Error('Public projects could not be loaded.');
  }),
}));

vi.mock('@/lib/community/public-community-queries', () => ({
  getPublicMemberSpotlights: vi.fn(async () => {
    throw new Error('spotlights failed');
  }),
  getPublicPlaytests: vi.fn(async () => {
    throw new Error('playtests failed');
  }),
  getPublicActivities: vi.fn(async () => {
    throw new Error('activities failed');
  }),
}));

vi.mock('@/lib/blogs/queries', () => ({
  getBlogIndex: vi.fn(async () => {
    throw new Error('blog failed');
  }),
}));

vi.mock('@/lib/courses/services/course.service', () => ({
  getPublicCourseCatalog: vi.fn(async () => {
    throw new Error('catalog failed');
  }),
}));

vi.mock('@/i18n/navigation', () => ({
  Link: () => null,
  redirect: vi.fn(),
}));

vi.mock('@/components/feed/social-feed-tabs', () => ({
  isSocialFeedTab: (value: string) => value === 'all' || value === 'following',
}));

vi.mock('next-intl/server', () => ({
  getTranslations: vi.fn(async () => (key: string) => key),
}));

const { default: Page } = await import('./page');

describe('public home page resilience (issue #1563)', () => {
  it('renders despite every public data source throwing', async () => {
    const element = await Page({
      params: Promise.resolve({ locale: 'en' }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);
    expect(element).toBeDefined();
  });
});
