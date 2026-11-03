namespace Identity.API.RateLimiting;

/// <summary>
/// Ограничение частоты запросов к входу и обновлению токенов (защита от перебора паролей).
/// </summary>
public static class AuthRateLimitPolicy
{
    public const string Name = "auth";

    /// <summary>Сколько запросов разрешено с одного IP-адреса за окно.</summary>
    public const int PermitLimit = 10;

    /// <summary>Длина окна.</summary>
    public static readonly TimeSpan Window = TimeSpan.FromMinutes(1);
}
