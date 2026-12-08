using FluentAssertions;
using GameGuild.Social.Events.Scheduling;
using Xunit;

namespace GameGuild.Social.Events.UnitTests;

public sealed class EventRecurrenceExpanderTests
{
    private static readonly DateTime Anchor = new(2026, 1, 7, 19, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void Weekly_KeepsTheAnchorAndAddsSevenDays()
    {
        var rule = TestSeries.WeeklyRule(Anchor);

        var slots = EventRecurrenceExpander.Enumerate(rule, TimeZoneInfo.Utc, Anchor.AddDays(27));

        slots.Select(slot => slot.OccurrenceNo).Should().Equal(1, 2, 3, 4);
        slots.Select(slot => slot.StartsAtUtc).Should().Equal(Anchor, Anchor.AddDays(7), Anchor.AddDays(14), Anchor.AddDays(21));
        slots.Select(slot => slot.EndsAtUtc).Should().Equal(
            Anchor.AddMinutes(60), Anchor.AddDays(7).AddMinutes(60), Anchor.AddDays(14).AddMinutes(60), Anchor.AddDays(21).AddMinutes(60));
        slots.Select(slot => slot.LocalStartDate).Should().Equal(
            new DateOnly(2026, 1, 7), new DateOnly(2026, 1, 14), new DateOnly(2026, 1, 21), new DateOnly(2026, 1, 28));
        slots.Should().OnlyContain(slot => !slot.DstAdjusted);
    }

    [Fact]
    public void Biweekly_SkipsEveryOtherWeek()
    {
        var rule = TestSeries.WeeklyRule(Anchor, intervalWeeks: 2);

        var slots = EventRecurrenceExpander.Enumerate(rule, TimeZoneInfo.Utc, Anchor.AddDays(56));

        slots.Select(slot => slot.StartsAtUtc).Should().Equal(
            Anchor, Anchor.AddDays(14), Anchor.AddDays(28), Anchor.AddDays(42), Anchor.AddDays(56));
    }

    [Fact]
    public void TwoWeekdays_AlternateInTheOrderOfTheCalendar()
    {
        var thursday = new DateTime(2026, 1, 8, 19, 0, 0, DateTimeKind.Utc);
        var rule = EventRecurrenceRule.Create(thursday, [DayOfWeek.Tuesday, DayOfWeek.Thursday], 1, TestSeries.DurationMinutes, TimeZoneInfo.Utc);

        var slots = EventRecurrenceExpander.Enumerate(rule, TimeZoneInfo.Utc, thursday.AddDays(20));

        slots.Select(slot => slot.LocalStartDate).Should().Equal(
            new DateOnly(2026, 1, 8), new DateOnly(2026, 1, 13), new DateOnly(2026, 1, 15),
            new DateOnly(2026, 1, 20), new DateOnly(2026, 1, 22), new DateOnly(2026, 1, 27));
        slots.Select(slot => slot.OccurrenceNo).Should().Equal(1, 2, 3, 4, 5, 6);
    }

    [Fact]
    public void SaoPaulo_KeepsTheLocalHour()
    {
        // 19:00 on Wednesday in Sao Paulo is 22:00 UTC on the same weekday; the zone has had no
        // daylight-saving changes since 2019.
        var saoPaulo = TimeZoneInfo.FindSystemTimeZoneById("America/Sao_Paulo");
        var anchor = new DateTime(2026, 1, 7, 22, 0, 0, DateTimeKind.Utc);
        var rule = EventRecurrenceRule.Create(anchor, [DayOfWeek.Wednesday], 1, TestSeries.DurationMinutes, saoPaulo);

        var slots = EventRecurrenceExpander.Enumerate(rule, saoPaulo, anchor.AddDays(7));

        slots.Should().HaveCount(2);
        slots[1].StartsAtUtc.Should().Be(new DateTime(2026, 1, 14, 22, 0, 0, DateTimeKind.Utc));
        slots[1].EndsAtUtc.Should().Be(new DateTime(2026, 1, 14, 23, 0, 0, DateTimeKind.Utc));
        slots[1].LocalStartDate.Should().Be(new DateOnly(2026, 1, 14));
    }

    [Fact]
    public void Berlin_KeepsTheLocalHourAcrossTheSpringChange()
    {
        // 19:00 is 18:00 UTC in winter and 17:00 UTC after the clocks move on 29 March 2026.
        var berlin = TimeZoneInfo.FindSystemTimeZoneById("Europe/Berlin");
        var anchor = new DateTime(2026, 1, 7, 18, 0, 0, DateTimeKind.Utc);
        var rule = EventRecurrenceRule.Create(anchor, [DayOfWeek.Wednesday], 1, TestSeries.DurationMinutes, berlin);

        var slots = EventRecurrenceExpander.Enumerate(rule, berlin, new DateTime(2026, 4, 1, 23, 0, 0, DateTimeKind.Utc));

        slots.Should().HaveCount(13);
        slots[11].StartsAtUtc.Should().Be(new DateTime(2026, 3, 25, 18, 0, 0, DateTimeKind.Utc));
        slots[12].StartsAtUtc.Should().Be(new DateTime(2026, 4, 1, 17, 0, 0, DateTimeKind.Utc));
        slots[12].LocalStartDate.Should().Be(new DateOnly(2026, 4, 1));
        slots.Should().OnlyContain(slot => !slot.DstAdjusted);
    }

    [Fact]
    public void Berlin_SpringGap_StartsWhenTheClocksPassTheGap()
    {
        // 02:30 does not exist on 29 March 2026 in Berlin: the clocks jump from 02:00 to 03:00.
        var berlin = TimeZoneInfo.FindSystemTimeZoneById("Europe/Berlin");
        var anchor = new DateTime(2026, 2, 1, 1, 30, 0, DateTimeKind.Utc);
        var rule = EventRecurrenceRule.Create(anchor, [DayOfWeek.Sunday], 1, TestSeries.DurationMinutes, berlin);

        var slots = EventRecurrenceExpander.Enumerate(rule, berlin, new DateTime(2026, 4, 1, 0, 0, 0, DateTimeKind.Utc));

        slots.Should().HaveCount(9);
        slots[7].StartsAtUtc.Should().Be(new DateTime(2026, 3, 22, 1, 30, 0, DateTimeKind.Utc));
        slots[7].DstAdjusted.Should().BeFalse();

        var shifted = slots[8];
        shifted.LocalStartDate.Should().Be(new DateOnly(2026, 3, 29));
        shifted.StartsAtUtc.Should().Be(new DateTime(2026, 3, 29, 1, 30, 0, DateTimeKind.Utc));
        shifted.EndsAtUtc.Should().Be(new DateTime(2026, 3, 29, 2, 30, 0, DateTimeKind.Utc));
        shifted.DstAdjusted.Should().BeTrue();
    }

    [Fact]
    public void Berlin_FallBack_UsesTheLaterOfTheTwoInstants()
    {
        // 02:30 happens twice on 25 October 2026 in Berlin. The rule keeps the later instant,
        // so the local hour never moves for the members.
        var berlin = TimeZoneInfo.FindSystemTimeZoneById("Europe/Berlin");
        var anchor = new DateTime(2026, 9, 6, 0, 30, 0, DateTimeKind.Utc);
        var rule = EventRecurrenceRule.Create(anchor, [DayOfWeek.Sunday], 1, TestSeries.DurationMinutes, berlin);

        var slots = EventRecurrenceExpander.Enumerate(rule, berlin, new DateTime(2026, 11, 2, 0, 0, 0, DateTimeKind.Utc));

        slots.Should().HaveCount(9);
        slots[6].StartsAtUtc.Should().Be(new DateTime(2026, 10, 18, 0, 30, 0, DateTimeKind.Utc));
        slots[7].StartsAtUtc.Should().Be(new DateTime(2026, 10, 25, 1, 30, 0, DateTimeKind.Utc));
        slots[7].DstAdjusted.Should().BeFalse();
        slots[8].StartsAtUtc.Should().Be(new DateTime(2026, 11, 1, 1, 30, 0, DateTimeKind.Utc));
    }

    [Fact]
    public void Kiritimati_CountsWeekdaysOnTheLocalCalendar()
    {
        // Monday 08:00 on the Line Islands is Sunday 18:00 UTC. The rule's weekday is the local one.
        var kiritimati = TimeZoneInfo.FindSystemTimeZoneById("Pacific/Kiritimati");
        var anchor = new DateTime(2026, 1, 11, 18, 0, 0, DateTimeKind.Utc);
        var rule = EventRecurrenceRule.Create(anchor, [DayOfWeek.Monday], 1, TestSeries.DurationMinutes, kiritimati);

        var slots = EventRecurrenceExpander.Enumerate(rule, kiritimati, anchor.AddDays(7));

        slots.Should().HaveCount(2);
        slots[0].LocalStartDate.Should().Be(new DateOnly(2026, 1, 12));
        slots[1].StartsAtUtc.Should().Be(new DateTime(2026, 1, 18, 18, 0, 0, DateTimeKind.Utc));
        slots[1].LocalStartDate.Should().Be(new DateOnly(2026, 1, 19));
    }

    [Fact]
    public void MaxStart_BoundsTheSequence()
    {
        var rule = TestSeries.WeeklyRule(Anchor);

        EventRecurrenceExpander.Enumerate(rule, TimeZoneInfo.Utc, Anchor.AddMinutes(-1)).Should().BeEmpty();
        var onlyAnchor = EventRecurrenceExpander.Enumerate(rule, TimeZoneInfo.Utc, Anchor);
        onlyAnchor.Should().ContainSingle().Which.OccurrenceNo.Should().Be(1);
    }

    [Fact]
    public void WallClockDuration_CrossesMidnightLocal()
    {
        // A 4-hour session that starts at 22:00 local ends at 02:00 local the next day.
        var london = TimeZoneInfo.FindSystemTimeZoneById("Europe/London");
        var anchor = new DateTime(2026, 1, 6, 22, 0, 0, DateTimeKind.Utc);
        var rule = EventRecurrenceRule.Create(anchor, [DayOfWeek.Tuesday], 1, 240, london);

        var first = EventRecurrenceExpander.Enumerate(rule, london, anchor).Single();

        first.StartsAtUtc.Should().Be(anchor);
        first.EndsAtUtc.Should().Be(anchor.AddHours(4));
    }
}

public sealed class EventRecurrenceRuleTests
{
    private static readonly DateTime Anchor = new(2026, 1, 7, 19, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void Create_OrdersTheDaysMondayFirstAndRemovesRepeats()
    {
        var rule = EventRecurrenceRule.Create(Anchor, [DayOfWeek.Friday, DayOfWeek.Monday, DayOfWeek.Wednesday, DayOfWeek.Monday], 1, 60, TimeZoneInfo.Utc);

        rule.DaysOfWeek.Should().Equal(DayOfWeek.Monday, DayOfWeek.Wednesday, DayOfWeek.Friday);
        rule.DaysOfWeekCsv.Should().Be("Monday,Wednesday,Friday");
        rule.IntervalWeeks.Should().Be(1);
        rule.DurationMinutes.Should().Be(60);
    }

    [Fact]
    public void Create_DropsUndefinedDays()
    {
        var rule = EventRecurrenceRule.Create(Anchor, [(DayOfWeek)9, DayOfWeek.Wednesday], 1, 60, TimeZoneInfo.Utc);

        rule.DaysOfWeek.Should().Equal(DayOfWeek.Wednesday);
    }

    [Fact]
    public void Create_TakesTheLocalTimeAndWeekdayFromTheAnchor()
    {
        // 02:00 UTC on a Thursday is 23:00 on Wednesday in Sao Paulo: the rule takes the local weekday.
        var saoPaulo = TimeZoneInfo.FindSystemTimeZoneById("America/Sao_Paulo");
        var utcThursday = new DateTime(2026, 1, 8, 2, 0, 0, DateTimeKind.Unspecified);

        var rule = EventRecurrenceRule.Create(utcThursday, [DayOfWeek.Wednesday], 1, 60, saoPaulo);

        rule.StartsAtLocalTime.Should().Be(new TimeOnly(23, 0));
        rule.FirstStartsAtUtc.Kind.Should().Be(DateTimeKind.Utc);
        rule.FirstStartsAtUtc.Should().Be(new DateTime(2026, 1, 8, 2, 0, 0, DateTimeKind.Utc));
    }

    [Fact]
    public void Create_WithoutAValidDay_Throws()
    {
        var act = () => EventRecurrenceRule.Create(Anchor, [], 1, 60, TimeZoneInfo.Utc);

        act.Should().Throw<ArgumentException>().WithMessage("At least one weekday is required.*");
    }

    [Fact]
    public void Create_WhenTheAnchorIsNotOnASeriesDay_Throws()
    {
        var act = () => EventRecurrenceRule.Create(Anchor, [DayOfWeek.Monday], 1, 60, TimeZoneInfo.Utc);

        act.Should().Throw<ArgumentException>().WithMessage("The first occurrence must fall on one of the series weekdays.*");
    }

    [Theory]
    [InlineData(0)]
    [InlineData(53)]
    public void Create_WithAnIntervalOutOfRange_Throws(int intervalWeeks)
    {
        var act = () => EventRecurrenceRule.Create(Anchor, [DayOfWeek.Wednesday], intervalWeeks, 60, TimeZoneInfo.Utc);

        act.Should().Throw<ArgumentOutOfRangeException>();
    }

    [Theory]
    [InlineData(0)]
    [InlineData(1441)]
    public void Create_WithADurationOutOfRange_Throws(int durationMinutes)
    {
        var act = () => EventRecurrenceRule.Create(Anchor, [DayOfWeek.Wednesday], 1, durationMinutes, TimeZoneInfo.Utc);

        act.Should().Throw<ArgumentOutOfRangeException>();
    }

    [Theory]
    [InlineData(1)]
    [InlineData(1440)]
    public void Create_AcceptsTheDurationBounds(int durationMinutes)
    {
        var rule = EventRecurrenceRule.Create(Anchor, [DayOfWeek.Wednesday], 1, durationMinutes, TimeZoneInfo.Utc);

        rule.DurationMinutes.Should().Be(durationMinutes);
    }
}
