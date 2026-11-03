using System.ComponentModel.DataAnnotations;
using Shared.Web.Authentication;

namespace Identity.Infrastructure.Tokens;

/// <summary>
/// Параметры выпуска токенов (секция "Jwt"): общие Issuer / Audience / SigningKey,
/// по которым токены проверяют остальные сервисы, плюс время жизни токенов.
/// </summary>
internal sealed class JwtTokenOptions : JwtOptions
{
    /// <summary>Время жизни access-токена, минут.</summary>
    [Range(1, 120)]
    public int AccessTokenLifetimeMinutes { get; set; } = 15;

    /// <summary>Время жизни refresh-токена, дней.</summary>
    [Range(1, 90)]
    public int RefreshTokenLifetimeDays { get; set; } = 14;
}
