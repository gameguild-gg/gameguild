using System.ComponentModel.DataAnnotations.Schema;

namespace GameGuild.Social.Events;

/// <summary>
///     Weekly recurrence of a community event series, stored as columns on the series. Rules live
///     in local wall time plus an IANA zone; storage and comparisons are UTC. The first occurrence
///     anchors the rule: every later occurrence repeats its local weekday, local start time and
///     wall-clock duration every <see cref="IntervalWeeks"/> weeks, so the event keeps its local
///     hour across daylight-saving changes.
/// </summary>
public class EventRecurrenceRule
{
    public const int MinIntervalWeeks = 1;
    public const int MaxIntervalWeeks = 52;
    public const int MaxDurationMinutes = 1440;

    private EventRecurrenceRule()
    {
    }

    public int IntervalWeeks { get; private set; }

    public string DaysOfWeekCsv { get; private set; } = string.Empty;

    public TimeOnly StartsAtLocalTime { get; private set; }

    public int DurationMinutes { get; private set; }

    /// <summary>UTC instant of occurrence 1; the anchor every later occurrence derives from.</summary>
    public DateTime FirstStartsAtUtc { get; private set; }

    /// <summary>Local weekdays the event falls on, Monday first.</summary>
    [NotMapped]
    public IReadOnlyList<DayOfWeek> DaysOfWeek =>
        DaysOfWeekCsv
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(day => Enum.Parse<DayOfWeek>(day))
            .ToArray();

    public static EventRecurrenceRule Create(
        DateTime firstStartsAtUtc,
        IEnumerable<DayOfWeek> daysOfWeek,
        int intervalWeeks,
        int durationMinutes,
        TimeZoneInfo timeZone)
    {
        ArgumentNullException.ThrowIfNull(timeZone);

        var days = (daysOfWeek ?? [])
            .Where(day => Enum.IsDefined(day))
            .Distinct()
            .OrderBy(day => ((int)day + 6) % 7)
            .ToArray();
        if (days.Length == 0)
        {
            throw new ArgumentException("At least one weekday is required.", nameof(daysOfWeek));
        }

        if (intervalWeeks is < MinIntervalWeeks or > MaxIntervalWeeks)
        {
            throw new ArgumentOutOfRangeException(nameof(intervalWeeks), intervalWeeks, "The interval must be between 1 and 52 weeks.");
        }

        if (durationMinutes is < 1 or > MaxDurationMinutes)
        {
            throw new ArgumentOutOfRangeException(nameof(durationMinutes), durationMinutes, "The duration must be between 1 and 1440 minutes.");
        }

        var first = DateTime.SpecifyKind(firstStartsAtUtc, DateTimeKind.Utc);
        var firstLocal = TimeZoneInfo.ConvertTimeFromUtc(first, timeZone);
        if (!days.Contains(firstLocal.DayOfWeek))
        {
            throw new ArgumentException("The first occurrence must fall on one of the series weekdays.", nameof(daysOfWeek));
        }

        return new EventRecurrenceRule
        {
            IntervalWeeks = intervalWeeks,
            DaysOfWeekCsv = string.Join(',', days),
            StartsAtLocalTime = TimeOnly.FromDateTime(firstLocal),
            DurationMinutes = durationMinutes,
            FirstStartsAtUtc = first
        };
    }
}
