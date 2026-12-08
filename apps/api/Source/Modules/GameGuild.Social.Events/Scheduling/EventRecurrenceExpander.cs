namespace GameGuild.Social.Events.Scheduling;

/// <summary>One generated week of a series.</summary>
public sealed record EventOccurrenceSlot(
    int OccurrenceNo,
    DateTime StartsAtUtc,
    DateTime EndsAtUtc,
    DateOnly LocalStartDate,
    bool DstAdjusted);

/// <summary>
///     Pure expansion of an <see cref="EventRecurrenceRule"/>: the occurrences numbered from 1
///     whose week falls on the rule, each computed from the local wall clock, up to the instant
///     the caller names.
/// </summary>
public static class EventRecurrenceExpander
{
    public static IReadOnlyList<EventOccurrenceSlot> Enumerate(EventRecurrenceRule rule, TimeZoneInfo timeZone, DateTime maxStartUtc)
    {
        ArgumentNullException.ThrowIfNull(rule);
        ArgumentNullException.ThrowIfNull(timeZone);

        var days = rule.DaysOfWeek.ToHashSet();
        var anchorLocal = TimeZoneInfo.ConvertTimeFromUtc(rule.FirstStartsAtUtc, timeZone);
        var anchorDate = DateOnly.FromDateTime(anchorLocal);
        var anchorWeekStart = StartOfWeek(anchorDate);

        // Local date of the last instant that may start an occurrence. A day of slack covers every
        // time zone offset; the instant itself is checked below, so the bound stays exact.
        var lastInstantLocal = TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(maxStartUtc, DateTimeKind.Utc), timeZone);
        var lastDate = DateOnly.FromDateTime(lastInstantLocal).AddDays(1);

        var slots = new List<EventOccurrenceSlot>();
        var occurrenceNo = 0;
        for (var date = anchorDate; date <= lastDate; date = date.AddDays(1))
        {
            if (!days.Contains(date.DayOfWeek)
                || WeeksBetween(anchorWeekStart, StartOfWeek(date)) % rule.IntervalWeeks != 0)
            {
                continue;
            }

            occurrenceNo++;
            var slot = occurrenceNo == 1
                ? new EventOccurrenceSlot(
                    1,
                    rule.FirstStartsAtUtc,
                    rule.FirstStartsAtUtc.AddMinutes(rule.DurationMinutes),
                    anchorDate,
                    DstAdjusted: false)
                : Build(occurrenceNo, date, rule, timeZone);
            if (slot.StartsAtUtc <= maxStartUtc)
            {
                slots.Add(slot);
            }
        }

        return slots;
    }

    private static EventOccurrenceSlot Build(int occurrenceNo, DateOnly date, EventRecurrenceRule rule, TimeZoneInfo timeZone)
    {
        var localStart = date.ToDateTime(rule.StartsAtLocalTime);
        var dstAdjusted = timeZone.IsInvalidTime(localStart);
        if (dstAdjusted)
        {
            // Spring-forward gap: the rule's wall-clock hour does not exist on this date, so the
            // occurrence starts when the clocks get past the gap instead of poisoning the series.
            localStart = localStart.Add(LengthOfGap(localStart, timeZone));
        }

        var localEnd = localStart.AddMinutes(rule.DurationMinutes);
        return new EventOccurrenceSlot(
            occurrenceNo,
            ToUtc(localStart, timeZone),
            ToUtc(localEnd, timeZone),
            date,
            dstAdjusted);
    }

    private static TimeSpan LengthOfGap(DateTime invalidLocal, TimeZoneInfo timeZone)
    {
        // Three wall-clock hours on either side of a gap are always valid times. Six wall-clock
        // hours pass between them while less UTC time does; the difference is the length of the gap.
        var before = ToUtc(invalidLocal.AddHours(-3), timeZone);
        var after = ToUtc(invalidLocal.AddHours(3), timeZone);
        return TimeSpan.FromHours(6) - (after - before);
    }

    private static DateTime ToUtc(DateTime local, TimeZoneInfo timeZone) =>
        TimeZoneInfo.ConvertTimeToUtc(DateTime.SpecifyKind(local, DateTimeKind.Unspecified), timeZone);

    private static DateOnly StartOfWeek(DateOnly date) => date.AddDays(-(((int)date.DayOfWeek + 6) % 7));

    private static int WeeksBetween(DateOnly from, DateOnly to) => (to.DayNumber - from.DayNumber) / 7;
}
