using Doctor.Application.Doctors.Interfaces;
using Doctor.Application.Doctors.Services;
using Doctor.Application.Specialties.Interfaces;
using Doctor.Application.Specialties.Services;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Doctor.Application;

/// <summary>
/// Регистрация слоя Application.
/// </summary>
public static class DependencyInjection
{
    /// <summary>
    /// Регистрирует сервисы бизнес-логики микросервиса врачей.
    /// </summary>
    public static IServiceCollection AddDoctorApplication(this IServiceCollection services)
    {
        // Источник текущего времени: в тестах подменяется на FakeTimeProvider
        services.TryAddSingleton(TimeProvider.System);

        // Scoped — в рамках HTTP-запроса, вместе с DbContext, через который работают репозитории
        services.AddScoped<IDoctorService, DoctorService>();
        services.AddScoped<IDoctorPhotoService, DoctorPhotoService>();
        services.AddScoped<ISpecialtyService, SpecialtyService>();

        return services;
    }
}
