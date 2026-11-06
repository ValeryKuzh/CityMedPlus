using Booking.Application.External;
using Booking.Infrastructure.Catalog;
using Booking.Infrastructure.Doctors;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Booking.Infrastructure;

/// <summary>
/// Регистрация слоя Infrastructure.
/// </summary>
public static class DependencyInjection
{
    private static readonly TimeSpan RequestTimeout = TimeSpan.FromSeconds(5);

    /// <summary>
    /// Регистрирует HTTP-клиенты к Catalog API и Doctor API (адреса — секция "Services").
    /// </summary>
    public static IServiceCollection AddBookingInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<ServiceUrlsOptions>(configuration.GetSection(ServiceUrlsOptions.SectionName));
        services.AddMemoryCache();

        services.AddHttpClient<ICatalogDirectory, CatalogDirectory>((provider, client) =>
        {
            client.BaseAddress = WithTrailingSlash(provider.GetRequiredService<IOptions<ServiceUrlsOptions>>().Value.CatalogUrl);
            client.Timeout = RequestTimeout;
        });

        services.AddHttpClient<IDoctorDirectory, DoctorDirectory>((provider, client) =>
        {
            client.BaseAddress = WithTrailingSlash(provider.GetRequiredService<IOptions<ServiceUrlsOptions>>().Value.DoctorUrl);
            client.Timeout = RequestTimeout;
        });

        return services;
    }

    private static Uri WithTrailingSlash(string url) => new(url.EndsWith('/') ? url : url + "/");
}
