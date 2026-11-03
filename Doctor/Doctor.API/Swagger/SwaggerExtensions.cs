using System.Reflection;
using Microsoft.OpenApi;

namespace Doctor.API.Swagger;

/// <summary>
/// Регистрация и настройка Swagger для микросервиса врачей.
/// </summary>
public static class SwaggerExtensions
{
    /// <summary>
    /// Добавляет генерацию OpenAPI-документации и Swagger UI.
    /// </summary>
    public static IServiceCollection AddDoctorSwagger(this IServiceCollection services)
    {
        services.AddEndpointsApiExplorer();
        services.AddSwaggerGen(options =>
        {
            options.SwaggerDoc("v1", new OpenApiInfo
            {
                Title = "Doctor API",
                Version = "v1",
                Description = "REST API микросервиса управления врачами и специализациями."
            });

            options.UseAllOfForInheritance();
            
            // Подключение XML-комментариев для красивой документации в Swagger
            var xmlFile = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
            var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
            if (File.Exists(xmlPath))
            {
                options.IncludeXmlComments(xmlPath);
            }
        });

        return services;
    }

    /// <summary>
    /// Подключает Swagger и Swagger UI в конвейере HTTP-запросов.
    /// </summary>
    public static WebApplication UseDoctorSwagger(this WebApplication app)
    {
        app.UseSwagger();
        app.UseSwaggerUI(options =>
        {
            options.SwaggerEndpoint("/swagger/v1/swagger.json", "Doctor API v1");
            options.RoutePrefix = string.Empty;
            options.DocumentTitle = "Doctor API Documentation";
        });

        return app;
    }
}