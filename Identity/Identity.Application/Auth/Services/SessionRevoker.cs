using Identity.Application.Auth.Specifications;
using Identity.Domain.Entities;
using Shared.Persistence;

namespace Identity.Application.Auth.Services;

/// <summary>
/// Завершение всех сессий пользователя: отзывает его действующие refresh-токены.
/// Уже выданные access-токены доживают свой короткий срок (минуты).
/// </summary>
internal class SessionRevoker
{
    private readonly IRepository<DbRefreshToken> _refreshTokenRepository;

    public SessionRevoker(IRepository<DbRefreshToken> refreshTokenRepository)
    {
        _refreshTokenRepository = refreshTokenRepository;
    }

    /// <summary>
    /// Помечает токены отозванными. Изменения сохраняет вызывающий код (одним SaveChanges с остальными).
    /// </summary>
    public async Task RevokeAllAsync(Guid userId, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var tokens = await _refreshTokenRepository.GetCollectionAsync(
            new ActiveRefreshTokensOfUserSpecification(userId, now),
            cancellationToken);

        foreach (var token in tokens)
        {
            token.RevokedAtUtc = now;
        }
    }
}
