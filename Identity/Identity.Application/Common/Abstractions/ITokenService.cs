using Identity.Domain.Entities;

namespace Identity.Application.Common.Abstractions;

/// <summary>
/// Выпуск токенов. Реализация (JWT, генерация случайных строк) — в слое Infrastructure.
/// </summary>
public interface ITokenService
{
    /// <summary>Сколько живёт refresh-токен.</summary>
    TimeSpan RefreshTokenLifetime { get; }

    /// <summary>Создаёт подписанный access-токен с идентификатором, email, именем и ролью пользователя.</summary>
    AccessToken CreateAccessToken(DbUser user);

    /// <summary>Генерирует новый случайный refresh-токен (криптостойкий, не угадываемый).</summary>
    string GenerateRefreshToken();

    /// <summary>Хеш refresh-токена для хранения и поиска в БД.</summary>
    string HashRefreshToken(string refreshToken);
}
