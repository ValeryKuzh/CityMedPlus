using System.ComponentModel.DataAnnotations;

namespace Identity.Contracts.Users.Requests;

/// <summary>Создание учётной записи сотрудника (выполняет администратор).</summary>
public record CreateUserRequest
{
    /// <summary>Email — он же логин (уникальный, без учёта регистра).</summary>
    [Required(AllowEmptyStrings = false), EmailAddress, StringLength(256)]
    public required string Email { get; init; }

    /// <summary>ФИО сотрудника.</summary>
    [Required(AllowEmptyStrings = false), StringLength(150)]
    public required string FullName { get; init; }

    /// <summary>Роль.</summary>
    [EnumDataType(typeof(UserRole))]
    public required UserRole Role { get; init; }

    /// <summary>Начальный пароль: не короче 8 символов, буквы и цифры. Сотрудник может сменить его сам.</summary>
    [Required(AllowEmptyStrings = false), StringLength(128, MinimumLength = 8)]
    public required string Password { get; init; }
}
