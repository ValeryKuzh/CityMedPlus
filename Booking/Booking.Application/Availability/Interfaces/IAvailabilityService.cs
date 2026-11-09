using Booking.Contracts.Availability;
using Booking.Contracts.Availability.Requests;

namespace Booking.Application.Availability.Interfaces;

/// <summary>Примерная загрузка специалистов по дням для сайта (доступна без входа).</summary>
public interface IAvailabilityService
{
    /// <summary>Загрузка специалиста: по одному элементу на каждый день периода, который попадает в горизонт записи.</summary>
    /// <exception cref="Shared.Application.Exceptions.ValidationException">Специалист не найден, период обратный или длиннее 31 дня.</exception>
    Task<IReadOnlyList<DayAvailabilityResponse>> GetAsync(GetAvailabilityRequest request, CancellationToken cancellationToken = default);
}
