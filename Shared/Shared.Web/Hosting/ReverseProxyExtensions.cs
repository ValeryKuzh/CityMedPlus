using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Shared.Web.Hosting;

/// <summary>
/// Работа за обратным прокси (nginx, Caddy, Traefik), который завершает HTTPS.
/// Включается настройкой ForwardedHeaders:Enabled = true (в продакшене — compose.prod.yaml).
/// </summary>
/// <remarks>
/// Без этого сервис видит вместо клиента адрес прокси, а вместо https — http: ломаются
/// HTTPS-редирект, адреса в заголовке Location и ограничение частоты запросов по IP.
/// Заголовкам X-Forwarded-* доверяем от любого адреса, поэтому сам контейнер не должен
/// быть доступен снаружи напрямую — только через прокси (порты публикуются на 127.0.0.1).
/// </remarks>
public static class ReverseProxyExtensions
{
    private const string EnabledKey = "ForwardedHeaders:Enabled";

    /// <summary>Настраивает разбор X-Forwarded-For / X-Forwarded-Proto, если он включён.</summary>
    public static IServiceCollection AddAppReverseProxySupport(this IServiceCollection services, IConfiguration configuration)
    {
        if (!configuration.GetValue<bool>(EnabledKey))
        {
            return services;
        }

        services.Configure<ForwardedHeadersOptions>(options =>
        {
            options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
            // Адрес прокси внутри docker-сети заранее неизвестен
            options.KnownNetworks.Clear();
            options.KnownProxies.Clear();
        });

        return services;
    }

    /// <summary>Подключает разбор заголовков прокси первым в конвейере, если он включён.</summary>
    public static WebApplication UseAppReverseProxySupport(this WebApplication app)
    {
        if (app.Configuration.GetValue<bool>(EnabledKey))
        {
            app.UseForwardedHeaders();
        }

        return app;
    }
}
