using Content.Application.Contacts.Interfaces;
using Content.Contracts.Contacts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Web.Authorization;

namespace Content.API.Controllers;

/// <summary>
/// Контакты клиники. Чтение открыто всем, изменение — менеджерам и администраторам.
/// </summary>
[ApiController]
[Route("api/contacts")]
[Produces("application/json")]
public class ContactsController : ControllerBase
{
    private readonly IContactsService _contactsService;

    /// <summary>
    /// Создаёт контроллер контактов.
    /// </summary>
    public ContactsController(IContactsService contactsService)
    {
        _contactsService = contactsService;
    }

    /// <summary>
    /// Контакты клиники: адрес, координаты, помещения с телефонами, соцсети. Пока их не меняли — значения по умолчанию.
    /// </summary>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ClinicInfo), StatusCodes.Status200OK)]
    public async Task<ActionResult<ClinicInfo>> Get(CancellationToken cancellationToken) =>
        Ok(await _contactsService.GetAsync(cancellationToken));

    /// <summary>
    /// Сохраняет контакты целиком. Идентификаторы помещений сервер не меняет: на них ссылаются кабинеты записи.
    /// </summary>
    /// <param name="request">Новый документ контактов.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <returns>Сохранённый документ: пробелы обрезаны, помещения пронумерованы, главное назначено.</returns>
    [HttpPut]
    [Authorize(Policy = AppPolicies.ClinicSetup)]
    [Consumes("application/json")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ClinicInfo), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ClinicInfo>> Save(ClinicInfo request, CancellationToken cancellationToken) =>
        Ok(await _contactsService.SaveAsync(request, cancellationToken));
}
