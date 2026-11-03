using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.OpenApi;
using Shared.Web.Hosting;

namespace Shared.Web.Swagger;

public static class SwaggerExtensions
{
    private const string BearerScheme = "Bearer";

    /// <summary>
    /// OpenAPI-документация с XML-комментариями сборки API и кнопкой Authorize для JWT.
    /// </summary>
    /// <param name="services">Коллекция сервисов.</param>
    /// <param name="info">Название и описание API.</param>
    /// <param name="applicationName">Имя сборки API (IHostEnvironment.ApplicationName) — по нему ищется XML-файл.</param>
    public static IServiceCollection AddAppSwagger(this IServiceCollection services, AppServiceInfo info, string applicationName)
    {
        services.AddEndpointsApiExplorer();
        services.AddSwaggerGen(options =>
        {
            options.SwaggerDoc("v1", new OpenApiInfo
            {
                Title = info.Title,
                Version = "v1",
                Description = info.Description,
            });

            options.UseAllOfForInheritance();

            options.AddSecurityDefinition(BearerScheme, new OpenApiSecurityScheme
            {
                Type = SecuritySchemeType.Http,
                Scheme = "bearer",
                BearerFormat = "JWT",
                Description = "Access-токен из POST /api/auth/login Identity-сервиса (без префикса Bearer).",
            });
            options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
            {
                [new OpenApiSecuritySchemeReference(BearerScheme, document)] = [],
            });

            var xmlPath = Path.Combine(AppContext.BaseDirectory, $"{applicationName}.xml");
            if (File.Exists(xmlPath))
            {
                options.IncludeXmlComments(xmlPath);
            }
        });

        return services;
    }

    /// <summary>
    /// Swagger UI на корне сайта ("/").
    /// </summary>
    public static WebApplication UseAppSwagger(this WebApplication app, AppServiceInfo info)
    {
        app.UseSwagger();
        app.UseSwaggerUI(options =>
        {
            options.SwaggerEndpoint("/swagger/v1/swagger.json", $"{info.Title} v1");
            options.RoutePrefix = string.Empty;
            options.DocumentTitle = $"{info.Title} Documentation";
        });

        return app;
    }
}
