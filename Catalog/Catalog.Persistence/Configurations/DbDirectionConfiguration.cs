using Catalog.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Catalog.Persistence.Configurations;

internal class DbDirectionConfiguration : IEntityTypeConfiguration<DbDirection>
{
    public void Configure(EntityTypeBuilder<DbDirection> builder)
    {
        builder.ToTable("db_direction");

        builder.HasKey(d => d.Id);

        builder.Property(d => d.Id)
            .ValueGeneratedOnAdd();

        builder.Property(d => d.Title)
            .IsRequired()
            .HasMaxLength(150);

        // Уникальность без учёта регистра дополнительно проверяет DirectionService
        builder.HasIndex(d => d.Title)
            .IsUnique();

        builder.Property(d => d.Slug)
            .IsRequired()
            .HasMaxLength(100);

        builder.HasIndex(d => d.Slug)
            .IsUnique();

        builder.Property(d => d.Description)
            .HasMaxLength(1000);

        builder.Property(d => d.SortOrder)
            .IsRequired();

        builder.Property(d => d.IsActive)
            .IsRequired();

        // Удаление направления с услугами запрещает DirectionService (409);
        // каскад — на случай удаления напрямую в БД
        builder.HasMany(d => d.Services)
            .WithOne(s => s.Direction)
            .HasForeignKey(s => s.DirectionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
