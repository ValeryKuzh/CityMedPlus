using Booking.Contracts.Shifts.Requests;
using Booking.Contracts.Shifts.Responses;

namespace Booking.Application.Shifts.Interfaces;

/// <summary>Расписание: смены специалистов по кабинетам.</summary>
public interface IShiftService
{
    /// <summary>Смены за период с загрузкой.</summary>
    /// <exception cref="Shared.Application.Exceptions.ValidationException">Период задан неверно или длиннее 62 дней.</exception>
    Task<IReadOnlyList<ShiftResponse>> GetAllAsync(GetShiftsRequest filter, CancellationToken cancellationToken = default);

    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Смена не найдена.</exception>
    Task<ShiftResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Создаёт смену (и её повторы на следующие недели).</summary>
    /// <exception cref="Shared.Application.Exceptions.ValidationException">Данные не прошли проверку.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">Специалист или кабинет в это время заняты.</exception>
    Task<IReadOnlyList<ShiftResponse>> CreateAsync(ShiftRequest request, CancellationToken cancellationToken = default);

    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Смена не найдена.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">Время занято или записи не помещаются в новую смену.</exception>
    Task UpdateAsync(int id, ShiftRequest request, CancellationToken cancellationToken = default);

    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Смена не найдена.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">В смене есть действующие записи.</exception>
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Копирует смены одной недели на другую, пропуская занятое время.</summary>
    /// <exception cref="Shared.Application.Exceptions.ValidationException">Сдвиг не кратен неделе.</exception>
    Task<CopyWeekResponse> CopyWeekAsync(CopyWeekRequest request, CancellationToken cancellationToken = default);
}
