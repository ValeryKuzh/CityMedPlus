using Booking.Application.References.Interfaces;
using Booking.Contracts.References;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Web.Authorization;

namespace Booking.API.Controllers;

/// <summary>
/// Что в записи на приём держится за специалистов и услуги других сервисов — менеджерам и администраторам.
/// Перед удалением специалиста или услуги спрашивают зависимости, затем очищают их здесь и удаляют в сервисе-владельце.
/// </summary>
[ApiController]
[Route("api/references")]
[Produces("application/json")]
[Authorize(Policy = AppPolicies.ContentManagement)]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
[ProducesResponseType(StatusCodes.Status403Forbidden)]
public class ReferencesController : ControllerBase
{
    private readonly IReferencesService _referencesService;

    /// <summary>Создаёт контроллер зависимостей.</summary>
    public ReferencesController(IReferencesService referencesService)
    {
        _referencesService = referencesService;
    }

    /// <summary>Смены, будущие записи, открытые заявки и кабинет специалиста.</summary>
    [HttpGet("doctor/{doctorId:int:min(1)}")]
    [ProducesResponseType(typeof(DoctorReferencesResponse), StatusCodes.Status200OK)]
    public async Task<ActionResult<DoctorReferencesResponse>> GetDoctor(int doctorId, CancellationToken cancellationToken) =>
        Ok(await _referencesService.GetDoctorAsync(doctorId, cancellationToken));

    /// <summary>
    /// Готовит удаление специалиста: удаляет его смены и закрепление кабинета, открытые заявки становятся «любой специалист».
    /// </summary>
    /// <response code="409">У специалиста есть действующие записи в будущем.</response>
    [HttpDelete("doctor/{doctorId:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CleanupDoctor(int doctorId, CancellationToken cancellationToken)
    {
        await _referencesService.CleanupDoctorAsync(doctorId, cancellationToken);
        return NoContent();
    }

    /// <summary>Открытые заявки, будущие и прошедшие записи на услугу.</summary>
    [HttpGet("service/{serviceId:int:min(1)}")]
    [ProducesResponseType(typeof(ServiceReferencesResponse), StatusCodes.Status200OK)]
    public async Task<ActionResult<ServiceReferencesResponse>> GetService(int serviceId, CancellationToken cancellationToken) =>
        Ok(await _referencesService.GetServiceAsync(serviceId, cancellationToken));

    /// <summary>Готовит удаление услуги: удаляет её открытые заявки; записи остаются как история.</summary>
    /// <response code="409">На услугу есть действующие записи в будущем.</response>
    [HttpDelete("service/{serviceId:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CleanupService(int serviceId, CancellationToken cancellationToken)
    {
        await _referencesService.CleanupServiceAsync(serviceId, cancellationToken);
        return NoContent();
    }
}
