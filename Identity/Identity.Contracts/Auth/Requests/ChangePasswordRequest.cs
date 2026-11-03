using System.ComponentModel.DataAnnotations;

namespace Identity.Contracts.Auth.Requests;

/// <summary>Смена собственного пароля.</summary>
public record ChangePasswordRequest
{
    /// <summary>Текущий пароль.</summary>
    [Required(AllowEmptyStrings = false), StringLength(128)]
    public required string CurrentPassword { get; init; }

    /// <summary>Новый пароль: не короче 8 символов, буквы и цифры.</summary>
    [Required(AllowEmptyStrings = false), StringLength(128, MinimumLength = 8)]
    public required string NewPassword { get; init; }
}
