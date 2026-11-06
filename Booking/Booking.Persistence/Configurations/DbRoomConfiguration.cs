using Booking.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Booking.Persistence.Configurations;

internal class DbRoomConfiguration : IEntityTypeConfiguration<DbRoom>
{
    public void Configure(EntityTypeBuilder<DbRoom> builder)
    {
        builder.ToTable("db_room");

        builder.HasKey(r => r.Id);

        builder.Property(r => r.Id)
            .ValueGeneratedOnAdd();

        builder.Property(r => r.LocationId)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(r => r.Title)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(r => r.IsActive)
            .IsRequired();

        builder.HasIndex(r => new { r.LocationId, r.Title })
            .IsUnique();
    }
}
