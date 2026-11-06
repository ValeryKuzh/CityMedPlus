using Catalog.Application.Directions.Interfaces;
using Catalog.Application.Directions.Services;
using Catalog.Application.MedicalServices.Interfaces;
using Catalog.Application.MedicalServices.Services;
using Microsoft.Extensions.DependencyInjection;

namespace Catalog.Application;

/// <summary>
/// Регистрация слоя Application.
/// </summary>
public static class DependencyInjection
{
    /// <summary>
    /// Регистрирует сервисы бизнес-логики каталога услуг.
    /// </summary>
    public static IServiceCollection AddCatalogApplication(this IServiceCollection services)
    {
        // Scoped — в рамках HTTP-запроса, вместе с DbContext, через который работают репозитории
        services.AddScoped<IDirectionService, DirectionService>();
        services.AddScoped<IMedicalServiceService, MedicalServiceService>();

        return services;
    }
}
