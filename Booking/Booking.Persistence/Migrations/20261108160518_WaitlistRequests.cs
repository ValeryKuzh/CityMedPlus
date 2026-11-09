using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Booking.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class WaitlistRequests : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_db_appointment_ClientIp_CreatedAt",
                table: "db_appointment");

            migrationBuilder.DropColumn(
                name: "ClientIp",
                table: "db_appointment");

            migrationBuilder.AddColumn<int>(
                name: "PreferredTime",
                table: "db_waitlist_entry",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PreferredTime",
                table: "db_waitlist_entry");

            migrationBuilder.AddColumn<string>(
                name: "ClientIp",
                table: "db_appointment",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_db_appointment_ClientIp_CreatedAt",
                table: "db_appointment",
                columns: new[] { "ClientIp", "CreatedAt" });
        }
    }
}
