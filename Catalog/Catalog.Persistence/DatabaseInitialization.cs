using Catalog.Persistence.Seed;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Shared.Persistence.Migrations;

namespace Catalog.Persistence;

/// <summary>
/// Подготовка БД при старте приложения. Публичные методы — потому что DbContext internal
/// и API не может обратиться к нему сам.
/// </summary>
public static class DatabaseInitialization
{
    /// <summary>Применяет недостающие миграции БД каталога услуг.</summary>
    public static Task ApplyCatalogMigrationsAsync(this IServiceProvider services, CancellationToken cancellationToken = default) =>
        services.MigrateDatabaseAsync<CatalogDbContext>(cancellationToken);

    /// <summary>Заполняет пустой каталог демо-направлениями и услугами (для разработки).</summary>
    public static async Task SeedCatalogDemoDataAsync(this IServiceProvider services, CancellationToken cancellationToken = default)
    {
        await using var scope = services.CreateAsyncScope();
        var context = scope.ServiceProvider.GetRequiredService<CatalogDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>()
            .CreateLogger(typeof(DatabaseInitialization).FullName!);

        await DemoDataSeeder.SeedAsync(context, logger, cancellationToken);
    }
}
