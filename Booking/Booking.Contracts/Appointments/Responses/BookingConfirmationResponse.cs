namespace Booking.Contracts.Appointments.Responses;

/// <summary>Ответ пациенту после записи на сайте.</summary>
public record BookingConfirmationResponse
{
    public required int Id { get; init; }

    public required string ServiceTitle { get; init; }

    public required string DoctorName { get; init; }

    public required DateTime StartAt { get; init; }

    public required DateTime EndAt { get; init; }

    public required string RoomTitle { get; init; }

    public required string LocationId { get; init; }
}
