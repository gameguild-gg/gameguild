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

    private const string CountRetiredTablesSql =
        "SELECT count(*) FROM pg_tables WHERE schemaname = 'public' AND tablename IN ('economy_legacy_shadow_batches', 'economy_legacy_shadow_wallets', 'economy_legacy_cutovers');";

    private const string CountCutoverTriggersSql =
        "SELECT count(*) FROM pg_trigger WHERE tgname IN ('guard_economy_cutover_user_wallets', 'guard_economy_cutover_wallet_transactions');";

    private const string CountAllCutoverTriggersSql =
        "SELECT count(*) FROM pg_trigger WHERE tgname IN ('guard_economy_cutover_user_wallets', 'guard_economy_cutover_wallet_transactions', 'guard_economy_cutover_financial_ledger');";

    private const string CountRetiredFunctionsSql =
        """
        SELECT count(*) FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'economy_private'
          AND p.proname IN ('post_legacy_balance_backfill_v1', 'guard_legacy_financial_mutation_v1');
        """;

    private const string CountProvisionWalletFunctionSql =
        """
        SELECT count(*) FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'economy_private'
          AND p.proname = 'provision_economy_wallet_v1';
        """;

    private const string CountLegacyCapabilitySql =
        "SELECT count(*) FROM public.economy_registered_capabilities WHERE \"Name\" = 'legacy-balance-backfill';";

    private const string CountLegacyCutoverForeignKeySql =
        "SELECT count(*) FROM pg_constraint WHERE conname = 'FK_economy_events_economy_legacy_cutovers_LegacyCutoverTenantId';";

    [DockerFact]
    public async Task Retirement_DropsTablesFunctionsAndCutoverTriggersAndRoundTripsCleanly()
    {
        await using var database = await EconomyPostgreSqlTestDatabase.CreateAsync("economy_legacy_retire");
        await using var context = CreateContext(database.ConnectionString);
        var migrator = context.GetService<IMigrator>();

        await migrator.MigrateAsync(BeforeRetirement);

        await using (var before = await OpenAsync(database.ConnectionString))
        {
            (await ScalarAsync<long>(before, CountRetiredTablesSql)).Should().Be(3);
            (await ScalarAsync<long>(before, CountCutoverTriggersSql)).Should().Be(2);
        }

        await migrator.MigrateAsync();

        await using (var after = await OpenAsync(database.ConnectionString))
        {
            (await ScalarAsync<long>(after, CountRetiredTablesSql)).Should().Be(0);
            (await ScalarAsync<long>(after, CountAllCutoverTriggersSql)).Should().Be(0);
            (await ScalarAsync<long>(after, CountRetiredFunctionsSql)).Should().Be(0);
            (await ScalarAsync<long>(after, CountProvisionWalletFunctionSql))
                .Should().Be(1, "active wallet provisioning stays intact");
            (await ScalarAsync<long>(after, CountLegacyCapabilitySql)).Should().Be(0);
            (await ScalarAsync<long>(after, CountLegacyCutoverForeignKeySql)).Should().Be(0);
        }

        // Roll back and re-apply to confirm full reversibility.
        await migrator.MigrateAsync(BeforeRetirement);

        await using (var rolledBack = await OpenAsync(database.ConnectionString))
        {
            (await ScalarAsync<long>(rolledBack, CountRetiredTablesSql)).Should().Be(3);
            (await ScalarAsync<long>(rolledBack, CountCutoverTriggersSql)).Should().Be(2);
            (await ScalarAsync<long>(rolledBack, CountLegacyCapabilitySql)).Should().Be(1);
        }

        await migrator.MigrateAsync();

        await using var reapplied = await OpenAsync(database.ConnectionString);
        (await ScalarAsync<long>(reapplied, CountRetiredTablesSql)).Should().Be(0);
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

    [System.Diagnostics.CodeAnalysis.SuppressMessage("Security", "CA2100:Review SQL queries for security vulnerabilities", Justification = "Test helper executes static constant SQL literals only.")]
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
            {
                Skip = "Docker tests disabled by SKIP_DOCKER_TESTS=1.";
            }
        }
    }
}
