using FluentAssertions;
using GameGuild.Social.Events.ChoiceCast;
using Xunit;

namespace GameGuild.Social.Events.UnitTests;

public sealed class ChoiceCastTallyTests
{
    private static readonly DateTime Start = TestSeries.Now.AddDays(14);

    private static (EventSeries Series, ChoiceCycle Cycle) Cycle(int minProposals = EventSeries.DefaultMinProposals)
    {
        // Build the cycle's series instance (same instance returned) so the minProposals
        // override actually reaches Tally via series.MinProposals.
        var series = TestSeries.Published(Start, Start.AddDays(-20), minProposals);
        return (series, TestSeries.CreateWeek(series, Start).Cycle);
    }

    private static ChoiceCycle CreateCycle(DateTime start)
    {
        var series = TestSeries.Published(start, start.AddDays(-20));
        return TestSeries.CreateWeek(series, start).Cycle;
    }

    [Fact]
    public void Tally_BelowTheMinimumOfProposals_PicksNothing()
    {
        var (series, cycle) = Cycle();
        var only = TestSeries.NewProposal(cycle, Guid.NewGuid(), "Only option");

        var outcome = ChoiceCastTally.Tally([only], [ProposalVote.Cast(cycle, Guid.NewGuid(), only.Id)], series.MinProposals);

        outcome.IsVoid.Should().BeTrue();
        outcome.WinningProposalId.Should().BeNull();
        outcome.Note.Should().Be("Below the minimum of 2 proposals.");
    }

    [Fact]
    public void Tally_WithoutAVote_PicksNothing()
    {
        var (series, cycle) = Cycle();
        var proposals = new[] { TestSeries.NewProposal(cycle, Guid.NewGuid(), "First"), TestSeries.NewProposal(cycle, Guid.NewGuid(), "Second") };

        var outcome = ChoiceCastTally.Tally(proposals, [], series.MinProposals);

        outcome.IsVoid.Should().BeTrue();
        outcome.WinningProposalId.Should().BeNull();
        outcome.Note.Should().Be("No votes were cast.");
    }

    [Fact]
    public void Tally_TheMostVotesWin()
    {
        var (series, cycle) = Cycle();
        var first = TestSeries.NewProposal(cycle, Guid.NewGuid(), "First");
        var second = TestSeries.NewProposal(cycle, Guid.NewGuid(), "Second");
        var votes = new[]
        {
            ProposalVote.Cast(cycle, Guid.NewGuid(), first.Id),
            ProposalVote.Cast(cycle, Guid.NewGuid(), second.Id),
            ProposalVote.Cast(cycle, Guid.NewGuid(), second.Id)
        };

        var outcome = ChoiceCastTally.Tally([first, second], votes, series.MinProposals);

        outcome.IsVoid.Should().BeFalse();
        outcome.WinningProposalId.Should().Be(second.Id);
        outcome.Note.Should().Be("2 vote(s) for the winning proposal.");
    }

    [Fact]
    public void Tally_AtieOnVotesGoesToTheProposalSubmittedFirst()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (series, cycle) = Cycle();
        var submittedFirst = TestSeries.NewProposal(cycle, Guid.NewGuid(), "Submitted first");
        clock.Advance(TimeSpan.FromMinutes(5));
        var submittedLater = TestSeries.NewProposal(cycle, Guid.NewGuid(), "Submitted later");
        var votes = new[]
        {
            ProposalVote.Cast(cycle, Guid.NewGuid(), submittedLater.Id),
            ProposalVote.Cast(cycle, Guid.NewGuid(), submittedFirst.Id)
        };

        var outcome = ChoiceCastTally.Tally([submittedLater, submittedFirst], votes, series.MinProposals);

