namespace Shared.Application.Exceptions;

/// <summary>
/// Данные запроса не прошли бизнес-проверку (HTTP 400).
/// Формат ошибок совпадает с ValidationProblemDetails ASP.NET Core: поле → список сообщений.
/// </summary>
public class ValidationException : AppException
{
    public IReadOnlyDictionary<string, string[]> Errors { get; }

    public ValidationException(IReadOnlyDictionary<string, string[]> errors)
        : base("Данные запроса содержат ошибки.")
    {
        Errors = errors;
    }

    public ValidationException(string field, string error)
        : this(new Dictionary<string, string[]> { [field] = [error] })
    {
    }
}
