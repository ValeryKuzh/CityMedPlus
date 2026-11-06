using Catalog.Application.Directions.Interfaces;
using Catalog.Contracts.PriceList;
using Microsoft.AspNetCore.Mvc;

namespace Catalog.API.Controllers;

/// <summary>
/// Прайс-лист для сайта: открыт всем.
/// </summary>
[ApiController]
[Route("api/price-list")]
[Produces("application/json")]
public class PriceListController : ControllerBase
{
    private readonly IDirectionService _directionService;

    /// <summary>
    /// Создаёт контроллер прайс-листа.
    /// </summary>
    public PriceListController(IDirectionService directionService)
    {
        _directionService = directionService;
    }

    /// <summary>
    /// Видимые направления по порядку, в каждом — видимые услуги по порядку. Пустые направления не попадают.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<PriceListGroupResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<PriceListGroupResponse>>> Get(CancellationToken cancellationToken) =>
        Ok(await _directionService.GetPriceListAsync(cancellationToken));
}
