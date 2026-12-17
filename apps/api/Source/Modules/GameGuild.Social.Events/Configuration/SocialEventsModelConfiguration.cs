using GameGuild.Social.Events;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GameGuild.Social.Events.Configuration;

public sealed class SocialEventsModelConfiguration : IModelConfiguration
{
    public void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfiguration(new EventSeriesConfiguration());
        modelBuilder.ApplyConfiguration(new EventOccurrenceConfiguration());
        modelBuilder.ApplyConfiguration(new ChoiceCycleConfiguration());
        modelBuilder.ApplyConfiguration(new EventProposalConfiguration());
        modelBuilder.ApplyConfiguration(new ProposalVoteConfiguration());
    }
}

public sealed class EventSeriesConfiguration : IEntityTypeConfiguration<EventSeries>
{
    public void Configure(EntityTypeBuilder<EventSeries> builder)
    {
        builder.ToTable("social_event_series");
        builder.HasKey(series => series.Id);
        builder.Property(series => series.Slug).HasMaxLength(EventSeries.MaxSlugLength).IsRequired();
        builder.Property(series => series.Title).HasMaxLength(EventSeries.MaxTitleLength).IsRequired();
        builder.Property(series => series.Description).HasMaxLength(EventSeries.MaxDescriptionLength);
        builder.Property(series => series.TimeZoneId).HasMaxLength(100).IsRequired();
        builder.Property(series => series.Status).HasConversion<string>().HasMaxLength(40);
        builder.HasIndex(series => new { series.TenantId, series.Slug }).IsUnique();
        builder.HasIndex(series => new { series.Status, series.GeneratedUntilUtc });
        builder.HasIndex(series => new { series.TenantId, series.Status });

        // Columns of the rule sit on the series row, named without the navigation prefix.
        builder.OwnsOne(
            series => series.Recurrence,
            recurrence =>
            {
                recurrence.Property(rule => rule.IntervalWeeks).HasColumnName("IntervalWeeks");
                recurrence.Property(rule => rule.DaysOfWeekCsv).HasColumnName("DaysOfWeek").HasMaxLength(60).IsRequired();
                recurrence.Property(rule => rule.StartsAtLocalTime).HasColumnName("StartsAtLocalTime");
                recurrence.Property(rule => rule.DurationMinutes).HasColumnName("DurationMinutes");
                recurrence.Property(rule => rule.FirstStartsAtUtc).HasColumnName("FirstStartsAtUtc");
                recurrence.Ignore(rule => rule.DaysOfWeek);
            });
    }
}

public sealed class EventOccurrenceConfiguration : IEntityTypeConfiguration<EventOccurrence>
{
    public void Configure(EntityTypeBuilder<EventOccurrence> builder)
    {
        builder.ToTable("social_event_occurrences");
        builder.HasKey(occurrence => occurrence.Id);
        builder.Property(occurrence => occurrence.OccurrenceNo);
        builder.Property(occurrence => occurrence.LocalStartDate);
        builder.Property(occurrence => occurrence.Status).HasConversion<string>().HasMaxLength(40);
        builder.Property(occurrence => occurrence.Title).HasMaxLength(EventOccurrence.MaxTitleLength);
        builder.Property(occurrence => occurrence.Description).HasMaxLength(EventOccurrence.MaxDescriptionLength);
        builder.Property(occurrence => occurrence.CancellationReason).HasMaxLength(EventOccurrence.MaxCancellationReasonLength);
        builder.HasIndex(occurrence => new { occurrence.SeriesId, occurrence.OccurrenceNo }).IsUnique();
        builder.HasIndex(occurrence => new { occurrence.SeriesId, occurrence.StartsAtUtc });
        builder.HasIndex(occurrence => new { occurrence.StartsAtUtc, occurrence.Status });
        builder.HasOne<EventSeries>()
            .WithMany()
            .HasForeignKey(occurrence => occurrence.SeriesId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class ChoiceCycleConfiguration : IEntityTypeConfiguration<ChoiceCycle>
{
    public void Configure(EntityTypeBuilder<ChoiceCycle> builder)
    {
        builder.ToTable("social_event_choice_cycles");
        builder.HasKey(cycle => cycle.Id);
        builder.Property(cycle => cycle.Status).HasConversion<string>().HasMaxLength(40);
        builder.Property(cycle => cycle.ResolutionNote).HasMaxLength(ChoiceCycle.MaxResolutionNoteLength);

        // The winner is a proposal of this same cycle. It is kept as a plain reference: a key
        // would make the cycle and its proposals delete each other's dependency.
        builder.HasIndex(cycle => cycle.WinningProposalId);
        builder.HasIndex(cycle => cycle.OccurrenceId).IsUnique();
        builder.HasIndex(cycle => new { cycle.Status, cycle.VotingClosesAt });
        builder.HasOne<EventSeries>()
            .WithMany()
            .HasForeignKey(cycle => cycle.SeriesId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<EventOccurrence>()
            .WithMany()
            .HasForeignKey(cycle => cycle.OccurrenceId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class EventProposalConfiguration : IEntityTypeConfiguration<EventProposal>
{
    public void Configure(EntityTypeBuilder<EventProposal> builder)
    {
        builder.ToTable("social_event_proposals");
        builder.HasKey(proposal => proposal.Id);
        builder.Property(proposal => proposal.Title).HasMaxLength(EventProposal.MaxTitleLength).IsRequired();
        builder.Property(proposal => proposal.Description).HasMaxLength(EventProposal.MaxDescriptionLength);
        builder.Property(proposal => proposal.Format).HasMaxLength(EventProposal.MaxFormatLength);
        builder.Property(proposal => proposal.Status).HasConversion<string>().HasMaxLength(40);
        builder.HasIndex(proposal => new { proposal.CycleId, proposal.Status });
        builder.HasIndex(proposal => proposal.AuthorUserId);
        builder.HasOne<ChoiceCycle>()
            .WithMany()
            .HasForeignKey(proposal => proposal.CycleId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class ProposalVoteConfiguration : IEntityTypeConfiguration<ProposalVote>
{
    public void Configure(EntityTypeBuilder<ProposalVote> builder)
    {
        builder.ToTable("social_event_proposal_votes");
        builder.HasKey(vote => vote.Id);
        builder.HasIndex(vote => new { vote.CycleId, vote.UserId }).IsUnique();
        builder.HasIndex(vote => vote.ProposalId);
        builder.HasOne<ChoiceCycle>()
            .WithMany()
            .HasForeignKey(vote => vote.CycleId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasOne<EventProposal>()
            .WithMany()
            .HasForeignKey(vote => vote.ProposalId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