        outcome.WinningProposalId.Should().Be(submittedFirst.Id);
    }

    [Fact]
    public void Tally_AtieOnVotesAndSubmissionTimeGoesToTheLowerIdentifier()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var (series, cycle) = Cycle();

        // Submitted under the same clock, so only the identifier can break the tie.
        var proposals = new[]
        {
            TestSeries.NewProposal(cycle, Guid.NewGuid(), "Same instant"),
            TestSeries.NewProposal(cycle, Guid.NewGuid(), "Same instant"),
            TestSeries.NewProposal(cycle, Guid.NewGuid(), "Same instant")
        };
        var lowest = proposals.OrderBy(proposal => proposal.Id).First();
        var votes = proposals.Select(proposal => ProposalVote.Cast(cycle, Guid.NewGuid(), proposal.Id)).ToArray();

        var outcome = ChoiceCastTally.Tally(proposals.Reverse().ToArray(), votes, series.MinProposals);

        outcome.WinningProposalId.Should().Be(lowest.Id);
    }

    [Fact]
    public void Tally_DoesNotCountAVoteOnAProposalThatIsNoLongerActive()
    {
        var (_, cycle) = Cycle(minProposals: 1);
        var lost = TestSeries.NewProposal(cycle, Guid.NewGuid(), "No longer an option");
        lost.MarkLost();
        var active = TestSeries.NewProposal(cycle, Guid.NewGuid(), "Still an option");
        var votes = new[]
        {
            ProposalVote.Cast(cycle, Guid.NewGuid(), lost.Id),
            ProposalVote.Cast(cycle, Guid.NewGuid(), lost.Id),
            ProposalVote.Cast(cycle, Guid.NewGuid(), active.Id)
        };

        var outcome = ChoiceCastTally.Tally([lost, active], votes, 1);

        outcome.IsVoid.Should().BeFalse();
        outcome.WinningProposalId.Should().Be(active.Id);
        outcome.Note.Should().Be("1 vote(s) for the winning proposal.");
    }

    [Fact]
    public void Tally_WithOnlyVotesOnLostProposals_PicksNothing()
    {
        var (_, cycle) = Cycle(minProposals: 1);
        var lost = TestSeries.NewProposal(cycle, Guid.NewGuid(), "No longer an option");
        lost.MarkLost();
        var active = TestSeries.NewProposal(cycle, Guid.NewGuid(), "Still an option");

        var outcome = ChoiceCastTally.Tally([lost, active], [ProposalVote.Cast(cycle, Guid.NewGuid(), lost.Id)], 1);

        outcome.IsVoid.Should().BeTrue();
        outcome.WinningProposalId.Should().BeNull();
        outcome.Note.Should().Be("No votes were cast.");
    }

    [Fact]
    public void Tally_WithoutAnActiveProposal_PicksNothing()
    {
        var (_, cycle) = Cycle(minProposals: 1);
        var lost = TestSeries.NewProposal(cycle, Guid.NewGuid(), "No longer an option");
        lost.MarkLost();

        var outcome = ChoiceCastTally.Tally([lost], [ProposalVote.Cast(cycle, Guid.NewGuid(), lost.Id)], 1);

        outcome.IsVoid.Should().BeTrue();
        outcome.Note.Should().Be("Below the minimum of 1 proposals.");
    }
}

public sealed class ChoiceCycleTests
{
    private static readonly DateTime Start = TestSeries.Now.AddDays(14);

    private static (EventSeries Series, EventOccurrence Occurrence, ChoiceCycle Cycle) OpenCycle()
    {
        var series = TestSeries.Published(Start, Start.AddDays(-20));
        var (occurrence, cycle) = TestSeries.CreateWeek(series, Start);
        return (series, occurrence, cycle);
    }

    [Fact]
    public void Open_DerivesTheWindowsFromTheOccurrenceStart()
    {
        var (series, occurrence, cycle) = OpenCycle();

        cycle.SeriesId.Should().Be(series.Id);
        cycle.OccurrenceId.Should().Be(occurrence.Id);
        cycle.TenantId.Should().Be(series.TenantId);
        cycle.Status.Should().Be(ChoiceCycleStatus.Open);
        cycle.ProposalsOpenAt.Should().Be(Start.AddDays(-series.ProposalWindowDays));
        cycle.VotingOpensAt.Should().Be(Start.AddDays(-series.VoteWindowDays));
        cycle.VotingClosesAt.Should().Be(Start.AddHours(-72));
        cycle.IsFinal.Should().BeFalse();
        cycle.WinningProposalId.Should().BeNull();
    }

    [Fact]
    public void Accepts_ProposalsAndVotesOnlyInsideTheirWindows()
    {
        var (_, _, cycle) = OpenCycle();

        cycle.AcceptsProposalsAt(cycle.ProposalsOpenAt.AddMinutes(-1)).Should().BeFalse();
        cycle.AcceptsProposalsAt(cycle.ProposalsOpenAt).Should().BeTrue();
        cycle.AcceptsProposalsAt(cycle.VotingOpensAt.AddMinutes(-1)).Should().BeTrue();
        cycle.AcceptsProposalsAt(cycle.VotingOpensAt).Should().BeFalse();
        cycle.AcceptsVotesAt(Start).Should().BeFalse();

        cycle.Advance(cycle.VotingOpensAt);
        cycle.Status.Should().Be(ChoiceCycleStatus.Voting);
        cycle.AcceptsVotesAt(cycle.VotingOpensAt).Should().BeTrue();
        cycle.AcceptsVotesAt(cycle.VotingClosesAt.AddMinutes(-1)).Should().BeTrue();
        cycle.AcceptsVotesAt(cycle.VotingClosesAt).Should().BeFalse();
    }

