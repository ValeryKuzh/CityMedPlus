using System.ComponentModel.DataAnnotations;

namespace Identity.Contracts.Users.Requests;

/// <summary>
/// Изменение учётной записи (выполняет администратор). Пароль меняется отдельными методами.
/// </summary>
public record UpdateUserRequest
{
    /// <summary>Email — он же логин.</summary>
    [Required(AllowEmptyStrings = false), EmailAddress, StringLength(256)]
    public required string Email { get; init; }

    /// <summary>ФИО сотрудника.</summary>
    [Required(AllowEmptyStrings = false), StringLength(150)]
    public required string FullName { get; init; }

    /// <summary>Роль. При смене роли все сессии пользователя завершаются.</summary>
    [EnumDataType(typeof(UserRole))]
    public required UserRole Role { get; init; }

    /// <summary>Может ли пользователь входить. При отключении все сессии завершаются.</summary>
    public bool IsActive { get; init; } = true;
}
