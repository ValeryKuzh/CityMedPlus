using Booking.Contracts.Slots.Requests;
using Booking.Contracts.Slots.Responses;

namespace Booking.Application.Slots.Interfaces;

/// <summary>Свободное время для онлайн-записи.</summary>
public interface ISlotService
{
    /// <summary>Время, на которое можно записаться на услугу (по всем подходящим специалистам или к одному).</summary>
    /// <exception cref="Shared.Application.Exceptions.ValidationException">Услуга не найдена, без онлайн-записи или специалист её не оказывает.</exception>
    Task<IReadOnlyList<SlotResponse>> GetAvailableAsync(GetSlotsRequest request, CancellationToken cancellationToken = default);
}
