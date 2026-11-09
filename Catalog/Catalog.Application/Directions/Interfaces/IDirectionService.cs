using Catalog.Contracts.Directions.Requests;
using Catalog.Contracts.Directions.Responses;
using Catalog.Contracts.PriceList;
using Shared.Application.Exceptions;

namespace Catalog.Application.Directions.Interfaces;

/// <summary>
/// Направления медицины и прайс-лист по ним.
/// </summary>
public interface IDirectionService
{
    /// <summary>Направления по порядку показа; счётчик и минимальная цена — по видимым услугам.</summary>
    Task<IReadOnlyList<DirectionResponse>> GetAllAsync(GetDirectionsRequest filter, CancellationToken cancellationToken = default);

    /// <summary>
    /// Направления, привязанные к специальности (включая скрытые): админка проверяет их
    /// перед удалением специальности, ссылка между сервисами — только по идентификатору.
    /// </summary>
    Task<IReadOnlyList<DirectionResponse>> GetBySpecialtyAsync(int specialtyId, CancellationToken cancellationToken = default);

    /// <summary>Направление со всеми услугами, включая скрытые (для администрирования).</summary>
    /// <exception cref="NotFoundException">Направление не найдено.</exception>
    Task<DirectionDetailsResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Страница направления на сайте: только видимые услуги, если не <paramref name="includeInactive"/>.</summary>
    /// <exception cref="NotFoundException">Направление не найдено или скрыто.</exception>
    Task<DirectionDetailsResponse> GetBySlugAsync(string slug, bool includeInactive, CancellationToken cancellationToken = default);

    /// <summary>Прайс-лист: видимые направления с видимыми услугами.</summary>
    Task<IReadOnlyList<PriceListGroupResponse>> GetPriceListAsync(CancellationToken cancellationToken = default);

    /// <exception cref="ValidationException">Пустое название или неверный адрес страницы.</exception>
    /// <exception cref="ConflictException">Название или адрес страницы уже заняты.</exception>
    Task<int> CreateAsync(DirectionRequest request, CancellationToken cancellationToken = default);

    /// <exception cref="NotFoundException">Направление не найдено.</exception>
    /// <exception cref="ValidationException">Пустое название или неверный адрес страницы.</exception>
    /// <exception cref="ConflictException">Название или адрес страницы уже заняты.</exception>
    Task UpdateAsync(int id, DirectionRequest request, CancellationToken cancellationToken = default);

    /// <summary>Удаляет пустое направление. С услугами — нельзя (их можно скрыть вместе с направлением).</summary>
    /// <exception cref="NotFoundException">Направление не найдено.</exception>
    /// <exception cref="ConflictException">В направлении есть услуги.</exception>
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
