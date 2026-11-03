using Doctor.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Doctor.Persistence.DBContext;

public class DoctorDbContext : DbContext
{
    public DoctorDbContext(DbContextOptions<DoctorDbContext> options) : base(options) { }

    public DbSet<DbDoctor> Doctors => Set<DbDoctor>();
    public DbSet<DbDoctorSpecialtyM2M>  DoctorSpecialties => Set<DbDoctorSpecialtyM2M>();
    public DbSet<DbSpecialty> Specialties => Set<DbSpecialty>();
    
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(DoctorDbContext).Assembly);
    }
}