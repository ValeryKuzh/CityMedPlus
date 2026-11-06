using Booking.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Booking.Persistence.Configurations;

internal class DbDoctorRoomConfiguration : IEntityTypeConfiguration<DbDoctorRoom>
{
    public void Configure(EntityTypeBuilder<DbDoctorRoom> builder)
    {
        builder.ToTable("db_doctor_room");

        builder.HasKey(d => d.DoctorId);

        // Id приходит из Doctor API, не генерируется
        builder.Property(d => d.DoctorId)
            .ValueGeneratedNever();

        // Закреплённый кабинет не удалить: сначала открепить специалистов
        builder.HasOne(d => d.Room)
            .WithMany(r => r.Doctors)
            .HasForeignKey(d => d.RoomId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(d => d.RoomId);
    }
}
