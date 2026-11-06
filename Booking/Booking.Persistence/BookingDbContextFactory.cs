using Microsoft.EntityFrameworkCore;
using Shared.Persistence.Design;

namespace Booking.Persistence;

/// <summary>
/// Фабрика для dotnet ef (миграции): строка подключения — из appsettings Booking.API или переменной окружения.
/// </summary>
internal class BookingDbContextFactory : DesignTimeDbContextFactoryBase<BookingDbContext>
{
    protected override string ApiProjectFolder => "Booking.API";

    protected override string ConnectionStringName => DependencyInjection.ConnectionStringName;

    protected override void ConfigureProvider(DbContextOptionsBuilder<BookingDbContext> options, string connectionString) =>
        options.UseNpgsql(connectionString);

    protected override BookingDbContext CreateContext(DbContextOptions<BookingDbContext> options) => new(options);
}
