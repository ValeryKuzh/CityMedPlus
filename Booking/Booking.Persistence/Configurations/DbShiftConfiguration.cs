using Booking.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Booking.Persistence.Configurations;

internal class DbShiftConfiguration : IEntityTypeConfiguration<DbShift>
{
    public void Configure(EntityTypeBuilder<DbShift> builder)
    {
        builder.ToTable("db_shift", t =>
            t.HasCheckConstraint("ck_db_shift_time", "\"EndAt\" > \"StartAt\""));

        builder.HasKey(s => s.Id);

        builder.Property(s => s.Id)
            .ValueGeneratedOnAdd();

        // Местное время клиники, без часового пояса
        builder.Property(s => s.StartAt)
            .HasColumnType("timestamp without time zone");

        builder.Property(s => s.EndAt)
            .HasColumnType("timestamp without time zone");

        // Кабинет со сменами не удалить: сначала смены
        builder.HasOne(s => s.Room)
            .WithMany(r => r.Shifts)
            .HasForeignKey(s => s.RoomId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(s => new { s.DoctorId, s.StartAt });
        builder.HasIndex(s => new { s.RoomId, s.StartAt });
        builder.HasIndex(s => s.StartAt);
    }
}
