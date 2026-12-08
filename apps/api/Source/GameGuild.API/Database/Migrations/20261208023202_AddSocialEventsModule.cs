using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GameGuild.API.Database.Migrations
{
    /// <inheritdoc />
    public partial class AddSocialEventsModule : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "social_event_series",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TenantId = table.Column<Guid>(type: "uuid", nullable: true),
                    HostUserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Slug = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    Title = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    Description = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    TimeZoneId = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    IntervalWeeks = table.Column<int>(type: "integer", nullable: false),
                    DaysOfWeek = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    StartsAtLocalTime = table.Column<TimeOnly>(type: "time without time zone", nullable: false),
                    DurationMinutes = table.Column<int>(type: "integer", nullable: false),
                    FirstStartsAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    HorizonWeeks = table.Column<int>(type: "integer", nullable: false),
                    LastOccurrenceNo = table.Column<int>(type: "integer", nullable: false),
                    GeneratedUntilUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    ProposalWindowDays = table.Column<int>(type: "integer", nullable: false),
                    VoteWindowDays = table.Column<int>(type: "integer", nullable: false),
                    MinProposals = table.Column<int>(type: "integer", nullable: false),
                    MaxProposalsPerMember = table.Column<int>(type: "integer", nullable: false),
                    Status = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    PublishedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    ConcludedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Version = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_social_event_series", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "social_event_occurrences",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TenantId = table.Column<Guid>(type: "uuid", nullable: true),
                    SeriesId = table.Column<Guid>(type: "uuid", nullable: false),
                    OccurrenceNo = table.Column<int>(type: "integer", nullable: false),
                    StartsAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    EndsAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    LocalStartDate = table.Column<DateOnly>(type: "date", nullable: false),
                    DstAdjusted = table.Column<bool>(type: "boolean", nullable: false),
                    Status = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    Title = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: true),
                    Description = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    AdoptedProposalId = table.Column<Guid>(type: "uuid", nullable: true),
                    CancellationReason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    CancelledAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CompletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Version = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_social_event_occurrences", x => x.Id);
                    table.ForeignKey(
                        name: "FK_social_event_occurrences_social_event_series_SeriesId",
                        column: x => x.SeriesId,
                        principalTable: "social_event_series",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "social_event_choice_cycles",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TenantId = table.Column<Guid>(type: "uuid", nullable: true),
                    SeriesId = table.Column<Guid>(type: "uuid", nullable: false),
                    OccurrenceId = table.Column<Guid>(type: "uuid", nullable: false),
                    Status = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    ProposalsOpenAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    VotingOpensAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    VotingClosesAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    WinningProposalId = table.Column<Guid>(type: "uuid", nullable: true),
                    ResolvedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    ResolutionNote = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    Version = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_social_event_choice_cycles", x => x.Id);
                    table.ForeignKey(
                        name: "FK_social_event_choice_cycles_social_event_occurrences_Occurre~",
                        column: x => x.OccurrenceId,
                        principalTable: "social_event_occurrences",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_social_event_choice_cycles_social_event_series_SeriesId",
                        column: x => x.SeriesId,
                        principalTable: "social_event_series",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "social_event_proposals",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TenantId = table.Column<Guid>(type: "uuid", nullable: true),
                    CycleId = table.Column<Guid>(type: "uuid", nullable: false),
                    AuthorUserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Title = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                    Description = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    Format = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: true),
                    EstimatedMinutes = table.Column<int>(type: "integer", nullable: true),
                    Status = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    SubmittedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Version = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_social_event_proposals", x => x.Id);
                    table.ForeignKey(
                        name: "FK_social_event_proposals_social_event_choice_cycles_CycleId",
                        column: x => x.CycleId,
                        principalTable: "social_event_choice_cycles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "social_event_proposal_votes",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TenantId = table.Column<Guid>(type: "uuid", nullable: true),
                    CycleId = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    ProposalId = table.Column<Guid>(type: "uuid", nullable: false),
                    Version = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_social_event_proposal_votes", x => x.Id);
                    table.ForeignKey(
                        name: "FK_social_event_proposal_votes_social_event_choice_cycles_Cycl~",
                        column: x => x.CycleId,
                        principalTable: "social_event_choice_cycles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_social_event_proposal_votes_social_event_proposals_Proposal~",
                        column: x => x.ProposalId,
                        principalTable: "social_event_proposals",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_social_event_choice_cycles_OccurrenceId",
                table: "social_event_choice_cycles",
                column: "OccurrenceId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_social_event_choice_cycles_SeriesId",
                table: "social_event_choice_cycles",
                column: "SeriesId");

            migrationBuilder.CreateIndex(
                name: "IX_social_event_choice_cycles_Status_VotingClosesAt",
                table: "social_event_choice_cycles",
                columns: new[] { "Status", "VotingClosesAt" });

            migrationBuilder.CreateIndex(
                name: "IX_social_event_choice_cycles_WinningProposalId",
                table: "social_event_choice_cycles",
                column: "WinningProposalId");

            migrationBuilder.CreateIndex(
                name: "IX_social_event_occurrences_SeriesId_OccurrenceNo",
                table: "social_event_occurrences",
                columns: new[] { "SeriesId", "OccurrenceNo" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_social_event_occurrences_SeriesId_StartsAtUtc",
                table: "social_event_occurrences",
                columns: new[] { "SeriesId", "StartsAtUtc" });

            migrationBuilder.CreateIndex(
                name: "IX_social_event_occurrences_StartsAtUtc_Status",
                table: "social_event_occurrences",
                columns: new[] { "StartsAtUtc", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_social_event_proposal_votes_CycleId_UserId",
                table: "social_event_proposal_votes",
                columns: new[] { "CycleId", "UserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_social_event_proposal_votes_ProposalId",
                table: "social_event_proposal_votes",
                column: "ProposalId");

            migrationBuilder.CreateIndex(
                name: "IX_social_event_proposals_AuthorUserId",
                table: "social_event_proposals",
                column: "AuthorUserId");

            migrationBuilder.CreateIndex(
                name: "IX_social_event_proposals_CycleId_Status",
                table: "social_event_proposals",
                columns: new[] { "CycleId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_social_event_series_Status_GeneratedUntilUtc",
                table: "social_event_series",
                columns: new[] { "Status", "GeneratedUntilUtc" });

            migrationBuilder.CreateIndex(
                name: "IX_social_event_series_TenantId_Slug",
                table: "social_event_series",
                columns: new[] { "TenantId", "Slug" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_social_event_series_TenantId_Status",
                table: "social_event_series",
                columns: new[] { "TenantId", "Status" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "social_event_proposal_votes");

            migrationBuilder.DropTable(
                name: "social_event_proposals");

            migrationBuilder.DropTable(
                name: "social_event_choice_cycles");

            migrationBuilder.DropTable(
                name: "social_event_occurrences");

            migrationBuilder.DropTable(
                name: "social_event_series");
        }
    }
}
