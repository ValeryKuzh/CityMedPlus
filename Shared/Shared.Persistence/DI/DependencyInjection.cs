using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Shared.Persistence.DI;

public static class DependencyInjection
{
    /// <summary>
    /// Регистрирует DbContext с кастомной конфигурацией провайдера, 
    /// сопоставляет его с базовым DbContext и добавляет BaseRepository.
    /// </summary>
    /// <typeparam name="TDbContext">Тип конкретного DbContext.</typeparam>
    /// <param name="services">Коллекция сервисов DI.</param>
    /// <param name="optionsAction">Делегат для настройки DbContextOptions (провайдер БД, строки подключения и т.д.).</param>
    public static IServiceCollection AddPersistenceDbContext<TDbContext>(
        this IServiceCollection services,
        Action<DbContextOptionsBuilder> optionsAction)
        where TDbContext : DbContext
    {
        ArgumentNullException.ThrowIfNull(optionsAction);

        // Регистрируем конкретный DbContext с переданным делегатом настройки
        services.AddDbContext<TDbContext>(optionsAction);

        // Пробрасываем базовый DbContext на текущий TDbContext в рамках одного Scoped
        services.AddScoped<DbContext>(provider => provider.GetRequiredService<TDbContext>());

        // Регистрируем обобщённый репозиторий
        services.AddScoped(typeof(IRepository<>), typeof(BaseRepository<>));

        return services;
    }
}