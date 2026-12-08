using FluentAssertions;
using GameGuild.Social.Events.Contracts;
using GameGuild.Social.Events.Services;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace GameGuild.Social.Events.UnitTests;

public sealed class EventSeriesServiceTests
{
    private static readonly DateTime Start = TestSeries.Now.AddDays(7);

    private static (EventSeriesService Service, TestSocialEventsDbContext DbContext, EventSeriesHydrationService Hydration) CreateServices()
    {
        var dbContext = TestSocialEventsDbContext.Create();
        var hydration = new EventSeriesHydrationService(dbContext, NullLogger<EventSeriesHydrationService>.Instance);
        return (new EventSeriesService(dbContext, hydration), dbContext, hydration);
    }

    private static CreateEventSeriesCommand Command(string? title = null, string? slug = null, Guid? tenantId = null) =>
        new(
            tenantId ?? Guid.NewGuid(),
            Guid.NewGuid(),
            title ?? "Weekly workshop",
            slug,
            null,
            "UTC",
            Start,
            [Start.DayOfWeek],
            1,
            TestSeries.DurationMinutes,
            EventSeries.DefaultHorizonWeeks,
            EventSeries.DefaultProposalWindowDays,
            EventSeries.DefaultVoteWindowDays,
            EventSeries.DefaultMinProposals,
            EventSeries.DefaultMaxProposalsPerMember,
            ActorIsTenantAdmin: true);

    private static SetEventSeriesStatusCommand Status(EventSeriesDto series, EventSeriesStatus status, Guid? actor = null, bool isTenantAdmin = false) =>
        new(series.TenantId!.Value, series.Id, actor ?? series.HostUserId, isTenantAdmin, status);

