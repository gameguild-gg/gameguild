using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GameGuild.API.Database.Migrations
{
    /// <inheritdoc />
    public partial class AddSubscriptionPlanFamilyAndPendingTrialDays : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "PendingTrialDays",
                table: "Subscriptions",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "PlanFamily",
                table: "SubscriptionPlans",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "ix_subscription_plans_plan_family",
                table: "SubscriptionPlans",
                column: "PlanFamily");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_subscription_plans_plan_family",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "PendingTrialDays",
                table: "Subscriptions");

            migrationBuilder.DropColumn(
                name: "PlanFamily",
                table: "SubscriptionPlans");
        }
    }
}
