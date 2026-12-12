using FluentAssertions;
using GameGuild.Social.Events.Scheduling;
using Xunit;

namespace GameGuild.Social.Events.UnitTests;

public sealed class EventSeriesTests
{
    private static readonly DateTime Start = TestSeries.Now.AddDays(14);

    private static EventSeries Create(Action<EventSeriesCustomization>? customize = null)
    {
        var options = new EventSeriesCustomization();
        customize?.Invoke(options);
        return EventSeries.Create(
            Guid.NewGuid(),
            options.HostId,
            options.Title,
            options.Slug,
            "UTC",
            TestSeries.WeeklyRule(Start.AddDays(options.AnchorOffsetDays)),
            options.HorizonWeeks,
            options.ProposalWindowDays,
            options.VoteWindowDays,
            options.MinProposals,
            options.MaxProposalsPerMember,
            options.Description);
    }

    private static EventSeries CreateWithWindows(int horizonWeeks, int proposalWindowDays, int voteWindowDays) =>
        Create(options =>
        {
            options.HorizonWeeks = horizonWeeks;
            options.ProposalWindowDays = proposalWindowDays;
            options.VoteWindowDays = voteWindowDays;
        });

    [Fact]
    public void Create_StoresTheSettingsOfTheCast()
    {
        var tenantId = Guid.NewGuid();
        var hostId = Guid.NewGuid();
        var series = EventSeries.Create(
            tenantId,
            hostId,
            "  Weekly workshop  ",
            "weekly-workshop",
            "UTC",
            TestSeries.WeeklyRule(Start),
            horizonWeeks: 8,
            proposalWindowDays: 10,
            voteWindowDays: 7,
            minProposals: 3,
            maxProposalsPerMember: 2,
            description: "  Members pick the topic.  ");

        series.TenantId.Should().Be(tenantId);
        series.HostUserId.Should().Be(hostId);
        series.Title.Should().Be("Weekly workshop");
        series.Slug.Should().Be("weekly-workshop");
        series.Description.Should().Be("Members pick the topic.");
        series.Status.Should().Be(EventSeriesStatus.Draft);
        series.IsRunning.Should().BeFalse();
        series.IsDueForHydration(TestSeries.Now).Should().BeTrue();
        series.LastOccurrenceNo.Should().Be(0);
        series.Recurrence.IntervalWeeks.Should().Be(1);
        series.Recurrence.DaysOfWeek.Should().Equal(Start.DayOfWeek);
    }

    [Fact]
    public void Create_LowersASlugAndTrimsText()
    {
        var series = EventSeries.Create(Guid.NewGuid(), Guid.NewGuid(), "Título", "Weekly-Workshop", "UTC", TestSeries.WeeklyRule(Start), 8, 10, 7, 2, 1);

        series.Slug.Should().Be("weekly-workshop");
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("has spaces")]
    [InlineData("under_score")]
    public void Create_RejectsASlugWithOtherCharacters(string slug)
    {
        var act = () => EventSeries.Create(Guid.NewGuid(), Guid.NewGuid(), "Weekly", slug, "UTC", TestSeries.WeeklyRule(Start), 8, 10, 7, 2, 1);

        act.Should().Throw<ArgumentException>();
    }

    [Theory]
    [InlineData(0, 10, 7)]
    [InlineData(27, 10, 7)]
    public void Create_RejectsAHorizonThatIsTooShortOrTooLong(int horizonWeeks, int proposalWindowDays, int voteWindowDays)
    {
        var act = () => CreateWithWindows(horizonWeeks, proposalWindowDays, voteWindowDays);

        act.Should().Throw<ArgumentOutOfRangeException>()
            .Which.ParamName.Should().Be("horizonWeeks");
    }

    [Fact]
    public void Create_RejectsAHorizonThatLeavesNoWeekBeyondTheProposalWindow()
    {
        var act = () => CreateWithWindows(horizonWeeks: 2, proposalWindowDays: 10, voteWindowDays: 7);

        act.Should().Throw<ArgumentException>()
            .WithMessage("The horizon must leave a week beyond the proposal window, or cycles would open late.*");
    }

    [Theory]
    [InlineData(8, 0, 4, "proposalWindowDays")]
    [InlineData(8, 29, 7, "proposalWindowDays")]
    [InlineData(8, 10, 3, "voteWindowDays")]
    [InlineData(8, 10, 10, "voteWindowDays")]
    [InlineData(8, 10, 11, "voteWindowDays")]
    public void Create_RejectsWindowsThatCouldNeverRun(int horizonWeeks, int proposalWindowDays, int voteWindowDays, string rejectedParameter)
    {
        var act = () => CreateWithWindows(horizonWeeks, proposalWindowDays, voteWindowDays);

        act.Should().Throw<ArgumentOutOfRangeException>()
            .Which.ParamName.Should().Be(rejectedParameter);
    }

