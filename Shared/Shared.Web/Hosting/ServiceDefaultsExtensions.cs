using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Mvc.ModelBinding.Metadata;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Shared.Web.Authentication;
using Shared.Web.Cors;
using Shared.Web.ExceptionHandling;
using Shared.Web.Swagger;

namespace Shared.Web.Hosting;

/// <summary>
/// Общий каркас Program.cs всех микросервисов. В Program.cs сервиса остаются только его слои
/// и то, что есть только у него (например, ограничение частоты в Identity).
/// </summary>
public static class ServiceDefaultsExtensions
{
    /// <summary>
    /// Регистрирует общую HTTP-инфраструктуру: ошибки в формате ProblemDetails, CORS для фронтенда,
    /// проверку JWT и политики ролей, health checks, контроллеры с едиными настройками JSON и валидации, Swagger.
    /// </summary>
    /// <returns>Построитель MVC — для настроек контроллеров, специфичных для сервиса.</returns>
    public static IMvcBuilder AddAppServiceDefaults(this WebApplicationBuilder builder, AppServiceInfo info)
    {
        var services = builder.Services;

        services.AddSingleton(info);
        services.AddAppReverseProxySupport(builder.Configuration);
        services.AddAppExceptionHandling();
        services.AddAppCors(builder.Configuration);
        services.AddAppJwtAuthentication(builder.Configuration);
        services.AddHealthChecks();
        services.AddAppSwagger(info, builder.Environment.ApplicationName);

        return services
            .AddControllers(options =>
            {
                // Ключи ошибок валидации — как имена полей в JSON (camelCase), а не как свойства C#
                options.ModelMetadataDetailsProviders.Add(new SystemTextJsonValidationMetadataProvider());
                // Обязательность полей задаём явно ([Required] / required), а не по nullable-аннотациям:
                // иначе при битом JSON в ответ добавляется лишняя ошибка "The request field is required."
                options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
            })
            .AddJsonOptions(options =>
            {
                // enum в JSON строкой ("Manager"), а не числом
                options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
            });
    }

    /// <summary>
    /// Общий конвейер: заголовки обратного прокси, обработка ошибок, Swagger (Development) или HTTPS-редирект,
    /// CORS, аутентификация, авторизация.
    /// </summary>
    public static WebApplication UseAppServiceDefaults(this WebApplication app)
    {
        app.UseAppReverseProxySupport();
        app.UseAppExceptionHandling();

        if (app.Environment.IsDevelopment())
        {
            app.UseAppSwagger(app.Services.GetRequiredService<AppServiceInfo>());
        }
        else
        {
            app.UseHttpsRedirection();
        }

        app.UseAppCors();
        app.UseAuthentication();
        app.UseAuthorization();

        return app;
    }

    /// <summary>
    /// Общие конечные точки: /health и контроллеры.
    /// </summary>
    public static WebApplication MapAppServiceDefaults(this WebApplication app)
    {
        app.MapHealthChecks("/health");
        app.MapControllers();

        return app;
    }
}
