namespace Booking.Contracts.Slots.Responses;

/// <summary>Время, на которое можно записаться.</summary>
public record SlotResponse
{
    public required int DoctorId { get; init; }

    public required string DoctorName { get; init; }

    /// <summary>Начало по местному времени клиники.</summary>
    public required DateTime StartAt { get; init; }

    public required DateTime EndAt { get; init; }

    public required string RoomTitle { get; init; }

    public required string LocationId { get; init; }

    /// <summary>
    /// Рекомендуемое время: приём встык к другой записи или краю смены — без «дыр» в расписании.
    /// Сайт предлагает такие варианты первыми.
    /// </summary>
    public required bool IsRecommended { get; init; }
}
