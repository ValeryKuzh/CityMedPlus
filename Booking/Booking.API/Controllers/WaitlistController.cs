using Booking.API.RateLimiting;
using Booking.Application.Waitlist.Interfaces;
using Booking.Contracts.Appointments.Responses;
using Booking.Contracts.Waitlist.Requests;
using Booking.Contracts.Waitlist.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Shared.Web.Authorization;

namespace Booking.API.Controllers;

/// <summary>
/// Заявки на запись. Оставить заявку может любой (с лимитами); работа с заявками — менеджерам и администраторам.
/// </summary>
[ApiController]
[Route("api/waitlist")]
[Produces("application/json")]
[Authorize(Policy = AppPolicies.ContentManagement)]
public class WaitlistController : ControllerBase
{
    private readonly IWaitlistService _waitlistService;

    /// <summary>Создаёт контроллер заявок.</summary>
    public WaitlistController(IWaitlistService waitlistService)
    {
        _waitlistService = waitlistService;
    }

    /// <summary>Заявка на запись с сайта: даты и часть дня, перезвонит администратор (не больше 3 открытых на номер).</summary>
    /// <response code="429">Слишком много запросов.</response>
    [HttpPost]
    [AllowAnonymous]
    [EnableRateLimiting(BookingRateLimitPolicy.Write)]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(WaitlistJoinedResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<WaitlistJoinedResponse>> Join(JoinWaitlistRequest request, CancellationToken cancellationToken)
    {
        var joined = await _waitlistService.JoinAsync(request, HttpContext.Connection.RemoteIpAddress?.ToString(), cancellationToken);
        return StatusCode(StatusCodes.Status201Created, joined);
    }

    /// <summary>Заявки (по умолчанию новые) с подходящим свободным временем.</summary>
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(IReadOnlyList<WaitlistEntryResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<WaitlistEntryResponse>>> GetAll([FromQuery] GetWaitlistRequest filter, CancellationToken cancellationToken) =>
        Ok(await _waitlistService.GetAllAsync(filter, cancellationToken));

    /// <summary>Записывает пациента по заявке и закрывает её.</summary>
    /// <response code="404">Заявка не найдена.</response>
    /// <response code="409">Заявка закрыта или время занято.</response>
    [HttpPost("{id:int:min(1)}/book")]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(AppointmentResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AppointmentResponse>> Book(int id, BookFromWaitlistRequest request, CancellationToken cancellationToken) =>
        Ok(await _waitlistService.BookAsync(id, request, cancellationToken));

    /// <summary>Закрывает заявку без записи или возвращает её в работу.</summary>
    /// <response code="404">Заявка не найдена.</response>
    [HttpPut("{id:int:min(1)}/status")]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateStatus(int id, UpdateWaitlistStatusRequest request, CancellationToken cancellationToken)
    {
        await _waitlistService.UpdateStatusAsync(id, request, cancellationToken);
        return NoContent();
    }

    /// <summary>Удаляет закрытую заявку (записанную или отменённую).</summary>
    /// <response code="404">Заявка не найдена.</response>
    /// <response code="409">Заявка ещё открыта — сначала закройте её.</response>
    [HttpDelete("{id:int:min(1)}")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _waitlistService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
