using Booking.API.RateLimiting;
using Booking.Application.Appointments.Interfaces;
using Booking.Contracts.Appointments.Requests;
using Booking.Contracts.Appointments.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Shared.Web.Authorization;

namespace Booking.API.Controllers;

/// <summary>
/// Записи на приём. Записаться может любой (с лимитами); просмотр и управление — менеджерам и администраторам.
/// </summary>
[ApiController]
[Route("api/appointments")]
[Produces("application/json")]
[Authorize(Policy = AppPolicies.ContentManagement)]
public class AppointmentsController : ControllerBase
{
    private readonly IAppointmentService _appointmentService;

    /// <summary>Создаёт контроллер записей.</summary>
    public AppointmentsController(IAppointmentService appointmentService)
    {
        _appointmentService = appointmentService;
    }

    /// <summary>
    /// Запись с сайта на время из GET /api/slots. Запись ждёт звонка менеджера.
    /// Лимиты: несколько попыток с IP за 10 минут, не больше 2 будущих записей на номер,
    /// одна запись к специалисту в день.
    /// </summary>
    /// <response code="409">Время уже занято или с устройства оформлено слишком много записей.</response>
    /// <response code="429">Слишком много запросов.</response>
    [HttpPost]
    [AllowAnonymous]
    [EnableRateLimiting(BookingRateLimitPolicy.Write)]
    [Consumes("application/json")]
    [ProducesResponseType(typeof(BookingConfirmationResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<BookingConfirmationResponse>> Book(BookAppointmentRequest request, CancellationToken cancellationToken)
    {
        var confirmation = await _appointmentService.BookAsync(request, HttpContext.Connection.RemoteIpAddress?.ToString(), cancellationToken);
        return StatusCode(StatusCodes.Status201Created, confirmation);
    }

    /// <summary>Запись, оформленная менеджером: любое свободное время в смене.</summary>
    /// <response code="409">Время занято.</response>
    [HttpPost("manual")]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(AppointmentResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AppointmentResponse>> CreateManual(AdminAppointmentRequest request, CancellationToken cancellationToken)
    {
        var created = await _appointmentService.CreateByAdminAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    /// <summary>Записи за период по времени приёма.</summary>
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(IReadOnlyList<AppointmentResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<IReadOnlyList<AppointmentResponse>>> GetAll([FromQuery] GetAppointmentsRequest filter, CancellationToken cancellationToken) =>
        Ok(await _appointmentService.GetAllAsync(filter, cancellationToken));

    /// <summary>Запись.</summary>
    /// <response code="404">Запись не найдена.</response>
    [HttpGet("{id:int:min(1)}")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(AppointmentResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<AppointmentResponse>> GetById(int id, CancellationToken cancellationToken) =>
        Ok(await _appointmentService.GetByIdAsync(id, cancellationToken));

    /// <summary>Подтверждает запись после звонка пациенту.</summary>
    /// <response code="404">Запись не найдена.</response>
    /// <response code="409">Запись отменена.</response>
    [HttpPost("{id:int:min(1)}/confirm")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(AppointmentResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AppointmentResponse>> Confirm(int id, CancellationToken cancellationToken) =>
        Ok(await _appointmentService.ConfirmAsync(id, cancellationToken));

    /// <summary>Отменяет запись; в ответе — люди из листа ожидания, которым подходит освободившееся время.</summary>
    /// <response code="404">Запись не найдена.</response>
    [HttpPost("{id:int:min(1)}/cancel")]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(CancelAppointmentResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CancelAppointmentResponse>> Cancel(int id, CancelAppointmentRequest request, CancellationToken cancellationToken) =>
        Ok(await _appointmentService.CancelAsync(id, request, cancellationToken));
}
