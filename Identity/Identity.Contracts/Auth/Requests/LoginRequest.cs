using System.ComponentModel.DataAnnotations;

namespace Identity.Contracts.Auth.Requests;

/// <summary>Вход сотрудника.</summary>
public record LoginRequest
{
    /// <summary>Email (логин).</summary>
    [Required(AllowEmptyStrings = false), StringLength(256)]
    public required string Email { get; init; }

    /// <summary>Пароль.</summary>
    [Required(AllowEmptyStrings = false), StringLength(128)]
    public required string Password { get; init; }
}
