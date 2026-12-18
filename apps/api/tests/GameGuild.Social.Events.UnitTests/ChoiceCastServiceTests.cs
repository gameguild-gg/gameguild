using FluentAssertions;
using GameGuild.Social.Events.Contracts;
using GameGuild.Social.Events.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace GameGuild.Social.Events.UnitTests;

/// <summary>A published series with one week and its cast, backed by an in-memory database.</summary>
internal sealed class CastFixture(
    TestSocialEventsDbContext dbContext,
    EventSeries series,
    EventOccurrence occurrence,
    ChoiceCycle cycle,
    EventSeriesHydrationService hydration) : IAsyncDisposable
{
    private static readonly Guid Host = Guid.NewGuid();

    /// <summary>Week whose proposals are open now: it starts in 8 days, so proposals opened 2 days ago and voting opens tomorrow.</summary>
    public static readonly DateTime ProposalsWeek = TestSeries.Now.AddDays(8);

    /// <summary>Week whose voting is open now: it starts in 5 days, so voting opened 2 days ago and closes in 2 days.</summary>
    public static readonly DateTime VotingWeek = TestSeries.Now.AddDays(5);

    /// <summary>Week whose voting closed yesterday: it starts in 2 days.</summary>
    public static readonly DateTime ClosedWeek = TestSeries.Now.AddDays(2);

    public TestSocialEventsDbContext DbContext { get; } = dbContext;

    public EventSeries Series { get; } = series;

    public EventOccurrence Occurrence { get; } = occurrence;

    public ChoiceCycle Cycle { get; } = cycle;

    public Guid HostId { get; } = Host;

    public ChoiceCastService Cast { get; } = new(dbContext, hydration, NullLogger<ChoiceCastService>.Instance);

    public Guid TenantId => Series.TenantId!.Value;

    public static async Task<CastFixture> SeedAsync(DateTime start, EventSeriesStatus status = EventSeriesStatus.Published, int minProposals = EventSeries.DefaultMinProposals,
        string? databaseName = null, InMemoryDatabaseRoot? root = null, params IInterceptor[] interceptors)
    {
        var dbContext = TestSocialEventsDbContext.Create(databaseName, root, interceptors);
        var series = TestSeries.CreateSeries(start, hostId: Host, minProposals: minProposals);
        series.Publish(TestSeries.Now.AddDays(-30));

        // The week is seeded by hand, so the series must not be due for hydration.
        series.RecordHydration(1, TestSeries.Now.AddDays(56));
        if (status == EventSeriesStatus.Paused)
        {
            series.Pause(TestSeries.Now);
        }

        var (occurrence, cycle) = TestSeries.CreateWeek(series, start);
        dbContext.Set<EventSeries>().Add(series);
        dbContext.Set<EventOccurrence>().Add(occurrence);
        dbContext.Set<ChoiceCycle>().Add(cycle);
        await dbContext.SaveChangesAsync();
        return new CastFixture(dbContext, series, occurrence, cycle, new EventSeriesHydrationService(dbContext, NullLogger<EventSeriesHydrationService>.Instance));
    }

    public SubmitEventProposalCommand Proposal(Guid authorId, string title = "Intro to shaders") =>
        new(TenantId, Cycle.Id, authorId, title, null, null, null);

    public CastProposalVoteCommand Vote(Guid memberId, Guid proposalId) => new(TenantId, Cycle.Id, memberId, proposalId);

    public ResolveChoiceCycleCommand Resolve(Guid? actor = null, bool isTenantAdmin = false) =>
        new(TenantId, Cycle.Id, actor ?? Host, isTenantAdmin);

    public VoidChoiceCycleCommand Void(Guid? actor = null, bool isTenantAdmin = false) =>
        new(TenantId, Cycle.Id, actor ?? Host, isTenantAdmin, "The options did not fit the week.");

    public async Task<EventProposal> ProposalAsync(Guid authorId, string title = "Intro to shaders")
    {
        var proposal = TestSeries.NewProposal(Cycle, authorId, title);
        DbContext.Set<EventProposal>().Add(proposal);
        await DbContext.SaveChangesAsync();
        return proposal;
    }

    public async Task VoteAsync(Guid memberId, Guid proposalId)
    {
        DbContext.Set<ProposalVote>().Add(ProposalVote.Cast(Cycle, memberId, proposalId));
        await DbContext.SaveChangesAsync();
    }

    public async Task<int> ProposalsAsync() => await DbContext.Set<EventProposal>().CountAsync();

    public async Task<int> VotesAsync() => await DbContext.Set<ProposalVote>().CountAsync();

    public ValueTask DisposeAsync() => DbContext.DisposeAsync();
}

