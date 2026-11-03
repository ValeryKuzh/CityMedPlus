using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Shared.Persistence.DI;

namespace Identity.Persistence;

/// <summary>
/// Регистрация слоя Persistence. Вызывающий код может подключить слой,
/// но не может обратиться к DbContext напрямую (он internal).
/// </summary>
public static class DependencyInjection
{
    internal const string ConnectionStringName = "IdentityDb";

    /// <summary>
    /// Добавляет DbContext PostgreSQL и реализации репозиториев.
    /// </summary>
    /// <exception cref="InvalidOperationException">Строка подключения не задана или пуста.</exception>
    public static IServiceCollection AddIdentityPersistence(this IServiceCollection services, IConfiguration configuration) =>
        services.AddPersistenceDbContext<IdentityServiceDbContext>(
            configuration,
            ConnectionStringName,
            (options, connectionString) => options.UseNpgsql(connectionString));
}
