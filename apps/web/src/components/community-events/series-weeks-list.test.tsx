import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CommunityEventWeek } from '@/lib/community-events/types';

const mocks = vi.hoisted(() => ({
  cancelCommunityEventWeek: vi.fn(),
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
    cancelCommunityEventWeek: mocks.cancelCommunityEventWeek,
  };
});

import { SeriesWeeksList } from './series-weeks-list';

const sampleWeeks: CommunityEventWeek[] = [
  {
    id: 'o1',
    occurrenceNo: 1,
    startsAtUtc: '2026-12-11T19:00:00Z',
    endsAtUtc: '2026-12-11T20:00:00Z',
    localStartDate: '2026-12-11',
    dstAdjusted: false,
    status: 'Scheduled',
    title: 'Shader jam',
    description: null,
    adoptedProposalId: 'p1',
    cancellationReason: null,
    castId: 'c1',
    castStatus: 'Adopted',
  },
  {
    id: 'o2',
    occurrenceNo: 2,
    startsAtUtc: '2026-12-18T19:00:00Z',
    endsAtUtc: '2026-12-18T20:00:00Z',
    localStartDate: '2026-12-18',
    dstAdjusted: true,
    status: 'Cancelled',
    title: null,
    description: null,
    adoptedProposalId: null,
    cancellationReason: 'Year-end break',
    castId: 'c2',
    castStatus: 'Cancelled',
  },
];

describe('SeriesWeeksList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders adopted titles, fallback series titles, DST badge and cancellation reason', () => {
    render(
      <SeriesWeeksList weeks={sampleWeeks} seriesTitle="Friday Choice Cast" canManage={false} />,
    );

    expect(screen.getByText('Shader jam')).toBeTruthy();
    expect(screen.getByText('Friday Choice Cast')).toBeTruthy();
    expect(screen.getByText('weeks.dstAdjusted')).toBeTruthy();
    expect(screen.getByText('weeks.cancelledReason:{"reason":"Year-end break"}')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'weeks.cancelAction' })).toBeNull();
  });

  it('lets a host cancel a scheduled week with a reason', async () => {
    mocks.cancelCommunityEventWeek.mockResolvedValue({ success: true, data: undefined });

    render(
      <SeriesWeeksList weeks={sampleWeeks} seriesTitle="Friday Choice Cast" canManage={true} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'weeks.cancelAction' }));
    fireEvent.change(screen.getByLabelText('weeks.cancelReasonLabel'), {
      target: { value: 'Venue maintenance' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'weeks.confirmCancel' }));

    await waitFor(() => {
      expect(mocks.cancelCommunityEventWeek).toHaveBeenCalledWith({
        occurrenceId: 'o1',
        reason: 'Venue maintenance',
      });
    });
    expect(mocks.toastSuccess).toHaveBeenCalledWith('weeks.cancelledToast');
  });
});
