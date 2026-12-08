import { describe, expect, it } from 'vitest';
import {
  firstOccurrenceDate,
  isCalendarDate,
  isWallClockTime,
  isWeekdayName,
  toUtcInstant,
} from './schedule';

describe('community events schedule helpers', () => {
  it('validates weekday names, civil dates and wall-clock times', () => {
    expect(isWeekdayName('Friday')).toBe(true);
    expect(isWeekdayName('Funday')).toBe(false);

    expect(isCalendarDate('2026-12-18')).toBe(true);
    expect(isCalendarDate('2026-02-30')).toBe(false);
    expect(isCalendarDate('12/18/2026')).toBe(false);

    expect(isWallClockTime('19:30')).toBe(true);
    expect(isWallClockTime('24:00')).toBe(false);
  });

  it('advances a start date to the first matching weekday on or after it', () => {
    // 2026-12-08 is a Tuesday.
    expect(firstOccurrenceDate('2026-12-08', 'Tuesday')).toBe('2026-12-08');
    expect(firstOccurrenceDate('2026-12-08', 'Friday')).toBe('2026-12-11');
    expect(firstOccurrenceDate('2026-12-08', 'Monday')).toBe('2026-12-14');
    expect(firstOccurrenceDate('invalid', 'Friday')).toBeNull();
  });

  it('converts local wall-clock times to UTC and rejects non-existent DST gap times', () => {
    expect(toUtcInstant('2026-12-11', '19:00', 'UTC')).toBe('2026-12-11T19:00:00.000Z');
    expect(toUtcInstant('2026-12-11', '19:00', 'America/New_York')).toBe('2026-12-12T00:00:00.000Z');
    // America/New_York springs forward at 2026-03-08 02:00 -> 03:00.
    expect(toUtcInstant('2026-03-08', '02:30', 'America/New_York')).toBeNull();
    expect(toUtcInstant('2026-12-11', '19:00', 'Mars/Olympus')).toBeNull();
  });
});