    [Fact]
    public async Task Create_RefusesACommandWithoutATenantAdministratorBehindIt()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, dbContext, _) = CreateServices();
        var command = Command() with { ActorIsTenantAdmin = false };

        await service.Invoking(candidate => candidate.CreateAsync(command))
            .Should().ThrowAsync<AccessDeniedException>()
            .WithMessage("Only a tenant administrator can create a series.");
        (await dbContext.Set<EventSeries>().CountAsync()).Should().Be(0, "nothing is persisted for a refused command");
    }

    [Fact]
    public async Task Create_DerivesTheSlugFromTheTitleAndStartsAsDraft()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, dbContext, _) = CreateServices();

        var series = await service.CreateAsync(Command(title: "  Semana do Shaders #3 "));

        series.Status.Should().Be(EventSeriesStatus.Draft);
        series.Title.Should().Be("Semana do Shaders #3");
        series.Slug.Should().Be("semana-do-shaders-3");
        series.DaysOfWeek.Should().Equal(Start.DayOfWeek.ToString());
        series.HostUserId.Should().NotBeEmpty();
        (await dbContext.Set<EventSeries>().CountAsync()).Should().Be(1);
        (await dbContext.Set<EventOccurrence>().CountAsync()).Should().Be(0, "nothing is generated before publication");
    }

    [Fact]
    public async Task Create_LowersAnExplicitSlug()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, _, _) = CreateServices();

        var series = await service.CreateAsync(Command(slug: "Weekly-Workshop"));

        series.Slug.Should().Be("weekly-workshop");
    }

    [Fact]
    public async Task Create_DropsAccentsFromADerivedSlug()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, _, _) = CreateServices();

        var series = await service.CreateAsync(Command(title: "Álgebra linear: intro"));

        series.Slug.Should().Be("algebra-linear-intro");
    }

    [Fact]
    public async Task Create_ADerivedSlugThatIsTakenGetsASuffix()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, _, _) = CreateServices();
        var tenantId = Guid.NewGuid();
        var first = await service.CreateAsync(Command(tenantId: tenantId));
        var second = await service.CreateAsync(Command(tenantId: tenantId));

        first.Slug.Should().Be("weekly-workshop");
        second.Slug.Should().StartWith("weekly-workshop-").And.NotBe(first.Slug);
    }

    [Fact]
    public async Task Create_AMaxLengthDerivedSlugCollisionTruncatesBeforeAppendingTheSuffix()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, _, _) = CreateServices();
        var tenantId = Guid.NewGuid();
        var longTitle = new string('a', EventSeries.MaxTitleLength);

        var first = await service.CreateAsync(Command(title: longTitle, tenantId: tenantId));
        var second = await service.CreateAsync(Command(title: longTitle, tenantId: tenantId));

        first.Slug.Length.Should().Be(EventSeries.MaxSlugLength);
        second.Slug.Length.Should().BeLessThanOrEqualTo(EventSeries.MaxSlugLength);
        second.Slug.Should().NotBe(first.Slug);
    }

    [Fact]
    public async Task Create_AnExplicitSlugThatIsTakenIsAConflict()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, _, _) = CreateServices();
        var tenantId = Guid.NewGuid();
        await service.CreateAsync(Command(slug: "weekly", tenantId: tenantId));

        var act = () => service.CreateAsync(Command(slug: "weekly", tenantId: tenantId));

        await act.Should().ThrowAsync<CommunityEventsConflictException>().WithMessage("Another series of this tenant already uses this slug.");
    }

    [Fact]
    public async Task Create_TheSameSlugInAnotherTenantIsFine()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, _, _) = CreateServices();

        var first = await service.CreateAsync(Command(slug: "weekly"));
        var second = await service.CreateAsync(Command(slug: "weekly"));

        first.Slug.Should().Be(second.Slug);
        first.TenantId!.Value.Should().NotBe(second.TenantId!.Value);
    }

    [Fact]
    public async Task GetAndList_AnswerOnlyTheTenantsSeries()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, _, _) = CreateServices();
        var tenantId = Guid.NewGuid();
        var otherTenant = Guid.NewGuid();
        var created = await service.CreateAsync(Command(tenantId: tenantId));
        await service.CreateAsync(Command(tenantId: otherTenant));

        (await service.GetAsync(tenantId, created.Id)).Should().NotBeNull();
        (await service.GetAsync(otherTenant, created.Id)).Should().BeNull("a series of another tenant answers as missing");
        (await service.ListAsync(tenantId, includeDrafts: true)).Should().ContainSingle().Which.Id.Should().Be(created.Id);
        (await service.ListAsync(tenantId, includeDrafts: false)).Should().BeEmpty("drafts stay out of the member listing");
    }

    [Fact]
    public async Task SetStatus_PublishingGeneratesTheHorizonWithOneCastPerWeek()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, dbContext, _) = CreateServices();
        var created = await service.CreateAsync(Command());

        var published = await service.SetStatusAsync(Status(created, EventSeriesStatus.Published));

        published.Status.Should().Be(EventSeriesStatus.Published);
        var occurrences = await dbContext.Set<EventOccurrence>().OrderBy(occurrence => occurrence.StartsAtUtc).ToListAsync();
        occurrences.Should().HaveCount(8, "eight weeks fit between the first start and the horizon");
        occurrences[0].StartsAtUtc.Should().Be(Start);
        occurrences.Select(occurrence => occurrence.OccurrenceNo).Should().Equal(Enumerable.Range(1, 8));
        occurrences.Should().OnlyContain(occurrence => occurrence.IsUpcoming(TestSeries.Now));
        var cycles = await dbContext.Set<ChoiceCycle>().ToListAsync();
        cycles.Should().HaveCount(8);
        cycles.Should().OnlyContain(cycle => cycle.Status == ChoiceCycleStatus.Open);
        cycles[0].ProposalsOpenAt.Should().Be(Start.AddDays(-10));
        cycles[0].VotingClosesAt.Should().Be(Start.AddHours(-72));
        var stored = await dbContext.Set<EventSeries>().SingleAsync();
        stored.LastOccurrenceNo.Should().Be(8);
        stored.GeneratedUntilUtc.Should().Be(TestSeries.Now.AddDays(56));
    }

    [Fact]
    public async Task SetStatus_OnlyTheHostOrATenantAdminManagesTheSeries()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, _, _) = CreateServices();
        var created = await service.CreateAsync(Command());

        var stranger = () => service.SetStatusAsync(Status(created, EventSeriesStatus.Published, actor: Guid.NewGuid()));
        await stranger.Should().ThrowAsync<AccessDeniedException>();

        var admin = await service.SetStatusAsync(Status(created, EventSeriesStatus.Published, actor: Guid.NewGuid(), isTenantAdmin: true));
        admin.Status.Should().Be(EventSeriesStatus.Published);

        var host = await service.SetStatusAsync(Status(created, EventSeriesStatus.Paused));
        host.Status.Should().Be(EventSeriesStatus.Paused);
    }

    [Fact]
    public async Task SetStatus_ConcludingCancelsEveryFutureWeekAndItsCast()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, dbContext, _) = CreateServices();
        var created = await service.CreateAsync(Command());
        await service.SetStatusAsync(Status(created, EventSeriesStatus.Published));

        var concluded = await service.SetStatusAsync(Status(created, EventSeriesStatus.Concluded));

        concluded.Status.Should().Be(EventSeriesStatus.Concluded);
        var occurrences = await dbContext.Set<EventOccurrence>().ToListAsync();
        occurrences.Should().OnlyContain(occurrence => occurrence.Status == EventOccurrenceStatus.Cancelled && occurrence.CancellationReason == EventSeriesService.SeriesConcludedReason);
        (await dbContext.Set<ChoiceCycle>().ToListAsync()).Should().OnlyContain(cycle => cycle.Status == ChoiceCycleStatus.Cancelled);
    }

    [Fact]
    public async Task SetStatus_ASeriesOfAnotherTenantAnswersAsMissing()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, _, _) = CreateServices();
        var created = await service.CreateAsync(Command());

        var act = () => service.SetStatusAsync(Status(created with { TenantId = Guid.NewGuid() }, EventSeriesStatus.Published));

        await act.Should().ThrowAsync<EntityNotFoundException>();
    }

    [Fact]
    public async Task CancelOccurrence_CancelsTheWeekAndEndsItsCast()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, dbContext, _) = CreateServices();
        var created = await service.CreateAsync(Command());
        await service.SetStatusAsync(Status(created, EventSeriesStatus.Published));
        var week = await dbContext.Set<EventOccurrence>().OrderBy(occurrence => occurrence.StartsAtUtc).FirstAsync();

        var cancelled = await service.CancelOccurrenceAsync(new CancelEventOccurrenceCommand(created.TenantId!.Value, week.Id, created.HostUserId, false, "Host is away."));

        cancelled.Status.Should().Be(EventOccurrenceStatus.Cancelled);
        week.CancellationReason.Should().Be("Host is away.");
        var cycle = await dbContext.Set<ChoiceCycle>().SingleAsync(candidate => candidate.OccurrenceId == week.Id);
        cycle.Status.Should().Be(ChoiceCycleStatus.Cancelled);
        cycle.ResolutionNote.Should().Be("Host is away.");
        (await dbContext.Set<EventOccurrence>().CountAsync(occurrence => occurrence.Status == EventOccurrenceStatus.Scheduled)).Should().Be(7);
    }

    [Fact]
    public async Task CancelOccurrence_AnswersNotFoundForAnotherTenantAndForbidsAStranger()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, dbContext, _) = CreateServices();
        var created = await service.CreateAsync(Command());
        await service.SetStatusAsync(Status(created, EventSeriesStatus.Published));
        var week = await dbContext.Set<EventOccurrence>().OrderBy(occurrence => occurrence.StartsAtUtc).FirstAsync();

        var otherTenant = () => service.CancelOccurrenceAsync(new CancelEventOccurrenceCommand(Guid.NewGuid(), week.Id, created.HostUserId, false, "Host is away."));
        await otherTenant.Should().ThrowAsync<EntityNotFoundException>();

        var stranger = () => service.CancelOccurrenceAsync(new CancelEventOccurrenceCommand(created.TenantId!.Value, week.Id, Guid.NewGuid(), false, "Host is away."));
        await stranger.Should().ThrowAsync<AccessDeniedException>();
    }

    [Fact]
    public async Task GetOccurrences_ReturnsTheWindowWithTheCastOfEachWeek()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, _, _) = CreateServices();
        var created = await service.CreateAsync(Command());
        await service.SetStatusAsync(Status(created, EventSeriesStatus.Published));

        var occurrences = await service.GetOccurrencesAsync(new GetEventOccurrencesQuery(created.TenantId!.Value, created.Id, Start, Start.AddDays(14)));

        occurrences.Should().HaveCount(2);
        occurrences[0].StartsAtUtc.Should().Be(Start);
        occurrences[0].ChoiceCycleId.Should().NotBeNull();
        occurrences[0].ChoiceCycleStatus.Should().Be(ChoiceCycleStatus.Open);
        occurrences[0].Title.Should().BeNull();
        occurrences[1].OccurrenceNo.Should().Be(2);
    }

    [Fact]
    public async Task GetOccurrences_GeneratesTheWeeksOfAPublishedSeriesOnFirstView()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, dbContext, _) = CreateServices();
        var published = TestSeries.Published(Start, TestSeries.Now);
        dbContext.Set<EventSeries>().Add(published);
        await dbContext.SaveChangesAsync();

        var occurrences = await service.GetOccurrencesAsync(new GetEventOccurrencesQuery(published.TenantId!.Value, published.Id, null, null));

        occurrences.Should().HaveCount(8);
        published.GeneratedUntilUtc.Should().Be(TestSeries.Now.AddDays(56));
    }

    [Fact]
    public async Task GetOccurrences_OfADraftSeriesIsEmpty()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, _, _) = CreateServices();
        var created = await service.CreateAsync(Command());

        var occurrences = await service.GetOccurrencesAsync(new GetEventOccurrencesQuery(created.TenantId!.Value, created.Id, null, null));

        occurrences.Should().BeEmpty("a draft series has no weeks yet");
    }

    [Fact]
    public async Task GetOccurrences_RejectsAnEmptyWindow()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (service, _, _) = CreateServices();
        var created = await service.CreateAsync(Command());

        var act = () => service.GetOccurrencesAsync(new GetEventOccurrencesQuery(created.TenantId!.Value, created.Id, Start, Start));

        await act.Should().ThrowAsync<BusinessRuleViolationException>().WithMessage("The end of the window must be after its start.");
    }

    [Theory]
    [InlineData("Álgebra linear: intro", "algebra-linear-intro")]
    [InlineData("  Weekly   workshop  ", "weekly-workshop")]
    [InlineData("Node.js & TypeScript!", "node-js-typescript")]
    [InlineData("---", "event-series")]
    [InlineData("Ünïcödé wörkshöp", "unicode-workshop")]
    public void Slugify_ProducesLowercaseWordsJoinedByHyphens(string title, string slug)
    {
        EventSeriesService.Slugify(title).Should().Be(slug);
    }

    [Fact]
    public void Slugify_NeverExceedsTheSlugLength()
    {
        var longTitle = string.Join(' ', Enumerable.Repeat("workshop", 40));

        EventSeriesService.Slugify(longTitle).Should().HaveLength(EventSeries.MaxSlugLength).And.StartWith("workshop-");
    }
}