public sealed class ChoiceCastSubmissionTests
{
    [Fact]
    public async Task StoresTheOptionAndTakesTheAuthorFromTheRequestContext()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ProposalsWeek);
        var authorId = Guid.NewGuid();
        var version = cast.Cycle.Version;

        var proposal = await cast.Cast.SubmitProposalAsync(cast.Proposal(authorId));

        proposal.AuthorUserId.Should().Be(authorId);
        proposal.CycleId.Should().Be(cast.Cycle.Id);
        proposal.Status.Should().Be(EventProposalStatus.Active);
        proposal.VoteCount.Should().Be(0);
        proposal.IsMine.Should().BeTrue();
        (await cast.ProposalsAsync()).Should().Be(1);
        cast.Cycle.Version.Should().Be(version + 1, "every proposal writes the week too, so a phase change conflicts with it");
    }

    [Fact]
    public async Task BeforeTheWindowOpens_IsRejected()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(TestSeries.Now.AddDays(14));

        var act = () => cast.Cast.SubmitProposalAsync(cast.Proposal(Guid.NewGuid()));

        (await act.Should().ThrowAsync<BusinessRuleViolationException>()).Which.Rule.Should().Be("CommunityEvents.ChoiceCast.ProposalsClosed");
    }

    [Fact]
    public async Task AfterTheVotingStarted_IsRejected()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);

        var act = () => cast.Cast.SubmitProposalAsync(cast.Proposal(Guid.NewGuid()));

        (await act.Should().ThrowAsync<BusinessRuleViolationException>()).Which.Message.Should().Be("Proposals are closed for this week; voting has started.");
        cast.Cycle.Status.Should().Be(ChoiceCycleStatus.Voting);
    }

    [Fact]
    public async Task RespectsTheLimitPerMember()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ProposalsWeek);
        var authorId = Guid.NewGuid();
        await cast.Cast.SubmitProposalAsync(cast.Proposal(authorId));

        var act = () => cast.Cast.SubmitProposalAsync(cast.Proposal(authorId, "Second option"));

        (await act.Should().ThrowAsync<BusinessRuleViolationException>()).Which.Rule.Should().Be("CommunityEvents.ChoiceCast.ProposalLimit");
        await cast.Cast.SubmitProposalAsync(cast.Proposal(Guid.NewGuid(), "Another member's option"));
        (await cast.ProposalsAsync()).Should().Be(2);
    }

    [Fact]
    public async Task OnAFinishedCast_IsRejected()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ProposalsWeek);
        cast.Cycle.Void("Host decided.", TestSeries.Now);
        await cast.DbContext.SaveChangesAsync();

        var act = () => cast.Cast.SubmitProposalAsync(cast.Proposal(Guid.NewGuid()));

        (await act.Should().ThrowAsync<BusinessRuleViolationException>()).Which.Message.Should().Be("This week's cast is already over.");
    }

    [Fact]
    public async Task NeedsAPublishedSeries()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ProposalsWeek, EventSeriesStatus.Paused);

        var act = () => cast.Cast.SubmitProposalAsync(cast.Proposal(Guid.NewGuid()));

        (await act.Should().ThrowAsync<BusinessRuleViolationException>()).Which.Rule.Should().Be("CommunityEvents.Series.NotRunning");
    }

    [Fact]
    public async Task ACastOfAnotherTenantAnswersNotFound()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ProposalsWeek);

        var act = () => cast.Cast.SubmitProposalAsync(cast.Proposal(Guid.NewGuid()) with { TenantId = Guid.NewGuid() });

        await act.Should().ThrowAsync<EntityNotFoundException>();
    }
}

