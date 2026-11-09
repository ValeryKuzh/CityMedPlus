using Catalog.Application.MedicalServices.Interfaces;
using Catalog.Contracts.MedicalServices.Requests;
using Catalog.Contracts.MedicalServices.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Web.Authorization;

namespace Catalog.API.Controllers;

/// <summary>
/// Медицинские услуги с ценами. Чтение открыто всем, изменение — менеджерам и администраторам.
/// </summary>
[ApiController]
[Route("api/services")]
[Produces("application/json")]
[Authorize(Policy = AppPolicies.ContentManagement)]
public class MedicalServicesController : ControllerBase
{
    private readonly IMedicalServiceService _medicalServiceService;
    private readonly IAuthorizationService _authorizationService;

    /// <summary>
    /// Создаёт контроллер услуг.
    /// </summary>
    public MedicalServicesController(IMedicalServiceService medicalServiceService, IAuthorizationService authorizationService)
    {
        _medicalServiceService = medicalServiceService;
        _authorizationService = authorizationService;
    }

    /// <summary>
    /// Услуги в порядке прайс-листа: фильтр по направлению и поиск по названию услуги или направления.
    /// </summary>
    /// <param name="filter">includeInactive = true (со скрытыми) — только для менеджеров и администраторов.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IReadOnlyList<MedicalServiceResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<IReadOnlyList<MedicalServiceResponse>>> GetAll(
        [FromQuery] GetMedicalServicesRequest filter,
        CancellationToken cancellationToken)
    {
        if (filter.IncludeInactive)
        {
            var authorization = await _authorizationService.AuthorizeAsync(User, AppPolicies.ContentManagement);
            if (!authorization.Succeeded)
            {
                return User.Identity?.IsAuthenticated == true ? Forbid() : Challenge();
            }
        }

        return Ok(await _medicalServiceService.GetAllAsync(filter, cancellationToken));
    }

    /// <summary>
    /// Услуга, включая скрытую (для администрирования).
    /// </summary>
    /// <response code="404">Услуга не найдена.</response>
    [HttpGet("{id:int:min(1)}")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(MedicalServiceResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<MedicalServiceResponse>> GetById(int id, CancellationToken cancellationToken) =>
        Ok(await _medicalServiceService.GetByIdAsync(id, cancellationToken));

    /// <summary>
    /// Добавляет услугу.
    /// </summary>
    [HttpPost]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(MedicalServiceResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<MedicalServiceResponse>> Create(MedicalServiceRequest request, CancellationToken cancellationToken)
    {
        var id = await _medicalServiceService.CreateAsync(request, cancellationToken);
        var created = await _medicalServiceService.GetByIdAsync(id, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id }, created);
    }

    /// <summary>
    /// Изменяет услугу.
    /// </summary>
    [HttpPut("{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(MedicalServiceResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<MedicalServiceResponse>> Update(
        int id,
        MedicalServiceRequest request,
        CancellationToken cancellationToken)
    {
        await _medicalServiceService.UpdateAsync(id, request, cancellationToken);
        return Ok(await _medicalServiceService.GetByIdAsync(id, cancellationToken));
    }

    /// <summary>
    /// Удаляет услугу насовсем (чтобы временно убрать с сайта — скрыть через PUT с isActive = false).
    /// </summary>
    [HttpDelete("{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _medicalServiceService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
