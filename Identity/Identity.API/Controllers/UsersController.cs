using Identity.Application.Users.Interfaces;
using Identity.Contracts.Users.Requests;
using Identity.Contracts.Users.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Web.Authorization;

namespace Identity.API.Controllers;

/// <summary>
/// Учётные записи сотрудников. Только для администраторов.
/// </summary>
[ApiController]
[Route("api/users")]
[Produces("application/json")]
[Authorize(Policy = AppPolicies.UserManagement)]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
[ProducesResponseType(StatusCodes.Status403Forbidden)]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    /// <summary>
    /// Создаёт контроллер пользователей.
    /// </summary>
    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    /// <summary>
    /// Все сотрудники: сначала активные, затем по ФИО.
    /// </summary>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<UserResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<UserResponse>>> GetAll(CancellationToken cancellationToken) =>
        Ok(await _userService.GetAllAsync(cancellationToken));

    /// <summary>
    /// Сотрудник по идентификатору.
    /// </summary>
    /// <param name="id">Идентификатор пользователя.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Пользователь не найден.</response>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(UserResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<UserResponse>> GetById(Guid id, CancellationToken cancellationToken) =>
        Ok(await _userService.GetByIdAsync(id, cancellationToken));

    /// <summary>
    /// Создаёт учётную запись сотрудника.
    /// </summary>
    /// <param name="request">Данные сотрудника и начальный пароль.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="400">Данные не прошли проверку.</response>
    /// <response code="409">Email уже занят.</response>
    [HttpPost]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(UserResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<UserResponse>> Create(CreateUserRequest request, CancellationToken cancellationToken)
    {
        var id = await _userService.CreateAsync(request, cancellationToken);
        var created = await _userService.GetByIdAsync(id, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id }, created);
    }

    /// <summary>
    /// Изменяет учётную запись. При смене роли или отключении все сессии пользователя завершаются.
    /// </summary>
    /// <param name="id">Идентификатор пользователя.</param>
    /// <param name="request">Новые данные.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="400">Данные не прошли проверку.</response>
    /// <response code="404">Пользователь не найден.</response>
    /// <response code="409">Email занят, попытка лишить прав себя или последнего администратора.</response>
    [HttpPut("{id:guid}")]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(UserResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<UserResponse>> Update(
        Guid id,
        UpdateUserRequest request,
        CancellationToken cancellationToken)
    {
        await _userService.UpdateAsync(id, request, User.GetUserId(), cancellationToken);
        return Ok(await _userService.GetByIdAsync(id, cancellationToken));
    }

    /// <summary>
    /// Устанавливает сотруднику новый пароль, снимает блокировку входа и завершает все его сессии.
    /// </summary>
    /// <param name="id">Идентификатор пользователя.</param>
    /// <param name="request">Новый пароль.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="400">Пароль не соответствует требованиям.</response>
    /// <response code="404">Пользователь не найден.</response>
    [HttpPost("{id:guid}/reset-password")]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ResetPassword(
        Guid id,
        ResetPasswordRequest request,
        CancellationToken cancellationToken)
    {
        await _userService.ResetPasswordAsync(id, request, cancellationToken);
        return NoContent();
    }

    /// <summary>
    /// Снимает блокировку входа после серии неудачных попыток.
    /// </summary>
    /// <param name="id">Идентификатор пользователя.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Пользователь не найден.</response>
    [HttpPost("{id:guid}/unlock")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Unlock(Guid id, CancellationToken cancellationToken)
    {
        await _userService.UnlockAsync(id, cancellationToken);
        return NoContent();
    }

    /// <summary>
    /// Отключает учётную запись (данные сохраняются) и завершает все сессии.
    /// Включить обратно можно через PUT с isActive = true.
    /// </summary>
    /// <param name="id">Идентификатор пользователя.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Пользователь не найден.</response>
    /// <response code="409">Попытка отключить себя или последнего администратора.</response>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Deactivate(Guid id, CancellationToken cancellationToken)
    {
        await _userService.DeactivateAsync(id, User.GetUserId(), cancellationToken);
        return NoContent();
    }
}
