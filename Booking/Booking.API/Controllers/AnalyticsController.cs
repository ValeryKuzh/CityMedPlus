using Booking.Application.Analytics.Interfaces;
using Booking.Contracts.Analytics.Requests;
using Booking.Contracts.Analytics.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Web.Authorization;

namespace Booking.API.Controllers;

/// <summary>
/// Аналитика для главной страницы админки.
/// </summary>
[ApiController]
[Route("api/analytics")]
[Produces("application/json")]
[Authorize(Policy = AppPolicies.ContentManagement)]
public class AnalyticsController : ControllerBase
{
    private readonly IAnalyticsService _analyticsService;

    /// <summary>Создаёт контроллер аналитики.</summary>
    public AnalyticsController(IAnalyticsService analyticsService)
    {
        _analyticsService = analyticsService;
    }

    /// <summary>
    /// Сводка за период: заявки, записи, загрузка смен, динамика по дням, специалистам и услугам.
    /// Даты — по времени клиники, включительно; по умолчанию последние 30 дней до сегодняшнего.
    /// </summary>
    [HttpGet("overview")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(AnalyticsOverviewResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<AnalyticsOverviewResponse>> GetOverview([FromQuery] GetAnalyticsOverviewRequest request, CancellationToken cancellationToken) =>
        Ok(await _analyticsService.GetOverviewAsync(request, cancellationToken));
}
