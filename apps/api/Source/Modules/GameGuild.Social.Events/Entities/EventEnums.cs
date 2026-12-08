namespace GameGuild.Social.Events;

/// <summary>Lifecycle of a recurring community event series.</summary>
public enum EventSeriesStatus
{
    Draft = 0,
    Published = 1,
    Paused = 2,
    Concluded = 3
}

/// <summary>Lifecycle of one materialized occurrence of a series.</summary>
public enum EventOccurrenceStatus
{
    Scheduled = 0,
    Completed = 1,
    Cancelled = 2
}

/// <summary>
///     State of one week's choice cast. The cycle opens for proposals, moves to voting, and ends
///     either with the winning proposal adopted as the occurrence's content or void.
/// </summary>
public enum ChoiceCycleStatus
{
    Open = 0,
    Voting = 1,
    Adopted = 2,
    Void = 3,
    Cancelled = 4
}

/// <summary>Outcome of a proposal once its cycle has been resolved.</summary>
public enum EventProposalStatus
{
    Active = 0,
    Won = 1,
    Lost = 2
}
