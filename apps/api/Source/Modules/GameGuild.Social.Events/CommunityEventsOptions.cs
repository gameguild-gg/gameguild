namespace GameGuild.Social.Events;

/// <summary>
///     Switch of the community events feature and cadence of its background worker. The feature
///     ships off: every endpoint answers 404 and the worker stays idle until
///     <c>CommunityEvents:Enabled</c> is set.
/// </summary>
public sealed class CommunityEventsOptions
{
    public const string SectionName = "CommunityEvents";

    public bool Enabled { get; set; }

    public int WorkerIntervalSeconds { get; set; } = 300;
}
