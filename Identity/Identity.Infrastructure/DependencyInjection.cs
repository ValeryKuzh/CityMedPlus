using Identity.Application.Common.Abstractions;
using Identity.Infrastructure.Security;
using Identity.Infrastructure.Tokens;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Shared.Web.Authentication;

namespace Identity.Infrastructure;

/// <summary>
/// Регистрация слоя Infrastructure. Единственный публичный тип сборки.
/// </summary>
public static class DependencyInjection
{
    /// <summary>
    /// Регистрирует хеширование паролей и выпуск токенов. Настройки — секция "Jwt";
    /// при неверных настройках приложение не запустится.
    /// </summary>
    public static IServiceCollection AddIdentityInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddOptions<JwtTokenOptions>()
            .Bind(configuration.GetSection(JwtOptions.SectionName))
            .ValidateDataAnnotations()
            .ValidateOnStart();

        services.AddSingleton<IPasswordHasher, PasswordHasher>();
        services.AddSingleton<ITokenService, JwtTokenService>();

        return services;
    }
}
