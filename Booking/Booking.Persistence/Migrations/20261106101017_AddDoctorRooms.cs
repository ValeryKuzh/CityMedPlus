using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Booking.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddDoctorRooms : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "db_doctor_room",
                columns: table => new
                {
                    DoctorId = table.Column<int>(type: "integer", nullable: false),
                    RoomId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_db_doctor_room", x => x.DoctorId);
                    table.ForeignKey(
                        name: "FK_db_doctor_room_db_room_RoomId",
                        column: x => x.RoomId,
                        principalTable: "db_room",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_db_doctor_room_RoomId",
                table: "db_doctor_room",
                column: "RoomId");

            // Уже составленное расписание: закрепляем за каждым специалистом кабинет, где у него больше всего смен
            migrationBuilder.Sql("""
                INSERT INTO db_doctor_room ("DoctorId", "RoomId")
                SELECT DISTINCT ON ("DoctorId") "DoctorId", "RoomId"
                FROM db_shift
                GROUP BY "DoctorId", "RoomId"
                ORDER BY "DoctorId", count(*) DESC, max("StartAt") DESC;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "db_doctor_room");
        }
    }
}
