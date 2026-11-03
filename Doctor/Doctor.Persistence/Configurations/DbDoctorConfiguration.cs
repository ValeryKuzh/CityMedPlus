using Doctor.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Doctor.Persistence.Configurations;

internal class DbDoctorConfiguration : IEntityTypeConfiguration<DbDoctor>
{
    public void Configure(EntityTypeBuilder<DbDoctor> builder)
    {
        builder.ToTable("db_doctor", t =>
        {
            t.HasCheckConstraint("ck_db_doctor_career_start_year", "\"CareerStartYear\" BETWEEN 1950 AND 2100");
        });

        builder.HasKey(d => d.Id);

        builder.Property(d => d.Id)
            .ValueGeneratedOnAdd();

        // ФИО (отчество необязательно — string? в сущности)
        builder.Property(d => d.Surname)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(d => d.Name)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(d => d.Patronymic)
            .HasMaxLength(50);

        // DateOnly → тип date в PostgreSQL (без времени и часового пояса)
        builder.Property(d => d.DateOfBirth)
            .IsRequired();

        builder.Property(d => d.Position)
            .IsRequired()
            .HasMaxLength(100);

        // Храним имя значения enum ("Highest"), а не число — устойчиво к перестановке значений
        builder.Property(d => d.Qualification)
            .IsRequired()
            .HasConversion<string>()
            .HasMaxLength(30);

        builder.Property(d => d.CareerStartYear)
            .IsRequired();

        builder.Property(d => d.Description)
            .HasMaxLength(2000);

        builder.Property(d => d.PhotoUrl)
            .HasMaxLength(500);

        builder.Property(d => d.IsActive)
            .IsRequired()
            .HasDefaultValue(true);

        // Каталог: фильтр по активности + сортировка по ФИО
        builder.HasIndex(d => new { d.IsActive, d.Surname, d.Name });

        builder.HasMany(d => d.Specialties)
            .WithOne(m2m => m2m.Doctor)
            .HasForeignKey(m2m => m2m.DoctorId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
