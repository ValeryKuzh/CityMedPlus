using Identity.Domain.Enums;

namespace Identity.Domain.Entities;

/// <summary>
/// Учётная запись сотрудника. Саморегистрации нет — записи создаёт администратор.
/// </summary>
public class DbUser
{
    public Guid Id { get; set; }

    /// <summary>Email — он же логин.</summary>
    public string Email { get; set; } = null!;

    /// <summary>Email в нижнем регистре: по нему ищем и обеспечиваем уникальность.</summary>
    public string NormalizedEmail { get; set; } = null!;

    public string FullName { get; set; } = null!;

    /// <summary>Хеш пароля.</summary>
    public string PasswordHash { get; set; } = null!;

    public DbUserRole Role { get; set; }

    /// <summary>Неактивный пользователь не может войти; его refresh-токены отозваны.</summary>
    public bool IsActive { get; set; } = true;

    /// <summary>Неудачные попытки входа подряд; сбрасывается при успешном входе.</summary>
    public int AccessFailedCount { get; set; }

    /// <summary>До какого момента вход заблокирован после серии неудачных попыток.</summary>
    public DateTimeOffset? LockoutEndUtc { get; set; }

    public DateTimeOffset CreatedAtUtc { get; set; }

    public DateTimeOffset? LastLoginAtUtc { get; set; }

    public ICollection<DbRefreshToken> RefreshTokens { get; set; } = new List<DbRefreshToken>();
}
