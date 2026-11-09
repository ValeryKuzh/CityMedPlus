using Booking.Application.Rooms.Interfaces;
using Booking.Contracts.Rooms.Requests;
using Booking.Contracts.Rooms.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Web.Authorization;

namespace Booking.API.Controllers;

/// <summary>
/// Кабинеты для расписания — менеджерам и администраторам.
/// </summary>
[ApiController]
[Route("api/rooms")]
[Produces("application/json")]
[Authorize(Policy = AppPolicies.ContentManagement)]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
[ProducesResponseType(StatusCodes.Status403Forbidden)]
public class RoomsController : ControllerBase
{
    private readonly IRoomService _roomService;
    private readonly IDoctorRoomService _doctorRoomService;

    /// <summary>Создаёт контроллер кабинетов.</summary>
    public RoomsController(IRoomService roomService, IDoctorRoomService doctorRoomService)
    {
        _roomService = roomService;
        _doctorRoomService = doctorRoomService;
    }

    /// <summary>Кабинеты по помещениям.</summary>
    /// <param name="includeInactive">true — вместе с выключенными.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<RoomResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<RoomResponse>>> GetAll([FromQuery] bool includeInactive, CancellationToken cancellationToken) =>
        Ok(await _roomService.GetAllAsync(includeInactive, cancellationToken));

    /// <summary>Кабинет.</summary>
    /// <response code="404">Кабинет не найден.</response>
    [HttpGet("{id:int:min(1)}")]
    [ProducesResponseType(typeof(RoomResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<RoomResponse>> GetById(int id, CancellationToken cancellationToken) =>
        Ok(await _roomService.GetByIdAsync(id, cancellationToken));

    /// <summary>Добавляет кабинет.</summary>
    /// <response code="409">В помещении уже есть кабинет с таким названием.</response>
    [HttpPost]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(RoomResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<RoomResponse>> Create(RoomRequest request, CancellationToken cancellationToken)
    {
        var id = await _roomService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id }, await _roomService.GetByIdAsync(id, cancellationToken));
    }

    /// <summary>Изменяет кабинет.</summary>
    /// <response code="404">Кабинет не найден.</response>
    /// <response code="409">В помещении уже есть кабинет с таким названием.</response>
    [HttpPut("{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(RoomResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<RoomResponse>> Update(int id, RoomRequest request, CancellationToken cancellationToken)
    {
        await _roomService.UpdateAsync(id, request, cancellationToken);
        return Ok(await _roomService.GetByIdAsync(id, cancellationToken));
    }

    /// <summary>Удаляет кабинет, которого нет в расписании.</summary>
    /// <response code="404">Кабинет не найден.</response>
    /// <response code="409">Кабинет есть в расписании.</response>
    [HttpDelete("{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _roomService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }

    /// <summary>Закреплённые кабинеты всех специалистов.</summary>
    [HttpGet("assignments")]
    [ProducesResponseType(typeof(IReadOnlyList<DoctorRoomResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<DoctorRoomResponse>>> GetAssignments(CancellationToken cancellationToken) =>
        Ok(await _doctorRoomService.GetAllAsync(cancellationToken));

    /// <summary>Закреплённый кабинет специалиста.</summary>
    /// <response code="404">Кабинет не закреплён.</response>
    [HttpGet("assignments/{doctorId:int:min(1)}")]
    [ProducesResponseType(typeof(DoctorRoomResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DoctorRoomResponse>> GetAssignment(int doctorId, CancellationToken cancellationToken) =>
        Ok(await _doctorRoomService.GetAsync(doctorId, cancellationToken));

    /// <summary>Закрепляет кабинет за специалистом; по желанию переносит туда его будущие смены.</summary>
    /// <response code="400">Специалист или кабинет не найден, кабинет выключен.</response>
    [HttpPut("assignments/{doctorId:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(DoctorRoomChangeResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<DoctorRoomChangeResponse>> Assign(int doctorId, DoctorRoomRequest request, CancellationToken cancellationToken) =>
        Ok(await _doctorRoomService.AssignAsync(doctorId, request, cancellationToken));

    /// <summary>Открепляет кабинет; смены остаются как есть.</summary>
    [HttpDelete("assignments/{doctorId:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Unassign(int doctorId, CancellationToken cancellationToken)
    {
        await _doctorRoomService.RemoveAsync(doctorId, cancellationToken);
        return NoContent();
    }
}
