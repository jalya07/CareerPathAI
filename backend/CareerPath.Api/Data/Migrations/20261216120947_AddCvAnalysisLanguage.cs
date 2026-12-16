using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CareerPath.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCvAnalysisLanguage : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AnalysisLanguage",
                table: "CvDocuments",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AnalysisLanguage",
                table: "CvDocuments");
        }
    }
}
