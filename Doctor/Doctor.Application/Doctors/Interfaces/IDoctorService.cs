using Doctor.Contracts.Doctors.Requests;
using Doctor.Contracts.Doctors.Responses;
using Shared.Application.Exceptions;

namespace Doctor.Application.Doctors.Interfaces;

/// <summary>
/// Сценарии работы с врачами.
/// </summary>
public interface IDoctorService
{
    /// <summary>
    /// Возвращает каталог врачей с краткой информацией, отсортированный по ФИО.
    /// По умолчанию — только активные.
    /// </summary>
    Task<IReadOnlyList<DoctorSummaryResponse>> GetDoctorsSummariesAsync(
        GetDoctorsRequest filter,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Возвращает полную информацию о враче (в том числе неактивном).
    /// </summary>
    /// <exception cref="NotFoundException">Врач не найден.</exception>
    Task<DoctorDetailsResponse> GetDoctorDetailsByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Создаёт врача и возвращает его идентификатор.</summary>
    /// <exception cref="ValidationException">Данные не прошли бизнес-проверку.</exception>
    Task<int> CreateAsync(CreateDoctorRequest request, CancellationToken cancellationToken = default);

    /// <summary>Полностью заменяет данные врача.</summary>
    /// <exception cref="NotFoundException">Врач не найден.</exception>
    /// <exception cref="ValidationException">Данные не прошли бизнес-проверку.</exception>
    Task UpdateAsync(int id, UpdateDoctorRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Удаляет врача из каталога: помечает неактивным, данные сохраняются.
    /// Повторный вызов не является ошибкой.
    /// </summary>
    /// <exception cref="NotFoundException">Врач не найден.</exception>
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Удаляет врача насовсем: карточку, связи со специальностями и фото из хранилища.
    /// Отменить нельзя — чтобы временно убрать врача с сайта, есть <see cref="DeleteAsync"/>.
    /// </summary>
    /// <exception cref="NotFoundException">Врач не найден.</exception>
    Task DeletePermanentlyAsync(int id, CancellationToken cancellationToken = default);
}
