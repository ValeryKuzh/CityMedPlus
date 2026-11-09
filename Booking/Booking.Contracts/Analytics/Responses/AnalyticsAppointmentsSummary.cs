namespace Booking.Contracts.Analytics.Responses;

/// <summary>Записи пациентов.</summary>
public record AnalyticsAppointmentsSummary
{
    /// <summary>Все записи с началом в периоде.</summary>
    public required int Total { get; init; }

    public required int Confirmed { get; init; }

    public required int Pending { get; init; }

    public required int Cancelled { get; init; }

    /// <summary>Действующие записи, которые ещё не начались (за всё время).</summary>
    public required int Upcoming { get; init; }
}
