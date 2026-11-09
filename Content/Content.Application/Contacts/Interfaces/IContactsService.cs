using Content.Contracts.Contacts;
using Shared.Application.Exceptions;

namespace Content.Application.Contacts.Interfaces;

/// <summary>
/// Контакты клиники: единый документ настроек сайта.
/// </summary>
public interface IContactsService
{
    /// <summary>
    /// Текущие контакты; пока их не сохраняли — значения по умолчанию.
    /// </summary>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    Task<ClinicInfo> GetAsync(CancellationToken cancellationToken = default);

    /// <summary>
    /// Проверяет, нормализует (обрезает пробелы, нумерует помещения, назначает главное) и сохраняет контакты.
    /// </summary>
    /// <param name="request">Новый документ контактов.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <returns>Сохранённый документ.</returns>
    /// <exception cref="ValidationException">Данные не прошли проверку.</exception>
    Task<ClinicInfo> SaveAsync(ClinicInfo request, CancellationToken cancellationToken = default);
}
