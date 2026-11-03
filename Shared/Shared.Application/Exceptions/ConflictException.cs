namespace Shared.Application.Exceptions;

/// <summary>
/// Операция противоречит текущему состоянию данных (HTTP 409):
/// дубликат уникального значения, удаление используемой записи и т.п.
/// </summary>
public class ConflictException : AppException
{
    public ConflictException(string message) : base(message) { }
}
