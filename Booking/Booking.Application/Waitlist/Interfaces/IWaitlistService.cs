using Booking.Contracts.Appointments.Responses;
using Booking.Contracts.Waitlist.Requests;
using Booking.Contracts.Waitlist.Responses;

namespace Booking.Application.Waitlist.Interfaces;

/// <summary>Заявки пациентов с сайта.</summary>
public interface IWaitlistService
{
    /// <summary>Заявка с сайта: в пределах лимита на номер.</summary>
    /// <exception cref="Shared.Application.Exceptions.ValidationException">Данные неверны или превышен лимит.</exception>
    Task<WaitlistJoinedResponse> JoinAsync(JoinWaitlistRequest request, string? clientIp, CancellationToken cancellationToken = default);

    /// <summary>Заявки; у активных — ближайшее подходящее свободное время.</summary>
    Task<IReadOnlyList<WaitlistEntryResponse>> GetAllAsync(GetWaitlistRequest filter, CancellationToken cancellationToken = default);

    /// <summary>Записывает пациента по заявке и закрывает её.</summary>
    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Заявка не найдена.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">Заявка не активна или время занято.</exception>
    Task<AppointmentResponse> BookAsync(int id, BookFromWaitlistRequest request, CancellationToken cancellationToken = default);

    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Заявка не найдена.</exception>
    Task UpdateStatusAsync(int id, UpdateWaitlistStatusRequest request, CancellationToken cancellationToken = default);

    /// <summary>Удаляет закрытую заявку (записанную или отменённую).</summary>
    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Заявка не найдена.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">Заявка ещё открыта.</exception>
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
