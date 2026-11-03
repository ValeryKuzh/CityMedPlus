using Doctor.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Doctor.Persistence.DBContext.Configurations;

public class DbDoctorConfiguration : IEntityTypeConfiguration<DbDoctor>
{
    public void Configure(EntityTypeBuilder<DbDoctor> builder)
    {
        // Имя таблицы в базе данных
        builder.ToTable("db_doctor");

        // Первичный ключ
        builder.HasKey(d => d.Id);
        
        builder.Property(d => d.Id)
            .ValueGeneratedOnAdd();

        // Поля ФИО
        builder.Property(d => d.Surname)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(d => d.Name)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(d => d.Patronymic)
            .HasMaxLength(50); // Если отчество может отсутствовать, можно сделать свойство в сущности nullable (string?)

        // Дата рождения
        builder.Property(d => d.DateOfBirth)
            .IsRequired();

        // Должность и квалификация
        builder.Property(d => d.Position)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(d => d.Qualification)
            .IsRequired()
            .HasConversion<string>()
            .HasMaxLength(30);

        builder.Property(d => d.ExperienceYears)
            .IsRequired();

        // Описание / биография
        builder.Property(d => d.Description)
            .HasMaxLength(2000);

        // Статус активности
        builder.Property(d => d.IsActive)
            .IsRequired()
            .HasDefaultValue(true);

        // Настройка связи "Один-ко-многим" с промежуточной таблицей M2M
        builder.HasMany(d => d.Specialties)
            .WithOne(m2m => m2m.Doctor)
            .HasForeignKey(m2m => m2m.DoctorId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}