using Content.Application.Pages.Interfaces;
using Content.Contracts.Pages;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Web.Authorization;

namespace Content.API.Controllers;

/// <summary>
/// Информационные страницы сайта «О центре» и «ДМС». Чтение открыто всем, изменение — администратору.
/// </summary>
[ApiController]
[Route("api/pages")]
[Produces("application/json")]
public class PagesController : ControllerBase
{
    private readonly IPagesService _pagesService;

    /// <summary>
    /// Создаёт контроллер страниц.
    /// </summary>
    public PagesController(IPagesService pagesService)
    {
        _pagesService = pagesService;
    }

    /// <summary>Страница «О центре»; пока её не меняли — текст по умолчанию.</summary>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    [HttpGet("about")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AboutPage), StatusCodes.Status200OK)]
    public async Task<ActionResult<AboutPage>> GetAbout(CancellationToken cancellationToken) =>
        Ok(await _pagesService.GetAboutAsync(cancellationToken));

    /// <summary>Страница «ДМС»: текст и список страховых компаний; пока её не меняли — текст по умолчанию.</summary>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    [HttpGet("insurance")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(InsurancePage), StatusCodes.Status200OK)]
    public async Task<ActionResult<InsurancePage>> GetInsurance(CancellationToken cancellationToken) =>
        Ok(await _pagesService.GetInsuranceAsync(cancellationToken));

    /// <summary>Сохраняет страницу «О центре» целиком.</summary>
    /// <param name="request">Новое содержимое страницы.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <returns>Сохранённая страница: пробелы обрезаны.</returns>
    [HttpPut("about")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(AboutPage), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<AboutPage>> SaveAbout(AboutPage request, CancellationToken cancellationToken) =>
        Ok(await _pagesService.SaveAboutAsync(request, cancellationToken));

    /// <summary>Сохраняет страницу «ДМС» целиком.</summary>
    /// <param name="request">Новое содержимое страницы.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <returns>Сохранённая страница: пробелы обрезаны.</returns>
    [HttpPut("insurance")]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(InsurancePage), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<InsurancePage>> SaveInsurance(InsurancePage request, CancellationToken cancellationToken) =>
        Ok(await _pagesService.SaveInsuranceAsync(request, cancellationToken));
}
