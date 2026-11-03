using Doctor.Persistence.DBContext;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Shared.Persistence.DI;

namespace Doctor.Persistence.DI;

public static class DependencyInjection
{
    const string ConnectionStringName = "DoctorDb";
    
    /// <summary>
    /// Добавляет DbContext PostgreSQL и репозитории.
    /// </summary>
    /// <param name="services">Коллекция сервисов DI.</param>
    /// <param name="configuration">Конфигурация микросервиса</param>
    public static IServiceCollection AddDoctorPersistence(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString(ConnectionStringName)
                               ?? throw new InvalidOperationException($"Строка подключения '{ConnectionStringName}' не задана.");

        services.AddPersistenceDbContext<DoctorDbContext>(options =>
            options.UseNpgsql(
                connectionString,
                npgsqlOptions => npgsqlOptions.MigrationsAssembly(typeof(DoctorDbContext).Assembly.FullName)));

        return services;
    }
}