using Booking.Persistence.Seed;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Shared.Persistence.Migrations;

namespace Booking.Persistence;

/// <summary>
/// Подготовка БД при старте приложения. Публичные методы — потому что DbContext internal
/// и API не может обратиться к нему сам.
/// </summary>
public static class DatabaseInitialization
{
    /// <summary>Применяет недостающие миграции БД записи.</summary>
    public static Task ApplyBookingMigrationsAsync(this IServiceProvider services, CancellationToken cancellationToken = default) =>
        services.MigrateDatabaseAsync<BookingDbContext>(cancellationToken);

    /// <summary>Заполняет пустую БД демо-кабинетами и сменами на две недели (для разработки).</summary>
    public static async Task SeedBookingDemoDataAsync(this IServiceProvider services, CancellationToken cancellationToken = default)
    {
        await using var scope = services.CreateAsyncScope();
        var context = scope.ServiceProvider.GetRequiredService<BookingDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>()
            .CreateLogger(typeof(DatabaseInitialization).FullName!);

        await DemoDataSeeder.SeedAsync(context, logger, cancellationToken);
    }
}
