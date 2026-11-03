using Microsoft.AspNetCore.Identity;
using IPasswordHasher = Identity.Application.Common.Abstractions.IPasswordHasher;

namespace Identity.Infrastructure.Security;

/// <summary>
/// Хеширование паролей алгоритмом ASP.NET Core Identity: PBKDF2-HMAC-SHA512, соль 128 бит, 100 000 итераций.
/// Формат хеша версионирован — при усилении параметров старые хеши распознаются и помечаются к пересохранению.
/// </summary>
internal sealed class PasswordHasher : IPasswordHasher
{
    // Алгоритм не использует данные пользователя, поэтому достаточно одного общего объекта
    private static readonly object User = new();
    private readonly PasswordHasher<object> _hasher = new();

    public string Hash(string password) => _hasher.HashPassword(User, password);

    public bool Verify(string passwordHash, string password, out bool rehashNeeded)
    {
        var result = _hasher.VerifyHashedPassword(User, passwordHash, password);
        rehashNeeded = result == PasswordVerificationResult.SuccessRehashNeeded;
        return result != PasswordVerificationResult.Failed;
    }
}
