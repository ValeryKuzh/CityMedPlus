using Identity.Application.Auth.Interfaces;
using Identity.Application.Auth.Services;
using Identity.Application.Users.Interfaces;
using Identity.Application.Users.Services;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Identity.Application;

/// <summary>
/// Регистрация слоя Application.
/// </summary>
public static class DependencyInjection
{
    /// <summary>
    /// Регистрирует сервисы входа и управления пользователями.
    /// Реализации IPasswordHasher и ITokenService регистрирует слой Infrastructure.
    /// </summary>
    public static IServiceCollection AddIdentityApplication(this IServiceCollection services)
    {
        services.TryAddSingleton(TimeProvider.System);

        services.AddScoped<SessionRevoker>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IUserService, UserService>();
        services.AddScoped<IAdministratorBootstrapper, AdministratorBootstrapper>();

        return services;
    }
}
