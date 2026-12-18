import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getApiSocialEventsSeriesForGetApiSocialEventsSeries: vi.fn(),
  getApiSocialEventsSeriesCycleCurrent: vi.fn(),
  getApiSocialEventsSeriesOccurrences: vi.fn(),
}));

vi.mock('./api-client', () => ({
  getCommunityEventsModule: () => mocks,
}));

import {
  getCommunityEventCast,
  listCommunityEventSeries,
  listCommunityEventWeeks,
} from './queries';

describe('community events queries', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns an empty list when the feature is disabled (404)', async () => {
    mocks.getApiSocialEventsSeriesForGetApiSocialEventsSeries.mockResolvedValue({
      ok: false,
      error: { name: 'ApiError', message: 'Not Found', status: 404, code: 'NOT_FOUND' },
    });

    await expect(listCommunityEventSeries()).resolves.toEqual([]);
  });

  it('maps returned series, current cast and weeks', async () => {
    mocks.getApiSocialEventsSeriesForGetApiSocialEventsSeries.mockResolvedValue({
      ok: true,
      data: [
        { id: 's1', title: 'Weekly Jam', status: 'Published', daysOfWeek: ['Friday'] },
        { id: null, title: 'Missing id' },
      ],
    });
    mocks.getApiSocialEventsSeriesCycleCurrent.mockResolvedValue({
      ok: true,
      data: {
        id: 'c1',
        seriesId: 's1',
        occurrenceId: 'o1',
        status: 'Voting',
        proposals: [{ id: 'p1', title: 'Level design', voteCount: 4 }],
      },
    });
    mocks.getApiSocialEventsSeriesOccurrences.mockResolvedValue({
      ok: true,
      data: [{ id: 'o1', occurrenceNo: 1, status: 'Scheduled', choiceCycleId: 'c1' }],
    });

    const series = await listCommunityEventSeries();
    expect(series).toHaveLength(1);
    expect(series[0].id).toBe('s1');

    const cast = await getCommunityEventCast('s1');
    expect(cast?.id).toBe('c1');
    expect(cast?.proposals[0].voteCount).toBe(4);

    const weeks = await listCommunityEventWeeks('s1');
    expect(weeks).toHaveLength(1);
    expect(weeks[0].castId).toBe('c1');
  });
});
