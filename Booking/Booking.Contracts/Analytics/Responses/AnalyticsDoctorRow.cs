namespace Booking.Contracts.Analytics.Responses;

/// <summary>Загрузка специалиста в периоде.</summary>
public record AnalyticsDoctorRow
{
    public required int DoctorId { get; init; }

    public required string DoctorName { get; init; }

    /// <summary>Действующие записи в периоде.</summary>
    public required int Appointments { get; init; }

    public required int ShiftMinutes { get; init; }

    public required int BookedMinutes { get; init; }
}
