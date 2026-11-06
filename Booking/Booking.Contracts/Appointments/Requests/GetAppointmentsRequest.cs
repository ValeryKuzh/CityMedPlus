namespace Booking.Contracts.Appointments.Requests;

/// <summary>Фильтр записей для админки.</summary>
public record GetAppointmentsRequest
{
    /// <summary>С какого дня; по умолчанию — сегодня.</summary>
    public DateOnly? From { get; init; }

    /// <summary>По какой день; по умолчанию — через 30 дней после From.</summary>
    public DateOnly? To { get; init; }

    public AppointmentStatus? Status { get; init; }

    public int? DoctorId { get; init; }

    /// <summary>Поиск по цифрам телефона.</summary>
    public string? Phone { get; init; }
}
