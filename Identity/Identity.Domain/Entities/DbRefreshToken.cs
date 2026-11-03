namespace Identity.Domain.Entities;

/// <summary>
/// Refresh-токен для продления сессии. Хранится только SHA-256 хеш: утечка БД не даёт рабочих токенов.
/// При каждом обновлении токен заменяется новым (ротация).
/// </summary>
public class DbRefreshToken
{
    public Guid Id { get; set; }

    public Guid UserId { get; set; }
    public DbUser User { get; set; } = null!;

    /// <summary>SHA-256 токена в Base64Url.</summary>
    public string TokenHash { get; set; } = null!;

    public DateTimeOffset CreatedAtUtc { get; set; }

    public DateTimeOffset ExpiresAtUtc { get; set; }

    /// <summary>Когда токен отозван (обновление, выход, смена пароля, блокировка).</summary>
    public DateTimeOffset? RevokedAtUtc { get; set; }

    /// <summary>Хеш токена, выданного взамен при ротации.</summary>
    public string? ReplacedByTokenHash { get; set; }
}
