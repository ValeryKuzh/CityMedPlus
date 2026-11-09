using Booking.Contracts.Appointments.Requests;
using Booking.Contracts.Appointments.Responses;

namespace Booking.Application.Appointments.Interfaces;

/// <summary>Записи пациентов.</summary>
public interface IAppointmentService
{
    /// <summary>Запись, оформленная менеджером: любое свободное время в смене.</summary>
    /// <exception cref="Shared.Application.Exceptions.ValidationException">Данные неверны.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">Время занято.</exception>
    Task<AppointmentResponse> CreateByAdminAsync(AdminAppointmentRequest request, CancellationToken cancellationToken = default);

    /// <summary>Меняет время, специалиста и контакты записи. Новое время должно быть свободным и попадать в смену.</summary>
    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Запись не найдена.</exception>
    /// <exception cref="Shared.Application.Exceptions.ValidationException">Данные неверны.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">Запись отменена или время занято.</exception>
    Task<AppointmentResponse> UpdateAsync(int id, UpdateAppointmentRequest request, CancellationToken cancellationToken = default);

    /// <summary>Записи за период по времени приёма.</summary>
    Task<IReadOnlyList<AppointmentResponse>> GetAllAsync(GetAppointmentsRequest filter, CancellationToken cancellationToken = default);

    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Запись не найдена.</exception>
    Task<AppointmentResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Менеджер созвонился с пациентом и подтвердил запись.</summary>
    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Запись не найдена.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">Запись отменена.</exception>
    Task<AppointmentResponse> ConfirmAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Отменяет запись и подбирает заявки, которым подходит освободившееся время.</summary>
    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Запись не найдена.</exception>
    Task<CancelAppointmentResponse> CancelAsync(int id, CancelAppointmentRequest request, CancellationToken cancellationToken = default);

    /// <summary>Удаляет отменённую запись; заявки, оформленные ею, теряют ссылку на неё.</summary>
    /// <exception cref="Shared.Application.Exceptions.NotFoundException">Запись не найдена.</exception>
    /// <exception cref="Shared.Application.Exceptions.ConflictException">Запись не отменена.</exception>
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
