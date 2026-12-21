import { fireEvent, render, screen, within } from '@testing-library/react';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { authMock, getTokenMock, requestMock, getPublishedProjectsMock, getPublishedProjectsPageMock, getVisibleProjectMock, publicQueriesMocks, launchPadQueriesMock } = vi.hoisted(() => ({
  authMock: vi.fn(),
  getTokenMock: vi.fn(),
  requestMock: vi.fn(),
  getPublishedProjectsMock: vi.fn(),
  getPublishedProjectsPageMock: vi.fn(),
  getVisibleProjectMock: vi.fn(),
  publicQueriesMocks: {
    getPublicPlaytests: vi.fn(),
    getPublicMemberSpotlights: vi.fn(),
    getPublicActivities: vi.fn(),
    getPublicCommunityGroups: vi.fn(),
  },
  launchPadQueriesMock: {
    getPublicLaunchPadEvents: vi.fn(),
  },
}));

vi.mock('@/auth', () => ({
  auth: authMock,
  getSession: authMock,
  getToken: getTokenMock,
}));

vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace: string) => (key: string) => `${namespace}.${key}`,
}));

vi.mock('@game-guild/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@game-guild/client')>()),
  createServerClient: () => ({ request: requestMock }),
}));

vi.mock('@game-guild/client/react', () => ({
  useAuth: () => ({ signOut: vi.fn() }),
}));

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('@/i18n', () => ({
  Link: ({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/lib/projects/public-projects', () => ({
  getPublishedProjects: getPublishedProjectsMock,
  getPublishedProjectsPage: getPublishedProjectsPageMock,
  PUBLIC_PROJECT_PAGE_SIZE: 12,
  getVisibleProject: getVisibleProjectMock,
}));

vi.mock('@/lib/community/public-community-queries', () => publicQueriesMocks);
vi.mock('@/lib/launch-pad/queries', () => launchPadQueriesMock);

import { PublicWebsiteHeader } from '@/components/app/app-shell';
import CommunityPage from './[locale]/(public)/community/page';
import JobsPage from './[locale]/(public)/jobs/page';
import LaunchPadPage from './[locale]/(social)/launch-pad/page';
import ShowcasePage from './[locale]/(social)/projects/page';
import ProjectDetailPage from './[locale]/(social)/projects/[slug]/page';
import TestingLabPage from './[locale]/(public)/testing-lab/page';
import HomePage from './[locale]/(public)/page';

const publishedProject = {
  slug: 'real-api-project',
  title: 'Real API Project',
  creator: 'Ada Builder',
  creatorRole: 'Game creator',
  summary: 'A real published project returned by the Projects API.',
  description: 'This project is rendered from the tenant-scoped Projects API instead of static showcase data.',
  status: 'Published',
  tags: ['API', 'Testing Lab'],
  coursePath: 'Independent project',
  accent: 'from-sky-400/30 via-cyan-300/10 to-slate-950',
  previewImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1400&h=900&fit=crop',
  buildType: 'Game',
  feedbackGoal: 'Validate the public project route.',
  metrics: [
    { label: 'Releases', value: '1' },
    { label: 'Followers', value: '2' },
    { label: 'Feedback', value: '3' },
  ],
  media: [{ label: 'Latest release', detail: '1.0.0' }],
};

describe('public community website UX', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getPublishedProjectsMock.mockResolvedValue([publishedProject]);
    getPublishedProjectsPageMock.mockResolvedValue([publishedProject]);
    getVisibleProjectMock.mockResolvedValue(publishedProject);
    publicQueriesMocks.getPublicPlaytests.mockResolvedValue([
      {
        title: 'Real API Playtest',
        date: 'Tuesday, 7:00 PM UTC',
        format: 'Online session',
        seats: '8 open seats',
        href: '/testing-lab/events/event-1',
      },
    ]);
    publicQueriesMocks.getPublicMemberSpotlights.mockResolvedValue([
      {
        name: 'Ada Builder',
        handle: '@adabuilder',
        role: 'Game creator',
        focus: 'Independent project',
        contribution: 'A real published project returned by the Projects API.',
      },
    ]);
    publicQueriesMocks.getPublicActivities.mockResolvedValue([
      {
        actor: 'Ada Builder',
        action: 'recently updated the project',
        target: 'Real API Project',
        href: '/projects/real-api-project',
      },
    ]);
    publicQueriesMocks.getPublicCommunityGroups.mockResolvedValue([
      { name: 'Independent project', description: '1 published community project.', projectCount: 1 },
    ]);
    launchPadQueriesMock.getPublicLaunchPadEvents.mockResolvedValue([
      {
        id: 'launch-event-1',
        name: 'Community Launch Showcase',
        description: 'Present tested community projects to the community.',
        startsAt: '2026-10-02T18:00:00.000Z',
        endsAt: '2026-10-02T21:00:00.000Z',
        status: 'ApplicationsOpen',
        applicationsCloseAt: '2026-10-01T18:00:00.000Z',
      },
      {
        id: 'launch-event-2',
        name: 'November Release Room',
        description: 'A scheduled community release showcase.',
        startsAt: '2026-11-04T17:00:00.000Z',
        endsAt: '2026-11-04T20:00:00.000Z',
        status: 'Scheduled',
      },
      {
        id: 'launch-event-3',
        name: 'September Showcase',
        description: 'A completed community event.',
        startsAt: '2026-09-04T17:00:00.000Z',
        endsAt: '2026-09-04T20:00:00.000Z',
        status: 'Completed',
      },
    ]);
    requestMock.mockImplementation(async ({ path }: { path: string }) =>
      path === '/v1/access/capabilities'
        ? { ok: true, data: { capabilities: [] } }
        : { ok: true, data: [] },
    );
  });

  it('exposes a compact community-first information architecture in the header', async () => {
    authMock.mockResolvedValueOnce(null);

    render(await PublicWebsiteHeader());

    const nav = screen.getByRole('navigation', { name: /main navigation/i });
    expect(within(nav).getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Community',
      'Projects',
      'Testing Lab',
      'Launch Pad',
    ]);
    expect(within(nav).getAllByRole('button').map((button) => button.textContent)).toEqual(['Learn', 'More']);

    fireEvent.click(within(nav).getByRole('button', { name: /learn/i }));
    expect((await screen.findAllByRole('menuitem')).map((item) => item.textContent)).toEqual(['Courses']);
  });

  it('lists every public page in the mobile navigation sheet', async () => {
    authMock.mockResolvedValueOnce(null);

    render(await PublicWebsiteHeader());

    fireEvent.click(screen.getByRole('button', { name: 'Open public navigation' }));
    const nav = await screen.findByRole('navigation', { name: 'Mobile navigation' });
    expect(within(nav).getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Community', '/community'],
      ['Blogs', '/blogs'],
      ['Courses', '/courses'],
      ['Projects', '/projects'],
      ['Testing Lab', '/testing-lab'],
      ['Launch Pad', '/launch-pad'],
      ['Jobs', '/jobs'],
      ['About', '/about'],
    ]);
  });

  it('keeps one brand destination for visitors and for members; the root route decides (#1233)', async () => {
    const sessions = [
      null,
      {
        user: { id: 'member-1', name: 'Maya Torres', email: 'maya@gameguild.gg', image: null },
        expires: '2026-12-31T00:00:00.000Z',
      },
    ];

    for (const session of sessions) {
      authMock.mockResolvedValueOnce(session);
      const { container, unmount } = render(await PublicWebsiteHeader());

      expect(within(container).getByRole('link', { name: 'GameGuild home' })).toHaveAttribute('href', '/');
      unmount();
    }
  });

  it('gives signed-in members the same account menu as the signed-in shells (#1239)', async () => {
    authMock.mockResolvedValueOnce({
      user: {
        id: 'member-1',
        name: 'Maya Torres',
        email: 'maya@gameguild.gg',
        image: null,
      },
      expires: '2026-12-31T00:00:00.000Z',
    });

    render(await PublicWebsiteHeader());

    // The public header no longer probes capabilities to offer a second way
    // into the workspace: `/dashboard` is a legacy redirect to it.
    expect(requestMock).not.toHaveBeenCalled();
    const profile = screen.getByRole('button', { name: 'Open Maya Torres account menu' });
    expect(profile).toHaveTextContent('Maya Torres');
    expect(profile).toHaveTextContent('maya@gameguild.gg');
    fireEvent.click(profile);
    const menu = await screen.findByRole('menu');
    expect(within(menu).getAllByRole('menuitem').map((item) => [item.textContent, item.getAttribute('href')])).toEqual([
      ['My Workspace', '/workspace'],
      ['Account settings', '/workspace/settings/account'],
      ['Sign out', null],
    ]);
  });

  it('shows the authenticated member profile instead of sign-in calls to action', async () => {
    authMock.mockResolvedValueOnce({
      user: {
        id: 'user-1',
        name: 'Ada Lovelace',
        email: 'ada@gameguild.gg',
        image: null,
      },
      expires: '2026-12-31T00:00:00.000Z',
    });

    render(await PublicWebsiteHeader());

    expect(screen.queryByRole('link', { name: /^sign in$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /join community/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /open ada lovelace account menu/i })).toBeInTheDocument();
    expect(screen.getByText('AL')).toBeInTheDocument();
  });

  it('falls back to the sign-in actions for a session it cannot identify', async () => {
    authMock.mockResolvedValueOnce({
      user: { name: 'Ghost Member', email: 'ghost@gameguild.gg', image: null },
      expires: '2026-12-31T00:00:00.000Z',
    });

    render(await PublicWebsiteHeader());

    expect(screen.queryByRole('button', { name: /account menu/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^sign in$/i })).toHaveAttribute('href', '/sign-in');
  });

  it('turns the home page into a community gateway', async () => {
    authMock.mockResolvedValueOnce(null);

    render(await HomePage({ params: Promise.resolve({ locale: 'en-US' }) } as PageProps<'/[locale]'>));

    expect(screen.getByRole('heading', { name: /learn, build & connect/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /latest projects/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Real API Project' })).toBeInTheDocument();
    expect(getPublishedProjectsMock).toHaveBeenCalledOnce();
    expect(screen.getByRole('link', { name: /real api playtest/i })).toBeInTheDocument();
    expect(screen.getAllByText('Ada Builder').length).toBeGreaterThan(0);
    expect(screen.getByText(/recently updated the project/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /active members/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /upcoming playtests/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /community activity/i })).toBeInTheDocument();
  });

  it('renders Projects as a searchable social gallery and keeps the project detail path', async () => {
    render(await ShowcasePage({ searchParams: Promise.resolve({}) }));

    expect(screen.getByRole('heading', { name: 'Projects' })).toBeInTheDocument();
    expect(screen.getByAltText(/real api project artwork/i)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /view project/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /manage your projects/i })).toHaveAttribute('href', '/workspace/projects');
    expect(screen.getByLabelText('Search projects')).toBeInTheDocument();
    expect(getPublishedProjectsPageMock).toHaveBeenCalledWith(0, 13, '', undefined);
  });

  it('renders project detail with creator, media, playtest status, and community CTAs', async () => {
    render(await ProjectDetailPage({ params: Promise.resolve({ slug: 'real-api-project' }) }));

    expect(screen.getByRole('heading', { name: /real api project/i })).toBeInTheDocument();
    expect(screen.getByAltText(/real api project project artwork/i)).toBeInTheDocument();
    expect(screen.getAllByText(/creator/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/playtest/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /browse playtests/i })).toHaveAttribute('href', '/testing-lab');
    expect(getVisibleProjectMock).toHaveBeenCalledWith('real-api-project');
  });

  it('returns not found when the Projects API hides an inaccessible slug', async () => {
    getVisibleProjectMock.mockResolvedValueOnce(null);

    await expect(
      ProjectDetailPage({ params: Promise.resolve({ project: 'private-project' }) }),
    ).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  });

  it('renders the community hub and the social Testing Lab page', async () => {
    render(await CommunityPage());

    expect(screen.getByRole('heading', { name: /community hub/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /member spotlights/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /recent activity/i })).toBeInTheDocument();

    render(await TestingLabPage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByRole('heading', { name: 'Test. Play. Earn.', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'No events available' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Prepare a project' })).toHaveAttribute('href', '/workspace/projects');
  });

  it('renders Launch Pad as a chronological community event schedule', async () => {
    render(await LaunchPadPage());

    expect(screen.getByRole('heading', { name: /launch pad/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Community Launch Showcase' })).toBeInTheDocument();
    expect(screen.getByText('November Release Room')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Past events' })).toBeInTheDocument();
    expect(screen.getByText('September Showcase')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /see signup options/i })).toHaveAttribute('href', '/launch-pad/events/launch-event-1');
    expect(screen.getByRole('link', { name: /your participation/i })).toHaveAttribute('href', '/launch-pad/participation');
  });

  it('replaces the jobs placeholder with a community opportunities page', async () => {
    render(await JobsPage());

    expect(screen.getByRole('heading', { name: /community opportunities/i })).toBeInTheDocument();
    expect(screen.getAllByText(/mentor/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/show modal immediately/i)).not.toBeInTheDocument();
  });
});
