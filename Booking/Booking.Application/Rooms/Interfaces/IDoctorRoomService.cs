using Booking.Contracts.Rooms.Requests;
using Booking.Contracts.Rooms.Responses;

namespace Booking.Application.Rooms.Interfaces;

/// <summary>Закреплённые кабинеты специалистов.</summary>
public interface IDoctorRoomService
{
    /// <summary>Все закрепления.</summary>
    Task<IReadOnlyList<DoctorRoomResponse>> GetAllAsync(CancellationToken cancellationToken = default);

    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Кабинет не закреплён.</exception>
    Task<DoctorRoomResponse> GetAsync(int doctorId, CancellationToken cancellationToken = default);

    /// <summary>Закрепляет (или меняет) кабинет; при MoveFutureShifts переносит будущие смены туда, где кабинет свободен.</summary>
    /// <exception cref="Shared.Application.Exceptions.ValidationException">Специалист или кабинет не найден, кабинет выключен.</exception>
    Task<DoctorRoomChangeResponse> AssignAsync(int doctorId, DoctorRoomRequest request, CancellationToken cancellationToken = default);

    /// <summary>Открепляет кабинет; смены не меняются.</summary>
    Task RemoveAsync(int doctorId, CancellationToken cancellationToken = default);
}
