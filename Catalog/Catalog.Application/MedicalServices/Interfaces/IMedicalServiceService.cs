using Catalog.Contracts.MedicalServices.Requests;
using Catalog.Contracts.MedicalServices.Responses;
using Shared.Application.Exceptions;

namespace Catalog.Application.MedicalServices.Interfaces;

/// <summary>
/// Медицинские услуги с ценами.
/// </summary>
public interface IMedicalServiceService
{
    /// <summary>Услуги в порядке прайс-листа, с фильтром по направлению и поиском.</summary>
    Task<IReadOnlyList<MedicalServiceResponse>> GetAllAsync(GetMedicalServicesRequest filter, CancellationToken cancellationToken = default);

    /// <exception cref="NotFoundException">Услуга не найдена.</exception>
    Task<MedicalServiceResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <exception cref="ValidationException">Пустое название или несуществующее направление.</exception>
    Task<int> CreateAsync(MedicalServiceRequest request, CancellationToken cancellationToken = default);

    /// <exception cref="NotFoundException">Услуга не найдена.</exception>
    /// <exception cref="ValidationException">Пустое название или несуществующее направление.</exception>
    Task UpdateAsync(int id, MedicalServiceRequest request, CancellationToken cancellationToken = default);

    /// <summary>Удаляет услугу насовсем. Чтобы временно убрать с сайта — скрыть (IsActive = false).</summary>
    /// <exception cref="NotFoundException">Услуга не найдена.</exception>
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
