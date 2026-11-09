using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Content.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class RemoveNewsSlug : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_db_news_article_Slug",
                table: "db_news_article");

            migrationBuilder.DropColumn(
                name: "Slug",
                table: "db_news_article");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Slug",
                table: "db_news_article",
                type: "character varying(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateIndex(
                name: "IX_db_news_article_Slug",
                table: "db_news_article",
                column: "Slug",
                unique: true);
        }
    }
}
