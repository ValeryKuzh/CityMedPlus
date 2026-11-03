using System.ComponentModel.DataAnnotations;

namespace Shared.Web.Authentication;

/// <summary>
/// Параметры JWT (секция конфигурации "Jwt"). Одинаковы у Identity-сервиса (выпускает токены)
/// и у остальных сервисов (проверяют токены). Обязательно задаётся только SigningKey.
/// </summary>
public class JwtOptions
{
    public const string SectionName = "Jwt";

    /// <summary>Кто выпустил токен (claim "iss").</summary>
    [Required]
    public string Issuer { get; set; } = "citymedplus-identity";

    /// <summary>Для кого предназначен токен (claim "aud").</summary>
    [Required]
    public string Audience { get; set; } = "citymedplus-api";

    /// <summary>
    /// Секрет подписи HMAC-SHA256, не короче 32 символов. Хранится только в секретах окружения (.env).
    /// </summary>
    [Required, MinLength(32)]
    public string SigningKey { get; set; } = null!;
}
