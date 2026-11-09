using Booking.API.RateLimiting;
using Booking.Application.Availability.Interfaces;
using Booking.Contracts.Availability;
using Booking.Contracts.Availability.Requests;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Booking.API.Controllers;

/// <summary>
/// Примерная загрузка специалиста по дням для сайта. Открыта всем: отдаёт только категорию дня, без времени приёмов и данных пациентов.
/// </summary>
[ApiController]
[Route("api/availability")]
[Produces("application/json")]
[AllowAnonymous]
public class AvailabilityController : ControllerBase
{
    private readonly IAvailabilityService _availabilityService;

    /// <summary>Создаёт контроллер загрузки специалистов.</summary>
    public AvailabilityController(IAvailabilityService availabilityService)
    {
        _availabilityService = availabilityService;
    }

    /// <summary>По одному элементу на день периода: нет приёма, свободно, мало времени или занято.</summary>
    /// <response code="429">Слишком много запросов.</response>
    [HttpGet]
    [EnableRateLimiting(BookingRateLimitPolicy.Read)]
    [ProducesResponseType(typeof(IReadOnlyList<DayAvailabilityResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<IReadOnlyList<DayAvailabilityResponse>>> Get([FromQuery] GetAvailabilityRequest request, CancellationToken cancellationToken) =>
        Ok(await _availabilityService.GetAsync(request, cancellationToken));
}
