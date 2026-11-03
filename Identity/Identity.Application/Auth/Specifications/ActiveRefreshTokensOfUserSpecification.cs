using Identity.Domain.Entities;
using Shared.Persistence;

namespace Identity.Application.Auth.Specifications;

/// <summary>Неотозванные и неистёкшие refresh-токены пользователя, с отслеживанием изменений (для отзыва).</summary>
internal class ActiveRefreshTokensOfUserSpecification : BaseSpecification<DbRefreshToken>
{
    public ActiveRefreshTokensOfUserSpecification(Guid userId, DateTimeOffset now)
    {
        Filter(t => t.UserId == userId && t.RevokedAtUtc == null && t.ExpiresAtUtc > now);
        AsTracking();
    }
}
