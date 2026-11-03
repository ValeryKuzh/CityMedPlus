using Doctor.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Doctor.Persistence.DBContext.Configurations;

public class DbSpecialtyConfiguration : IEntityTypeConfiguration<DbSpecialty>
{
    public void Configure(EntityTypeBuilder<DbSpecialty> builder)
    {
        // Имя таблицы в базе данных
        builder.ToTable("db_specialty");

        // Первичный ключ
        builder.HasKey(s => s.Id);
        
        builder.Property(s => s.Id)
            .ValueGeneratedOnAdd();

        // Название специальности
        builder.Property(s => s.Title)
            .IsRequired()
            .HasMaxLength(150);

        // Описание специальности
        builder.Property(s => s.Description)
            .HasMaxLength(2000); // Если описание может отсутствовать, можно сделать string? в сущности

        // Настройка связи "Один-ко-многим" с промежуточной таблицей M2M
        builder.HasMany(s => s.Doctors)
            .WithOne(m2m => m2m.Specialty)
            .HasForeignKey(m2m => m2m.SpecialtyId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}