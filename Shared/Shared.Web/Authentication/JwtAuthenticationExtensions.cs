using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using Shared.Web.Authorization;

namespace Shared.Web.Authentication;

public static class JwtAuthenticationExtensions
{
    /// <summary>
    /// Проверка JWT, выпущенных Identity-сервисом, и политики доступа <see cref="AppPolicies"/>.
    /// </summary>
    /// <exception cref="InvalidOperationException">Секция "Jwt" не заполнена или ключ короче 32 символов.</exception>
    public static IServiceCollection AddAppJwtAuthentication(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var jwt = configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>();
        if (jwt is null
            || string.IsNullOrWhiteSpace(jwt.Issuer)
            || string.IsNullOrWhiteSpace(jwt.Audience)
            || string.IsNullOrWhiteSpace(jwt.SigningKey)
            || jwt.SigningKey.Length < 32)
        {
            throw new InvalidOperationException(
                "Не заданы настройки JWT: Jwt:Issuer, Jwt:Audience и Jwt:SigningKey (не короче 32 символов).");
        }

        services.AddOptions<JwtOptions>()
            .Bind(configuration.GetSection(JwtOptions.SectionName))
            .ValidateDataAnnotations()
            .ValidateOnStart();

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                // Оставляем claim как в токене ("sub", "role"), без переименования в длинные URI
                options.MapInboundClaims = false;
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = jwt.Issuer,
                    ValidateAudience = true,
                    ValidAudience = jwt.Audience,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.SigningKey)),
                    ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.FromSeconds(30),
                    NameClaimType = AppClaimTypes.Name,
                    RoleClaimType = AppClaimTypes.Role,
                };
            });

        services.AddAuthorizationBuilder()
            .AddPolicy(AppPolicies.ContentManagement, policy =>
                policy.RequireRole(AppRoles.Administrator, AppRoles.Manager))
            .AddPolicy(AppPolicies.UserManagement, policy =>
                policy.RequireRole(AppRoles.Administrator))
            .AddPolicy(AppPolicies.ClinicSetup, policy =>
                policy.RequireRole(AppRoles.Administrator));

        return services;
    }
}
