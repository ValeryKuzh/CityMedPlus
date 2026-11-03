namespace Identity.Contracts.Users.Responses;

/// <summary>Учётная запись сотрудника.</summary>
public record UserResponse
{
    /// <summary>Идентификатор.</summary>
    public required Guid Id { get; init; }

    /// <summary>Email (логин).</summary>
    public required string Email { get; init; }

    /// <summary>ФИО.</summary>
    public required string FullName { get; init; }

    /// <summary>Роль.</summary>
    public required UserRole Role { get; init; }

    /// <summary>Может ли пользователь входить.</summary>
    public required bool IsActive { get; init; }

    /// <summary>Вход заблокирован до этого момента после серии неудачных попыток (UTC).</summary>
    public DateTimeOffset? LockoutEndUtc { get; init; }

    /// <summary>Когда создана запись (UTC).</summary>
    public required DateTimeOffset CreatedAtUtc { get; init; }

    /// <summary>Последний успешный вход (UTC).</summary>
    public DateTimeOffset? LastLoginAtUtc { get; init; }
}
