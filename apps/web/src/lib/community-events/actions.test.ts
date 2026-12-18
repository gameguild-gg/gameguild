import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  postApiSocialEventsCyclesProposals: vi.fn(),
  putApiSocialEventsCyclesVotes: vi.fn(),
  postApiSocialEventsCyclesResolve: vi.fn(),
  postApiSocialEventsCyclesVoid: vi.fn(),
  postApiSocialEventsSeriesStatus: vi.fn(),
  postApiSocialEventsOccurrencesCancel: vi.fn(),
  postApiSocialEventsSeries: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock('./api-client', () => ({
  getCommunityEventsModule: () => mocks,
}));

vi.mock('next/cache', () => ({
  revalidatePath: mocks.revalidatePath,
}));

import {
  cancelCommunityEventWeek,
  castProposalVote,
  createCommunityEventSeries,
  resolveChoiceCast,
  setCommunityEventSeriesStatus,
  submitEventProposal,
  voidChoiceCast,
} from './actions';
import {
  COMMUNITY_EVENTS_INVALID_SCHEDULE,
  COMMUNITY_EVENTS_MISSING_FIELDS,
  COMMUNITY_EVENTS_PATH,
  COMMUNITY_EVENTS_SIGNED_OUT,
} from './types';

describe('community events server actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects empty proposals without calling the API', async () => {
    const result = await submitEventProposal({ cycleId: 'c1', title: '   ' });
    expect(result).toEqual({ success: false, error: COMMUNITY_EVENTS_MISSING_FIELDS });
    expect(mocks.postApiSocialEventsCyclesProposals).not.toHaveBeenCalled();
  });

  it('submits a proposal and revalidates the events page', async () => {
    mocks.postApiSocialEventsCyclesProposals.mockResolvedValue({ ok: true, data: { id: 'p1' } });

    const result = await submitEventProposal({
      cycleId: 'c1',
      title: '  Shader jam  ',
      description: 'Bring a fragment shader',
      format: 'Workshop',
      estimatedMinutes: 60,
    });

    expect(result).toEqual({ success: true, data: undefined });
    expect(mocks.postApiSocialEventsCyclesProposals).toHaveBeenCalledWith('c1', {
      title: 'Shader jam',
      description: 'Bring a fragment shader',
      format: 'Workshop',
      estimatedMinutes: 60,
    });
    expect(mocks.revalidatePath).toHaveBeenCalledWith(COMMUNITY_EVENTS_PATH);
  });

  it('translates 401 responses to the signed-out sentinel', async () => {
    mocks.putApiSocialEventsCyclesVotes.mockResolvedValue({
      ok: false,
      error: { name: 'ApiError', message: 'Unauthorized', status: 401, code: 'UNAUTHORIZED' },
    });

    const result = await castProposalVote({ cycleId: 'c1', proposalId: 'p1' });
    expect(result).toEqual({ success: false, error: COMMUNITY_EVENTS_SIGNED_OUT });
  });

  it('surfaces server business-rule details for host actions', async () => {
    mocks.postApiSocialEventsCyclesVoid.mockResolvedValue({
      ok: false,
      error: {
        name: 'ApiError',
        message: 'Unprocessable Entity',
        status: 422,
        code: 'RULE',
        detail: 'This week is already final.',
      },
    });

    const result = await voidChoiceCast({ cycleId: 'c1', reason: 'Holiday' });
    expect(result).toEqual({ success: false, error: 'This week is already final.' });
  });

  it('resolves, changes series status and cancels a week', async () => {
    mocks.postApiSocialEventsCyclesResolve.mockResolvedValue({ ok: true, data: {} });
    mocks.postApiSocialEventsSeriesStatus.mockResolvedValue({ ok: true, data: {} });
    mocks.postApiSocialEventsOccurrencesCancel.mockResolvedValue({ ok: true, data: {} });

    await expect(resolveChoiceCast({ cycleId: 'c1' })).resolves.toEqual({
      success: true,
      data: undefined,
    });
    await expect(
      setCommunityEventSeriesStatus({ seriesId: 's1', status: 'Published' }),
    ).resolves.toEqual({ success: true, data: undefined });
    await expect(
      cancelCommunityEventWeek({ occurrenceId: 'o1', reason: 'Host away' }),
    ).resolves.toEqual({ success: true, data: undefined });

    expect(mocks.revalidatePath).toHaveBeenCalledTimes(3);
  });

  it('validates DST gap schedules before creating a series', async () => {
    const result = await createCommunityEventSeries({
      title: 'Sunday cast',
      weekday: 'Sunday',
      firstDate: '2026-03-08',
      localTime: '02:30',
      timeZoneId: 'America/New_York',
      durationMinutes: 60,
    });

    expect(result).toEqual({ success: false, error: COMMUNITY_EVENTS_INVALID_SCHEDULE });
    expect(mocks.postApiSocialEventsSeries).not.toHaveBeenCalled();
  });

  it('maps an invalid IANA time zone to the invalid-schedule error instead of throwing (#1570)', async () => {
    const result = await createCommunityEventSeries({
      title: 'Zone test',
      weekday: 'Friday',
      firstDate: '2026-12-08',
      localTime: '19:00',
      timeZoneId: 'Mars/Olympus',
      durationMinutes: 60,
    });

    expect(result).toEqual({ success: false, error: COMMUNITY_EVENTS_INVALID_SCHEDULE });
    expect(mocks.postApiSocialEventsSeries).not.toHaveBeenCalled();
  });

  it('creates a weekly series with the first matching weekday in UTC', async () => {
    mocks.postApiSocialEventsSeries.mockResolvedValue({ ok: true, data: { id: 's-new' } });

    const result = await createCommunityEventSeries({
      title: 'Friday Choice Cast',
      description: 'Weekly community hangout',
      weekday: 'Friday',
      firstDate: '2026-12-08',
      localTime: '19:00',
      timeZoneId: 'UTC',
      durationMinutes: 90,
    });

    expect(result).toEqual({ success: true, data: { id: 's-new' } });
    expect(mocks.postApiSocialEventsSeries).toHaveBeenCalledWith({
      title: 'Friday Choice Cast',
      description: 'Weekly community hangout',
      timeZoneId: 'UTC',
      firstStartsAtUtc: '2026-12-11T19:00:00.000Z',
      daysOfWeek: ['Friday'],
      durationMinutes: 90,
    });
    expect(mocks.revalidatePath).toHaveBeenCalledWith(COMMUNITY_EVENTS_PATH);
  });
});
