using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;

namespace Shared.Web.ExceptionHandling;

public static class ExceptionHandlingExtensions
{
    /// <summary>
    /// Ответы об ошибках в формате ProblemDetails (RFC 9457):
    /// исключения бизнес-логики → 400/404/409, прочие → 500 без внутренних деталей.
    /// </summary>
    public static IServiceCollection AddAppExceptionHandling(this IServiceCollection services)
    {
        services.AddProblemDetails();
        services.AddExceptionHandler<AppExceptionHandler>();
        return services;
    }

    /// <summary>
    /// Подключает обработку ошибок в конвейер. Вызывать первым, до остальных middleware.
    /// </summary>
    public static WebApplication UseAppExceptionHandling(this WebApplication app)
    {
        app.UseExceptionHandler();
        // Пустые ответы 4xx/5xx (например, 404 несуществующего маршрута) — тоже в формате ProblemDetails
        app.UseStatusCodePages();
        return app;
    }
}