public sealed class EventSeriesHydrationServiceTests
{
    private static readonly DateTime Start = TestSeries.Now.AddDays(7);

    private static (EventSeriesHydrationService Hydration, TestSocialEventsDbContext DbContext, EventSeries Series) CreatePublished()
    {
        var dbContext = TestSocialEventsDbContext.Create();
        var series = TestSeries.Published(Start, TestSeries.Now);
        dbContext.Set<EventSeries>().Add(series);
        return (new EventSeriesHydrationService(dbContext, NullLogger<EventSeriesHydrationService>.Instance), dbContext, series);
    }

    [Fact]
    public async Task Hydrate_GeneratesNothingForADraftSeries()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var dbContext = TestSocialEventsDbContext.Create();
        var draft = TestSeries.CreateSeries(Start);
        dbContext.Set<EventSeries>().Add(draft);
        var hydration = new EventSeriesHydrationService(dbContext, NullLogger<EventSeriesHydrationService>.Instance);

        var created = await hydration.HydrateAsync(draft, TestSeries.Now);

        created.Should().Be(0);
        draft.GeneratedUntilUtc.Should().BeNull();
    }

    [Fact]
    public async Task Hydrate_IsIdempotentInsideTheHorizon()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (hydration, dbContext, series) = CreatePublished();

        var first = await hydration.HydrateAsync(series, TestSeries.Now);
        var second = await hydration.HydrateAsync(series, TestSeries.Now);

        first.Should().Be(8);
        second.Should().Be(0);
        (await dbContext.Set<EventOccurrence>().CountAsync()).Should().Be(8);
        (await dbContext.Set<ChoiceCycle>().CountAsync()).Should().Be(8);
    }

    [Fact]
    public async Task Hydrate_ExtendsTheHorizonOnceTheClockComesClose()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (hydration, _, series) = CreatePublished();
        await hydration.HydrateAsync(series, TestSeries.Now);
        clock.Advance(TimeSpan.FromDays(40));

        var created = await hydration.HydrateAsync(series, clock.UtcNow);

        created.Should().Be(5);
        series.LastOccurrenceNo.Should().Be(13);
        series.GeneratedUntilUtc.Should().Be(TestSeries.Now.AddDays(96));
    }

    [Fact]
    public async Task Hydrate_SkipsTheWeeksThatEndedWhileTheSeriesWasAway()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (hydration, dbContext, series) = CreatePublished();
        await hydration.HydrateAsync(series, TestSeries.Now);
        series.Pause(TestSeries.Now.AddDays(1));
        clock.Advance(TimeSpan.FromDays(80));
        series.Publish(clock.UtcNow);

        var created = await hydration.HydrateAsync(series, clock.UtcNow);

        created.Should().Be(8);
        series.LastOccurrenceNo.Should().Be(19);
        var occurrences = await dbContext.Set<EventOccurrence>().ToListAsync();
        occurrences.Should().HaveCount(16);
        occurrences.Should().NotContain(occurrence => occurrence.OccurrenceNo == 9 || occurrence.OccurrenceNo == 10 || occurrence.OccurrenceNo == 11, "those weeks ended while the series was paused");
        occurrences.Where(occurrence => occurrence.OccurrenceNo > 8).Should().OnlyContain(occurrence => occurrence.EndsAtUtc > clock.UtcNow);
    }

    [Fact]
    public async Task HydrateDueSeries_PicksUpEveryPublishedSeriesWhoseHorizonIsClose()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (hydration, dbContext, series) = CreatePublished();
        var second = TestSeries.Published(Start, TestSeries.Now);
        dbContext.Set<EventSeries>().Add(second);
        await dbContext.SaveChangesAsync();

        var created = await hydration.HydrateDueSeriesAsync(TestSeries.Now);

        created.Should().Be(16);
        series.GeneratedUntilUtc.Should().NotBeNull();
        second.GeneratedUntilUtc.Should().NotBeNull();
    }

    [Fact]
    public async Task HydrateDueSeries_LeavesAPausedSeriesAlone()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (hydration, dbContext, series) = CreatePublished();
        series.Pause(TestSeries.Now);
        await dbContext.SaveChangesAsync();

        var created = await hydration.HydrateDueSeriesAsync(TestSeries.Now);

        created.Should().Be(0);
        (await dbContext.Set<EventOccurrence>().CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task CompletePastOccurrences_MarksWeeksWhoseEndHasPassed()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (hydration, dbContext, series) = CreatePublished();
        await hydration.HydrateAsync(series, TestSeries.Now);
        var cancelled = await dbContext.Set<EventOccurrence>().OrderBy(occurrence => occurrence.StartsAtUtc).LastAsync();
        cancelled.Cancel("Host is away.", TestSeries.Now);

        var completed = await hydration.CompletePastOccurrencesAsync(TestSeries.Now.AddDays(10));

        completed.Should().Be(1);
        (await dbContext.Set<EventOccurrence>().CountAsync(occurrence => occurrence.Status == EventOccurrenceStatus.Completed)).Should().Be(1);
        (await dbContext.Set<EventOccurrence>().CountAsync(occurrence => occurrence.Status == EventOccurrenceStatus.Cancelled)).Should().Be(1);
        (await hydration.CompletePastOccurrencesAsync(TestSeries.Now.AddDays(10))).Should().Be(0);
    }
}