public sealed class ChoiceCastVotingTests
{
    [Fact]
    public async Task RecordsTheChoiceAndCountsEachMemberOnce()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);
        var first = await cast.ProposalAsync(Guid.NewGuid(), "First");
        var second = await cast.ProposalAsync(Guid.NewGuid(), "Second");
        var memberId = Guid.NewGuid();
        var version = cast.Cycle.Version;

        var vote = await cast.Cast.CastVoteAsync(cast.Vote(memberId, first.Id));
        await cast.Cast.CastVoteAsync(cast.Vote(Guid.NewGuid(), second.Id));
        await cast.Cast.CastVoteAsync(cast.Vote(Guid.NewGuid(), second.Id));

        vote.CycleId.Should().Be(cast.Cycle.Id);
        vote.ProposalId.Should().Be(first.Id);
        (await cast.VotesAsync()).Should().Be(3);
        cast.Cycle.Version.Should().Be(version + 4, "the first vote also moves the cast to its voting phase, then each vote writes the week");

        var changed = await cast.Cast.CastVoteAsync(cast.Vote(memberId, second.Id));

        changed.Id.Should().Be(vote.Id, "changing a choice rewrites the member's row");
        changed.ProposalId.Should().Be(second.Id);
        (await cast.VotesAsync()).Should().Be(3);
    }

    [Fact]
    public async Task TheSameChoiceAgain_ChangesNothingButStillTakesPartInTheWeek()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);
        var option = await cast.ProposalAsync(Guid.NewGuid());
        var memberId = Guid.NewGuid();
        var vote = await cast.Cast.CastVoteAsync(cast.Vote(memberId, option.Id));
        var version = cast.Cycle.Version;

        var again = await cast.Cast.CastVoteAsync(cast.Vote(memberId, option.Id));

        again.Should().Be(vote);
        cast.Cycle.Version.Should().Be(version + 1);
        (await cast.VotesAsync()).Should().Be(1);
    }

    [Fact]
    public async Task BeforeTheVotingOpens_IsRejected()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ProposalsWeek);
        var option = await cast.ProposalAsync(Guid.NewGuid());

        var act = () => cast.Cast.CastVoteAsync(cast.Vote(Guid.NewGuid(), option.Id));

        (await act.Should().ThrowAsync<BusinessRuleViolationException>()).Which.Message.Should().Be("Voting has not opened yet for this week.");
    }

    [Fact]
    public async Task AfterTheVotingClosed_IsRejected()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ClosedWeek);
        var option = await cast.ProposalAsync(Guid.NewGuid());

        var act = () => cast.Cast.CastVoteAsync(cast.Vote(Guid.NewGuid(), option.Id));

        (await act.Should().ThrowAsync<BusinessRuleViolationException>()).Which.Message.Should().Be("Voting is closed for this week.");
    }

    [Fact]
    public async Task ForAProposalOfAnotherCastAnswersNotFound()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);
        await using var other = await CastFixture.SeedAsync(CastFixture.VotingWeek);
        var stranger = await other.ProposalAsync(Guid.NewGuid());

        var act = () => cast.Cast.CastVoteAsync(cast.Vote(Guid.NewGuid(), stranger.Id));

        await act.Should().ThrowAsync<EntityNotFoundException>();
    }

    [Fact]
    public async Task ForAProposalThatIsNoLongerAnOption_IsRejected()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);
        var option = await cast.ProposalAsync(Guid.NewGuid());
        option.MarkLost();
        await cast.DbContext.SaveChangesAsync();

        var act = () => cast.Cast.CastVoteAsync(cast.Vote(Guid.NewGuid(), option.Id));

        (await act.Should().ThrowAsync<BusinessRuleViolationException>()).Which.Rule.Should().Be("CommunityEvents.ChoiceCast.ProposalInactive");
    }

    [Fact]
    public async Task NeedsAPublishedSeries()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek, EventSeriesStatus.Paused);
        var option = await cast.ProposalAsync(Guid.NewGuid());

        var act = () => cast.Cast.CastVoteAsync(cast.Vote(Guid.NewGuid(), option.Id));

        (await act.Should().ThrowAsync<BusinessRuleViolationException>()).Which.Rule.Should().Be("CommunityEvents.Series.NotRunning");
    }
}

