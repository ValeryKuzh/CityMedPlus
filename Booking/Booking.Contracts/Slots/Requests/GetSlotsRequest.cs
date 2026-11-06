using System.ComponentModel.DataAnnotations;

namespace Booking.Contracts.Slots.Requests;

/// <summary>Свободное время на услугу.</summary>
public record GetSlotsRequest
{
    [Range(1, int.MaxValue)]
    public required int ServiceId { get; init; }

    /// <summary>Конкретный специалист; null — все, кто оказывает услугу.</summary>
    public int? DoctorId { get; init; }

    /// <summary>С какого дня; по умолчанию — сегодня.</summary>
    public DateOnly? From { get; init; }

    /// <summary>По какой день; по умолчанию — до конца горизонта записи.</summary>
    public DateOnly? To { get; init; }
}
