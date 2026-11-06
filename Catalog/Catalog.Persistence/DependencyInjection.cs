using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Shared.Persistence.DI;

namespace Catalog.Persistence;

/// <summary>
/// Регистрация слоя Persistence. Вызывающий код может подключить слой,
/// но не может обратиться к DbContext напрямую (он internal).
/// </summary>
public static class DependencyInjection
{
    internal const string ConnectionStringName = "CatalogDb";

    /// <summary>
    /// Добавляет DbContext PostgreSQL и реализации репозиториев.
    /// </summary>
    /// <exception cref="InvalidOperationException">Строка подключения не задана или пуста.</exception>
    public static IServiceCollection AddCatalogPersistence(this IServiceCollection services, IConfiguration configuration) =>
        services.AddPersistenceDbContext<CatalogDbContext>(
            configuration,
            ConnectionStringName,
            (options, connectionString) => options.UseNpgsql(connectionString));
}
