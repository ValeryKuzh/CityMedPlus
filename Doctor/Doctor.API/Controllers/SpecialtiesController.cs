using Doctor.Application.Specialties.Interfaces;
using Doctor.Contracts.Specialties.Requests;
using Doctor.Contracts.Specialties.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Web.Authorization;

namespace Doctor.API.Controllers;

/// <summary>
/// Справочник специальностей врачей. Чтение открыто всем, изменение — менеджерам и администраторам.
/// </summary>
[ApiController]
[Route("api/specialties")]
[Produces("application/json")]
[Authorize(Policy = AppPolicies.ContentManagement)]
public class SpecialtiesController : ControllerBase
{
    private readonly ISpecialtyService _specialtyService;

    /// <summary>
    /// Создаёт контроллер специальностей.
    /// </summary>
    public SpecialtiesController(ISpecialtyService specialtyService)
    {
        _specialtyService = specialtyService;
    }

    /// <summary>
    /// Все специальности по алфавиту.
    /// </summary>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IReadOnlyList<SpecialtyResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<SpecialtyResponse>>> GetAll(CancellationToken cancellationToken) =>
        Ok(await _specialtyService.GetAllAsync(cancellationToken));

    /// <summary>
    /// Специальность по идентификатору.
    /// </summary>
    /// <param name="id">Идентификатор специальности.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Специальность не найдена.</response>
    [HttpGet("{id:int:min(1)}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(SpecialtyResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<SpecialtyResponse>> GetById(int id, CancellationToken cancellationToken) =>
        Ok(await _specialtyService.GetByIdAsync(id, cancellationToken));

    /// <summary>
    /// Добавляет специальность.
    /// </summary>
    /// <param name="request">Данные специальности.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="400">Данные не прошли проверку.</response>
    /// <response code="409">Специальность с таким названием уже есть.</response>
    [HttpPost]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(SpecialtyResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<SpecialtyResponse>> Create(SpecialtyRequest request, CancellationToken cancellationToken)
    {
        var id = await _specialtyService.CreateAsync(request, cancellationToken);
        var created = await _specialtyService.GetByIdAsync(id, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id }, created);
    }

    /// <summary>
    /// Изменяет специальность.
    /// </summary>
    /// <param name="id">Идентификатор специальности.</param>
    /// <param name="request">Новые данные.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Специальность не найдена.</response>
    /// <response code="409">Другая специальность с таким названием уже есть.</response>
    [HttpPut("{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(SpecialtyResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<SpecialtyResponse>> Update(
        int id,
        SpecialtyRequest request,
        CancellationToken cancellationToken)
    {
        await _specialtyService.UpdateAsync(id, request, cancellationToken);
        return Ok(await _specialtyService.GetByIdAsync(id, cancellationToken));
    }

    /// <summary>
    /// Удаляет специальность, если она не назначена ни одному врачу.
    /// </summary>
    /// <param name="id">Идентификатор специальности.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Специальность не найдена.</response>
    /// <response code="409">Специальность назначена врачам.</response>
    [HttpDelete("{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _specialtyService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
