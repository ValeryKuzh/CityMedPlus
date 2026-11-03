namespace Shared.Application.Exceptions;

/// <summary>
/// Запрошенный ресурс не найден (HTTP 404).
/// </summary>
public class NotFoundException : AppException
{
    public NotFoundException(string message) : base(message) { }

    /// <summary>Создаёт исключение с сообщением вида "Не найдено: врач с ID 5.".</summary>
    /// <param name="resource">Название ресурса со строчной буквы, например "врач".</param>
    public static NotFoundException For(string resource, object id) =>
        new($"Не найдено: {resource} с ID {id}.");
}
