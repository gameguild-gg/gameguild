using GameGuild.Social.Events.Configuration;
using GameGuild.Social.Events.Scheduling;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.EntityFrameworkCore.Storage;

namespace GameGuild.Social.Events.UnitTests;

/// <summary>In-memory database shaped exactly like the module's model.</summary>
internal sealed class TestSocialEventsDbContext(DbContextOptions<TestSocialEventsDbContext> options) : DbContext(options), IApplicationDbContext
{
    public Task<IDbContextTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default)
        => throw new NotSupportedException();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
        => new SocialEventsModelConfiguration().Configure(modelBuilder);

    public static TestSocialEventsDbContext Create(
        string? databaseName = null,
        InMemoryDatabaseRoot? root = null,
        params IInterceptor[] interceptors) =>
        new(new DbContextOptionsBuilder<TestSocialEventsDbContext>()
            .UseInMemoryDatabase(databaseName ?? Guid.NewGuid().ToString(), root)
            .AddInterceptors(interceptors)
            .Options);
}

/// <summary>A clock the test moves by hand; the domain reads it through <see cref="SystemClock"/>.</summary>
internal sealed class FrozenClock : TimeProvider, IDisposable
{
    private FrozenClock(DateTime utcNow)
    {
        UtcNow = utcNow;
    }

    public DateTime UtcNow { get; private set; }

    public static FrozenClock At(DateTime utcNow)
    {
        var clock = new FrozenClock(DateTime.SpecifyKind(utcNow, DateTimeKind.Utc));
        SystemClock.SetProvider(clock);
        return clock;
    }

    public void Advance(TimeSpan by) => UtcNow = UtcNow.Add(by);

    public override DateTimeOffset GetUtcNow() => new(UtcNow);

    public void Dispose() => SystemClock.Reset();
}

/// <summary>Series and weeks in the shape the default windows produce.</summary>
internal static class TestSeries
{
    public const int DurationMinutes = 60;

    /// <summary>Occurrences start this many days ahead of the clock unless a test says otherwise.</summary>
    public static readonly DateTime Now = new(2026, 1, 5, 12, 0, 0, DateTimeKind.Utc);

    public static EventRecurrenceRule WeeklyRule(DateTime firstStartUtc, int intervalWeeks = 1, int durationMinutes = DurationMinutes) =>
        EventRecurrenceRule.Create(firstStartUtc, [firstStartUtc.DayOfWeek], intervalWeeks, durationMinutes, TimeZoneInfo.Utc);

    public static EventSeries CreateSeries(
        DateTime firstStartUtc,
        Guid? tenantId = null,
        Guid? hostId = null,
        int minProposals = EventSeries.DefaultMinProposals,
        int maxProposalsPerMember = EventSeries.DefaultMaxProposalsPerMember)
    {
        var rule = WeeklyRule(firstStartUtc);
        return EventSeries.Create(
            tenantId ?? Guid.NewGuid(),
            hostId ?? Guid.NewGuid(),
            "Weekly workshop",
            $"weekly-{Guid.NewGuid():N}",
            "UTC",
            rule,
            EventSeries.DefaultHorizonWeeks,
            EventSeries.DefaultProposalWindowDays,
            EventSeries.DefaultVoteWindowDays,
            minProposals,
            maxProposalsPerMember);
    }

    public static EventSeries Published(DateTime firstStartUtc, DateTime publishedAtUtc, int minProposals = EventSeries.DefaultMinProposals)
    {
        var series = CreateSeries(firstStartUtc, minProposals: minProposals);
        series.Publish(publishedAtUtc);
        return series;
    }

    public static (EventOccurrence Occurrence, ChoiceCycle Cycle) CreateWeek(EventSeries series, DateTime startsUtc)
    {
        var occurrence = EventOccurrence.Create(
            series.Id,
            series.TenantId!.Value,
            new EventOccurrenceSlot(1, startsUtc, startsUtc.AddMinutes(DurationMinutes), DateOnly.FromDateTime(startsUtc), false));
        return (occurrence, ChoiceCycle.Open(series, occurrence));
    }

    public static void AddWeek(this IApplicationDbContext dbContext, EventSeries series, DateTime startsUtc)
    {
        var (occurrence, cycle) = CreateWeek(series, startsUtc);
        dbContext.Set<EventOccurrence>().Add(occurrence);
        dbContext.Set<ChoiceCycle>().Add(cycle);
    }

    public static EventProposal NewProposal(ChoiceCycle cycle, Guid authorId, string title) =>
        EventProposal.Create(cycle, authorId, title);
}
