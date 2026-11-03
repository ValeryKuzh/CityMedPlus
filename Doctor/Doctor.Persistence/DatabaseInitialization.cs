using Doctor.Persistence.Seed;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Shared.Persistence.Migrations;

namespace Doctor.Persistence;

/// <summary>
/// Подготовка БД при старте приложения. Публичные методы — потому что DbContext internal
/// и API не может обратиться к нему сам.
/// </summary>
public static class DatabaseInitialization
{
    /// <summary>Применяет недостающие миграции БД врачей.</summary>
    public static Task ApplyDoctorMigrationsAsync(this IServiceProvider services, CancellationToken cancellationToken = default) =>
        services.MigrateDatabaseAsync<DoctorDbContext>(cancellationToken);

    /// <summary>Заполняет пустые таблицы демо-специальностями и врачами (для разработки).</summary>
    public static async Task SeedDoctorDemoDataAsync(this IServiceProvider services, CancellationToken cancellationToken = default)
    {
        await using var scope = services.CreateAsyncScope();
        var context = scope.ServiceProvider.GetRequiredService<DoctorDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>()
            .CreateLogger(typeof(DatabaseInitialization).FullName!);

        await DemoDataSeeder.SeedAsync(context, logger, cancellationToken);
    }
}
