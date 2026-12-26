using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CareerPath.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddOpportunityWindow : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "ClosesDay",
                table: "Opportunities",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ClosesMonth",
                table: "Opportunities",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsAlwaysOpen",
                table: "Opportunities",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "LastCheckedAt",
                table: "Opportunities",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "OpensDay",
                table: "Opportunities",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "OpensMonth",
                table: "Opportunities",
                type: "integer",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ClosesDay",
                table: "Opportunities");

            migrationBuilder.DropColumn(
                name: "ClosesMonth",
                table: "Opportunities");

            migrationBuilder.DropColumn(
                name: "IsAlwaysOpen",
                table: "Opportunities");

            migrationBuilder.DropColumn(
                name: "LastCheckedAt",
                table: "Opportunities");

            migrationBuilder.DropColumn(
                name: "OpensDay",
                table: "Opportunities");

            migrationBuilder.DropColumn(
                name: "OpensMonth",
                table: "Opportunities");
        }
    }
}
