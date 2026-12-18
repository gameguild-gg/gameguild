import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  subscribe: vi.fn(),
  redirect: vi.fn((args: unknown) => {
    throw new Error(`redirect:${JSON.stringify(args)}`);
  }),
}));

vi.mock('@/lib/contact/actions', () => ({ subscribeNewsletterAction: mocks.subscribe }));
vi.mock('@/auth', () => ({ auth: mocks.auth, getToken: vi.fn().mockResolvedValue(null) }));
vi.mock('@/lib/community/industry-jobs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/community/industry-jobs')>()),
  getIndustryJobs: vi.fn().mockResolvedValue({ jobs: [], unavailable: [] }),
}));

vi.mock('next-intl/server', () => ({
  getNow: async () => new Date('2026-12-14'),
  getTranslations: async (namespace: string) => {
    if (namespace !== 'home') return (key: string) => key;
    const { createTranslator } = await import('next-intl');
    const { default: messages } = await import('@/i18n/messages/en-US.json');
    return createTranslator({ locale: 'en-US', messages, namespace: 'home' });
  },
}));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
  redirect: mocks.redirect,
}));
vi.mock('@/lib/testing-lab/events-public-queries', () => ({
  getPublicTestingEventsDirectory: vi.fn().mockResolvedValue({ events: [] }),
}));
vi.mock('@/lib/projects/public-projects', () => ({
  getPublishedProjects: vi.fn().mockResolvedValue([]),
  PUBLIC_PROJECT_PAGE_SIZE: 24,
}));
vi.mock('@/lib/courses/services/course.service', () => ({
  getPublicCourseCatalog: vi.fn().mockResolvedValue({ success: true, data: [] }),
}));
vi.mock('@/lib/blogs/queries', () => ({
  getBlogIndex: vi.fn().mockResolvedValue({ items: [], hasMore: false }),
}));

import { openPlaytests } from './home/content';
import { upcomingEvents } from './home/events';
import RootPage from './page';

const session = {
  id: 'open',
  name: 'Playtest',
  status: 'Scheduled' as const,
  startsAt: '2027-01-01T12:00:00Z',
  endsAt: '2027-01-01T14:00:00Z',
  games: [{ projectId: 'island', title: 'Island game', imageUrl: 'javascript:invalid' }],
  slots: [{ id: 's', maxTesters: 2, availableTesterCount: 1 }],
  configuration: { frozenAt: '2026-10-01', testerRegistrationSchema: {} },
};
const props = { params: Promise.resolve({ locale: 'en-US' }) } as never;

