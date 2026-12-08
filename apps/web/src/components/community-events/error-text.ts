import {
  COMMUNITY_EVENTS_INVALID_SCHEDULE,
  COMMUNITY_EVENTS_MISSING_FIELDS,
  COMMUNITY_EVENTS_SIGNED_OUT,
} from '@/lib/community-events/actions';

type Translate = (key: string) => string;

/** Translates client-side validation sentinels and passes through server-authored reasons. */
export function resolveCommunityEventsError(error: string, t: Translate): string {
  switch (error) {
    case COMMUNITY_EVENTS_SIGNED_OUT:
      return t('errors.signedOut');
    case COMMUNITY_EVENTS_MISSING_FIELDS:
      return t('errors.missingFields');
    case COMMUNITY_EVENTS_INVALID_SCHEDULE:
      return t('errors.invalidSchedule');
    default:
      return error;
  }
}
