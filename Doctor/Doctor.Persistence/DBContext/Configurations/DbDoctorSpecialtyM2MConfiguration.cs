using Doctor.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Doctor.Persistence.DBContext.Configurations;

public class DbDoctorSpecialtyM2MConfiguration : IEntityTypeConfiguration<DbDoctorSpecialtyM2M>
{
    public void Configure(EntityTypeBuilder<DbDoctorSpecialtyM2M> builder)
    {
        // Имя таблицы в базе данных
        builder.ToTable("db_doctor_specialty");

        // Настройка составного первичного ключа из двух ID
        builder.HasKey(m2m => new { m2m.DoctorId, m2m.SpecialtyId });

        // Связь с сущностью DbDoctor
        builder.HasOne(m2m => m2m.Doctor)
            .WithMany(d => d.Specialties)
            .HasForeignKey(m2m => m2m.DoctorId)
            .OnDelete(DeleteBehavior.Cascade);

        // Связь с сущностью DbSpecialty
        builder.HasOne(m2m => m2m.Specialty)
            .WithMany(s => s.Doctors)
            .HasForeignKey(m2m => m2m.SpecialtyId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}