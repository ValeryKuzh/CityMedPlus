using Booking.Domain.Entities;
using Booking.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Booking.Persistence.Configurations;

internal class DbWaitlistEntryConfiguration : IEntityTypeConfiguration<DbWaitlistEntry>
{
    public void Configure(EntityTypeBuilder<DbWaitlistEntry> builder)
    {
        builder.ToTable("db_waitlist_entry", t =>
            t.HasCheckConstraint("ck_db_waitlist_entry_dates", "\"DateTo\" >= \"DateFrom\""));

        builder.HasKey(e => e.Id);

        builder.Property(e => e.Id)
            .ValueGeneratedOnAdd();

        builder.Property(e => e.PreferredTime)
            .HasDefaultValue(DbPreferredTime.Any);

        builder.Property(e => e.ServiceTitle)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(e => e.DoctorName)
            .HasMaxLength(200);

        builder.Property(e => e.PatientName)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(e => e.PatientPhone)
            .IsRequired()
            .HasMaxLength(20);

        builder.Property(e => e.Comment)
            .HasMaxLength(500);

        builder.Property(e => e.ClientIp)
            .HasMaxLength(64);

        builder.HasIndex(e => new { e.Status, e.DateFrom });
        builder.HasIndex(e => e.PatientPhone);
    }
}
