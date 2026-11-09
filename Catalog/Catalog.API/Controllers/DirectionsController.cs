using Catalog.Application.Directions.Interfaces;
using Catalog.Contracts.Directions.Requests;
using Catalog.Contracts.Directions.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Web.Authorization;

namespace Catalog.API.Controllers;

/// <summary>
/// Направления медицины. Чтение открыто всем, изменение — менеджерам и администраторам.
/// </summary>
[ApiController]
[Route("api/directions")]
[Produces("application/json")]
[Authorize(Policy = AppPolicies.ContentManagement)]
public class DirectionsController : ControllerBase
{
    private readonly IDirectionService _directionService;
    private readonly IAuthorizationService _authorizationService;

    /// <summary>
    /// Создаёт контроллер направлений.
    /// </summary>
    public DirectionsController(IDirectionService directionService, IAuthorizationService authorizationService)
    {
        _directionService = directionService;
        _authorizationService = authorizationService;
    }

    /// <summary>
    /// Направления по порядку показа: число видимых услуг и минимальная цена — для карточек каталога.
    /// </summary>
    /// <param name="filter">includeInactive = true (со скрытыми) — только для менеджеров и администраторов.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IReadOnlyList<DirectionResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<IReadOnlyList<DirectionResponse>>> GetAll(
        [FromQuery] GetDirectionsRequest filter,
        CancellationToken cancellationToken)
    {
        if (filter.IncludeInactive && await ForbidUnlessManagerAsync() is { } denied)
        {
            return denied;
        }

        return Ok(await _directionService.GetAllAsync(filter, cancellationToken));
    }

    /// <summary>
    /// Страница направления на сайте: само направление и его видимые услуги.
    /// </summary>
    /// <param name="slug">Адрес страницы, например <c>kardiologiya</c>.</param>
    /// <param name="includeInactive">Со скрытыми услугами и для скрытого направления — только для менеджеров.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Направление не найдено или скрыто.</response>
    [HttpGet("by-slug/{slug}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(DirectionDetailsResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DirectionDetailsResponse>> GetBySlug(
        string slug,
        [FromQuery] bool includeInactive,
        CancellationToken cancellationToken)
    {
        if (includeInactive && await ForbidUnlessManagerAsync() is { } denied)
        {
            return denied;
        }

        return Ok(await _directionService.GetBySlugAsync(slug, includeInactive, cancellationToken));
    }

    /// <summary>
    /// Направления, привязанные к специальности (в том числе скрытые). Админка вызывает перед удалением
    /// специальности в сервисе врачей: если список не пуст, специальность удалять нельзя.
    /// </summary>
    /// <param name="specialtyId">Идентификатор специальности из сервиса врачей.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    [HttpGet("by-specialty/{specialtyId:int:min(1)}")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(IReadOnlyList<DirectionResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<DirectionResponse>>> GetBySpecialty(
        int specialtyId,
        CancellationToken cancellationToken) =>
        Ok(await _directionService.GetBySpecialtyAsync(specialtyId, cancellationToken));

    /// <summary>
    /// Направление со всеми услугами, включая скрытые (для администрирования).
    /// </summary>
    /// <param name="id">Идентификатор направления.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Направление не найдено.</response>
    [HttpGet("{id:int:min(1)}")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(DirectionDetailsResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DirectionDetailsResponse>> GetById(int id, CancellationToken cancellationToken) =>
        Ok(await _directionService.GetByIdAsync(id, cancellationToken));

    /// <summary>
    /// Добавляет направление. Адрес страницы без указания сформируется из названия.
    /// </summary>
    [HttpPost]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(DirectionDetailsResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<DirectionDetailsResponse>> Create(DirectionRequest request, CancellationToken cancellationToken)
    {
        var id = await _directionService.CreateAsync(request, cancellationToken);
        var created = await _directionService.GetByIdAsync(id, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id }, created);
    }

    /// <summary>
    /// Изменяет направление.
    /// </summary>
    [HttpPut("{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(DirectionDetailsResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<DirectionDetailsResponse>> Update(
        int id,
        DirectionRequest request,
        CancellationToken cancellationToken)
    {
        await _directionService.UpdateAsync(id, request, cancellationToken);
        return Ok(await _directionService.GetByIdAsync(id, cancellationToken));
    }

    /// <summary>
    /// Удаляет пустое направление. Если в нём есть услуги — 409 (направление можно скрыть).
    /// </summary>
    [HttpDelete("{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _directionService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }

    /// <summary>Скрытые записи видят только менеджеры и администраторы: иначе 401/403.</summary>
    private async Task<ActionResult?> ForbidUnlessManagerAsync()
    {
        var authorization = await _authorizationService.AuthorizeAsync(User, AppPolicies.ContentManagement);
        if (authorization.Succeeded)
        {
            return null;
        }

        return User.Identity?.IsAuthenticated == true ? Forbid() : Challenge();
    }
}