    [Fact]
    public void Create_AcceptsTheLongestWindowsWithAHorizonThatHoldsThem()
    {
        var series = Create(options =>
        {
            options.HorizonWeeks = 5;
            options.ProposalWindowDays = 28;
            options.VoteWindowDays = 27;
        });

        series.HorizonWeeks.Should().Be(5);
        series.ProposalWindowDays.Should().Be(28);
        series.VoteWindowDays.Should().Be(27);
    }

    [Fact]
    public void Create_RejectsANonPositiveProposalFloorOrLimit()
    {
        var noFloor = () => Create(options => options.MinProposals = 0);
        var noLimit = () => Create(options => options.MaxProposalsPerMember = 0);

        noFloor.Should().Throw<ArgumentOutOfRangeException>();
        noLimit.Should().Throw<ArgumentOutOfRangeException>();
    }

    [Fact]
    public void Lifecycle_PublishesPausesResumesAndConcludes()
    {
        var series = Create();
        var publishedAt = TestSeries.Now;

        series.Publish(publishedAt);
        series.Status.Should().Be(EventSeriesStatus.Published);
        series.PublishedAt.Should().Be(publishedAt);
        series.IsRunning.Should().BeTrue();

        var version = series.Version;
        series.Pause(publishedAt.AddDays(1));
        series.Status.Should().Be(EventSeriesStatus.Paused);
        series.IsRunning.Should().BeFalse();
        series.Version.Should().Be(version + 1);

        series.Publish(publishedAt.AddDays(2));
        series.Status.Should().Be(EventSeriesStatus.Published);
        series.PublishedAt.Should().Be(publishedAt, "the first publication is the one worth remembering");

        series.Conclude(publishedAt.AddDays(3));
        series.Status.Should().Be(EventSeriesStatus.Concluded);
        series.ConcludedAt.Should().Be(publishedAt.AddDays(3));
        series.IsRunning.Should().BeFalse();
    }

    [Fact]
    public void Lifecycle_RejectsSkippedSteps()
    {
        var series = Create();
        series.Publish(TestSeries.Now);

        var publishTwice = () => series.Publish(TestSeries.Now);
        publishTwice.Should().Throw<InvalidStateTransitionException>().Which.Message.Should().Be("Invalid state transition for EventSeries: Published -> Published");

        series.Conclude(TestSeries.Now);
        var resume = () => series.Publish(TestSeries.Now);
        resume.Should().Throw<InvalidStateTransitionException>().Which.Message.Should().Be("Invalid state transition for EventSeries: Concluded -> Published");

        var concludeTwice = () => series.Conclude(TestSeries.Now);
        concludeTwice.Should().Throw<InvalidStateTransitionException>();

        var pause = () => series.Pause(TestSeries.Now);
        pause.Should().Throw<InvalidStateTransitionException>();
    }

    [Fact]
    public void Pause_BeforePublication_Throws()
    {
        var series = Create();

        var act = () => series.Pause(TestSeries.Now);

        act.Should().Throw<InvalidStateTransitionException>().Which.Message.Should().Be("Invalid state transition for EventSeries: Draft -> Paused");
    }

    [Fact]
    public void IsDueForHydration_UntilTheHorizonComesClose()
    {
        var series = Create();
        series.Publish(TestSeries.Now);
        series.RecordHydration(8, TestSeries.Now.AddDays(56));

        // Due once fewer than the proposal window plus a week remain inside the horizon.
        series.IsDueForHydration(TestSeries.Now.AddDays(39)).Should().BeFalse();
        series.IsDueForHydration(TestSeries.Now.AddDays(40)).Should().BeTrue();
        series.LastOccurrenceNo.Should().Be(8);
        series.GeneratedUntilUtc.Should().Be(TestSeries.Now.AddDays(56));
    }

    [Theory]
    [InlineData(true, false)]
    [InlineData(false, true)]
    public void CanBeManagedBy_TheHostOrATenantAdmin(bool isHost, bool isTenantAdmin)
    {
        var hostId = Guid.NewGuid();
        var series = Create(options => options.HostId = hostId);

        series.CanBeManagedBy(isHost ? hostId : Guid.NewGuid(), isTenantAdmin).Should().BeTrue();
    }

    [Fact]
    public void CanBeManagedBy_RejectsAnotherMember()
    {
        var series = Create();

        series.CanBeManagedBy(Guid.NewGuid(), false).Should().BeFalse();
    }

    private sealed class EventSeriesCustomization
    {
        public Guid HostId { get; set; } = Guid.NewGuid();

