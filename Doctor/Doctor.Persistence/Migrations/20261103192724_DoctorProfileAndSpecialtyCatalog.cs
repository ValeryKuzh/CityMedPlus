using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Doctor.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class DoctorProfileAndSpecialtyCatalog : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "ExperienceYears",
                table: "db_doctor",
                newName: "CareerStartYear");

            // Вручную: в столбце лежал стаж в годах, а теперь — год начала практики
            migrationBuilder.Sql(
                "UPDATE db_doctor SET \"CareerStartYear\" = EXTRACT(YEAR FROM CURRENT_DATE)::int - \"CareerStartYear\";");

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "db_specialty",
                type: "character varying(2000)",
                maxLength: 2000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "character varying(2000)",
                oldMaxLength: 2000);

            migrationBuilder.AlterColumn<string>(
                name: "Patronymic",
                table: "db_doctor",
                type: "character varying(50)",
                maxLength: 50,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "character varying(50)",
                oldMaxLength: 50);

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "db_doctor",
                type: "character varying(2000)",
                maxLength: 2000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "character varying(2000)",
                oldMaxLength: 2000);

            migrationBuilder.AlterColumn<DateOnly>(
                name: "DateOfBirth",
                table: "db_doctor",
                type: "date",
                nullable: false,
                oldClrType: typeof(DateTime),
                oldType: "timestamp with time zone");

            migrationBuilder.AddColumn<string>(
                name: "PhotoUrl",
                table: "db_doctor",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_db_specialty_Title",
                table: "db_specialty",
                column: "Title",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_db_doctor_IsActive_Surname_Name",
                table: "db_doctor",
                columns: new[] { "IsActive", "Surname", "Name" });

            migrationBuilder.AddCheckConstraint(
                name: "ck_db_doctor_career_start_year",
                table: "db_doctor",
                sql: "\"CareerStartYear\" BETWEEN 1950 AND 2100");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_db_specialty_Title",
                table: "db_specialty");

            migrationBuilder.DropIndex(
                name: "IX_db_doctor_IsActive_Surname_Name",
                table: "db_doctor");

            migrationBuilder.DropCheckConstraint(
                name: "ck_db_doctor_career_start_year",
                table: "db_doctor");

            migrationBuilder.DropColumn(
                name: "PhotoUrl",
                table: "db_doctor");

            migrationBuilder.RenameColumn(
                name: "CareerStartYear",
                table: "db_doctor",
                newName: "ExperienceYears");

            // Вручную: обратно из года начала практики в стаж
            migrationBuilder.Sql(
                "UPDATE db_doctor SET \"ExperienceYears\" = EXTRACT(YEAR FROM CURRENT_DATE)::int - \"ExperienceYears\";");

            // Вручную: старая схема не допускала NULL — подставляем пустую строку
            migrationBuilder.Sql("UPDATE db_doctor SET \"Patronymic\" = '' WHERE \"Patronymic\" IS NULL;");
            migrationBuilder.Sql("UPDATE db_doctor SET \"Description\" = '' WHERE \"Description\" IS NULL;");
            migrationBuilder.Sql("UPDATE db_specialty SET \"Description\" = '' WHERE \"Description\" IS NULL;");

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "db_specialty",
                type: "character varying(2000)",
                maxLength: 2000,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "character varying(2000)",
                oldMaxLength: 2000,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Patronymic",
                table: "db_doctor",
                type: "character varying(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "character varying(50)",
                oldMaxLength: 50,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "db_doctor",
                type: "character varying(2000)",
                maxLength: 2000,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "character varying(2000)",
                oldMaxLength: 2000,
                oldNullable: true);

            migrationBuilder.AlterColumn<DateTime>(
                name: "DateOfBirth",
                table: "db_doctor",
                type: "timestamp with time zone",
                nullable: false,
                oldClrType: typeof(DateOnly),
                oldType: "date");
        }
    }
}
