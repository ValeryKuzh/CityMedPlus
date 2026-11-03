using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Shared.Persistence.Configuration;

namespace Shared.Persistence.DI;

public static class DependencyInjection
{
    /// <summary>
    /// Регистрирует DbContext микросервиса со строкой подключения из конфигурации,
    /// сопоставляет его с базовым DbContext и добавляет обобщённый репозиторий.
    /// </summary>
    /// <typeparam name="TDbContext">DbContext микросервиса.</typeparam>
    /// <param name="services">Коллекция сервисов DI.</param>
    /// <param name="configuration">Конфигурация приложения.</param>
    /// <param name="connectionStringName">Имя строки подключения в ConnectionStrings.</param>
    /// <param name="configureProvider">
    /// Подключение провайдера БД, например <c>(options, cs) => options.UseNpgsql(cs)</c>.
    /// </param>
    /// <exception cref="InvalidOperationException">Строка подключения не задана или пуста.</exception>
    public static IServiceCollection AddPersistenceDbContext<TDbContext>(
        this IServiceCollection services,
        IConfiguration configuration,
        string connectionStringName,
        Action<DbContextOptionsBuilder, string> configureProvider)
        where TDbContext : DbContext
    {
        ArgumentNullException.ThrowIfNull(configureProvider);

        var connectionString = configuration.GetRequiredConnectionString(connectionStringName);

        services.AddDbContext<TDbContext>(options => configureProvider(options, connectionString));

        // Репозиторий зависит от базового DbContext — пробрасываем его на контекст микросервиса в том же scope
        services.AddScoped<DbContext>(provider => provider.GetRequiredService<TDbContext>());

        services.AddScoped(typeof(IRepository<>), typeof(BaseRepository<>));

        return services;
    }
}