describe('contextual root page', () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it('sends signed-in members to the social shell', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'user-1' } });

    await expect(RootPage(props)).rejects.toThrow('redirect:{"href":"/feed","locale":"en-US"}');
  });

  it('preserves a supported social tab during the redirect', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'user-1' } });

    await expect(
      RootPage({
        params: Promise.resolve({ locale: 'en-US' }),
        searchParams: Promise.resolve({ tab: 'following' }),
      } as never),
    ).rejects.toThrow('redirect:{"href":"/feed?tab=following","locale":"en-US"}');
  });

  // #1233: the landing page stays the signed-out experience and `/` stays
  // contextual. These pin the contract the decision relies on.
  it('drops unsupported query parameters but keeps the tag filter', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'user-1' } });

    await expect(
      RootPage({
        params: Promise.resolve({ locale: 'en-US' }),
        searchParams: Promise.resolve({ tab: 'not-a-feed-tab', tag: 'unity', utm_source: 'x' }),
      } as never),
    ).rejects.toThrow('redirect:{"href":"/feed?tag=unity","locale":"en-US"}');
  });

  it('sends members to the feed in the locale they asked for', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'user-1' } });

    await expect(RootPage({ params: Promise.resolve({ locale: 'pt-BR' }) } as never)).rejects.toThrow('redirect:{"href":"/feed","locale":"pt-BR"}');
  });

  it('shows the newest published story and keeps guest browsing separate from joining', async () => {
    mocks.auth.mockResolvedValue(null);
    const { getBlogIndex } = await import('@/lib/blogs/queries');
    const post = {
      title: 'Building a level',
      slug: 'new',
      primaryAuthorHandle: 'ada',
      coAuthorHandles: ['sky'],
      publishedAt: '2026-01-02',
      readTimeMinutes: 3,
      tags: ['devlog'],
      ogImageUrl: 'https://placehold.co/200',
    };
    vi.mocked(getBlogIndex).mockResolvedValueOnce({
      items: [
        { ...post, title: 'Earlier story', slug: 'old', publishedAt: '2026-01-01' },
        post,
        post,
        { ...post, slug: 'future', title: 'Future', publishedAt: '2999-01-01' },
        { ...post, slug: '../bad', title: 'Invalid' },
      ],
      hasMore: false,
    } as Awaited<ReturnType<typeof getBlogIndex>>);
    render(await RootPage({ params: Promise.resolve({ locale: 'pt-BR' }), searchParams: Promise.resolve({ tab: 'following' }) } as never));

    expect(mocks.redirect).not.toHaveBeenCalled();
    expect(screen.getAllByRole('link', { name: 'Join us' })).toHaveLength(2);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('GameGuild');
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('sr-only');
    for (const id of ['projects', 'guides']) {
      expect(document.querySelector('#' + id + ' h2')).toHaveAttribute('tabindex', '-1');
    }
    expect(screen.getByRole('heading', { level: 2, name: 'Building a level' })).toBeInTheDocument();
    expect(screen.getAllByText('Building a level')).toHaveLength(1);
    expect(screen.getAllByText('By ada, sky').filter((node) => !node.closest('[aria-hidden="true"]'))).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Read' })).toHaveAttribute('href', '/blogs/ada/new');
    expect(screen.getByRole('link', { name: /Earlier story/ })).toHaveAttribute('href', '/blogs/ada/old');
    expect(screen.queryByText(/Future|Invalid/)).not.toBeInTheDocument();
    expect(document.querySelector('main img')).toHaveAttribute('src', expect.stringContaining('community-studio'));
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in');
    expect(within(screen.getByRole('main')).getByRole('link', { name: 'Join us' })).toHaveAttribute('href', '/sign-up?redirectTo=%2Fpt-BR%2Ffeed');
  });

  it('moves between editorial stories with buttons, keys and horizontal swipes, ignoring vertical scroll', async () => {
    mocks.auth.mockResolvedValue(null);
    render(await RootPage(props));
    const next = screen.getByRole('button', { name: 'Next story' });
    const previous = screen.getByRole('button', { name: 'Previous story' });
    const carousel = screen.getByRole('region', { name: 'Featured stories' });
    const target = () => within(carousel).getByRole('link', { name: 'Read' }).getAttribute('href');
    expect(target()).toBe('/stories/shortcut');
    const related = screen.getByRole('heading', { name: 'More to read' }).parentElement!;
    expect(within(related).getAllByRole('link')).toHaveLength(3);
    expect(related.querySelector('a[href="/stories/shortcut"]')).toBeNull();
    fireEvent.click(previous);
    expect(target()).toBe('/stories/last-coin');
    expect(related.querySelector('a[href="/stories/last-coin"]')).toBeNull();
    expect(screen.getByRole('button', { name: 'One coin too many' })).toHaveAttribute('aria-current', 'true');
    fireEvent.click(next);
    expect(target()).toBe('/stories/shortcut');
    fireEvent.keyDown(next, { key: 'ArrowRight' });
    expect(target()).toBe('/stories/last-ship');
    fireEvent.keyDown(next, { key: 'Home' });
    expect(target()).toBe('/stories/shortcut');
    fireEvent.touchStart(carousel, { touches: [{ clientX: 120, clientY: 10 }] });
    fireEvent.touchEnd(carousel, { changedTouches: [{ clientX: 20, clientY: 190 }] });
    expect(target()).toBe('/stories/shortcut');
    fireEvent.touchStart(carousel, { touches: [{ clientX: 120, clientY: 10 }] });
    fireEvent.touchEnd(carousel, { changedTouches: [{ clientX: 20, clientY: 20 }] });
    expect(target()).toBe('/stories/last-ship');
    fireEvent.click(screen.getByRole('button', { name: 'The price of a shortcut' }));
    expect(target()).toBe('/stories/shortcut');
  });

  it('keeps the feature steady until a reader changes stories', async () => {
    mocks.auth.mockResolvedValue(null);
    vi.useFakeTimers();
    try {
      await act(async () => {
        render(await RootPage(props));
      });
      const title = () => within(screen.getByRole('region', { name: 'Featured stories' })).getByRole('heading', { level: 2 }).textContent;
      const advance = () =>
        act(() => {
          vi.advanceTimersByTime(8000);
        });
      expect(title()).toBe('The price of a shortcut');
      advance();
      advance();
      expect(title()).toBe('The price of a shortcut');
      fireEvent.click(screen.getByRole('button', { name: 'Next story' }));
      advance();
      expect(title()).toBe('The last ship out');
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps sample sessions out of the public results outside development', async () => {
    mocks.auth.mockResolvedValue(null);
    render(await RootPage({ params: Promise.resolve({ locale: 'en-US' }), searchParams: Promise.resolve({ previewPlaytests: 'open' }) } as never));
    expect(screen.queryByText('Rooftop Rush')).toBeNull();
    expect(screen.getByText(/No playtests are open/)).toBeInTheDocument();
  });

  it('keeps the home useful with no media, no courses, no stories and no upcoming events', async () => {
    mocks.auth.mockResolvedValue(null);
    render(await RootPage(props));
    expect(screen.getByRole('heading', { level: 2, name: 'The price of a shortcut' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'More to read' })).toHaveClass('sr-only');
    expect(screen.getByRole('link', { name: 'Read' })).toHaveAttribute('href', '/stories/shortcut');
    expect(screen.getByRole('link', { name: /See ways to contribute/ })).toHaveAttribute('href', '/jobs#community');
    expect(screen.getByRole('link', { name: /Visit the Testing Lab/ })).toHaveAttribute('href', '/testing-lab');
    expect(screen.queryByRole('heading', { name: /Learn game development|Latest from the community/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/Community stats|Everything You Need|Learn, Build/i)).not.toBeInTheDocument();
    expect(screen.queryByText('Try again')).not.toBeInTheDocument();
    expect(document.querySelectorAll('main a[href^="/guides/"]')).toHaveLength(4);
    expect(screen.getByText(/No playtests are open/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Add your game' })).toHaveAttribute('href', '/sign-up?redirectTo=%2Fworkspace%2Fprojects%2Fnew');
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('keeps the newsletter address after an error and confirms only a successful retry', async () => {
    mocks.auth.mockResolvedValue(null);
    mocks.subscribe.mockResolvedValueOnce('error').mockResolvedValueOnce('success');
    render(await RootPage(props));
    const form = screen.getByRole('form', { name: 'News from the community' });
    const input = within(form).getByRole('textbox', { name: 'Your email address' });
    expect(input).toBeRequired();
    fireEvent.change(input, { target: { value: 'test@example.invalid' } });
    fireEvent.submit(form);
    expect(await within(form).findByRole('alert')).toHaveTextContent('try again');
    expect(input).toHaveValue('test@example.invalid');
    // The retry is a transition: the next submit is dropped while it is still
    // pending, so wait for the form to settle before resubmitting.
    await waitFor(() => expect(form).toHaveAttribute('aria-busy', 'false'));
    expect(mocks.subscribe).toHaveBeenCalledWith({ email: 'test@example.invalid', locale: 'en-US', turnstileToken: null });
    fireEvent.submit(form);
    await within(form).findByText(/received your newsletter signup/);
    expect(input).not.toBeInTheDocument();
    expect(mocks.subscribe).toHaveBeenCalledTimes(2);
  });

  it('shows two featured job cards and four distinct studio listings without advertising totals', async () => {
    mocks.auth.mockResolvedValue(null);
    const { getIndustryJobs } = await import('@/lib/community/industry-jobs');
    const jobs = Array.from({ length: 8 }, (_, index) => ({
      title: 'Role ' + index,
      studio: ['Epic Games', 'Riot Games', 'Wildlife Studios'][index % 3]!,
      location: 'São Paulo',
      href: 'https://example.org/jobs/' + index,
    }));
    vi.mocked(getIndustryJobs).mockResolvedValueOnce({ jobs, unavailable: [] });
    render(await RootPage(props));
    const dismiss = screen.getByRole('button', { name: 'Dismiss announcement' });
    dismiss.focus();
    fireEvent.click(dismiss);
    expect(dismiss).not.toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Featured stories' })).getByRole('heading', { level: 2 })).toHaveFocus();
    const section = document.querySelector('#industry-jobs')!;
    expect(Array.from(section.querySelectorAll('ul'), (list) => list.children.length)).toEqual([2, 4]);
    const links = Array.from(section.querySelectorAll('a[href^="https://example.org/jobs/"]'), (link) => link.getAttribute('href'));
    expect(new Set(links).size).toBe(6);
    expect(section.querySelector('h2 + p')).toHaveTextContent('Epic Games · Riot Games · Wildlife Studios');
    expect(screen.getByRole('link', { name: 'Send us an opening' })).toHaveAttribute('href', '/contact?topic=other&context=job-listing');
    expect(section.textContent).not.toMatch(/\d+ (jobs|studios|openings|open positions)/i);
  });

  it('keeps public courses and retry available when other sources fail', async () => {
    mocks.auth.mockResolvedValue(null);
    const { getBlogIndex } = await import('@/lib/blogs/queries');
    const { getPublishedProjects } = await import('@/lib/projects/public-projects');
    const { getPublicCourseCatalog } = await import('@/lib/courses/services/course.service');
    vi.mocked(getBlogIndex).mockRejectedValueOnce(new Error('API down'));
    vi.mocked(getPublishedProjects).mockRejectedValueOnce(new Error('API down'));
    vi.mocked(getPublicCourseCatalog).mockResolvedValueOnce({
      success: true,
      data: [{ title: 'Game AI', slug: 'ai4games', difficulty: 'Intermediate' }],
    } as Awaited<ReturnType<typeof getPublicCourseCatalog>>);
    render(await RootPage(props));
    expect(screen.getAllByRole('heading', { level: 2 }).map((el) => el.textContent)).toEqual([
      'The price of a shortcut',
      'More to read',
      'Made by the guild',
      'Upcoming events',
      'Want players to try your game?',
      'Try this in your game',
      'Learn game development',
      'Community opportunities',
      'Join the guild',
      'News from the community',
    ]);
    expect(screen.getByRole('link', { name: /Game AI/ })).toHaveAttribute('href', '/courses/ai4games');
    const events = screen.getByRole('region', { name: 'Upcoming events' });
    expect(events).toHaveTextContent(/meetup.*dojo.*game jam/i);
    expect(within(events).getByRole('link', { name: 'Member calendar' })).toHaveAttribute('href', '/community/events');
    const listings = within(events).getByRole('list', { name: 'Public event listings' });
    expect(within(listings).getAllByRole('link')).toHaveLength(3);
    expect(listings.querySelector('time')).toHaveAttribute('datetime', '2027-01-13');
    expect(within(listings).getByRole('link', { name: /Global Game Jam/ })).toHaveAttribute('href', 'https://globalgamejam.org/');
    expect(within(screen.getByRole('list', { name: 'Made by the guild' })).getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('link', { name: 'Try again' })).toHaveAttribute('href', '/');
  });

  it('drops past events, keeps multi-day events through their last day and advances the schedule', () => {
    expect(upcomingEvents(new Date('2027-01-15')).map((event) => event.start)).toEqual(['2027-01-25', '2027-01-26', '2027-02-10']);
    expect(upcomingEvents(new Date('2027-01-31T20:00:00Z'))[0]?.title).toBe('Global Game Jam');
    expect(upcomingEvents(new Date('2027-02-01'))[0]?.title).toBe('Global Coding Dojo');
    expect(upcomingEvents(new Date('2027-02-11'))).toEqual([]);
  });

  it('keeps a full row of guild projects separate from member events when the public feed is empty', async () => {
    mocks.auth.mockResolvedValue(null);
    render(await RootPage(props));

    const gallery = screen.getByRole('list', { name: 'Made by the guild' });
    const links = within(gallery).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://github.com/gameguild-gg/catch-the-cat-ai-competition',
      'https://github.com/gameguild-gg/mobagen',
      'https://github.com/gameguild-gg/chess-competition',
    ]);
    expect(gallery.querySelectorAll('img')).toHaveLength(3);
    expect(gallery).not.toHaveTextContent(/jam|student/i);
    expect(screen.getByRole('region', { name: 'Upcoming events' })).not.toContainElement(gallery);
  });

  it('puts published projects first and never repeats their repositories', async () => {
    mocks.auth.mockResolvedValue(null);
    const { getPublishedProjects } = await import('@/lib/projects/public-projects');
    const project = {
      title: 'My game',
      slug: 'my-game',
      creator: 'Lee',
      creatorRole: 'Game creator',
      buildType: 'Game',
      summary: 'A puzzle game.',
      description: 'Catch a cat on a hex grid.',
      status: 'Published',
      coursePath: 'Independent project',
      previewImage: '/assets/images/project-cat.webp',
      accent: '',
      feedbackGoal: '',
      metrics: [],
      tags: [],
      media: [{ label: 'Source repository', detail: 'GitHub', href: 'https://github.com/gameguild-gg/catch-the-cat-ai-competition.git' }],
    };
    vi.mocked(getPublishedProjects).mockResolvedValueOnce([{ ...project, title: 'Lead', slug: 'lead', media: [] }, project]);
    render(await RootPage(props));

    const gallery = screen.getByRole('list', { name: 'Made by the guild' });
    const cards = within(gallery).getAllByRole('listitem');
    expect(cards).toHaveLength(3);
    expect(cards[0]).toHaveTextContent('My game');
    expect(cards[1]).toHaveTextContent('MoBaGEn');
    expect(cards[2]).toHaveTextContent('Chess Competition');
    expect(gallery).not.toHaveTextContent('Lead');
  });

  it('shows approved titles and a public session link when players can sign up', async () => {
    mocks.auth.mockResolvedValue(null);
    const { getPublicTestingEventsDirectory } = await import('@/lib/testing-lab/events-public-queries');
    vi.mocked(getPublicTestingEventsDirectory).mockResolvedValueOnce({ events: [session], accessIssues: [] });
    render(await RootPage(props));
    expect(screen.getByRole('link', { name: /Island game/ })).toHaveAttribute('href', '/testing-lab/events/open');
    expect(screen.getByRole('link', { name: 'Join to playtest' })).toHaveAttribute('href', '/sign-up?redirectTo=%2Ftesting-lab%2Fevents%2Fopen%23schedule');
    expect(screen.getByText('Open for testing')).toBeInTheDocument();
    expect(screen.queryByText(/No playtests are open/)).toBeNull();
    expect(screen.queryByRole('link', { name: 'Add your game' })).toBeNull();
  });

  it('distinguishes a failed directory from no games accepting players', async () => {
    mocks.auth.mockResolvedValue(null);
    const { getPublicTestingEventsDirectory } = await import('@/lib/testing-lab/events-public-queries');
    vi.mocked(getPublicTestingEventsDirectory).mockRejectedValueOnce(new Error('Unavailable'));
    render(await RootPage(props));
    expect(screen.getByText(/couldn’t load open playtests/)).toBeInTheDocument();
    expect(screen.queryByText(/No playtests are open/)).toBeNull();
    expect(screen.queryByRole('link', { name: 'Add your game' })).toBeNull();
  });

  it('rejects expired, full, unconfigured, cancelled and unpublished sessions, orders by date and deduplicates projects', () => {
    const slot = session.slots[0];
    const next = { ...session, id: 'next', games: [{ title: 'Demo', projectId: 'demo' }], startsAt: '2027-01-02', endsAt: '2027-01-03' };
    const games = openPlaytests(
      [
        { ...session, id: 'ended', startsAt: '2026-11-01', endsAt: '2026-12-01' },
        { ...session, id: 'broken', endsAt: 'invalid' },
        { ...session, id: 'full', slots: [{ ...slot, availableTesterCount: 0 }] },
        { ...session, id: 'late', slots: [{ ...slot, endsAt: '2026-12-01' }] },
        { ...session, id: 'not-ready', configuration: undefined },
        { ...session, id: 'no-slots', slots: [] },
        { ...session, id: 'closed', status: 'Cancelled' },
        { ...session, id: 'developer-only', status: 'ApplicationsOpen' },
        { ...session, id: 'no-title', games: [{ title: ' ', projectId: 'p' }] },
        { ...session, id: 'no-games', games: [] },
        next,
        session,
        { ...next, id: 'duplicate' },
      ],
      Date.parse('2026-12-14'),
    );
    expect(games.map((game) => game.href)).toEqual(['/testing-lab/events/open', '/testing-lab/events/next']);
    expect(games[0].cover).toBeUndefined();
  });

  it('includes in-progress sessions with uncapped registration and omits ended sessions', () => {
    const now = Date.parse('2027-01-01T13:00:00Z');
    const active = { ...session, status: 'Active' as const, slots: [{ id: 'slot', maxTesters: null }] };
    expect(openPlaytests([active], now)[0].live).toBe(true);
    expect(openPlaytests([active], Date.parse(session.endsAt))).toHaveLength(0);
  });

  it('keeps public projects visible when an expired-token 401 is retried anonymously (#1570)', async () => {
    mocks.auth.mockResolvedValue(null);
    const { getPublishedProjects } = await import('@/lib/projects/public-projects');
    const project = {
      title: 'My game', slug: 'my-game', creator: 'Lee', summary: 'A puzzle game.',
      description: 'Catch a cat.', media: [], metrics: [],
    } as Awaited<ReturnType<typeof getPublishedProjects>>[number];
    vi.mocked(getPublishedProjects).mockResolvedValueOnce([project]);
    render(await RootPage(props));

    // With no blog stories, the retried project becomes the lead feature.
    expect(screen.getByRole('region', { name: 'Featured stories' })).toHaveTextContent('My game');
  });

  it('keeps the landing usable when the public API data fails (#1563)', async () => {
    const { getPublicCourseCatalog } = await import('@/lib/courses/services/course.service');
    const { getBlogIndex } = await import('@/lib/blogs/queries');
    const { getPublishedProjects } = await import('@/lib/projects/public-projects');
    const { getPublicTestingEventsDirectory } = await import('@/lib/testing-lab/events-public-queries');
    const outage = new Error('Public API unavailable');
    vi.mocked(getPublicCourseCatalog).mockRejectedValueOnce(outage);
    vi.mocked(getBlogIndex).mockRejectedValueOnce(outage);
    vi.mocked(getPublishedProjects).mockRejectedValueOnce(outage);
    vi.mocked(getPublicTestingEventsDirectory).mockRejectedValueOnce(outage);
    mocks.auth.mockResolvedValue(null);

    render(await RootPage(props));

    expect(screen.getByRole('heading', { name: 'The price of a shortcut' })).toBeInTheDocument();
    expect(screen.getByText(/couldn’t load open playtests/i)).toBeInTheDocument();
    expect(screen.getByText(/course catalog couldn’t load/i)).toBeInTheDocument();
  });
});