        public string Title { get; set; } = "Weekly workshop";

        public string Slug { get; set; } = $"weekly-{Guid.NewGuid():N}";

        public string? Description { get; set; }

        public int AnchorOffsetDays { get; set; }

        public int HorizonWeeks { get; set; } = EventSeries.DefaultHorizonWeeks;

        public int ProposalWindowDays { get; set; } = EventSeries.DefaultProposalWindowDays;

        public int VoteWindowDays { get; set; } = EventSeries.DefaultVoteWindowDays;

        public int MinProposals { get; set; } = EventSeries.DefaultMinProposals;

        public int MaxProposalsPerMember { get; set; } = EventSeries.DefaultMaxProposalsPerMember;
    }
}

public sealed class EventOccurrenceTests
{
    private static readonly DateTime Start = TestSeries.Now.AddDays(14);

    private static EventOccurrence CreateOccurrence() =>
        EventOccurrence.Create(
            Guid.NewGuid(),
            Guid.NewGuid(),
            new EventOccurrenceSlot(3, Start, Start.AddMinutes(60), new DateOnly(2026, 1, 21), false));

    [Fact]
    public void Create_TakesTheSlotAndSchedulesTheWeek()
    {
        var occurrence = CreateOccurrence();

        occurrence.OccurrenceNo.Should().Be(3);
        occurrence.StartsAtUtc.Should().Be(Start);
        occurrence.StartsAtUtc.Kind.Should().Be(DateTimeKind.Utc);
        occurrence.EndsAtUtc.Kind.Should().Be(DateTimeKind.Utc);
        occurrence.LocalStartDate.Should().Be(new DateOnly(2026, 1, 21));
        occurrence.Status.Should().Be(EventOccurrenceStatus.Scheduled);
        occurrence.Title.Should().BeNull();
        occurrence.IsUpcoming(TestSeries.Now).Should().BeTrue();
    }

    [Fact]
    public void IsUpcoming_IsFalseOnceTheWeekStartedOrWasCancelled()
    {
        var occurrence = CreateOccurrence();

        occurrence.IsUpcoming(Start).Should().BeFalse();
        occurrence.Cancel("Host is away.", TestSeries.Now);
        occurrence.IsUpcoming(TestSeries.Now).Should().BeFalse();
    }

    [Fact]
    public void Adopt_CopiesTheWinningContent()
    {
        var occurrence = CreateOccurrence();
        var proposalId = Guid.NewGuid();

        occurrence.Adopt(proposalId, "Intro to shaders", "  Bring a laptop.  ");

        occurrence.AdoptedProposalId.Should().Be(proposalId);
        occurrence.Title.Should().Be("Intro to shaders");
        occurrence.Description.Should().Be("Bring a laptop.");
        occurrence.Status.Should().Be(EventOccurrenceStatus.Scheduled);
    }

    [Fact]
    public void Cancel_RecordsTheReasonAndTheInstant()
    {
        var occurrence = CreateOccurrence();

        occurrence.Cancel("Host is away.", TestSeries.Now);

        occurrence.Status.Should().Be(EventOccurrenceStatus.Cancelled);
        occurrence.CancellationReason.Should().Be("Host is away.");
        occurrence.CancelledAt.Should().Be(TestSeries.Now);
    }

    [Fact]
    public void Cancel_Twice_Throws()
    {
        var occurrence = CreateOccurrence();
        occurrence.Cancel("Host is away.", TestSeries.Now);

        var act = () => occurrence.Cancel("Again.", TestSeries.Now);

        act.Should().Throw<InvalidStateTransitionException>().Which.Message.Should().Be("Invalid state transition for EventOccurrence: Cancelled -> Cancelled");
    }

    [Fact]
    public void Cancel_RequiresAReason()
    {
        var occurrence = CreateOccurrence();

        var act = () => occurrence.Cancel("   ", TestSeries.Now);

        act.Should().Throw<ArgumentException>();
        occurrence.Status.Should().Be(EventOccurrenceStatus.Scheduled);
        occurrence.CancelledAt.Should().BeNull();
    }

    [Fact]
    public void Adopt_OnACancelledWeek_Throws()
    {
        var occurrence = CreateOccurrence();
        occurrence.Cancel("Host is away.", TestSeries.Now);

        var act = () => occurrence.Adopt(Guid.NewGuid(), "Intro to shaders", null);

        act.Should().Throw<InvalidStateTransitionException>().Which.Message.Should().Be("Invalid state transition for EventOccurrence: Cancelled -> Adopted");
    }

