'use server';

import type { ApiError } from '@game-guild/client';
import { revalidatePath } from 'next/cache';
import { getCommunityEventsModule } from './api-client';
import { readApiError } from './mappers';
import { firstOccurrenceDate, isWallClockTime, isWeekdayName, toUtcInstant } from './schedule';
import { COMMUNITY_EVENTS_PATH } from './types';
import type { CommunityEventSeriesStatus } from './types';

export type CommunityEventsActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

/** Failure the components translate themselves; any other failure carries the server's reason. */
export const COMMUNITY_EVENTS_SIGNED_OUT = 'community-events:signed-out';
export const COMMUNITY_EVENTS_MISSING_FIELDS = 'community-events:missing-fields';
export const COMMUNITY_EVENTS_INVALID_SCHEDULE = 'community-events:invalid-schedule';

export interface ProposalInput {
  cycleId: string;
  title: string;
  description?: string;
  format?: string;
  estimatedMinutes?: number | null;
}

export interface VoteInput {
  cycleId: string;
  proposalId: string;
}

export interface CastDecisionInput {
  cycleId: string;
  reason?: string;
}

export interface SeriesStatusInput {
  seriesId: string;
  status: CommunityEventSeriesStatus;
}

export interface CancelWeekInput {
  occurrenceId: string;
  reason: string;
}

export interface NewSeriesInput {
  title: string;
  description?: string;
  weekday: string;
  localTime: string;
  firstDate: string;
  timeZoneId: string;
  durationMinutes?: number;
}

const SERIES_STATUSES: ReadonlySet<string> = new Set<CommunityEventSeriesStatus>([
  'Published',
  'Paused',
  'Concluded',
]);

function optionalText(value: string | null | undefined): string | null {
  return value?.trim() || null;
}

function failure(error: ApiError): CommunityEventsActionResult<never> {
  if (error.status === 401) return { success: false, error: COMMUNITY_EVENTS_SIGNED_OUT };
  return { success: false, error: readApiError(error) };
}

function missingFields(): CommunityEventsActionResult<never> {
  return { success: false, error: COMMUNITY_EVENTS_MISSING_FIELDS };
}

export async function submitEventProposal(input: ProposalInput): Promise<CommunityEventsActionResult> {
  const title = input.title?.trim() ?? '';
  if (!input.cycleId || !title) return missingFields();

  const result = await getCommunityEventsModule().postApiSocialEventsCyclesProposals(input.cycleId, {
    title,
    description: optionalText(input.description),
    format: optionalText(input.format),
    estimatedMinutes: input.estimatedMinutes ?? null,
  });
  if (!result.ok) return failure(result.error);

  revalidatePath(COMMUNITY_EVENTS_PATH);
  return { success: true, data: undefined };
}

export async function castProposalVote(input: VoteInput): Promise<CommunityEventsActionResult> {
  if (!input.cycleId || !input.proposalId) return missingFields();

  const result = await getCommunityEventsModule().putApiSocialEventsCyclesVotes(input.cycleId, {
    proposalId: input.proposalId,
  });
  if (!result.ok) return failure(result.error);

  revalidatePath(COMMUNITY_EVENTS_PATH);
  return { success: true, data: undefined };
}

/** Closes the voting now; the host's way of adopting the leading option before the deadline. */
export async function resolveChoiceCast(input: CastDecisionInput): Promise<CommunityEventsActionResult> {
  if (!input.cycleId) return missingFields();

  const result = await getCommunityEventsModule().postApiSocialEventsCyclesResolve(input.cycleId);
  if (!result.ok) return failure(result.error);

  revalidatePath(COMMUNITY_EVENTS_PATH);
  return { success: true, data: undefined };
}

export async function voidChoiceCast(input: CastDecisionInput): Promise<CommunityEventsActionResult> {
  const reason = input.reason?.trim() ?? '';
  if (!input.cycleId || !reason) return missingFields();

  const result = await getCommunityEventsModule().postApiSocialEventsCyclesVoid(input.cycleId, { reason });
  if (!result.ok) return failure(result.error);

  revalidatePath(COMMUNITY_EVENTS_PATH);
  return { success: true, data: undefined };
}

/** Publishes a draft (or resumes a paused series), pauses or concludes it. */
export async function setCommunityEventSeriesStatus(
  input: SeriesStatusInput,
): Promise<CommunityEventsActionResult> {
  if (!input.seriesId || !SERIES_STATUSES.has(input.status)) return missingFields();

  const result = await getCommunityEventsModule().postApiSocialEventsSeriesStatus(input.seriesId, {
    status: input.status,
  });
  if (!result.ok) return failure(result.error);

  revalidatePath(COMMUNITY_EVENTS_PATH);
  return { success: true, data: undefined };
}

export async function cancelCommunityEventWeek(input: CancelWeekInput): Promise<CommunityEventsActionResult> {
  const reason = input.reason.trim();
  if (!input.occurrenceId || !reason) return missingFields();

  const result = await getCommunityEventsModule().postApiSocialEventsOccurrencesCancel(input.occurrenceId, {
    reason,
  });
  if (!result.ok) return failure(result.error);

  revalidatePath(COMMUNITY_EVENTS_PATH);
  return { success: true, data: undefined };
}

/**
 * Starts a weekly series as a draft. The anchor the API needs is the first occurrence itself, so
 * the form's "every weekday at this time, starting from this date" becomes one UTC instant.
 */
export async function createCommunityEventSeries(
  input: NewSeriesInput,
): Promise<CommunityEventsActionResult<{ id: string }>> {
  const title = input.title?.trim() ?? '';
  const timeZoneId = input.timeZoneId?.trim() ?? '';
  const firstDate = firstOccurrenceDate(input.firstDate ?? '', isWeekdayName(input.weekday) ? input.weekday : 'Monday');
  const firstStartsAtUtc = firstDate ? toUtcInstant(firstDate, input.localTime ?? '', timeZoneId) : null;
  if (!title || !isWeekdayName(input.weekday) || !isWallClockTime(input.localTime ?? '')) {
    return missingFields();
  }
  if (!timeZoneId || !firstStartsAtUtc) return { success: false, error: COMMUNITY_EVENTS_INVALID_SCHEDULE };

  const result = await getCommunityEventsModule().postApiSocialEventsSeries({
    title,
    description: optionalText(input.description),
    timeZoneId,
    firstStartsAtUtc,
    daysOfWeek: [input.weekday],
    durationMinutes: input.durationMinutes,
  });
  if (!result.ok) return failure(result.error);

  revalidatePath(COMMUNITY_EVENTS_PATH);
  return { success: true, data: { id: result.data?.id ?? '' } };
}
