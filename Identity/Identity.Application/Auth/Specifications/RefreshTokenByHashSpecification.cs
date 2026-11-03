using Identity.Domain.Entities;
using Shared.Persistence;

namespace Identity.Application.Auth.Specifications;

/// <summary>Refresh-токен по хешу вместе с пользователем, с отслеживанием изменений.</summary>
internal class RefreshTokenByHashSpecification : BaseSpecification<DbRefreshToken>
{
    public RefreshTokenByHashSpecification(string tokenHash)
    {
        Filter(t => t.TokenHash == tokenHash);
        Include(t => t.User);
        AsTracking();
    }
}
