using Doctor.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Doctor.Persistence.Configurations;

internal class DbSpecialtyConfiguration : IEntityTypeConfiguration<DbSpecialty>
{
    public void Configure(EntityTypeBuilder<DbSpecialty> builder)
    {
        builder.ToTable("db_specialty");

        builder.HasKey(s => s.Id);

        builder.Property(s => s.Id)
            .ValueGeneratedOnAdd();

        builder.Property(s => s.Title)
            .IsRequired()
            .HasMaxLength(150);

        // Уникальность названия. Без учёта регистра её дополнительно проверяет SpecialtyService.
        builder.HasIndex(s => s.Title)
            .IsUnique();

        builder.Property(s => s.Description)
            .HasMaxLength(2000);

        // Удаление специальности, назначенной врачам, запрещает SpecialtyService (409);
        // каскад здесь — на случай удаления напрямую в БД
        builder.HasMany(s => s.Doctors)
            .WithOne(m2m => m2m.Specialty)
            .HasForeignKey(m2m => m2m.SpecialtyId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