public sealed class ChoiceCastClockPassTests
{
    [Fact]
    public async Task OpensTheVotingWhenTheWindowIsReached()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);

        var advanced = await cast.Cast.AdvanceDueCyclesAsync(TestSeries.Now);

        advanced.Should().Be(1);
        cast.Cycle.Status.Should().Be(ChoiceCycleStatus.Voting);
    }

    [Fact]
    public async Task LeavesACastInsideItsWindowAlone()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ProposalsWeek);

        var advanced = await cast.Cast.AdvanceDueCyclesAsync(TestSeries.Now);

        advanced.Should().Be(0);
        cast.Cycle.Status.Should().Be(ChoiceCycleStatus.Open);
    }

    [Fact]
    public async Task AdoptsTheWinnerWhenTheVotingCloses()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ClosedWeek);
        var winner = await cast.ProposalAsync(Guid.NewGuid(), "Most wanted");
        var other = await cast.ProposalAsync(Guid.NewGuid(), "Less wanted");
        await cast.VoteAsync(Guid.NewGuid(), winner.Id);
        await cast.VoteAsync(Guid.NewGuid(), winner.Id);
        await cast.VoteAsync(Guid.NewGuid(), other.Id);

        var advanced = await cast.Cast.AdvanceDueCyclesAsync(TestSeries.Now);

        advanced.Should().Be(1);
        cast.Cycle.Status.Should().Be(ChoiceCycleStatus.Adopted);
        cast.Cycle.WinningProposalId.Should().Be(winner.Id);
        cast.Cycle.ResolutionNote.Should().Be("2 vote(s) for the winning proposal.");
        cast.Cycle.ResolvedAt.Should().Be(TestSeries.Now);
        cast.Occurrence.Title.Should().Be("Most wanted");
        cast.Occurrence.AdoptedProposalId.Should().Be(winner.Id);
        cast.Occurrence.Status.Should().Be(EventOccurrenceStatus.Scheduled);
        winner.Status.Should().Be(EventProposalStatus.Won);
        other.Status.Should().Be(EventProposalStatus.Lost);
    }

    [Fact]
    public async Task AWeekThatWasNeverDecidedInTimeIsVoid()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(TestSeries.Now.AddDays(-1));
        var option = await cast.ProposalAsync(Guid.NewGuid());

        var advanced = await cast.Cast.AdvanceDueCyclesAsync(TestSeries.Now);

        advanced.Should().Be(1);
        cast.Cycle.Status.Should().Be(ChoiceCycleStatus.Void);
        cast.Cycle.ResolutionNote.Should().Be(ChoiceCastService.OccurrencePassedNote);
        cast.Occurrence.Title.Should().BeNull();
        option.Status.Should().Be(EventProposalStatus.Lost);
    }

    [Fact]
    public async Task VoidsACastBelowTheMinimumOfProposals()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ClosedWeek);
        var only = await cast.ProposalAsync(Guid.NewGuid());
        await cast.VoteAsync(Guid.NewGuid(), only.Id);

        await cast.Cast.AdvanceDueCyclesAsync(TestSeries.Now);

        cast.Cycle.Status.Should().Be(ChoiceCycleStatus.Void);
        cast.Cycle.ResolutionNote.Should().Be("Below the minimum of 2 proposals.");
        cast.Cycle.WinningProposalId.Should().BeNull();
        cast.Occurrence.Title.Should().BeNull("the week still happens with the series title");
        cast.Occurrence.Status.Should().Be(EventOccurrenceStatus.Scheduled);
        only.Status.Should().Be(EventProposalStatus.Lost);
    }

    [Fact]
    public async Task VoidsACastWithoutVotes()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ClosedWeek);
        await cast.ProposalAsync(Guid.NewGuid());
        await cast.ProposalAsync(Guid.NewGuid());

        await cast.Cast.AdvanceDueCyclesAsync(TestSeries.Now);

        cast.Cycle.Status.Should().Be(ChoiceCycleStatus.Void);
        cast.Cycle.ResolutionNote.Should().Be("No votes were cast.");
    }

    [Fact]
    public async Task ATieGoesToTheOptionSubmittedFirst()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ClosedWeek);
        var submittedFirst = await cast.ProposalAsync(Guid.NewGuid(), "Submitted first");
        clock.Advance(TimeSpan.FromMinutes(5));
        var submittedLater = await cast.ProposalAsync(Guid.NewGuid(), "Submitted later");
        await cast.VoteAsync(Guid.NewGuid(), submittedLater.Id);
        await cast.VoteAsync(Guid.NewGuid(), submittedFirst.Id);

        await cast.Cast.AdvanceDueCyclesAsync(TestSeries.Now);

        cast.Cycle.WinningProposalId.Should().Be(submittedFirst.Id);
        cast.Occurrence.Title.Should().Be("Submitted first");
    }

    [Fact]
    public async Task ACastCreatedAfterItsWindowPassed_IsResolvedInTheSamePass()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(TestSeries.Now.AddDays(1));
        var option = await cast.ProposalAsync(Guid.NewGuid());
        await cast.VoteAsync(Guid.NewGuid(), option.Id);

        var advanced = await cast.Cast.AdvanceDueCyclesAsync(TestSeries.Now);

        advanced.Should().Be(1);
        cast.Cycle.Status.Should().Be(ChoiceCycleStatus.Void, "one option is below the minimum");
    }

    [Fact]
    public async Task LeavesACastOfAPausedSeriesAlone()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ClosedWeek, EventSeriesStatus.Paused);
        await cast.ProposalAsync(Guid.NewGuid());

        var advanced = await cast.Cast.AdvanceDueCyclesAsync(TestSeries.Now);

        advanced.Should().Be(0);
        cast.Cycle.Status.Should().Be(ChoiceCycleStatus.Open);
    }

    [Fact]
    public async Task IsIdempotentOnAFinishedCast()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ClosedWeek);
        await cast.ProposalAsync(Guid.NewGuid());
        await cast.ProposalAsync(Guid.NewGuid());

        var first = await cast.Cast.AdvanceDueCyclesAsync(TestSeries.Now);
        var second = await cast.Cast.AdvanceDueCyclesAsync(TestSeries.Now);

        first.Should().Be(1);
        second.Should().Be(0);
        cast.Cycle.ResolutionNote.Should().Be("No votes were cast.");
    }
}

