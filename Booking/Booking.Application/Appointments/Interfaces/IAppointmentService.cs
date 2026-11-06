using Booking.Contracts.Appointments.Requests;
using Booking.Contracts.Appointments.Responses;

namespace Booking.Application.Appointments.Interfaces;

/// <summary>Записи пациентов.</summary>
public interface IAppointmentService
{
    /// <summary>Запись с сайта: только на предложенное время и в пределах лимитов на номер и IP.</summary>
    /// <param name="request">Данные записи.</param>
    /// <param name="clientIp">IP-адрес пациента.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    /// <exception cref="Shared.Application.Exceptions.ValidationException">Данные неверны или превышен лимит на номер.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">Время уже занято или превышен лимит с устройства.</exception>
    Task<BookingConfirmationResponse> BookAsync(BookAppointmentRequest request, string? clientIp, CancellationToken cancellationToken = default);

    /// <summary>Запись, оформленная менеджером: любое свободное время в смене.</summary>
    /// <exception cref="Shared.Application.Exceptions.ValidationException">Данные неверны.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">Время занято.</exception>
    Task<AppointmentResponse> CreateByAdminAsync(AdminAppointmentRequest request, CancellationToken cancellationToken = default);

    /// <summary>Записи за период по времени приёма.</summary>
    Task<IReadOnlyList<AppointmentResponse>> GetAllAsync(GetAppointmentsRequest filter, CancellationToken cancellationToken = default);

    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Запись не найдена.</exception>
    Task<AppointmentResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Менеджер созвонился с пациентом и подтвердил запись.</summary>
    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Запись не найдена.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">Запись отменена.</exception>
    Task<AppointmentResponse> ConfirmAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Отменяет запись и подбирает людей из листа ожидания на освободившееся время.</summary>
    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Запись не найдена.</exception>
    Task<CancelAppointmentResponse> CancelAsync(int id, CancelAppointmentRequest request, CancellationToken cancellationToken = default);
}