    [Fact]
    public void Advance_MovesToVotingOnce()
    {
        var (_, _, cycle) = OpenCycle();

        cycle.Advance(cycle.VotingOpensAt.AddSeconds(-1)).Should().BeFalse();
        cycle.Status.Should().Be(ChoiceCycleStatus.Open);

        cycle.Advance(cycle.VotingOpensAt).Should().BeTrue();
        cycle.Advance(cycle.VotingClosesAt).Should().BeFalse();
        cycle.Status.Should().Be(ChoiceCycleStatus.Voting);
    }

    [Fact]
    public void StartVoting_Twice_Throws()
    {
        var (_, _, cycle) = OpenCycle();
        cycle.StartVoting(TestSeries.Now);

        var act = () => cycle.StartVoting(TestSeries.Now);

        act.Should().Throw<InvalidStateTransitionException>();
    }

    [Fact]
    public void RecordActivity_BumpsTheVersionWithoutChangingThePhase()
    {
        var (_, _, cycle) = OpenCycle();
        var version = cycle.Version;

        cycle.RecordActivity(TestSeries.Now);

        cycle.Version.Should().Be(version + 1);
        cycle.Status.Should().Be(ChoiceCycleStatus.Open);
    }

    [Fact]
    public void Adopt_RecordsTheWinnerAndEndsTheCycle()
    {
        var (_, _, cycle) = OpenCycle();
        var winner = TestSeries.NewProposal(cycle, Guid.NewGuid(), "Winning session");

        cycle.Adopt(winner, "2 vote(s) for the winning proposal.", TestSeries.Now);

        cycle.Status.Should().Be(ChoiceCycleStatus.Adopted);
        cycle.WinningProposalId.Should().Be(winner.Id);
        cycle.ResolvedAt.Should().Be(TestSeries.Now);
        cycle.ResolutionNote.Should().Be("2 vote(s) for the winning proposal.");
        cycle.IsFinal.Should().BeTrue();
    }

    [Fact]
    public void Adopt_OnAFinishedCycle_Throws()
    {
        var (_, _, cycle) = OpenCycle();
        cycle.Void("Not enough options.", TestSeries.Now);

        var act = () => cycle.Adopt(TestSeries.NewProposal(cycle, Guid.NewGuid(), "Late"), "Late", TestSeries.Now);

        act.Should().Throw<InvalidStateTransitionException>()
            .Which.Message.Should().Be("Invalid state transition for ChoiceCycle: Void -> Resolved");
    }

    [Fact]
    public void Void_RequiresAReason()
    {
        var (_, _, cycle) = OpenCycle();

        var blank = () => cycle.Void("   ", TestSeries.Now);

        blank.Should().Throw<ArgumentException>();
        cycle.Status.Should().Be(ChoiceCycleStatus.Open);
        cycle.ResolvedAt.Should().BeNull();
        cycle.ResolutionNote.Should().BeNull();
    }

    [Fact]
    public void Void_Twice_Throws()
    {
        var (_, _, cycle) = OpenCycle();
        cycle.Void("Not enough options.", TestSeries.Now);

        var act = () => cycle.Void("Not enough options.", TestSeries.Now);

        act.Should().Throw<InvalidStateTransitionException>();
    }

    [Fact]
    public void Cancel_KeepsAFinishedCycleAsItIs()
    {
        var (_, _, cycle) = OpenCycle();
        cycle.Advance(cycle.VotingOpensAt);
        cycle.Cancel("The week was cancelled.", TestSeries.Now);
        cycle.Status.Should().Be(ChoiceCycleStatus.Cancelled);
        cycle.ResolutionNote.Should().Be("The week was cancelled.");

        cycle.Cancel("Concluded later.", TestSeries.Now.AddDays(1));

        cycle.Status.Should().Be(ChoiceCycleStatus.Cancelled);
        cycle.ResolutionNote.Should().Be("The week was cancelled.");
    }
}
