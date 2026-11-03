using Identity.Contracts.Auth.Requests;
using Identity.Contracts.Auth.Responses;
using Identity.Contracts.Users.Responses;
using Shared.Application.Exceptions;

namespace Identity.Application.Auth.Interfaces;

/// <summary>
/// Вход сотрудников и управление их сессиями.
/// </summary>
public interface IAuthService
{
    /// <summary>
    /// Вход по email и паролю. После 5 неудачных попыток подряд вход блокируется на 15 минут.
    /// </summary>
    /// <exception cref="UnauthorizedException">Неверные данные, учётная запись отключена или заблокирована.</exception>
    Task<AuthTokensResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Выдаёт новую пару токенов по refresh-токену; старый refresh-токен становится недействительным.
    /// Повторное использование уже заменённого токена считается кражей — все сессии пользователя завершаются.
    /// </summary>
    /// <exception cref="UnauthorizedException">Токен неизвестен, истёк, отозван или пользователь отключён.</exception>
    Task<AuthTokensResponse> RefreshAsync(RefreshTokenRequest request, CancellationToken cancellationToken = default);

    /// <summary>Выход: отзывает refresh-токен. Неизвестный или уже отозванный токен не является ошибкой.</summary>
    Task LogoutAsync(RefreshTokenRequest request, CancellationToken cancellationToken = default);

    /// <summary>Данные текущего пользователя.</summary>
    /// <exception cref="UnauthorizedException">Пользователь из токена не существует или отключён.</exception>
    Task<UserResponse> GetCurrentUserAsync(Guid userId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Смена собственного пароля. Все сессии пользователя завершаются, взамен выдаётся новая пара токенов.
    /// </summary>
    /// <exception cref="ValidationException">Текущий пароль неверен или новый не соответствует требованиям.</exception>
    /// <exception cref="UnauthorizedException">Пользователь из токена не существует или отключён.</exception>
    Task<AuthTokensResponse> ChangePasswordAsync(
        Guid userId,
        ChangePasswordRequest request,
        CancellationToken cancellationToken = default);
}
