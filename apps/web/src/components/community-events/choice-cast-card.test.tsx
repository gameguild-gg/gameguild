import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CommunityEventCast, CommunityEventSeries } from '@/lib/community-events/types';

const mocks = vi.hoisted(() => ({
  submitEventProposal: vi.fn(),
  castProposalVote: vi.fn(),
  resolveChoiceCast: vi.fn(),
  voidChoiceCast: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));

vi.mock('sonner', () => ({
  toast: {
    success: mocks.toastSuccess,
    error: mocks.toastError,
  },
}));

vi.mock('@/lib/community-events/actions', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/community-events/actions')>();
  return {
    ...actual,
    submitEventProposal: mocks.submitEventProposal,
    castProposalVote: mocks.castProposalVote,
    resolveChoiceCast: mocks.resolveChoiceCast,
    voidChoiceCast: mocks.voidChoiceCast,
  };
});

import { ChoiceCastCard } from './choice-cast-card';

const baseSeries: CommunityEventSeries = {
  id: 's1',
  slug: 'friday-choice-cast',
  title: 'Friday Choice Cast',
  description: 'Weekly hangout',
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
};

function makeCast(overrides: Partial<CommunityEventCast> = {}): CommunityEventCast {
  return {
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
    ...overrides,
  };
}

describe('ChoiceCastCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('submits a member proposal when the cast is open', async () => {
    mocks.submitEventProposal.mockResolvedValue({ success: true, data: undefined });

    render(<ChoiceCastCard series={baseSeries} cast={makeCast()} canManage={false} />);

    fireEvent.change(screen.getByLabelText('cast.proposalTitleLabel'), {
      target: { value: 'Shader jam' },
    });
    fireEvent.change(screen.getByLabelText('cast.proposalFormatLabel'), {
      target: { value: 'Workshop' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'cast.submitButton' }));

    await waitFor(() => {
      expect(mocks.submitEventProposal).toHaveBeenCalledWith({
        cycleId: 'c1',
        title: 'Shader jam',
        description: '',
        format: 'Workshop',
        estimatedMinutes: null,
      });
    });
    expect(mocks.toastSuccess).toHaveBeenCalledWith('cast.proposalSubmitted');
  });

  it('lets a member vote during the voting window and hides host actions', async () => {
    mocks.castProposalVote.mockResolvedValue({ success: true, data: undefined });

    const cast = makeCast({
      status: 'Voting',
      voteCount: 1,
      proposals: [
        {
          id: 'p1',
          title: 'Pixel art critique',
          description: null,
          format: 'Critique',
          estimatedMinutes: 45,
          status: 'Active',
          voteCount: 1,
          isMine: false,
        },
      ],
    });

    render(<ChoiceCastCard series={baseSeries} cast={cast} canManage={false} />);

    expect(screen.queryByRole('button', { name: 'cast.resolveNow' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'cast.vote' }));

    await waitFor(() => {
      expect(mocks.castProposalVote).toHaveBeenCalledWith({ cycleId: 'c1', proposalId: 'p1' });
    });
    expect(mocks.toastSuccess).toHaveBeenCalledWith('cast.voteRecorded');
  });

  it('exposes resolve and void controls to the series host', async () => {
    mocks.resolveChoiceCast.mockResolvedValue({ success: true, data: undefined });
    mocks.voidChoiceCast.mockResolvedValue({ success: true, data: undefined });

    render(
      <ChoiceCastCard
        series={baseSeries}
        cast={makeCast({ status: 'Voting' })}
        canManage={true}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'cast.resolveNow' }));
    await waitFor(() => {
      expect(mocks.resolveChoiceCast).toHaveBeenCalledWith({ cycleId: 'c1' });
    });

    // The host controls stay disabled until the resolve transition ends, and the mock is
    // called before that happens: the next click waits for the control to come back.
    const voidAction = screen.getByRole('button', { name: 'cast.voidAction' });
    await waitFor(() => {
      expect(voidAction).toBeEnabled();
    });

    fireEvent.click(voidAction);
    fireEvent.change(screen.getByLabelText('cast.voidReasonLabel'), {
      target: { value: 'Holiday week' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'cast.confirmVoid' }));

    await waitFor(() => {
      expect(mocks.voidChoiceCast).toHaveBeenCalledWith({
        cycleId: 'c1',
        reason: 'Holiday week',
      });
    });
  });

  it('shows the adopted winner badge and resolution note after tallying', () => {
    const cast = makeCast({
      status: 'Adopted',
      winningProposalId: 'p1',
      resolutionNote: 'Adopted automatically with 3 vote(s).',
      voteCount: 3,
      proposals: [
        {
          id: 'p1',
          title: 'Playtest night',
          description: 'Bring playable builds',
          format: null,
          estimatedMinutes: 60,
          status: 'Won',
          voteCount: 3,
          isMine: true,
        },
      ],
    });

    render(<ChoiceCastCard series={baseSeries} cast={cast} canManage={true} />);

    expect(screen.getByText('cast.winnerBadge')).toBeTruthy();
    expect(screen.getByText('Adopted automatically with 3 vote(s).')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'cast.resolveNow' })).toBeNull();
  });
});