public sealed class ChoiceCastHostActionTests
{
    [Fact]
    public async Task Resolve_ClosesTheVotingEarlyAndAdoptsTheLeader()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);
        var leader = await cast.ProposalAsync(Guid.NewGuid(), "Leading option");
        var other = await cast.ProposalAsync(Guid.NewGuid());
        await cast.VoteAsync(Guid.NewGuid(), leader.Id);

        var cycle = await cast.Cast.ResolveAsync(cast.Resolve());

        cycle.Status.Should().Be(ChoiceCycleStatus.Adopted);
        cycle.WinningProposalId.Should().Be(leader.Id);
        cycle.ResolutionNote.Should().Be("Closed early by the host. 1 vote(s) for the winning proposal.");
        cast.Occurrence.Title.Should().Be("Leading option");
        other.Status.Should().Be(EventProposalStatus.Lost);
    }

    [Fact]
    public async Task Resolve_CanEndAWeekThatIsStillTakingProposals()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ProposalsWeek);
        await cast.ProposalAsync(Guid.NewGuid());
        await cast.ProposalAsync(Guid.NewGuid());

        var cycle = await cast.Cast.ResolveAsync(cast.Resolve());

        cycle.Status.Should().Be(ChoiceCycleStatus.Void);
        cycle.ResolutionNote.Should().Be("Closed early by the host. No votes were cast.");
    }

    [Fact]
    public async Task Resolve_IsIdempotentOnAFinishedCast()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);
        var option = await cast.ProposalAsync(Guid.NewGuid());
        await cast.ProposalAsync(Guid.NewGuid());
        await cast.VoteAsync(Guid.NewGuid(), option.Id);
        var adopted = await cast.Cast.ResolveAsync(cast.Resolve());
        adopted.Status.Should().Be(ChoiceCycleStatus.Adopted);
        var resolvedAt = cast.Cycle.ResolvedAt;
        clock.Advance(TimeSpan.FromHours(1));

        var again = await cast.Cast.ResolveAsync(cast.Resolve());

        again.Status.Should().Be(ChoiceCycleStatus.Adopted);
        cast.Cycle.ResolvedAt.Should().Be(resolvedAt);
    }

    [Fact]
    public async Task Resolve_RequiresTheHostOrATenantAdmin()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);

        var stranger = () => cast.Cast.ResolveAsync(cast.Resolve(actor: Guid.NewGuid()));
        await stranger.Should().ThrowAsync<AccessDeniedException>();

        (await cast.Cast.ResolveAsync(cast.Resolve(actor: Guid.NewGuid(), isTenantAdmin: true))).Status.Should().Be(ChoiceCycleStatus.Void);
    }

    [Fact]
    public async Task Resolve_NeedsAPublishedSeries()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek, EventSeriesStatus.Paused);

        var act = () => cast.Cast.ResolveAsync(cast.Resolve());

        (await act.Should().ThrowAsync<BusinessRuleViolationException>()).Which.Rule.Should().Be("CommunityEvents.Series.NotRunning");
    }

    [Fact]
    public async Task Resolve_ReportsACastOfAnotherTenantAsMissing()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);

        var act = () => cast.Cast.ResolveAsync(cast.Resolve() with { TenantId = Guid.NewGuid() });

        await act.Should().ThrowAsync<EntityNotFoundException>();
    }

    [Fact]
    public async Task Void_EndsTheCastWithoutContent()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);
        var first = await cast.ProposalAsync(Guid.NewGuid());
        var second = await cast.ProposalAsync(Guid.NewGuid());

        var cycle = await cast.Cast.VoidAsync(cast.Void());

        cycle.Status.Should().Be(ChoiceCycleStatus.Void);
        cycle.ResolutionNote.Should().Be("The options did not fit the week.");
        cycle.WinningProposalId.Should().BeNull();
        cast.Occurrence.Title.Should().BeNull();
        cast.Occurrence.Status.Should().Be(EventOccurrenceStatus.Scheduled);
        first.Status.Should().Be(EventProposalStatus.Lost);
        second.Status.Should().Be(EventProposalStatus.Lost);
    }

    [Fact]
    public async Task Void_OnAFinishedCast_IsIdempotent()
    {
        // A double click (or the worker winning the race) must not drive a
        // transition on a final cast: the call answers with the cast as it is.
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);
        var first = await cast.Cast.VoidAsync(cast.Void());

        var second = await cast.Cast.VoidAsync(cast.Void());

        second.Status.Should().Be(ChoiceCycleStatus.Void);
        second.Id.Should().Be(first.Id);
    }

    [Fact]
    public async Task Void_RequiresTheHostOrATenantAdmin()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);

        var stranger = () => cast.Cast.VoidAsync(cast.Void(actor: Guid.NewGuid()));
        await stranger.Should().ThrowAsync<AccessDeniedException>();

        (await cast.Cast.VoidAsync(cast.Void(actor: Guid.NewGuid(), isTenantAdmin: true))).Status.Should().Be(ChoiceCycleStatus.Void);
    }
}

