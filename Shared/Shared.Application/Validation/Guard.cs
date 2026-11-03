using Shared.Application.Exceptions;

namespace Shared.Application.Validation;

/// <summary>
/// Короткие проверки входных данных в сервисах, бросающие <see cref="ValidationException"/> (HTTP 400).
/// </summary>
public static class Guard
{
    /// <summary>
    /// Возвращает строку без пробелов по краям; если после этого она пуста — ошибка валидации.
    /// </summary>
    /// <param name="value">Значение из запроса.</param>
    /// <param name="field">Имя поля в JSON (camelCase) для сообщения об ошибке.</param>
    /// <exception cref="ValidationException">Строка пустая или из одних пробелов.</exception>
    public static string NotBlank(string? value, string field)
    {
        var trimmed = value?.Trim();
        if (string.IsNullOrEmpty(trimmed))
        {
            throw new ValidationException(field, "Поле не может быть пустым.");
        }

        return trimmed;
    }
}
