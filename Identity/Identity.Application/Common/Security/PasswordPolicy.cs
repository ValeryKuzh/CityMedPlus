using Shared.Application.Exceptions;

namespace Identity.Application.Common.Security;

/// <summary>
/// Требования к паролю сотрудника.
/// Длину дополнительно проверяют атрибуты контрактов, здесь — состав.
/// </summary>
internal static class PasswordPolicy
{
    public const int MinLength = 8;

    /// <summary>Проверяет пароль.</summary>
    /// <param name="password">Пароль.</param>
    /// <param name="field">Имя поля запроса для сообщения об ошибке.</param>
    /// <exception cref="ValidationException">Пароль не соответствует требованиям.</exception>
    public static void EnsureValid(string password, string field)
    {
        var errors = new List<string>();

        if (password.Length < MinLength)
            errors.Add($"Пароль должен быть не короче {MinLength} символов.");
        if (!password.Any(char.IsLetter))
            errors.Add("Пароль должен содержать хотя бы одну букву.");
        if (!password.Any(char.IsDigit))
            errors.Add("Пароль должен содержать хотя бы одну цифру.");
        if (password.Any(char.IsWhiteSpace))
            errors.Add("Пароль не должен содержать пробелов.");

        if (errors.Count > 0)
        {
            throw new ValidationException(new Dictionary<string, string[]> { [field] = errors.ToArray() });
        }
    }
}
