using Booking.Contracts.References;

namespace Booking.Application.References.Interfaces;

/// <summary>
/// Зависимости от специалистов и услуг других сервисов. Между базами нет внешних ключей,
/// поэтому перед удалением специалиста или услуги отсюда узнают, что за ними числится, и очищают хвосты.
/// </summary>
public interface IReferencesService
{
    /// <summary>Смены, записи, заявки и кабинет, связанные со специалистом.</summary>
    Task<DoctorReferencesResponse> GetDoctorAsync(int doctorId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Готовит удаление специалиста: удаляет его смены и закрепление кабинета, открытые заявки превращает в «любой специалист».
    /// Записи остаются как история. Повторный вызов ничего не меняет.
    /// </summary>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">У специалиста есть действующие записи в будущем.</exception>
    Task CleanupDoctorAsync(int doctorId, CancellationToken cancellationToken = default);

    /// <summary>Заявки и записи, связанные с услугой.</summary>
    Task<ServiceReferencesResponse> GetServiceAsync(int serviceId, CancellationToken cancellationToken = default);

    /// <summary>
    /// Готовит удаление услуги: удаляет её открытые заявки. Записи и закрытые заявки остаются с названием услуги.
    /// Повторный вызов ничего не меняет.
    /// </summary>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">На услугу есть действующие записи в будущем.</exception>
    Task CleanupServiceAsync(int serviceId, CancellationToken cancellationToken = default);
}
