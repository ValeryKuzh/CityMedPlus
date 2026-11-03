namespace Shared.Application.Exceptions;

/// <summary>
/// Базовое исключение бизнес-логики. Его наследники — ожидаемые ошибки
/// (не найдено, конфликт, неверные данные), которые API превращает в ответы 4xx.
/// </summary>
public abstract class AppException : Exception
{
    protected AppException(string message) : base(message) { }
}
