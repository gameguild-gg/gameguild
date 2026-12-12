namespace GameGuild.Social.Events.ChoiceCast;

/// <summary>Result of closing one cycle: the winner, or a void week with the reason.</summary>
public sealed record ChoiceCastOutcome(Guid? WinningProposalId, bool IsVoid, string Note);

/// <summary>
///     Deterministic tally of a choice cast. The most votes win; a tie goes to the proposal
///     submitted first and then to the lower identifier, so every host reaches the same result
///     from the same rows. A cycle with fewer active proposals than the series minimum, or
///     without a vote, is void and the week keeps the series title.
/// </summary>
public static class ChoiceCastTally
{
    public static ChoiceCastOutcome Tally(IReadOnlyList<EventProposal> proposals, IReadOnlyList<ProposalVote> votes, int minProposals)
    {
        ArgumentNullException.ThrowIfNull(proposals);
        ArgumentNullException.ThrowIfNull(votes);

        var active = proposals.Where(proposal => proposal.IsActive).ToList();
        if (active.Count < minProposals)
        {
            return new ChoiceCastOutcome(null, true, $"Below the minimum of {minProposals} proposals.");
        }

        var activeIds = active.Select(proposal => proposal.Id).ToHashSet();
        var counted = votes.Where(vote => activeIds.Contains(vote.ProposalId)).ToList();
        if (counted.Count == 0)
        {
            return new ChoiceCastOutcome(null, true, "No votes were cast.");
        }

        var counts = counted
            .GroupBy(vote => vote.ProposalId)
            .ToDictionary(group => group.Key, group => group.Count());
        var winner = active
            .OrderByDescending(proposal => counts.GetValueOrDefault(proposal.Id))
            .ThenBy(proposal => proposal.SubmittedAt)
            .ThenBy(proposal => proposal.Id)
            .First();

        return new ChoiceCastOutcome(winner.Id, false, $"{counts[winner.Id]} vote(s) for the winning proposal.");
    }
}
