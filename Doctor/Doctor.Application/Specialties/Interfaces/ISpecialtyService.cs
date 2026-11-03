using Doctor.Contracts.Specialties.Requests;
using Doctor.Contracts.Specialties.Responses;
using Shared.Application.Exceptions;

namespace Doctor.Application.Specialties.Interfaces;

/// <summary>
/// Сценарии работы со справочником специальностей.
/// </summary>
public interface ISpecialtyService
{
    /// <summary>Возвращает все специальности по алфавиту.</summary>
    Task<IReadOnlyList<SpecialtyResponse>> GetAllAsync(CancellationToken cancellationToken = default);

    /// <summary>Возвращает специальность по идентификатору.</summary>
    /// <exception cref="NotFoundException">Специальность не найдена.</exception>
    Task<SpecialtyResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Создаёт специальность и возвращает её идентификатор.</summary>
    /// <exception cref="ConflictException">Специальность с таким названием уже есть.</exception>
    Task<int> CreateAsync(SpecialtyRequest request, CancellationToken cancellationToken = default);

    /// <summary>Изменяет специальность.</summary>
    /// <exception cref="NotFoundException">Специальность не найдена.</exception>
    /// <exception cref="ConflictException">Другая специальность с таким названием уже есть.</exception>
    Task UpdateAsync(int id, SpecialtyRequest request, CancellationToken cancellationToken = default);

    /// <summary>Удаляет специальность, если она не назначена ни одному врачу.</summary>
    /// <exception cref="NotFoundException">Специальность не найдена.</exception>
    /// <exception cref="ConflictException">Специальность назначена врачам.</exception>
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
