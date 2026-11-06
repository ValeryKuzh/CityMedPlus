using Booking.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Shared.Application.Exceptions;

namespace Booking.Persistence;

internal class BookingDbContext : DbContext
{
    public BookingDbContext(DbContextOptions<BookingDbContext> options) : base(options) { }

    public DbSet<DbRoom> Rooms => Set<DbRoom>();
    public DbSet<DbShift> Shifts => Set<DbShift>();
    public DbSet<DbDoctorRoom> DoctorRooms => Set<DbDoctorRoom>();
    public DbSet<DbAppointment> Appointments => Set<DbAppointment>();
    public DbSet<DbWaitlistEntry> WaitlistEntries => Set<DbWaitlistEntry>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Для EXCLUDE USING gist по (id WITH =, диапазон WITH &&)
        modelBuilder.HasPostgresExtension("btree_gist");
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(BookingDbContext).Assembly);
    }

    /// <summary>
    /// Нарушение ограничения-исключения (двойная запись, пересечение смен) превращается в 409 с понятным текстом:
    /// так проигравший гонку запрос получает «время уже занято», а не 500.
    /// </summary>
    public override async Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        try
        {
            return await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.ExclusionViolation } postgres)
        {
            throw new ConflictException(ExclusionConstraints.MessageFor(postgres.ConstraintName));
        }
    }
}
