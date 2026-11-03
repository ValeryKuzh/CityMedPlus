using System.Security.Claims;
using Shared.Application.Exceptions;

namespace Shared.Web.Authorization;

public static class ClaimsPrincipalExtensions
{
    /// <summary>
    /// Идентификатор пользователя из claim "sub" access-токена.
    /// </summary>
    /// <exception cref="UnauthorizedException">Claim отсутствует или не является Guid.</exception>
    public static Guid GetUserId(this ClaimsPrincipal principal)
    {
        var value = principal.FindFirstValue(AppClaimTypes.UserId);
        return Guid.TryParse(value, out var id)
            ? id
            : throw new UnauthorizedException("В токене нет идентификатора пользователя.");
    }
}
