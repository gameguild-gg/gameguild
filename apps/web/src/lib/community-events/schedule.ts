import { wallClockToUtcIso } from '@/lib/date-time-zone';

/** Weekday names in the order of `Date#getDay`; the API spells them the same way. */
export const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export type WeekdayName = (typeof WEEKDAY_NAMES)[number];

export function isWeekdayName(value: string): value is WeekdayName {
  return (WEEKDAY_NAMES as readonly string[]).includes(value);
}

/** A civil date written as YYYY-MM-DD; it names a day, not an instant. */
export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toISOString().slice(0, 10) === value;
}

export function isWallClockTime(value: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(value)) return false;
  const [hour, minute] = value.split(':').map(Number);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
}

/** The first date on or after `firstDate` that falls on `weekday`. */
export function firstOccurrenceDate(firstDate: string, weekday: WeekdayName): string | null {
  if (!isCalendarDate(firstDate)) return null;
  const [year, month, day] = firstDate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const target = WEEKDAY_NAMES.indexOf(weekday);
  const daysAhead = (target - date.getUTCDay() + 7) % 7;
  date.setUTCDate(date.getUTCDate() + daysAhead);
  return date.toISOString().slice(0, 10);
}

/**
 * The UTC instant of a wall-clock time in a time zone, or null when the zone is unknown or the
 * local time does not exist there (a wall clock skipped by a daylight-saving change).
 */
export function toUtcInstant(date: string, time: string, timeZoneId: string): string | null {
  if (!isCalendarDate(date) || !isWallClockTime(time)) return null;
  return wallClockToUtcIso(`${date}T${time}:00`, timeZoneId);
}
