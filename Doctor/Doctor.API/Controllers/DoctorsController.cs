using Doctor.Application.Doctors.Interfaces;
using Doctor.Application.Doctors.Photos;
using Doctor.Contracts.Doctors.Requests;
using Doctor.Contracts.Doctors.Responses;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Application.Exceptions;
using Shared.Web.Authorization;

namespace Doctor.API.Controllers;

/// <summary>
/// Врачи клиники. Чтение открыто всем, изменение — менеджерам и администраторам.
/// </summary>
[ApiController]
[Route("api/doctors")]
[Produces("application/json")]
public class DoctorsController : ControllerBase
{
    private readonly IDoctorService _doctorService;
    private readonly IDoctorPhotoService _photoService;
    private readonly IAuthorizationService _authorizationService;

    /// <summary>
    /// Создаёт контроллер врачей.
    /// </summary>
    public DoctorsController(
        IDoctorService doctorService,
        IDoctorPhotoService photoService,
        IAuthorizationService authorizationService)
    {
        _doctorService = doctorService;
        _photoService = photoService;
        _authorizationService = authorizationService;
    }

    /// <summary>
    /// Каталог врачей (краткая информация), отсортированный по ФИО.
    /// </summary>
    /// <param name="filter">
    /// Фильтры: специальность, поиск по тексту. includeInactive = true — только для менеджеров и администраторов.
    /// </param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="401">includeInactive = true без токена.</response>
    /// <response code="403">includeInactive = true без роли менеджера или администратора.</response>
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IReadOnlyList<DoctorSummaryResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<IReadOnlyList<DoctorSummaryResponse>>> GetAll(
        [FromQuery] GetDoctorsRequest filter,
        CancellationToken cancellationToken)
    {
        if (filter.IncludeInactive)
        {
            var authorization = await _authorizationService.AuthorizeAsync(User, AppPolicies.ContentManagement);
            if (!authorization.Succeeded)
            {
                return User.Identity?.IsAuthenticated == true ? Forbid() : Challenge();
            }
        }

        var result = await _doctorService.GetDoctorsSummariesAsync(filter, cancellationToken);
        return Ok(result);
    }

    /// <summary>
    /// Подробная информация о враче.
    /// </summary>
    /// <param name="id">Идентификатор врача.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Врач не найден.</response>
    [HttpGet("{id:int:min(1)}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(DoctorDetailsResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DoctorDetailsResponse>> GetById(int id, CancellationToken cancellationToken)
    {
        var result = await _doctorService.GetDoctorDetailsByIdAsync(id, cancellationToken);
        return Ok(result);
    }

    /// <summary>
    /// Добавляет врача.
    /// </summary>
    /// <param name="request">Данные врача.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <returns>Созданный врач; адрес ресурса — в заголовке Location.</returns>
    /// <response code="400">Данные не прошли проверку.</response>
    [HttpPost]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(DoctorDetailsResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<DoctorDetailsResponse>> Create(
        CreateDoctorRequest request,
        CancellationToken cancellationToken)
    {
        var id = await _doctorService.CreateAsync(request, cancellationToken);
        var created = await _doctorService.GetDoctorDetailsByIdAsync(id, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id }, created);
    }

    /// <summary>
    /// Полностью заменяет данные врача (специальности — тоже целиком).
    /// </summary>
    /// <param name="id">Идентификатор врача.</param>
    /// <param name="request">Новые данные врача.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="400">Данные не прошли проверку.</response>
    /// <response code="404">Врач не найден.</response>
    [HttpPut("{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(DoctorDetailsResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DoctorDetailsResponse>> Update(
        int id,
        UpdateDoctorRequest request,
        CancellationToken cancellationToken)
    {
        await _doctorService.UpdateAsync(id, request, cancellationToken);
        return Ok(await _doctorService.GetDoctorDetailsByIdAsync(id, cancellationToken));
    }

    /// <summary>
    /// Убирает врача из каталога (помечает неактивным, данные сохраняются).
    /// Вернуть врача можно через PUT с isActive = true.
    /// </summary>
    /// <param name="id">Идентификатор врача.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Врач не найден.</response>
    [HttpDelete("{id:int:min(1)}")]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await _doctorService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }

    /// <summary>
    /// Удаляет врача насовсем: карточку, связи со специальностями и фото. Отменить нельзя.
    /// Чтобы временно убрать врача с сайта, используйте DELETE /api/doctors/{id}.
    /// </summary>
    /// <param name="id">Идентификатор врача.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Врач не найден.</response>
    [HttpDelete("{id:int:min(1)}/permanent")]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeletePermanently(int id, CancellationToken cancellationToken)
    {
        await _doctorService.DeletePermanentlyAsync(id, cancellationToken);
        return NoContent();
    }

    /// <summary>
    /// Загружает фото врача (JPEG, PNG или WebP до 5 МБ) и ставит его в карточку.
    /// Прежнее фото из хранилища удаляется.
    /// </summary>
    /// <param name="id">Идентификатор врача.</param>
    /// <param name="file">Файл изображения (поле формы <c>file</c>).</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="400">Файл не передан, пустой, слишком большой или не изображение.</response>
    /// <response code="404">Врач не найден.</response>
    [HttpPost("{id:int:min(1)}/photo")]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(DoctorPhotoRules.MaxRequestSizeBytes)]
    [RequestFormLimits(MultipartBodyLengthLimit = DoctorPhotoRules.MaxRequestSizeBytes)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(DoctorDetailsResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DoctorDetailsResponse>> UploadPhoto(
        int id,
        IFormFile? file,
        CancellationToken cancellationToken)
    {
        // Без файла ASP.NET передаёт null, не добавляя ошибку модели, — проверяем сами
        if (file is null)
        {
            throw new ValidationException(DoctorPhotoRules.FormFieldName, "Выберите файл изображения.");
        }

        await using var stream = file.OpenReadStream();
        await _photoService.SetPhotoAsync(id, stream, cancellationToken);
        return Ok(await _doctorService.GetDoctorDetailsByIdAsync(id, cancellationToken));
    }

    /// <summary>
    /// Убирает фото врача — на сайте будут показаны инициалы.
    /// </summary>
    /// <param name="id">Идентификатор врача.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <response code="404">Врач не найден.</response>
    [HttpDelete("{id:int:min(1)}/photo")]
    [Authorize(Policy = AppPolicies.ContentManagement)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeletePhoto(int id, CancellationToken cancellationToken)
    {
        await _photoService.RemovePhotoAsync(id, cancellationToken);
        return NoContent();
    }
}
