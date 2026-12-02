using FluentAssertions;
using GameGuild.API.Database;
using GameGuild.TestSupport.Finance.Economy;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql;

namespace GameGuild.API.UnitTests.Database;

[Collection(PostgreSqlTestCollection.Name)]
public sealed class EconomyLegacyShadowRetirementMigrationTests
{
    private const string BeforeRetirement = "20261129103137_ConsolidateEconomyTier3AdRewardsPipeline";

    private const string RetiredTables =
        "('economy_legacy_shadow_batches', 'economy_legacy_shadow_wallets', 'economy_legacy_cutovers')";

    [DockerFact]
    public async Task Retirement_DropsTablesFunctionsAndCutoverTriggersAndRoundTripsCleanly()
    {
        await using var database = await EconomyPostgreSqlTestDatabase.CreateAsync("economy_legacy_retire");
        await using var context = CreateContext(database.ConnectionString);
        var migrator = context.GetService<IMigrator>();

        await migrator.MigrateAsync(BeforeRetirement);

        await using (var before = await OpenAsync(database.ConnectionString))
        {
            (await ScalarAsync<long>(before,
                $"SELECT count(*) FROM pg_tables WHERE schemaname = 'public' AND tablename IN {RetiredTables};"))
                .Should().Be(3);
            (await ScalarAsync<long>(before,
                "SELECT count(*) FROM pg_trigger WHERE tgname IN ('guard_economy_cutover_user_wallets', 'guard_economy_cutover_wallet_transactions');"))
                .Should().Be(2);
        }

        await migrator.MigrateAsync();

        await using (var after = await OpenAsync(database.ConnectionString))
        {
            (await ScalarAsync<long>(after,
                $"SELECT count(*) FROM pg_tables WHERE schemaname = 'public' AND tablename IN {RetiredTables};"))
                .Should().Be(0);
            (await ScalarAsync<long>(after,
                "SELECT count(*) FROM pg_trigger WHERE tgname IN ('guard_economy_cutover_user_wallets', 'guard_economy_cutover_wallet_transactions', 'guard_economy_cutover_financial_ledger');"))
                .Should().Be(0);
            (await ScalarAsync<long>(after,
                """
                SELECT count(*) FROM pg_proc p
                JOIN pg_namespace n ON n.oid = p.pronamespace
                WHERE n.nspname = 'economy_private'
                  AND p.proname IN ('post_legacy_balance_backfill_v1', 'guard_legacy_financial_mutation_v1');
                """))
                .Should().Be(0);
            (await ScalarAsync<long>(after,
                """
                SELECT count(*) FROM pg_proc p
                JOIN pg_namespace n ON n.oid = p.pronamespace
                WHERE n.nspname = 'economy_private'
                  AND p.proname = 'provision_economy_wallet_v1';
                """))
                .Should().Be(1, "active wallet provisioning stays intact");
            (await ScalarAsync<long>(after,
                "SELECT count(*) FROM public.economy_registered_capabilities WHERE \"Name\" = 'legacy-balance-backfill';"))
                .Should().Be(0);
            (await ScalarAsync<long>(after,
                "SELECT count(*) FROM pg_constraint WHERE conname = 'FK_economy_events_economy_legacy_cutovers_LegacyCutoverTenantId';"))
                .Should().Be(0);
        }

        // Roll back and re-apply to confirm full reversibility.
        await migrator.MigrateAsync(BeforeRetirement);

        await using (var rolledBack = await OpenAsync(database.ConnectionString))
        {
            (await ScalarAsync<long>(rolledBack,
                $"SELECT count(*) FROM pg_tables WHERE schemaname = 'public' AND tablename IN {RetiredTables};"))
                .Should().Be(3);
            (await ScalarAsync<long>(rolledBack,
                "SELECT count(*) FROM pg_trigger WHERE tgname IN ('guard_economy_cutover_user_wallets', 'guard_economy_cutover_wallet_transactions');"))
                .Should().Be(2);
            (await ScalarAsync<long>(rolledBack,
                "SELECT count(*) FROM public.economy_registered_capabilities WHERE \"Name\" = 'legacy-balance-backfill';"))
                .Should().Be(1);
        }

        await migrator.MigrateAsync();

        await using var reapplied = await OpenAsync(database.ConnectionString);
        (await ScalarAsync<long>(reapplied,
            $"SELECT count(*) FROM pg_tables WHERE schemaname = 'public' AND tablename IN {RetiredTables};"))
            .Should().Be(0);
    }

    private static ApplicationDbContext CreateContext(string connectionString) => new(
        new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseNpgsql(connectionString, npgsql => npgsql.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.FullName))
            .Options);

    private static async Task<NpgsqlConnection> OpenAsync(string connectionString)
    {
        var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync();
        return connection;
    }

    private static async Task<T> ScalarAsync<T>(NpgsqlConnection connection, string sql)
    {
        await using var command = new NpgsqlCommand(sql, connection);
        return (T)(await command.ExecuteScalarAsync())!;
    }

    private sealed class DockerFactAttribute : FactAttribute
    {
        public DockerFactAttribute()
        {
            if (string.Equals(Environment.GetEnvironmentVariable("SKIP_DOCKER_TESTS"), "1", StringComparison.Ordinal))
                Skip = "Docker tests disabled by SKIP_DOCKER_TESTS=1.";
        }
    }
}
