import { getCommunityEventsModule } from './api-client';
import { hasIdentity, mapCast, mapSeries, mapWeek } from './mappers';
import type { CommunityEventCast, CommunityEventSeries, CommunityEventWeek } from './types';

/**
 * The series of the tenant a member may see. An empty list also covers a switched-off feature:
 * the API answers 404 on every route of the module until `CommunityEvents:Enabled` is true.
 */
export async function listCommunityEventSeries(): Promise<CommunityEventSeries[]> {
  const result = await getCommunityEventsModule().getApiSocialEventsSeriesForGetApiSocialEventsSeries();

  if (!result.ok) return [];
  return (result.data ?? []).filter(hasIdentity).map(mapSeries);
}

/** The cast to act on, or null when the series has no week left. */
export async function getCommunityEventCast(seriesId: string): Promise<CommunityEventCast | null> {
  const result = await getCommunityEventsModule().getApiSocialEventsSeriesCycleCurrent(seriesId);

  if (!result.ok || !result.data || !hasIdentity(result.data)) return null;
  return mapCast(result.data);
}

/** The weeks of a series inside the default window of the API: eight weeks back, sixteen ahead. */
export async function listCommunityEventWeeks(seriesId: string): Promise<CommunityEventWeek[]> {
  const result = await getCommunityEventsModule().getApiSocialEventsSeriesOccurrences(seriesId);

  if (!result.ok) return [];
  return (result.data ?? []).filter(hasIdentity).map(mapWeek);
}
