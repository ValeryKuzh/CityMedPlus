namespace Shared.Application.Exceptions;

/// <summary>
/// Не удалось подтвердить личность: неверные учётные данные, просроченный или отозванный токен (HTTP 401).
/// </summary>
public class UnauthorizedException : AppException
{
    public UnauthorizedException(string message) : base(message) { }
}
