using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GameGuild.API.Database.Migrations
{
    /// <summary>
    ///     #1092 Tier 3: the AdRewards pipeline collapses from five tables to two. A
    ///     pending claim was always written with its completion — the same session,
    ///     idempotency hash and instant — and folds into it. A reconciliation was
    ///     always written with its report, one per report, and folds into it. A
    ///     provider batch claim was exactly a session of the report's own verified
    ///     list, with the report's batch and instant, so it goes with no column of
    ///     its own. The order is the rule of this campaign: columns, the rows, the
    ///     constraints, and the tables dropped last.
    /// </summary>
    public partial class ConsolidateEconomyTier3AdRewardsPipeline : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // The claim's own facts, on the completion it belongs to. DeferredAt stays
            // apart from CompletedAt, which the confirmation rewrites.
            migrationBuilder.AddColumn<string>(
                name: "CompletionRequestHash",
                table: "economy_ad_reward_completions",
                type: "character varying(128)",
                maxLength: 128,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ConfirmationIdempotencyKeyHash",
                table: "economy_ad_reward_completions",
                type: "character varying(128)",
                maxLength: 128,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ConfirmationRequestHash",
                table: "economy_ad_reward_completions",
                type: "character varying(128)",
                maxLength: 128,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "ConfirmedAt",
                table: "economy_ad_reward_completions",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "DeferredAt",
                table: "economy_ad_reward_completions",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ProviderReportId",
                table: "economy_ad_reward_completions",
                type: "uuid",
                nullable: true);

            // The reconciliation's measures, on the report they reconcile. They are
            // nullable together: a report whose import never wrote one keeps all six
            // null, where it used to have no reconciliation row.
            migrationBuilder.AddColumn<long>(
                name: "ActualDeltaUsdNanos",
                table: "economy_ad_provider_reports",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<long>(
                name: "EstimatedRevenueUsdNanos",
                table: "economy_ad_provider_reports",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<long>(
                name: "HistoricalRewardSoftUnits",
                table: "economy_ad_provider_reports",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<long>(
                name: "PreviousActualRevenueUsdNanos",
                table: "economy_ad_provider_reports",
                type: "bigint",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "ReconciledAt",
                table: "economy_ad_provider_reports",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<long>(
                name: "VarianceUsdNanos",
                table: "economy_ad_provider_reports",
                type: "bigint",
                nullable: true);

            // Every claim has a completion to fold into: the code never wrote one
            // without the other. A claim without one would be lost by the drop.
            migrationBuilder.Sql("""
                DO $fold_claims$
                DECLARE
                    orphan_claims bigint;
                BEGIN
                    SELECT count(*)
                    INTO orphan_claims
                    FROM public.economy_ad_reward_pending_claims AS claim
                    WHERE NOT EXISTS (
                        SELECT 1
                        FROM public.economy_ad_reward_completions AS completion
                        WHERE completion."SessionId" = claim."SessionId");
                    IF orphan_claims > 0 THEN
                        RAISE EXCEPTION '% ad reward pending claims have no completion to fold into', orphan_claims;
                    END IF;
                END
                $fold_claims$;
                """);

            migrationBuilder.Sql("""
                UPDATE public.economy_ad_reward_completions AS completion
                SET "CompletionRequestHash" = claim."CompletionRequestHash",
                    "DeferredAt" = claim."DeferredAt",
                    "ProviderReportId" = claim."ProviderReportId",
                    "ConfirmedAt" = claim."ConfirmedAt",
                    "ConfirmationIdempotencyKeyHash" = claim."ConfirmationIdempotencyKeyHash",
                    "ConfirmationRequestHash" = claim."ConfirmationRequestHash",
                    -- The stamp the confirmation posts under, reserved at deferral.
                    "SourceStampId" = COALESCE(completion."SourceStampId", claim."SourceStampId")
                FROM public.economy_ad_reward_pending_claims AS claim
                WHERE claim."SessionId" = completion."SessionId";
                """);

            migrationBuilder.Sql("""
                UPDATE public.economy_ad_provider_reports AS report
                SET "ActualDeltaUsdNanos" = reconciliation."ActualDeltaUsdNanos",
                    "EstimatedRevenueUsdNanos" = reconciliation."EstimatedRevenueUsdNanos",
                    "HistoricalRewardSoftUnits" = reconciliation."HistoricalRewardSoftUnits",
                    "PreviousActualRevenueUsdNanos" = reconciliation."PreviousActualRevenueUsdNanos",
                    "ReconciledAt" = reconciliation."ReconciledAt",
                    "VarianceUsdNanos" = reconciliation."VarianceUsdNanos"
                FROM public.economy_ad_reward_reconciliations AS reconciliation
                WHERE reconciliation."ProviderReportId" = report."Id";
                """);

            // After the move, so each one is checked against the rows it now holds.
            migrationBuilder.CreateIndex(
                name: "ix_economy_ad_reward_completions_deferred_by_tenant",
                table: "economy_ad_reward_completions",
                columns: new[] { "TenantId", "DeferredAt" },
                filter: "\"CompletionRequestHash\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_economy_ad_reward_completions_ProviderReportId",
                table: "economy_ad_reward_completions",
                column: "ProviderReportId");

            migrationBuilder.CreateIndex(
                name: "IX_economy_ad_reward_completions_TenantId_ConfirmationIdempote~",
                table: "economy_ad_reward_completions",
                columns: new[] { "TenantId", "ConfirmationIdempotencyKeyHash" },
                unique: true,
                filter: "\"ConfirmationIdempotencyKeyHash\" IS NOT NULL");

            migrationBuilder.AddCheckConstraint(
                name: "ck_economy_ad_reward_completions_deferred_claim",
                table: "economy_ad_reward_completions",
                sql: "(\"ConfirmedAt\" IS NULL OR \"CompletionRequestHash\" IS NOT NULL) AND ((\"CompletionRequestHash\" IS NULL) = (\"DeferredAt\" IS NULL)) AND (\"ConfirmationIdempotencyKeyHash\" IS NULL OR (\"ConfirmedAt\" IS NOT NULL AND \"ProviderReportId\" IS NOT NULL)) AND ((\"ConfirmationIdempotencyKeyHash\" IS NULL) = (\"ConfirmationRequestHash\" IS NULL))");

            migrationBuilder.AddCheckConstraint(
                name: "ck_economy_ad_provider_reports_reconciliation_conservation",
                table: "economy_ad_provider_reports",
                sql: "\"ActualDeltaUsdNanos\" = \"ActualRevenueUsdNanos\" - \"PreviousActualRevenueUsdNanos\" AND \"VarianceUsdNanos\" = \"ActualRevenueUsdNanos\" - \"EstimatedRevenueUsdNanos\"");

            migrationBuilder.AddCheckConstraint(
                name: "ck_economy_ad_provider_reports_reconciliation_nonnegative",
                table: "economy_ad_provider_reports",
                sql: "\"EstimatedRevenueUsdNanos\" >= 0 AND \"PreviousActualRevenueUsdNanos\" >= 0 AND \"HistoricalRewardSoftUnits\" >= 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_economy_ad_provider_reports_reconciliation_shape",
                table: "economy_ad_provider_reports",
                sql: "(\"EstimatedRevenueUsdNanos\" IS NULL) = (\"ReconciledAt\" IS NULL) AND (\"PreviousActualRevenueUsdNanos\" IS NULL) = (\"ReconciledAt\" IS NULL) AND (\"ActualDeltaUsdNanos\" IS NULL) = (\"ReconciledAt\" IS NULL) AND (\"VarianceUsdNanos\" IS NULL) = (\"ReconciledAt\" IS NULL) AND (\"HistoricalRewardSoftUnits\" IS NULL) = (\"ReconciledAt\" IS NULL)");

            migrationBuilder.AddForeignKey(
                name: "FK_economy_ad_reward_completions_economy_ad_provider_reports_P~",
                table: "economy_ad_reward_completions",
                column: "ProviderReportId",
                principalTable: "economy_ad_provider_reports",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            // Last: their rows are carried, and nothing else references them.
            // A batch claim that is not exactly derivable from its report
            // would be lost by the drop.
            migrationBuilder.Sql("""
                DO $fold_batch_claims$
                DECLARE
                    non_derivable_claims bigint;
                BEGIN
                    SELECT count(*)
                    INTO non_derivable_claims
                    FROM public.economy_ad_reward_provider_batch_claims AS claim
                    JOIN public.economy_ad_provider_reports AS report
                        ON report."Id" = claim."ProviderReportId"
                    WHERE claim."BatchId" IS DISTINCT FROM report."BatchId"
                       OR claim."ClaimedAt" IS DISTINCT FROM report."ReceivedAt"
                       -- IS NOT TRUE, not NOT: a NULL VerifiedSessionIds makes `?`
                       -- return NULL, and NOT NULL is NULL, so a partially written
                       -- report would slip past this guard and its claims would be
                       -- dropped by the DropTable below.
                       OR (report."VerifiedSessionIds" ? claim."SessionId"::text) IS NOT TRUE;
                    IF non_derivable_claims > 0 THEN
                        RAISE EXCEPTION '% ad reward batch claims are not derivable from their provider report',
                            non_derivable_claims;
                    END IF;
                END
                $fold_batch_claims$;
                """);

            migrationBuilder.DropTable(
                name: "economy_ad_reward_pending_claims");

            migrationBuilder.DropTable(
                name: "economy_ad_reward_reconciliations");

            migrationBuilder.DropTable(
                name: "economy_ad_reward_provider_batch_claims");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Mirror of Up. The three tables exist again, the rows go back to them,
            // and only then do the two tables give up the folded columns.
            migrationBuilder.DropForeignKey(
                name: "FK_economy_ad_reward_completions_economy_ad_provider_reports_P~",
                table: "economy_ad_reward_completions");

            migrationBuilder.DropIndex(
                name: "ix_economy_ad_reward_completions_deferred_by_tenant",
                table: "economy_ad_reward_completions");

            migrationBuilder.DropIndex(
                name: "IX_economy_ad_reward_completions_ProviderReportId",
                table: "economy_ad_reward_completions");

            migrationBuilder.DropIndex(
                name: "IX_economy_ad_reward_completions_TenantId_ConfirmationIdempote~",
                table: "economy_ad_reward_completions");

            migrationBuilder.DropCheckConstraint(
                name: "ck_economy_ad_reward_completions_deferred_claim",
                table: "economy_ad_reward_completions");

            migrationBuilder.DropCheckConstraint(
                name: "ck_economy_ad_provider_reports_reconciliation_conservation",
                table: "economy_ad_provider_reports");

            migrationBuilder.DropCheckConstraint(
                name: "ck_economy_ad_provider_reports_reconciliation_nonnegative",
                table: "economy_ad_provider_reports");

            migrationBuilder.DropCheckConstraint(
                name: "ck_economy_ad_provider_reports_reconciliation_shape",
                table: "economy_ad_provider_reports");

            // The columns in the order the tables were created in, so the rollback
            // leaves the schema exactly as migration 245 had it.
            migrationBuilder.CreateTable(
                name: "economy_ad_reward_pending_claims",
                columns: table => new
                {
                    SessionId = table.Column<Guid>(type: "uuid", nullable: false),
                    TenantId = table.Column<Guid>(type: "uuid", nullable: false),
                    SourceStampId = table.Column<Guid>(type: "uuid", nullable: false),
                    CompletionIdempotencyKeyHash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    CompletionRequestHash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    DeferredAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ProviderReportId = table.Column<Guid>(type: "uuid", nullable: true),
                    ConfirmedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    ConfirmationIdempotencyKeyHash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    ConfirmationRequestHash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_economy_ad_reward_pending_claims", x => x.SessionId);
                    table.ForeignKey(
                        name: "FK_economy_ad_reward_pending_claims_economy_ad_provider_report~",
                        column: x => x.ProviderReportId,
                        principalTable: "economy_ad_provider_reports",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_economy_ad_reward_pending_claims_economy_ad_reward_sessions~",
                        column: x => x.SessionId,
                        principalTable: "economy_ad_reward_sessions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "economy_ad_reward_provider_batch_claims",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TenantId = table.Column<Guid>(type: "uuid", nullable: false),
                    ProviderReportId = table.Column<Guid>(type: "uuid", nullable: false),
                    SessionId = table.Column<Guid>(type: "uuid", nullable: false),
                    BatchId = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    ClaimedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_economy_ad_reward_provider_batch_claims", x => x.Id);
                    table.ForeignKey(
                        name: "FK_economy_ad_reward_provider_batch_claims_economy_ad_provider~",
                        column: x => x.ProviderReportId,
                        principalTable: "economy_ad_provider_reports",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_economy_ad_reward_provider_batch_claims_economy_ad_reward_s~",
                        column: x => x.SessionId,
                        principalTable: "economy_ad_reward_sessions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "economy_ad_reward_reconciliations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ProviderReportId = table.Column<Guid>(type: "uuid", nullable: false),
                    Network = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    ReportId = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    Version = table.Column<int>(type: "integer", nullable: false),
                    BatchId = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    EstimatedRevenueUsdNanos = table.Column<long>(type: "bigint", nullable: false),
                    PreviousActualRevenueUsdNanos = table.Column<long>(type: "bigint", nullable: false),
                    ActualRevenueUsdNanos = table.Column<long>(type: "bigint", nullable: false),
                    ActualDeltaUsdNanos = table.Column<long>(type: "bigint", nullable: false),
                    VarianceUsdNanos = table.Column<long>(type: "bigint", nullable: false),
                    HistoricalRewardSoftUnits = table.Column<long>(type: "bigint", nullable: false),
                    ReconciledAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    // Added after the table was created, with a default no later
                    // migration removed (AddEconomyProductionPlatform).
                    TenantId = table.Column<Guid>(
                        type: "uuid",
                        nullable: false,
                        defaultValue: new Guid("00000000-0000-0000-0000-000000000000"))
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_economy_ad_reward_reconciliations", x => x.Id);
                    table.CheckConstraint("ck_economy_ad_reward_reconciliations_conservation", "\"ActualDeltaUsdNanos\" = \"ActualRevenueUsdNanos\" - \"PreviousActualRevenueUsdNanos\" AND \"VarianceUsdNanos\" = \"ActualRevenueUsdNanos\" - \"EstimatedRevenueUsdNanos\"");
                    table.CheckConstraint("ck_economy_ad_reward_reconciliations_nonnegative", "\"EstimatedRevenueUsdNanos\" >= 0 AND \"PreviousActualRevenueUsdNanos\" >= 0 AND \"ActualRevenueUsdNanos\" >= 0 AND \"HistoricalRewardSoftUnits\" >= 0");
                    table.CheckConstraint("ck_economy_ad_reward_reconciliations_version", "\"Version\" > 0");
                    table.ForeignKey(
                        name: "FK_economy_ad_reward_reconciliations_economy_ad_provider_repor~",
                        column: x => x.ProviderReportId,
                        principalTable: "economy_ad_provider_reports",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_economy_ad_reward_pending_claims_ProviderReportId",
                table: "economy_ad_reward_pending_claims",
                column: "ProviderReportId");

            migrationBuilder.CreateIndex(
                name: "IX_economy_ad_reward_pending_claims_TenantId_CompletionIdempot~",
                table: "economy_ad_reward_pending_claims",
                columns: new[] { "TenantId", "CompletionIdempotencyKeyHash" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_economy_ad_reward_pending_claims_TenantId_ConfirmationIdemp~",
                table: "economy_ad_reward_pending_claims",
                columns: new[] { "TenantId", "ConfirmationIdempotencyKeyHash" },
                unique: true,
                filter: "\"ConfirmationIdempotencyKeyHash\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_economy_ad_reward_provider_batch_claims_ProviderReportId_Se~",
                table: "economy_ad_reward_provider_batch_claims",
                columns: new[] { "ProviderReportId", "SessionId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_economy_ad_reward_provider_batch_claims_SessionId",
                table: "economy_ad_reward_provider_batch_claims",
                column: "SessionId");

            migrationBuilder.CreateIndex(
                name: "IX_economy_ad_reward_reconciliations_ProviderReportId",
                table: "economy_ad_reward_reconciliations",
                column: "ProviderReportId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_economy_ad_reward_reconciliations_TenantId_Network_ReportId~",
                table: "economy_ad_reward_reconciliations",
                columns: new[] { "TenantId", "Network", "ReportId", "Version" },
                unique: true);

            // Least-privilege grants, as every economy_% table has them.
            migrationBuilder.Sql("""
                DO $production_grants$
                DECLARE
                    relation_name text;
                BEGIN
                    FOR relation_name IN
                        SELECT tablename FROM pg_tables
                        WHERE schemaname = 'public' AND tablename LIKE 'economy_%'
                    LOOP
                        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC', relation_name);
                        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM gameguild_economy_writer', relation_name);
                        EXECUTE format('GRANT SELECT ON TABLE public.%I TO gameguild_economy_runtime', relation_name);
                        EXECUTE format(
                            'GRANT SELECT, INSERT, UPDATE ON TABLE public.%I TO gameguild_economy_procedure_owner',
                            relation_name);
                        EXECUTE format('GRANT ALL ON TABLE public.%I TO gameguild_economy_migration', relation_name);
                    END LOOP;
                END
                $production_grants$;
                """);

            // The claims go back to the completions that carry one. The stamp the
            // deferral reserved is recomputed where a zero confirmation cleared the
            // completion's column: the first 16 bytes of SHA-256 over the session and
            // the purpose, laid out as a Guid.
            migrationBuilder.Sql("""
                INSERT INTO public.economy_ad_reward_pending_claims (
                    "SessionId", "TenantId", "SourceStampId", "CompletionIdempotencyKeyHash", "CompletionRequestHash",
                    "DeferredAt", "ProviderReportId", "ConfirmedAt", "ConfirmationIdempotencyKeyHash", "ConfirmationRequestHash")
                SELECT folded."SessionId",
                       folded."TenantId",
                       COALESCE(
                           folded."SourceStampId",
                           (substring(folded.stamp, 7, 2) || substring(folded.stamp, 5, 2) ||
                            substring(folded.stamp, 3, 2) || substring(folded.stamp, 1, 2) || '-' ||
                            substring(folded.stamp, 11, 2) || substring(folded.stamp, 9, 2) || '-' ||
                            substring(folded.stamp, 15, 2) || substring(folded.stamp, 13, 2) || '-' ||
                            substring(folded.stamp, 17, 4) || '-' || substring(folded.stamp, 21, 12))::uuid),
                       folded."IdempotencyKey",
                       folded."CompletionRequestHash",
                       folded."DeferredAt",
                       folded."ProviderReportId",
                       folded."ConfirmedAt",
                       folded."ConfirmationIdempotencyKeyHash",
                       folded."ConfirmationRequestHash"
                FROM (
                    SELECT completion.*,
                           encode(
                               sha256(
                                   convert_to(
                                       translate(completion."SessionId"::text, '-', '') || ':ad-reward:source',
                                       'UTF8')),
                               'hex') AS stamp
                    FROM public.economy_ad_reward_completions AS completion
                    WHERE completion."CompletionRequestHash" IS NOT NULL
                ) AS folded;
                """);

            migrationBuilder.Sql("""
                INSERT INTO public.economy_ad_reward_reconciliations (
                    "Id", "TenantId", "ProviderReportId", "Network", "ReportId", "Version", "BatchId",
                    "EstimatedRevenueUsdNanos", "PreviousActualRevenueUsdNanos", "ActualRevenueUsdNanos",
                    "ActualDeltaUsdNanos", "VarianceUsdNanos", "HistoricalRewardSoftUnits", "ReconciledAt")
                SELECT report."Id", report."TenantId", report."Id", report."Network", report."ReportId", report."Version",
                       report."BatchId", report."EstimatedRevenueUsdNanos", report."PreviousActualRevenueUsdNanos",
                       report."ActualRevenueUsdNanos", report."ActualDeltaUsdNanos", report."VarianceUsdNanos",
                       report."HistoricalRewardSoftUnits", report."ReconciledAt"
                FROM public.economy_ad_provider_reports AS report
                WHERE report."ReconciledAt" IS NOT NULL;
                """);

            // A completion without a posting never carried a source stamp before the
            // fold: the claim held it. Up moved the reserved stamp onto the completion,
            // so the rows that have no posting give it back.
            migrationBuilder.Sql("""
                UPDATE public.economy_ad_reward_completions
                SET "SourceStampId" = NULL
                WHERE "CompletionRequestHash" IS NOT NULL AND "PostingId" IS NULL;
                """);

            // One claim per session of the report's verified list, with the report's
            // own batch and the instant it was received. The identifiers are new: the
            // old ones carried nothing. The list is read as a set: a claim is unique
            // per report and session, whatever an older report stored.
            migrationBuilder.Sql("""
                INSERT INTO public.economy_ad_reward_provider_batch_claims (
                    "Id", "TenantId", "ProviderReportId", "SessionId", "BatchId", "ClaimedAt")
                SELECT gen_random_uuid(), claim."TenantId", claim."ProviderReportId", claim.session_id, claim."BatchId",
                       claim."ReceivedAt"
                FROM (
                    SELECT DISTINCT report."TenantId", report."Id" AS "ProviderReportId",
                           verified.session_id::uuid AS session_id, report."BatchId", report."ReceivedAt"
                    FROM public.economy_ad_provider_reports AS report
                    CROSS JOIN LATERAL jsonb_array_elements_text(report."VerifiedSessionIds") AS verified(session_id)
                    JOIN public.economy_ad_reward_sessions AS session ON session."Id" = verified.session_id::uuid
                ) AS claim;
                """);

            migrationBuilder.DropColumn(
                name: "CompletionRequestHash",
                table: "economy_ad_reward_completions");

            migrationBuilder.DropColumn(
                name: "ConfirmationIdempotencyKeyHash",
                table: "economy_ad_reward_completions");

            migrationBuilder.DropColumn(
                name: "ConfirmationRequestHash",
                table: "economy_ad_reward_completions");

            migrationBuilder.DropColumn(
                name: "ConfirmedAt",
                table: "economy_ad_reward_completions");

            migrationBuilder.DropColumn(
                name: "DeferredAt",
                table: "economy_ad_reward_completions");

            migrationBuilder.DropColumn(
                name: "ProviderReportId",
                table: "economy_ad_reward_completions");

            migrationBuilder.DropColumn(
                name: "ActualDeltaUsdNanos",
                table: "economy_ad_provider_reports");

            migrationBuilder.DropColumn(
                name: "EstimatedRevenueUsdNanos",
                table: "economy_ad_provider_reports");

            migrationBuilder.DropColumn(
                name: "HistoricalRewardSoftUnits",
                table: "economy_ad_provider_reports");

            migrationBuilder.DropColumn(
                name: "PreviousActualRevenueUsdNanos",
                table: "economy_ad_provider_reports");

            migrationBuilder.DropColumn(
                name: "ReconciledAt",
                table: "economy_ad_provider_reports");

            migrationBuilder.DropColumn(
                name: "VarianceUsdNanos",
                table: "economy_ad_provider_reports");
        }
    }
}
