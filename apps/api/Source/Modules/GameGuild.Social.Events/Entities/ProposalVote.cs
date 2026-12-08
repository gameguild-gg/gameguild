namespace GameGuild.Social.Events;

/// <summary>
///     One member's choice in a cycle. There is one row per member per cycle; changing the
///     choice rewrites that row, so a member always counts once.
/// </summary>
public class ProposalVote : EntityBase
{
    private ProposalVote()
    {
    }

    public new Guid? TenantId { get; private set; }

    public Guid CycleId { get; private set; }

    public Guid UserId { get; private set; }

    public Guid ProposalId { get; private set; }

    public static ProposalVote Cast(ChoiceCycle cycle, Guid userId, Guid proposalId)
    {
        ArgumentNullException.ThrowIfNull(cycle);

        return new ProposalVote
        {
            TenantId = cycle.TenantId,
            CycleId = cycle.Id,
            UserId = userId,
            ProposalId = proposalId
        };
    }

    public void Change(Guid proposalId)
    {
        if (ProposalId == proposalId)
        {
            return;
        }

        ProposalId = proposalId;
        UpdatedAt = SystemClock.UtcNow;
        Version++;
    }
}
