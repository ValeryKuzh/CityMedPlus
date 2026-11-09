using Content.Persistence.Seed;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Shared.Persistence.Migrations;

namespace Content.Persistence;

/// <summary>
/// Подготовка БД при старте приложения. Публичные методы — потому что DbContext internal
/// и API не может обратиться к нему сам.
/// </summary>
public static class DatabaseInitialization
{
    /// <summary>Применяет недостающие миграции БД контента сайта.</summary>
    public static Task ApplyContentMigrationsAsync(this IServiceProvider services, CancellationToken cancellationToken = default) =>
        services.MigrateDatabaseAsync<ContentDbContext>(cancellationToken);

    /// <summary>Заполняет пустую БД демо-новостями (для разработки).</summary>
    public static async Task SeedContentDemoDataAsync(this IServiceProvider services, CancellationToken cancellationToken = default)
    {
        await using var scope = services.CreateAsyncScope();
        var context = scope.ServiceProvider.GetRequiredService<ContentDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>()
            .CreateLogger(typeof(DatabaseInitialization).FullName!);

        await DemoDataSeeder.SeedAsync(context, logger, cancellationToken);
    }
}
