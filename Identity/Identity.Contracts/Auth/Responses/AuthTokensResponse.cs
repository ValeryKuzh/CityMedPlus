using Identity.Contracts.Users.Responses;

namespace Identity.Contracts.Auth.Responses;

/// <summary>Токены сессии.</summary>
public record AuthTokensResponse
{
    /// <summary>JWT для заголовка "Authorization: Bearer ...". Живёт недолго.</summary>
    public required string AccessToken { get; init; }

    /// <summary>Когда истекает access-токен (UTC).</summary>
    public required DateTimeOffset AccessTokenExpiresAtUtc { get; init; }

    /// <summary>Токен для получения новой пары через /api/auth/refresh. Одноразовый.</summary>
    public required string RefreshToken { get; init; }

    /// <summary>Когда истекает refresh-токен (UTC).</summary>
    public required DateTimeOffset RefreshTokenExpiresAtUtc { get; init; }

    /// <summary>Вошедший пользователь.</summary>
    public required UserResponse User { get; init; }
}
