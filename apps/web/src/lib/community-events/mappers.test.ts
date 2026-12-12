import { describe, expect, it } from 'vitest';
import type { ApiError } from '@game-guild/client';
import {
  hasIdentity,
  isTenantAdministrator,
  mapCast,
  mapProposal,
  mapSeries,
  mapWeek,
  readApiError,
} from './mappers';

describe('community events mappers', () => {
  it('checks identity on non-empty ids', () => {
    expect(hasIdentity({ id: 'abc' })).toBe(true);
    expect(hasIdentity({ id: '  ' })).toBe(false);
    expect(hasIdentity({})).toBe(false);
  });

  it('maps nullable generated DTO fields with safe defaults', () => {
    const series = mapSeries({
      id: 's1',
      title: 'Friday Choice Cast',
      description: '  ',
      daysOfWeek: ['Friday'],
      timeZoneId: null,
      status: null,
    });
    expect(series.id).toBe('s1');
    expect(series.description).toBeNull();
    expect(series.timeZoneId).toBe('UTC');
    expect(series.status).toBe('Draft');
    expect(series.durationMinutes).toBe(60);

    const proposal = mapProposal({
      id: 'p1',
      title: 'Shader critique',
      estimatedMinutes: 0,
      isMine: true,
      voteCount: 3,
    });
    expect(proposal.estimatedMinutes).toBeNull();
    expect(proposal.isMine).toBe(true);
    expect(proposal.voteCount).toBe(3);

    const cast = mapCast({
      id: 'c1',
      seriesId: 's1',
      occurrenceId: 'o1',
      occurrenceStartsAtUtc: '2026-12-18T19:00:00Z',
      proposals: [{ id: 'p1', title: 'Shader critique', voteCount: 2 }],
    });
    expect(cast.weekStartsAtUtc).toBe('2026-12-18T19:00:00Z');
    expect(cast.proposals).toHaveLength(1);

    const week = mapWeek({
      id: 'o1',
      occurrenceNo: 2,
      dstAdjusted: true,
      choiceCycleId: 'c1',
      choiceCycleStatus: 'Voting',
    });
    expect(week.dstAdjusted).toBe(true);
    expect(week.castId).toBe('c1');
    expect(week.castStatus).toBe('Voting');
  });

  it('recognizes tenant administrator roles regardless of casing', () => {
    expect(isTenantAdministrator(['Member'])).toBe(false);
    expect(isTenantAdministrator(['admin'])).toBe(true);
    expect(isTenantAdministrator(['TenantAdmin'])).toBe(true);
    expect(isTenantAdministrator(['Owner'])).toBe(true);
    expect(isTenantAdministrator(['SystemAdmin'])).toBe(true);
    expect(isTenantAdministrator(null)).toBe(false);
  });

  it('extracts the first validation error or server detail from ApiError', () => {
    const arrayError = {
      name: 'ApiError',
      message: 'Bad Request',
      status: 400,
      code: 'VALIDATION_ERROR',
      fieldErrors: [{ field: 'title', message: 'Title is required.' }],
    } as unknown as ApiError;
    expect(readApiError(arrayError)).toBe('Title is required.');

    const recordError = {
      name: 'ApiError',
      message: 'Bad Request',
      status: 400,
      code: 'VALIDATION_ERROR',
      fieldErrors: { reason: ['A reason is required.'] },
    } as unknown as ApiError;
    expect(readApiError(recordError)).toBe('A reason is required.');

    const detailError: ApiError = {
      name: 'ApiError',
      message: 'Unprocessable Entity',
      status: 422,
      code: 'BUSINESS_RULE',
      detail: 'Voting has not opened yet for this week.',
    };
    expect(readApiError(detailError)).toBe('Voting has not opened yet for this week.');
  });
});
