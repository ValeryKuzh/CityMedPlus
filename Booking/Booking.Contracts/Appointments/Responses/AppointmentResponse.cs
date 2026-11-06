namespace Booking.Contracts.Appointments.Responses;

/// <summary>Запись для админки.</summary>
public record AppointmentResponse
{
    public required int Id { get; init; }

    public required int DoctorId { get; init; }

    public required string DoctorName { get; init; }

    public required int ServiceId { get; init; }

    public required string ServiceTitle { get; init; }

    public required int DurationMinutes { get; init; }

    /// <summary>Начало по местному времени клиники.</summary>
    public required DateTime StartAt { get; init; }

    public required DateTime EndAt { get; init; }

    public string? RoomTitle { get; init; }

    public string? LocationId { get; init; }

    public required string PatientName { get; init; }

    public required string PatientPhone { get; init; }

    public string? Comment { get; init; }

    public required AppointmentStatus Status { get; init; }

    public required AppointmentSource Source { get; init; }

    /// <summary>Когда создана (UTC).</summary>
    public required DateTime CreatedAt { get; init; }

    public DateTime? ConfirmedAt { get; init; }

    public DateTime? CancelledAt { get; init; }

    public string? CancelReason { get; init; }
}
