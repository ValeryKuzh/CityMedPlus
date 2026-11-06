namespace Booking.Contracts.Shifts.Responses;

/// <summary>Смена с загрузкой.</summary>
public record ShiftResponse
{
    public required int Id { get; init; }

    public required int DoctorId { get; init; }

    public required int RoomId { get; init; }

    public required string RoomTitle { get; init; }

    public required string LocationId { get; init; }

    /// <summary>Начало по местному времени клиники.</summary>
    public required DateTime StartAt { get; init; }

    public required DateTime EndAt { get; init; }

    /// <summary>Сколько минут смены занято действующими записями.</summary>
    public required int BookedMinutes { get; init; }

    public required int AppointmentsCount { get; init; }
}
