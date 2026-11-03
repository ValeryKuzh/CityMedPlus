using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Shared.Web.Cors;

public static class CorsExtensions
{
    private const string PolicyName = "AllowFrontendPolicy";

    /// <summary>
    /// CORS для фронтенда. Разрешённые адреса — в CorsSettings:AllowedOrigins через ";".
    /// Если список пуст, кросс-доменные запросы запрещены.
    /// </summary>
    public static IServiceCollection AddAppCors(this IServiceCollection services, IConfiguration configuration)
    {
        var allowedOrigins = configuration["CorsSettings:AllowedOrigins"]?
            .Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            ?? [];

        services.AddCors(options =>
        {
            options.AddPolicy(PolicyName, policy =>
            {
                if (allowedOrigins.Length > 0)
                {
                    policy.WithOrigins(allowedOrigins)
                        .AllowAnyHeader()
                        .AllowAnyMethod()
                        .WithExposedHeaders("Location");
                }
            });
        });

        return services;
    }

    /// <summary>Подключает CORS-политику фронтенда в конвейер.</summary>
    public static WebApplication UseAppCors(this WebApplication app)
    {
        app.UseCors(PolicyName);
        return app;
    }
}
