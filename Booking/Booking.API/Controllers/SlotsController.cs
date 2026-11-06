using Booking.API.RateLimiting;
using Booking.Application.Slots.Interfaces;
using Booking.Contracts.Slots.Requests;
using Booking.Contracts.Slots.Responses;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Booking.API.Controllers;

/// <summary>
/// Свободное время для онлайн-записи — открыто всем.
/// </summary>
[ApiController]
[Route("api/slots")]
[Produces("application/json")]
public class SlotsController : ControllerBase
{
    private readonly ISlotService _slotService;

    /// <summary>Создаёт контроллер свободного времени.</summary>
    public SlotsController(ISlotService slotService)
    {
        _slotService = slotService;
    }

    /// <summary>
    /// Время, на которое можно записаться на услугу. Предлагается только время, которое не оставляет
    /// в расписании специалиста промежутков, которые нечем заполнить.
    /// </summary>
    /// <response code="429">Слишком много запросов.</response>
    [HttpGet]
    [EnableRateLimiting(BookingRateLimitPolicy.Read)]
    [ProducesResponseType(typeof(IReadOnlyList<SlotResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<IReadOnlyList<SlotResponse>>> GetAvailable([FromQuery] GetSlotsRequest request, CancellationToken cancellationToken) =>
        Ok(await _slotService.GetAvailableAsync(request, cancellationToken));
}
