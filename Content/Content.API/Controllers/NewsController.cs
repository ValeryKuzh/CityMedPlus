using Content.Application.News.Covers;
using Content.Application.News.Interfaces;
using Content.Contracts.News.Requests;
using Content.Contracts.News.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Application.Exceptions;
using Shared.Web.Authorization;

namespace Content.API.Controllers;

/// <summary>
/// Новости клиники. Чтение опубликованных открыто всем, управление — менеджерам и администраторам.
/// </summary>
[ApiController]
[Route("api/news")]
[Produces("application/json")]
public class NewsController : ControllerBase
{
    private readonly INewsService _newsService;
    private readonly INewsCoverService _coverService;

    /// <summary>
    /// Создаёт контроллер новостей.
    /// </summary>
    public NewsController(INewsService newsService, INewsCoverService coverService)
    {
        _newsService = newsService;
        _coverService = coverService;
    }

    /// <summary>
    /// Опубликованные новости, новые сверху, постранично.
    /// </summary>
    /// <param name="request">page (с 1) и pageSize (до 50, по умолчанию 12).</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(NewsPageResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<NewsPageResponse>> GetPage([FromQuery] GetNewsRequest request, CancellationToken cancellationToken) =>
        Ok(await _newsService.GetPageAsync(request, cancellationToken));

    /// <summary>
    /// Опубликованная новость по идентификатору.
    /// </summary>
    /// <param name="id">Идентификатор новости.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Новости нет или она не опубликована.</response>
    [HttpGet("{id:int:min(1)}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(NewsDetailsResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<NewsDetailsResponse>> GetById(int id, CancellationToken cancellationToken) =>
        Ok(await _newsService.GetByIdAsync(id, cancellationToken));

    /// <summary>
    /// Все новости, включая черновики: недавно изменённые сверху.
    /// </summary>
    /// <param name="filter">status: all (по умолчанию), published или draft.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    [HttpGet("manage")]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(IReadOnlyList<NewsManageItemResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<NewsManageItemResponse>>> GetManaged(
        [FromQuery] GetManagedNewsRequest filter,
        CancellationToken cancellationToken) =>
        Ok(await _newsService.GetManagedAsync(filter, cancellationToken));

    /// <summary>
    /// Новость для редактирования, с текстом.
    /// </summary>
    /// <param name="id">Идентификатор новости.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Новость не найдена.</response>
    [HttpGet("manage/{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(NewsManageDetailsResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<NewsManageDetailsResponse>> GetManagedById(int id, CancellationToken cancellationToken) =>
        Ok(await _newsService.GetManagedByIdAsync(id, cancellationToken));

    /// <summary>
    /// Создаёт новость.
    /// </summary>
    [HttpPost]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(CreatedNewsResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<CreatedNewsResponse>> Create(NewsRequest request, CancellationToken cancellationToken)
    {
        var id = await _newsService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetManagedById), new { id }, new CreatedNewsResponse { Id = id });
    }

    /// <summary>
    /// Изменяет новость.
    /// </summary>
    [HttpPut("{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Update(int id, NewsRequest request, CancellationToken cancellationToken)
    {
        await _newsService.UpdateAsync(id, request, cancellationToken);
        return NoContent();
    }

    /// <summary>
    /// Удаляет новость вместе с файлом обложки.
    /// </summary>
    [HttpDelete("{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _newsService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }

    /// <summary>
    /// Загружает обложку новости (JPEG, PNG или WebP до 5 МБ); прежняя обложка удаляется из хранилища.
    /// </summary>
    /// <param name="id">Идентификатор новости.</param>
    /// <param name="file">Файл в поле формы <c>file</c>.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="400">Файл не передан, пустой, слишком большой или не изображение.</response>
    /// <response code="404">Новость не найдена.</response>
    [HttpPost("{id:int:min(1)}/cover")]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(NewsCoverRules.MaxRequestSizeBytes)]
    [RequestFormLimits(MultipartBodyLengthLimit = NewsCoverRules.MaxRequestSizeBytes)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(NewsCoverResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<NewsCoverResponse>> UploadCover(int id, IFormFile? file, CancellationToken cancellationToken)
    {
        // Без файла ASP.NET передаёт null, не добавляя ошибку модели, — проверяем сами
        if (file is null)
        {
            throw new ValidationException(NewsCoverRules.FormFieldName, "Выберите файл изображения.");
        }

        await using var stream = file.OpenReadStream();
        var coverUrl = await _coverService.SetCoverAsync(id, stream, cancellationToken);
        return Ok(new NewsCoverResponse { CoverUrl = coverUrl });
    }

    /// <summary>
    /// Убирает обложку новости; файл удаляется из хранилища.
    /// </summary>
    /// <response code="404">Новость не найдена.</response>
    [HttpDelete("{id:int:min(1)}/cover")]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteCover(int id, CancellationToken cancellationToken)
    {
        await _coverService.RemoveCoverAsync(id, cancellationToken);
        return NoContent();
    }
}
