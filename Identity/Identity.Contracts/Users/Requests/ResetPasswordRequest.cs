using System.ComponentModel.DataAnnotations;

namespace Identity.Contracts.Users.Requests;

/// <summary>Установка нового пароля сотруднику администратором (например, если сотрудник его забыл).</summary>
public record ResetPasswordRequest
{
    /// <summary>Новый пароль: не короче 8 символов, буквы и цифры.</summary>
    [Required(AllowEmptyStrings = false), StringLength(128, MinimumLength = 8)]
    public required string NewPassword { get; init; }
}
