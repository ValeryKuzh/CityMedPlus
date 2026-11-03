using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace Shared.Persistence.Migrations;

public static class DatabaseMigrationExtensions
{
    /// <summary>
    /// Применяет недостающие миграции <typeparamref name="TContext"/> и пишет в лог, какие именно.
    /// </summary>
    /// <param name="services">Корневой провайдер сервисов приложения.</param>
    /// <param name="cancellationToken">Токен отмены.</param>
    public static async Task MigrateDatabaseAsync<TContext>(
        this IServiceProvider services,
        CancellationToken cancellationToken = default)
        where TContext : DbContext
    {
        await using var scope = services.CreateAsyncScope();
        var context = scope.ServiceProvider.GetRequiredService<TContext>();

        var pending = (await context.Database.GetPendingMigrationsAsync(cancellationToken)).ToList();
        if (pending.Count == 0)
        {
            return;
        }

        scope.ServiceProvider.GetRequiredService<ILoggerFactory>()
            .CreateLogger(typeof(DatabaseMigrationExtensions).FullName!)
            .LogInformation("{Context}: применение миграций {Migrations}", typeof(TContext).Name, string.Join(", ", pending));

        await context.Database.MigrateAsync(cancellationToken);
    }
}
