using Booking.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Booking.Persistence.Configurations;

internal class DbAppointmentConfiguration : IEntityTypeConfiguration<DbAppointment>
{
    public void Configure(EntityTypeBuilder<DbAppointment> builder)
    {
        builder.ToTable("db_appointment", t =>
        {
            t.HasCheckConstraint("ck_db_appointment_time", "\"EndAt\" > \"StartAt\"");
            t.HasCheckConstraint("ck_db_appointment_duration", "\"DurationMinutes\" BETWEEN 5 AND 600");
        });

        builder.HasKey(a => a.Id);

        builder.Property(a => a.Id)
            .ValueGeneratedOnAdd();

        builder.Property(a => a.DoctorName)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(a => a.ServiceTitle)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(a => a.StartAt)
            .HasColumnType("timestamp without time zone");

        builder.Property(a => a.EndAt)
            .HasColumnType("timestamp without time zone");

        builder.Property(a => a.PatientName)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(a => a.PatientPhone)
            .IsRequired()
            .HasMaxLength(20);

        builder.Property(a => a.Comment)
            .HasMaxLength(500);

        builder.Property(a => a.ClientIp)
            .HasMaxLength(64);

        builder.Property(a => a.CancelReason)
            .HasMaxLength(300);

        // Смену с отменёнными записями можно удалить — у записей останется история без смены
        builder.HasOne(a => a.Shift)
            .WithMany(s => s.Appointments)
            .HasForeignKey(a => a.ShiftId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(a => new { a.DoctorId, a.StartAt });
        builder.HasIndex(a => a.StartAt);
        builder.HasIndex(a => a.PatientPhone);
        builder.HasIndex(a => new { a.ClientIp, a.CreatedAt });
    }
}
