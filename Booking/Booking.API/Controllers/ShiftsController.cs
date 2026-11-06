using Booking.Application.Shifts.Interfaces;
using Booking.Contracts.Shifts.Requests;
using Booking.Contracts.Shifts.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Web.Authorization;

namespace Booking.API.Controllers;

/// <summary>
/// Расписание: смены специалистов по кабинетам — менеджерам и администраторам.
/// </summary>
[ApiController]
[Route("api/shifts")]
[Produces("application/json")]
[Authorize(Policy = AppPolicies.ContentManagement)]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
[ProducesResponseType(StatusCodes.Status403Forbidden)]
public class ShiftsController : ControllerBase
{
    private readonly IShiftService _shiftService;

    /// <summary>Создаёт контроллер смен.</summary>
    public ShiftsController(IShiftService shiftService)
    {
        _shiftService = shiftService;
    }

    /// <summary>Смены за период с загрузкой (не длиннее 62 дней).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<ShiftResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<IReadOnlyList<ShiftResponse>>> GetAll([FromQuery] GetShiftsRequest filter, CancellationToken cancellationToken) =>
        Ok(await _shiftService.GetAllAsync(filter, cancellationToken));

    /// <summary>Создаёт смену и её повторы на следующие недели (RepeatWeeks).</summary>
    /// <response code="409">Специалист или кабинет в это время заняты.</response>
    [HttpPost]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(IReadOnlyList<ShiftResponse>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<IReadOnlyList<ShiftResponse>>> Create(ShiftRequest request, CancellationToken cancellationToken)
    {
        var created = await _shiftService.CreateAsync(request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, created);
    }

    /// <summary>Изменяет смену (записи должны поместиться в новое время).</summary>
    /// <response code="404">Смена не найдена.</response>
    /// <response code="409">Время занято или записи не помещаются.</response>
    [HttpPut("{id:int:min(1)}")]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(ShiftResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ShiftResponse>> Update(int id, ShiftRequest request, CancellationToken cancellationToken)
    {
        await _shiftService.UpdateAsync(id, request, cancellationToken);
        return Ok(await _shiftService.GetByIdAsync(id, cancellationToken));
    }

    /// <summary>Удаляет смену без действующих записей.</summary>
    /// <response code="404">Смена не найдена.</response>
    /// <response code="409">В смене есть записи.</response>
    [HttpDelete("{id:int:min(1)}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _shiftService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }

    /// <summary>Копирует смены недели на другую неделю; занятое время пропускается.</summary>
    [HttpPost("copy-week")]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(CopyWeekResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<CopyWeekResponse>> CopyWeek(CopyWeekRequest request, CancellationToken cancellationToken) =>
        Ok(await _shiftService.CopyWeekAsync(request, cancellationToken));
}
