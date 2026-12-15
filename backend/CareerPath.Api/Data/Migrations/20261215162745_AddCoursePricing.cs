using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CareerPath.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCoursePricing : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PricingType",
                table: "Courses",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PricingType",
                table: "Courses");
        }
    }
}
