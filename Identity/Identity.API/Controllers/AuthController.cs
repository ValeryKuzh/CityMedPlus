using Identity.API.RateLimiting;
using Identity.Application.Auth.Interfaces;
using Identity.Contracts.Auth.Requests;
using Identity.Contracts.Auth.Responses;
using Identity.Contracts.Users.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Shared.Web.Authorization;

namespace Identity.API.Controllers;

/// <summary>
/// Вход сотрудников и сессии.
/// </summary>
[ApiController]
[Route("api/auth")]
[Produces("application/json")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    /// <summary>
    /// Создаёт контроллер входа.
    /// </summary>
    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    /// <summary>
    /// Вход по email и паролю. После 5 неудачных попыток подряд вход блокируется на 15 минут.
    /// </summary>
    /// <param name="request">Email и пароль.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="401">Неверные данные, учётная запись отключена или заблокирована.</response>
    /// <response code="429">Слишком много запросов с этого адреса.</response>
    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting(AuthRateLimitPolicy.Name)]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(AuthTokensResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<AuthTokensResponse>> Login(LoginRequest request, CancellationToken cancellationToken) =>
        Ok(await _authService.LoginAsync(request, cancellationToken));

    /// <summary>
    /// Новая пара токенов по refresh-токену. Переданный refresh-токен после этого недействителен.
    /// </summary>
    /// <param name="request">Refresh-токен.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="401">Токен неизвестен, истёк или отозван — нужно войти заново.</response>
    [HttpPost("refresh")]
    [AllowAnonymous]
    [EnableRateLimiting(AuthRateLimitPolicy.Name)]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(AuthTokensResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<AuthTokensResponse>> Refresh(
        RefreshTokenRequest request,
        CancellationToken cancellationToken) =>
        Ok(await _authService.RefreshAsync(request, cancellationToken));

    /// <summary>
    /// Выход: refresh-токен становится недействительным. Access-токен доживает свой короткий срок.
    /// </summary>
    /// <param name="request">Refresh-токен.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    [HttpPost("logout")]
    [AllowAnonymous]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Logout(RefreshTokenRequest request, CancellationToken cancellationToken)
    {
        await _authService.LogoutAsync(request, cancellationToken);
        return NoContent();
    }

    /// <summary>
    /// Текущий пользователь.
    /// </summary>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="401">Нет действующего access-токена.</response>
    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(UserResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<UserResponse>> Me(CancellationToken cancellationToken) =>
        Ok(await _authService.GetCurrentUserAsync(User.GetUserId(), cancellationToken));

    /// <summary>
    /// Смена собственного пароля. Все сессии завершаются, в ответе — новая пара токенов.
    /// </summary>
    /// <param name="request">Текущий и новый пароль.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="400">Текущий пароль неверен или новый не соответствует требованиям.</response>
    /// <response code="401">Нет действующего access-токена.</response>
    [HttpPost("change-password")]
    [Authorize]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(AuthTokensResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<AuthTokensResponse>> ChangePassword(
        ChangePasswordRequest request,
        CancellationToken cancellationToken) =>
        Ok(await _authService.ChangePasswordAsync(User.GetUserId(), request, cancellationToken));
}
