using Catalog.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Catalog.Persistence.Configurations;

internal class DbMedicalServiceConfiguration : IEntityTypeConfiguration<DbMedicalService>
{
    public void Configure(EntityTypeBuilder<DbMedicalService> builder)
    {
        builder.ToTable("db_medical_service", t =>
        {
            t.HasCheckConstraint("ck_db_medical_service_price", "\"Price\" >= 0");
            t.HasCheckConstraint("ck_db_medical_service_duration", "\"DurationMinutes\" IS NULL OR \"DurationMinutes\" BETWEEN 5 AND 600");
        });

        builder.HasKey(s => s.Id);

        builder.Property(s => s.Id)
            .ValueGeneratedOnAdd();

        builder.Property(s => s.Title)
            .IsRequired()
            .HasMaxLength(200);

        // Деньги — точно, без ошибок округления double
        builder.Property(s => s.Price)
            .IsRequired()
            .HasPrecision(10, 2);

        builder.Property(s => s.IsPriceFrom)
            .IsRequired();

        builder.Property(s => s.Preparation)
            .HasMaxLength(1000);

        builder.Property(s => s.SortOrder)
            .IsRequired();

        builder.Property(s => s.IsActive)
            .IsRequired();

        // Список услуг направления по порядку — самый частый запрос
        builder.HasIndex(s => new { s.DirectionId, s.SortOrder });
    }
}