    [Fact]
    public void Complete_MarksAWeekThatIsOverAndIgnoresTheOthers()
    {
        var occurrence = CreateOccurrence();

        occurrence.Complete(TestSeries.Now);

        occurrence.Status.Should().Be(EventOccurrenceStatus.Completed);
        occurrence.CompletedAt.Should().Be(TestSeries.Now);
        occurrence.Complete(TestSeries.Now.AddDays(1));
        occurrence.CompletedAt.Should().Be(TestSeries.Now);

        var cancelled = CreateOccurrence();
        cancelled.Cancel("Host is away.", TestSeries.Now);
        cancelled.Complete(TestSeries.Now);
        cancelled.Status.Should().Be(EventOccurrenceStatus.Cancelled);
    }
}

public sealed class EventProposalTests
{
    private static readonly DateTime Start = TestSeries.Now.AddDays(14);

    private static ChoiceCycle NewCycle()
    {
        var series = TestSeries.Published(Start, Start.AddDays(-20));
        return TestSeries.CreateWeek(series, Start).Cycle;
    }

    [Fact]
    public void Create_StoresTheOptionAndStampsTheSubmission()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var cycle = NewCycle();
        var authorId = Guid.NewGuid();

        var proposal = EventProposal.Create(cycle, authorId, "  Intro to shaders  ", "  Basics.  ", "talk", 45);

        proposal.CycleId.Should().Be(cycle.Id);
        proposal.TenantId.Should().Be(cycle.TenantId);
        proposal.AuthorUserId.Should().Be(authorId);
        proposal.Title.Should().Be("Intro to shaders");
        proposal.Description.Should().Be("Basics.");
        proposal.Format.Should().Be("talk");
        proposal.EstimatedMinutes.Should().Be(45);
        proposal.Status.Should().Be(EventProposalStatus.Active);
        proposal.IsActive.Should().BeTrue();
        proposal.SubmittedAt.Should().Be(TestSeries.Now);
    }

    [Fact]
    public void Create_OptionalFieldsStayNullWhenBlank()
    {
        var proposal = EventProposal.Create(NewCycle(), Guid.NewGuid(), "Intro to shaders", "   ", "", null);

        proposal.Description.Should().BeNull();
        proposal.Format.Should().BeNull();
        proposal.EstimatedMinutes.Should().BeNull();
    }

    [Theory]
    [InlineData(4)]
    [InlineData(1441)]
    public void Create_RejectsAnEstimateOutOfRange(int minutes)
    {
        var act = () => EventProposal.Create(NewCycle(), Guid.NewGuid(), "Intro to shaders", null, null, minutes);

        act.Should().Throw<ArgumentOutOfRangeException>();
    }

    [Fact]
    public void Create_RejectsABlankTitle()
    {
        var act = () => EventProposal.Create(NewCycle(), Guid.NewGuid(), "   ");

        act.Should().Throw<ArgumentException>();
    }

    [Fact]
    public void MarkWonAndMarkLost_EndTheOption()
    {
        var won = EventProposal.Create(NewCycle(), Guid.NewGuid(), "Won");
        var lost = EventProposal.Create(NewCycle(), Guid.NewGuid(), "Lost");

        won.MarkWon();
        lost.MarkLost();

        won.Status.Should().Be(EventProposalStatus.Won);
        won.IsActive.Should().BeFalse();
        lost.Status.Should().Be(EventProposalStatus.Lost);
        lost.IsActive.Should().BeFalse();
    }
}

public sealed class ProposalVoteTests
{
    private static readonly DateTime Start = TestSeries.Now.AddDays(14);

    private static ChoiceCycle NewCycle()
    {
        var series = TestSeries.Published(Start, Start.AddDays(-20));
        return TestSeries.CreateWeek(series, Start).Cycle;
    }

    [Fact]
    public void Cast_TakesTheCycleTenantAndTheMember()
    {
        var cycle = NewCycle();
        var memberId = Guid.NewGuid();
        var proposalId = Guid.NewGuid();

        var vote = ProposalVote.Cast(cycle, memberId, proposalId);

        vote.CycleId.Should().Be(cycle.Id);
        vote.TenantId.Should().Be(cycle.TenantId);
        vote.UserId.Should().Be(memberId);
        vote.ProposalId.Should().Be(proposalId);
    }

    [Fact]
    public void Change_RewritesTheChoiceAndIgnoresTheSameOne()
    {
        var cycle = NewCycle();
        var first = Guid.NewGuid();
        var second = Guid.NewGuid();
        var vote = ProposalVote.Cast(cycle, Guid.NewGuid(), first);
        var version = vote.Version;

        vote.Change(first);
        vote.Version.Should().Be(version);

        vote.Change(second);
        vote.ProposalId.Should().Be(second);
        vote.Version.Should().Be(version + 1);
    }
}
