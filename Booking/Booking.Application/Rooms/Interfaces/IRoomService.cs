using Booking.Contracts.Rooms.Requests;
using Booking.Contracts.Rooms.Responses;

namespace Booking.Application.Rooms.Interfaces;

/// <summary>Кабинеты для расписания.</summary>
public interface IRoomService
{
    /// <summary>Кабинеты по помещениям и названиям.</summary>
    Task<IReadOnlyList<RoomResponse>> GetAllAsync(bool includeInactive, CancellationToken cancellationToken = default);

    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Кабинет не найден.</exception>
    Task<RoomResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <exception cref="Shared.Application.Exceptions.ConflictException">В помещении уже есть кабинет с таким названием.</exception>
    Task<int> CreateAsync(RoomRequest request, CancellationToken cancellationToken = default);

    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Кабинет не найден.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">В помещении уже есть кабинет с таким названием.</exception>
    Task UpdateAsync(int id, RoomRequest request, CancellationToken cancellationToken = default);

    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Кабинет не найден.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">Кабинет есть в расписании.</exception>
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
