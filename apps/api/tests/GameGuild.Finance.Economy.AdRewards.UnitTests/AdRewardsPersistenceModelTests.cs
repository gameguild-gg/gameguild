using FluentAssertions;
using GameGuild.Finance.Economy.AdRewards.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;

namespace GameGuild.Finance.Economy.AdRewards.UnitTests;

public sealed class AdRewardsPersistenceModelTests
{
    [Fact]
    public void Configure_MapsDurableAdRewardFactsAndReplayGuards()
    {
        using var context = new ModelContext();
        var entities = context.GetService<IDesignTimeModel>().Model.GetEntityTypes().ToArray();

        // #1092 Tier 3: the pending claim folded into the completion, the
        // reconciliation into the report, and the batch claims went with the
        // report's own verified list. Three tables fewer than before.
        entities.Select(entity => entity.GetTableName()).Should().BeEquivalentTo(
            "economy_policy_versions",
            "economy_ad_reward_sessions",
            "economy_events",
            "economy_inbox",
            "economy_unit_consumptions",
            "economy_ad_reward_completions",
            "economy_ad_reward_accumulators",
            "economy_ad_reward_attributions",
            "economy_ad_provider_reports");

        // #1092 Tier 2.1: session events and playback milestones are rows of the
        // unified event ledger; this module re-asserts it and binds each row to
        // its session. The jsonb facet must be re-asserted too: contexts built
        // from this configuration alone run against the migrated template
        // schema, where the column is jsonb.
        var ledger = Entity(entities, "economy_events");
        ledger.FindProperty("EvidenceHashes")!.GetColumnType().Should().Be("jsonb");
        ledger.GetForeignKeys().Should().Contain(foreignKey =>
            foreignKey.Properties.Select(property => property.Name).SequenceEqual(new[] { "SessionId" }) &&
            foreignKey.PrincipalEntityType.GetTableName() == "economy_ad_reward_sessions" &&
            foreignKey.DeleteBehavior == DeleteBehavior.Restrict);

        // Session events and playback milestones are both numbered from 1 per
        // session, so each kind keeps its own unique (SessionId, Sequence)
        // stream — as the legacy (TimelineKind, SessionId, Sequence) index did.
        ledger.GetIndexes().Should().Contain(index => index.IsUnique &&
            index.GetFilter() == "\"StreamKind\" = 9" &&
            index.Properties.Select(property => property.Name)
                .SequenceEqual(new[] { "SessionId", "Sequence" }));
        ledger.GetIndexes().Should().Contain(index => index.IsUnique &&
            index.GetFilter() == "\"StreamKind\" = 10" &&
            index.Properties.Select(property => property.Name)
                .SequenceEqual(new[] { "SessionId", "Sequence" }));

        var completions = Entity(entities, "economy_ad_reward_completions");
        completions.GetIndexes()
            .Should().Contain(index => index.IsUnique &&
                index.Properties.Select(property => property.Name).SequenceEqual(new[] { "IdempotencyKey" }));
        // The folded pending claim: its columns, the report that confirms it, and the
        // two indexes the claim had — a unique confirmation key and the console's listing.
        completions.GetDeclaredProperties().Select(property => property.Name).Should().Contain(
            "CompletionRequestHash", "DeferredAt", "ProviderReportId", "ConfirmedAt",
            "ConfirmationIdempotencyKeyHash", "ConfirmationRequestHash");
        completions.GetForeignKeys().Should().Contain(foreignKey =>
            foreignKey.Properties.Select(property => property.Name).SequenceEqual(new[] { "ProviderReportId" }) &&
            foreignKey.PrincipalEntityType.GetTableName() == "economy_ad_provider_reports" &&
            foreignKey.DeleteBehavior == DeleteBehavior.Restrict);
        completions.GetIndexes().Should().Contain(index => index.IsUnique &&
            index.GetFilter() == "\"ConfirmationIdempotencyKeyHash\" IS NOT NULL" &&
            index.Properties.Select(property => property.Name)
                .SequenceEqual(new[] { "TenantId", "ConfirmationIdempotencyKeyHash" }));
        completions.GetIndexes().Should().Contain(index =>
            index.GetDatabaseName() == "ix_economy_ad_reward_completions_deferred_by_tenant" &&
            index.GetFilter() == "\"CompletionRequestHash\" IS NOT NULL" &&
            index.Properties.Select(property => property.Name).SequenceEqual(new[] { "TenantId", "DeferredAt" }));
        completions.GetCheckConstraints()
            .Should().Contain(constraint => constraint.Name == "ck_economy_ad_reward_completions_deferred_claim");

        var reports = Entity(entities, "economy_ad_provider_reports");
        reports.GetIndexes()
            .Should().Contain(index => index.IsUnique &&
                index.Properties.Select(property => property.Name)
                    .SequenceEqual(new[] { "TenantId", "Network", "ReportId", "Version" }));
        // The folded reconciliation: six columns that are null together, a report without
        // one keeps them all null, and the two checks it had came along.
        reports.GetDeclaredProperties()
            .Where(property => property.IsNullable)
            .Select(property => property.Name).Should().BeEquivalentTo(
                "EstimatedRevenueUsdNanos", "PreviousActualRevenueUsdNanos", "ActualDeltaUsdNanos",
                "VarianceUsdNanos", "HistoricalRewardSoftUnits", "ReconciledAt", "ProcessedAt", "ProcessingError");
        reports.GetCheckConstraints().Select(constraint => constraint.Name).Should().Contain(
            "ck_economy_ad_provider_reports_reconciliation_shape",
            "ck_economy_ad_provider_reports_reconciliation_nonnegative",
            "ck_economy_ad_provider_reports_reconciliation_conservation");
    }

    [Fact]
    public void PersistenceRows_RoundTripEveryMappedProperty()
    {
        using var context = new ModelContext();
        var rows = context.GetService<IDesignTimeModel>().Model.GetEntityTypes()
            .Select(entity => Activator.CreateInstance(entity.ClrType, nonPublic: true)!)
            .ToArray();
        AssertPropertyRoundTrips(rows);
    }

    private static void AssertPropertyRoundTrips(params object[] rows)
    {
        foreach (var row in rows)
        foreach (var property in row.GetType().GetProperties())
        {
            var type = Nullable.GetUnderlyingType(property.PropertyType) ?? property.PropertyType;
            object value = type == typeof(string)
                ? "value"
                : type == typeof(Guid)
                    ? Guid.Parse("10000000-0000-0000-0000-000000000001")
                    : type == typeof(DateTimeOffset)
                        ? new DateTimeOffset(2026, 8, 2, 12, 0, 0, TimeSpan.Zero)
                        : type == typeof(long)
                            ? 1L
                            : type == typeof(int)
                                ? 1
                                : type == typeof(bool)
                                    ? true
                                    : Enum.ToObject(type, 1);
            property.SetValue(row, value);
            property.GetValue(row).Should().Be(value);
        }
    }

    private static IReadOnlyEntityType Entity(IEnumerable<IReadOnlyEntityType> entities, string table) =>
        entities.Single(entity => entity.GetTableName() == table);

    private sealed class ModelContext : DbContext
    {
        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder) =>
            optionsBuilder.UseNpgsql("Host=localhost;Database=model;Username=model;Password=model");

        protected override void OnModelCreating(ModelBuilder modelBuilder) =>
            new AdRewardsModelConfiguration().Configure(modelBuilder);
    }
}
