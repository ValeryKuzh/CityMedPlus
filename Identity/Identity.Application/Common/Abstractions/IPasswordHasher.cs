namespace Identity.Application.Common.Abstractions;

/// <summary>
/// Хеширование и проверка паролей. Реализация — в слое Infrastructure.
/// </summary>
public interface IPasswordHasher
{
    /// <summary>Возвращает хеш пароля (с солью) для хранения в БД.</summary>
    string Hash(string password);

    /// <summary>Проверяет пароль по сохранённому хешу.</summary>
    /// <param name="passwordHash">Сохранённый хеш.</param>
    /// <param name="password">Введённый пароль.</param>
    /// <param name="rehashNeeded">
    /// Хеш верный, но создан устаревшим алгоритмом или параметрами — стоит пересохранить.
    /// </param>
    bool Verify(string passwordHash, string password, out bool rehashNeeded);
}
