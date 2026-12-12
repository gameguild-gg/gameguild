using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GameGuild.API.Database.Migrations
{
    /// <inheritdoc />
    public partial class LinkProductSubscriptionPlans : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "ProductId",
                table: "SubscriptionPlans",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "SubscriptionPlanId",
                table: "product_subscription_plans",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "ix_subscription_plans_product_id",
                table: "SubscriptionPlans",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_product_subscription_plans_SubscriptionPlanId",
                table: "product_subscription_plans",
                column: "SubscriptionPlanId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_subscription_plans_product_id",
                table: "SubscriptionPlans");

            migrationBuilder.DropIndex(
                name: "IX_product_subscription_plans_SubscriptionPlanId",
                table: "product_subscription_plans");

            migrationBuilder.DropColumn(
                name: "ProductId",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "SubscriptionPlanId",
                table: "product_subscription_plans");
        }
    }
}
