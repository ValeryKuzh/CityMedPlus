using Shared.Persistence.Migrations;

namespace Identity.Persistence;

/// <summary>
/// Применение миграций при старте. Публичный метод — потому что DbContext internal.
/// </summary>
public static class DatabaseInitialization
{
    /// <summary>Применяет недостающие миграции БД Identity-сервиса.</summary>
    public static Task ApplyIdentityMigrationsAsync(this IServiceProvider services, CancellationToken cancellationToken = default) =>
        services.MigrateDatabaseAsync<IdentityServiceDbContext>(cancellationToken);
}
