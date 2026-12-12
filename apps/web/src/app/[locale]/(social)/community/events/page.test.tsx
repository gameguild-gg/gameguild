import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  listCommunityEventSeries: vi.fn(),
  getCommunityEventCast: vi.fn(),
  listCommunityEventWeeks: vi.fn(),
}));

vi.mock('@/auth', () => ({ auth: mocks.auth }));
vi.mock('next-intl/server', () => ({
  getTranslations: async () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}));
vi.mock('@/i18n/navigation', () => ({
  Link: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));
vi.mock('@/lib/community-events/queries', () => ({
  listCommunityEventSeries: mocks.listCommunityEventSeries,
  getCommunityEventCast: mocks.getCommunityEventCast,
  listCommunityEventWeeks: mocks.listCommunityEventWeeks,
}));

import CommunityEventsPage from './page';

describe('CommunityEventsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders an empty state for a regular member when no series exist', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1', roles: ['Member'] } });
    mocks.listCommunityEventSeries.mockResolvedValue([]);

    const element = await CommunityEventsPage({
      params: Promise.resolve({ locale: 'en-US' }),
      searchParams: Promise.resolve({}),
    });
    render(element);

    expect(screen.getByText('empty.title')).toBeTruthy();
    expect(screen.queryByText('newSeries.title')).toBeNull();
  });

  it('renders the new-series form in the empty state for a tenant administrator', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'u1', roles: ['TenantAdmin'] } });
    mocks.listCommunityEventSeries.mockResolvedValue([]);

    const element = await CommunityEventsPage({
      params: Promise.resolve({ locale: 'en-US' }),
      searchParams: Promise.resolve({}),
    });
    render(element);

    expect(screen.getByText('newSeries.title')).toBeTruthy();
  });

  it('renders the selected series, active cast and schedule list', async () => {
    mocks.auth.mockResolvedValue({ user: { id: 'host-1', roles: ['Member'] } });
    mocks.listCommunityEventSeries.mockResolvedValue([
      {
        id: 's1',
        slug: 'weekly-jam',
        title: 'Weekly Jam',
        description: 'Community game jam',
        hostUserId: 'host-1',
        status: 'Published',
        timeZoneId: 'UTC',
        daysOfWeek: ['Friday'],
        intervalWeeks: 1,
        durationMinutes: 60,
        firstStartsAtUtc: '2026-12-11T19:00:00Z',
        proposalWindowDays: 10,
        voteWindowDays: 7,
        minProposals: 2,
        maxProposalsPerMember: 1,
      },
    ]);
    mocks.getCommunityEventCast.mockResolvedValue({
      id: 'c1',
      seriesId: 's1',
      occurrenceId: 'o1',
      status: 'Open',
      proposalsOpenAt: '2026-12-01T19:00:00Z',
      votingOpensAt: '2026-12-04T19:00:00Z',
      votingClosesAt: '2026-12-08T19:00:00Z',
      weekStartsAtUtc: '2026-12-11T19:00:00Z',
      winningProposalId: null,
      resolutionNote: null,
      voteCount: 0,
      viewerVoteProposalId: null,
      proposals: [],
    });
    mocks.listCommunityEventWeeks.mockResolvedValue([]);

    const element = await CommunityEventsPage({
      params: Promise.resolve({ locale: 'en-US' }),
      searchParams: Promise.resolve({ series: 's1' }),
    });
    render(element);

    expect(screen.getByRole('heading', { name: 'Weekly Jam' })).toBeTruthy();
    expect(screen.getByText('cast.title')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'series.pause' })).toBeTruthy();
  });
});