public sealed class ChoiceCastReadTests
{
    [Fact]
    public async Task Current_ReturnsTheCastThatIsStillOpen()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ClosedWeek);
        cast.Cycle.Void("Decided already.", TestSeries.Now);
        cast.DbContext.AddWeek(cast.Series, CastFixture.ProposalsWeek);
        await cast.DbContext.SaveChangesAsync();
        var open = await cast.DbContext.Set<ChoiceCycle>().SingleAsync(cycle => cycle.OccurrenceId != cast.Cycle.OccurrenceId);

        var current = await cast.Cast.GetCurrentAsync(cast.TenantId, cast.Series.Id, null);

        current.Should().NotBeNull();
        current!.Id.Should().Be(open.Id);
        current.Status.Should().Be(ChoiceCycleStatus.Open);
        current.OccurrenceStartsAtUtc.Should().Be(CastFixture.ProposalsWeek);
    }

    [Fact]
    public async Task Current_FallsBackToTheNearestWeekWhenEveryNextWeekIsDecided()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ProposalsWeek);
        cast.Cycle.Adopt(TestSeries.NewProposal(cast.Cycle, Guid.NewGuid(), "Decided"), "Decided by the host.", TestSeries.Now);
        await cast.DbContext.SaveChangesAsync();

        var current = await cast.Cast.GetCurrentAsync(cast.TenantId, cast.Series.Id, null);

        current.Should().NotBeNull();
        current!.Id.Should().Be(cast.Cycle.Id);
        current.Status.Should().Be(ChoiceCycleStatus.Adopted);
    }

    [Fact]
    public async Task Current_IsNullWithoutAnUpcomingWeek()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(TestSeries.Now.AddDays(14));
        cast.Occurrence.Cancel("Host is away.", TestSeries.Now);
        await cast.DbContext.SaveChangesAsync();

        var current = await cast.Cast.GetCurrentAsync(cast.TenantId, cast.Series.Id, null);

        current.Should().BeNull();
    }

    [Fact]
    public async Task Current_OfADraftSeriesIsNull()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ProposalsWeek);
        var draft = TestSeries.CreateSeries(CastFixture.ProposalsWeek);
        cast.DbContext.Set<EventSeries>().Add(draft);
        await cast.DbContext.SaveChangesAsync();

        var current = await cast.Cast.GetCurrentAsync(draft.TenantId!.Value, draft.Id, null);

        current.Should().BeNull();
        draft.GeneratedUntilUtc.Should().BeNull("a draft series is never hydrated");
    }

    [Fact]
    public async Task Current_MapsTheLiveTallyForTheViewer()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);
        var viewer = Guid.NewGuid();
        var leader = await cast.ProposalAsync(Guid.NewGuid(), "Leading option");
        var mine = await cast.ProposalAsync(viewer, "My option");
        var other = await cast.ProposalAsync(Guid.NewGuid(), "Other option");
        await cast.VoteAsync(Guid.NewGuid(), leader.Id);
        await cast.VoteAsync(Guid.NewGuid(), leader.Id);
        await cast.VoteAsync(viewer, other.Id);

        var current = await cast.Cast.GetCurrentAsync(cast.TenantId, cast.Series.Id, viewer);

        current!.Status.Should().Be(ChoiceCycleStatus.Voting, "the read moves the phase when its window was reached");
        current.VoteCount.Should().Be(3);
        current.ViewerVoteProposalId.Should().Be(other.Id);
        current.Proposals.Select(proposal => proposal.Id).Should().Equal(leader.Id, other.Id, mine.Id);
        current.Proposals.Select(proposal => proposal.VoteCount).Should().Equal(2, 1, 0);
        current.Proposals.Single(proposal => proposal.Id == mine.Id).IsMine.Should().BeTrue();
        current.Proposals.Count(proposal => proposal.IsMine).Should().Be(1);
    }

    [Fact]
    public async Task Current_HydratesAPublishedSeriesOnFirstView()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.ProposalsWeek);
        var fresh = TestSeries.Published(CastFixture.VotingWeek, TestSeries.Now);
        cast.DbContext.Set<EventSeries>().Add(fresh);
        await cast.DbContext.SaveChangesAsync();

        var current = await cast.Cast.GetCurrentAsync(fresh.TenantId!.Value, fresh.Id, null);

        current.Should().NotBeNull();
        current!.Status.Should().Be(ChoiceCycleStatus.Voting);
        fresh.LastOccurrenceNo.Should().Be(8);
        (await cast.DbContext.Set<ChoiceCycle>().CountAsync(cycle => cycle.SeriesId == fresh.Id)).Should().Be(8);
    }

    [Fact]
    public async Task Get_ReturnsTheCastWithItsTally()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);
        var option = await cast.ProposalAsync(Guid.NewGuid());
        await cast.VoteAsync(Guid.NewGuid(), option.Id);

        var cycle = await cast.Cast.GetAsync(cast.TenantId, cast.Cycle.Id, Guid.NewGuid());

        cycle.Should().NotBeNull();
        cycle!.VoteCount.Should().Be(1);
        cycle.ViewerVoteProposalId.Should().BeNull();
        cycle.Proposals.Should().ContainSingle().Which.VoteCount.Should().Be(1);
    }

    [Fact]
    public async Task Get_OfACastInAnotherTenantIsNull()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        await using var cast = await CastFixture.SeedAsync(CastFixture.VotingWeek);

        var cycle = await cast.Cast.GetAsync(Guid.NewGuid(), cast.Cycle.Id, null);

        cycle.Should().BeNull();
    }

    [Fact]
    public async Task Get_AfterAConcurrentAdvance_ReturnsTheCommittedState()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var root = new InMemoryDatabaseRoot();
        var databaseName = $"ChoiceCastRace_{Guid.NewGuid():N}";
        var race = new SaveRaceInterceptor();
        await using var cast = await CastFixture.SeedAsync(
            CastFixture.VotingWeek, databaseName: databaseName, root: root, interceptors: race);
        race.OnRace = async cancellationToken =>
        {
            await using var winner = TestSocialEventsDbContext.Create(databaseName, root);
            var committed = await winner.Set<ChoiceCycle>().SingleAsync(cycle => cycle.Id == cast.Cycle.Id, cancellationToken);
            committed.Void("Voided by the worker.", TestSeries.Now);
            await winner.SaveChangesAsync(cancellationToken);
        };

        var read = await cast.Cast.GetAsync(cast.TenantId, cast.Cycle.Id, null);

        read.Should().NotBeNull();
        read!.Status.Should().Be(ChoiceCycleStatus.Void, "the read maps the row the race winner committed");
        read.ResolutionNote.Should().Be("Voided by the worker.");
    }

    private sealed class SaveRaceInterceptor : SaveChangesInterceptor
    {
        public Func<CancellationToken, Task>? OnRace { get; set; }

        public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
            DbContextEventData eventData,
            InterceptionResult<int> result,
            CancellationToken cancellationToken = default)
        {
            if (OnRace is { } race
                && eventData.Context is { } context
                && context.ChangeTracker.Entries<ChoiceCycle>().Any(entry => entry.State == EntityState.Modified))
            {
                OnRace = null;
                await race(cancellationToken);
                throw new DbUpdateConcurrencyException("Synthetic concurrent update.");
            }

            return result;
        }
    }
}
