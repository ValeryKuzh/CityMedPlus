using Doctor.Persistence.DI;
using Doctor.Service.Interfaces;
using Doctor.Service.Services;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Doctor.Service.DI;

public static class DependencyInjection
{
    /// <summary>
    /// Регистрирует сервисы и зависимости слоя домена докторов.
    /// </summary>
    public static IServiceCollection AddDoctorApplication(
        this IServiceCollection services, IConfiguration configuration)
    {
        // Регистрация слоя Persistence
        services.AddDoctorPersistence(configuration);
        
        // Регистрируем сервисы (обычно как Scoped для работы с контекстом EF Core в рамках HTTP-запроса)
        services.AddScoped<IDoctorService, DoctorService>();
        
        return services;
    }
}