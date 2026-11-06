using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Booking.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterDatabase()
                .Annotation("Npgsql:PostgresExtension:btree_gist", ",,");

            migrationBuilder.CreateTable(
                name: "db_room",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    LocationId = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Title = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    IsActive = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_db_room", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "db_waitlist_entry",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ServiceId = table.Column<int>(type: "integer", nullable: false),
                    ServiceTitle = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    DoctorId = table.Column<int>(type: "integer", nullable: true),
                    DoctorName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    DateFrom = table.Column<DateOnly>(type: "date", nullable: false),
                    DateTo = table.Column<DateOnly>(type: "date", nullable: false),
                    PatientName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    PatientPhone = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Comment = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    Status = table.Column<int>(type: "integer", nullable: false),
                    ClientIp = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AppointmentId = table.Column<int>(type: "integer", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_db_waitlist_entry", x => x.Id);
                    table.CheckConstraint("ck_db_waitlist_entry_dates", "\"DateTo\" >= \"DateFrom\"");
                });

            migrationBuilder.CreateTable(
                name: "db_shift",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    DoctorId = table.Column<int>(type: "integer", nullable: false),
                    RoomId = table.Column<int>(type: "integer", nullable: false),
                    StartAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    EndAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_db_shift", x => x.Id);
                    table.CheckConstraint("ck_db_shift_time", "\"EndAt\" > \"StartAt\"");
                    table.ForeignKey(
                        name: "FK_db_shift_db_room_RoomId",
                        column: x => x.RoomId,
                        principalTable: "db_room",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "db_appointment",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ShiftId = table.Column<int>(type: "integer", nullable: true),
                    DoctorId = table.Column<int>(type: "integer", nullable: false),
                    DoctorName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    ServiceId = table.Column<int>(type: "integer", nullable: false),
                    ServiceTitle = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    DurationMinutes = table.Column<int>(type: "integer", nullable: false),
                    StartAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    EndAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                    PatientName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    PatientPhone = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Comment = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    Status = table.Column<int>(type: "integer", nullable: false),
                    Source = table.Column<int>(type: "integer", nullable: false),
                    ClientIp = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ConfirmedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CancelledAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CancelReason = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_db_appointment", x => x.Id);
                    table.CheckConstraint("ck_db_appointment_duration", "\"DurationMinutes\" BETWEEN 5 AND 600");
                    table.CheckConstraint("ck_db_appointment_time", "\"EndAt\" > \"StartAt\"");
                    table.ForeignKey(
                        name: "FK_db_appointment_db_shift_ShiftId",
                        column: x => x.ShiftId,
                        principalTable: "db_shift",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateIndex(
                name: "IX_db_appointment_ClientIp_CreatedAt",
                table: "db_appointment",
                columns: new[] { "ClientIp", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_db_appointment_DoctorId_StartAt",
                table: "db_appointment",
                columns: new[] { "DoctorId", "StartAt" });

            migrationBuilder.CreateIndex(
                name: "IX_db_appointment_PatientPhone",
                table: "db_appointment",
                column: "PatientPhone");

            migrationBuilder.CreateIndex(
                name: "IX_db_appointment_ShiftId",
                table: "db_appointment",
                column: "ShiftId");

            migrationBuilder.CreateIndex(
                name: "IX_db_appointment_StartAt",
                table: "db_appointment",
                column: "StartAt");

            migrationBuilder.CreateIndex(
                name: "IX_db_room_LocationId_Title",
                table: "db_room",
                columns: new[] { "LocationId", "Title" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_db_shift_DoctorId_StartAt",
                table: "db_shift",
                columns: new[] { "DoctorId", "StartAt" });

            migrationBuilder.CreateIndex(
                name: "IX_db_shift_RoomId_StartAt",
                table: "db_shift",
                columns: new[] { "RoomId", "StartAt" });

            migrationBuilder.CreateIndex(
                name: "IX_db_shift_StartAt",
                table: "db_shift",
                column: "StartAt");

            migrationBuilder.CreateIndex(
                name: "IX_db_waitlist_entry_PatientPhone",
                table: "db_waitlist_entry",
                column: "PatientPhone");

            migrationBuilder.CreateIndex(
                name: "IX_db_waitlist_entry_Status_DateFrom",
                table: "db_waitlist_entry",
                columns: new[] { "Status", "DateFrom" });

            // Пересечения смен и записей запрещает сама БД (EF Core такие ограничения не моделирует)
            foreach (var sql in ExclusionConstraints.CreateSql)
            {
                migrationBuilder.Sql(sql);
            }
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            foreach (var sql in ExclusionConstraints.DropSql)
            {
                migrationBuilder.Sql(sql);
            }

            migrationBuilder.DropTable(
                name: "db_appointment");

            migrationBuilder.DropTable(
                name: "db_waitlist_entry");

            migrationBuilder.DropTable(
                name: "db_shift");

            migrationBuilder.DropTable(
                name: "db_room");
        }
    }
}
